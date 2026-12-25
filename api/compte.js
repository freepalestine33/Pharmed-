// Comptes Pharmed : une seule fonction Vercel, base Neon (variable DATABASE_URL).
import { neon } from "@neondatabase/serverless";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const hashAsync = promisify(scrypt);
const DAYS = 30;
const ROLES = ["etudiant", "interne", "resident", "generaliste", "specialiste", "pharmacien", "autre"];

let sql, ready;
function db() {
  sql ||= neon(process.env.DATABASE_URL || process.env.POSTGRES_URL);
  ready ||= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password TEXT NOT NULL,
      role TEXT, detail TEXT, wilaya INT, fails INT NOT NULL DEFAULT 0, locked_until TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TIMESTAMPTZ NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS progress (
      user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data JSONB NOT NULL, version INT NOT NULL DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS ranked BOOLEAN NOT NULL DEFAULT true`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS anon BOOLEAN NOT NULL DEFAULT false`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS tag TEXT`;
  })().catch(e => { ready = null; throw e; });
  return ready;
}

const sha = t => createHash("sha256").update(t).digest("hex");
async function hashPassword(p, salt = randomBytes(16).toString("hex")) {
  return salt + ":" + (await hashAsync(p, salt, 64)).toString("hex");
}
async function checkPassword(p, stored) {
  const again = await hashPassword(p, stored.split(":")[0]);
  return timingSafeEqual(Buffer.from(again), Buffer.from(stored));
}
const pub = u => ({ email: u.email, name: u.name, role: u.role, detail: u.detail, wilaya: u.wilaya, anon: isAnon(u), tag: u.tag });
/* ranked = false : ancien réglage « masqué », traité comme anonyme */
const isAnon = u => u.anon === true || u.ranked === false;
const newTag = () => [...randomBytes(5)].map(x => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("");
async function tagged(u) {
  if (!u.tag) [u.tag] = (await sql`UPDATE users SET tag = coalesce(tag, ${newTag()}) WHERE id = ${u.id} RETURNING tag`).map(r => r.tag);
  return u;
}
const cookie = (value, age) => `session=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
class Refused extends Error { constructor(status, message) { super(message); this.status = status; } }
const text = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const goodPassword = p => {
  if (typeof p !== "string" || p.length < 8 || p.length > 128) throw new Refused(400, "Le mot de passe doit faire au moins 8 caractères.");
  return p;
};

async function openSession(res, userId) {
  const token = randomBytes(32).toString("hex");
  await sql`DELETE FROM sessions WHERE expires_at < now()`;
  await sql`INSERT INTO sessions (token, user_id, expires_at) VALUES (${sha(token)}, ${userId}, now() + make_interval(days => ${DAYS}))`;
  res.setHeader("Set-Cookie", cookie(token, DAYS * 86400));
}
const tokenOf = req => /(?:^|;\s*)session=([a-f0-9]{64})/.exec(req.headers.cookie || "")?.[1];
async function currentUser(req) {
  const t = tokenOf(req);
  if (!t) throw new Refused(401, "Non connecté.");
  const [u] = await sql`SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ${sha(t)} AND s.expires_at > now()`;
  if (!u) throw new Refused(401, "Session expirée.");
  return tagged(u);
}

/* progression : on ne garde que les champs attendus, puis on fusionne */
const obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
function clean(data) {
  const d = obj(data), out = { m: {}, d: {}, a: {} };
  for (const [part, max] of [["m", 3], ["d", 1]])
    for (const [k, v] of Object.entries(obj(d[part])).slice(0, 3000))
      if (k.includes("|") && k.length <= 400 && Array.isArray(v) && Number.isInteger(v[0]) && v[0] >= 0 && v[0] <= max && Number.isFinite(v[1]))
        out[part][k] = [v[0], Math.min(Math.max(v[1], 0), Date.now() + 86400000)];
  for (const [day, o] of Object.entries(obj(d.a)).sort().slice(-800)) {
    if (!/^\d{4}-\d\d-\d\d$/.test(day)) continue;
    const r = {};
    for (const [k, n] of Object.entries(obj(o)).slice(0, 30))
      if (/^[a-z0-9]{6,20}$/.test(k) && Number.isInteger(n) && n > 0 && n <= 100000) r[k] = n;
    out.a[day] = r;
  }
  return out;
}
function merge(x, y) {
  for (const part of ["m", "d"])
    for (const [k, v] of Object.entries(y[part])) {
      const old = x[part][k];
      if (!old || v[1] > old[1] || (v[1] === old[1] && v[0] > old[0])) x[part][k] = v;
    }
  for (const [day, o] of Object.entries(y.a)) {
    x.a[day] ||= {};
    for (const [k, n] of Object.entries(o)) x.a[day][k] = Math.max(x.a[day][k] || 0, n);
  }
  return x;
}

/* classement mensuel (heure d'Algérie) : 10 points par bonne réponse, 100 réponses comptées par jour au plus */
const algiers = () => new Date(Date.now() + 3600000);
const monthOf = back => { const d = algiers(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - back); return d.toISOString().slice(0, 7); };
const lastDay = () => new Date(algiers().getTime() + 86400000).toISOString().slice(0, 10);
function score(a, month) {
  let n = 0;
  for (const [day, o] of Object.entries(a)) if (day.startsWith(month + "-") && day <= lastDay()) n += Math.min(100, Object.values(o).reduce((s, x) => s + x, 0));
  return n * 10;
}
/* les trois premiers d'un mois, plus la ligne de l'utilisateur */
const board = (month, userId) => sql`
  WITH s AS (
    SELECT p.user_id, (sum(LEAST(100, (SELECT coalesce(sum(x.value::int), 0) FROM jsonb_each_text(d.value) x))) * 10)::int AS points
    FROM progress p CROSS JOIN LATERAL jsonb_each(p.data->'a') d
    WHERE d.key LIKE ${month + "-%"} AND d.key <= ${lastDay()} GROUP BY p.user_id),
  r AS (
    SELECT u.id, u.name, u.anon, u.ranked, u.tag, s.points, (row_number() OVER (ORDER BY s.points DESC, u.created_at, u.id))::int AS place
    FROM s JOIN users u ON u.id = s.user_id WHERE s.points > 0)
  SELECT * FROM r WHERE place <= 3 OR id = ${userId} ORDER BY place`;
const shortName = name => { const [first, ...rest] = name.trim().split(/\s+/); return rest.length ? `${first} ${rest.at(-1)[0].toUpperCase()}.` : first; };

const actions = {
  async ranking(req) {
    const u = await currentUser(req), month = monthOf(0), before = monthOf(1);
    const rows = await board(month, u.id), past = await board(before, 0);
    const [mine] = await sql`SELECT data FROM progress WHERE user_id = ${u.id}`;
    const points = score(clean(mine?.data).a, month);
    const place = rows.find(r => r.id === u.id)?.place || null;
    // seuls le prénom, l'initiale et les points des premiers sortent du serveur
    const show = async r => ({ name: isAnon(r) ? `Anonyme #${(await tagged(r)).tag}` : shortName(r.name), points: r.points, me: r.id === u.id });
    return { month, top: await Promise.all(rows.filter(r => r.place <= 3).map(show)), me: { points, place },
      champion: past[0] ? { ...await show(past[0]), month: before } : null };
  },
  async visibility(req, res, b) {
    const u = await currentUser(req);
    const [n] = await sql`UPDATE users SET anon = ${b.anon === true}, ranked = true WHERE id = ${u.id} RETURNING *`;
    return { user: pub(n) };
  },
  async sync(req, res, b) {
    const u = await currentUser(req);
    if (b.email !== u.email) throw new Refused(409, "Le compte connecté a changé.");
    const incoming = clean(b.data);
    for (let attempt = 0; attempt < 5; attempt++) {
      const [row] = await sql`SELECT data, version FROM progress WHERE user_id = ${u.id}`;
      const data = merge(clean(row?.data), incoming), json = JSON.stringify(data);
      if (row && JSON.stringify(clean(row.data)) === json) return { data };
      const saved = row
        ? await sql`UPDATE progress SET data = ${json}::jsonb, version = version + 1, updated_at = now() WHERE user_id = ${u.id} AND version = ${row.version} RETURNING version`
        : await sql`INSERT INTO progress (user_id, data) VALUES (${u.id}, ${json}::jsonb) ON CONFLICT (user_id) DO NOTHING RETURNING version`;
      if (saved.length) return { data };
    }
    throw new Refused(503, "Synchronisation occupée, réessayez.");
  },
  async signup(req, res, b) {
    const email = text(b.email, 254).toLowerCase(), name = text(b.name, 60);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Refused(400, "Adresse e-mail invalide.");
    if (!name) throw new Refused(400, "Indiquez votre nom.");
    const hash = await hashPassword(goodPassword(b.password));
    const [u] = await sql`INSERT INTO users (email, name, password) VALUES (${email}, ${name}, ${hash}) ON CONFLICT (email) DO NOTHING RETURNING *`;
    if (!u) throw new Refused(409, "Un compte existe déjà avec cet e-mail.");
    await openSession(res, u.id);
    return { user: pub(await tagged(u)) };
  },
  async login(req, res, b) {
    const email = text(b.email, 254).toLowerCase(), password = typeof b.password === "string" ? b.password.slice(0, 128) : "";
    const [u] = await sql`SELECT *, coalesce(locked_until > now(), false) AS locked FROM users WHERE email = ${email}`;
    if (u?.locked) throw new Refused(429, "Trop d'essais. Réessayez dans 15 minutes.");
    if (!u || !(await checkPassword(password, u.password))) {
      if (u) await sql`UPDATE users SET fails = CASE WHEN fails >= 4 THEN 0 ELSE fails + 1 END,
        locked_until = CASE WHEN fails >= 4 THEN now() + interval '15 minutes' ELSE locked_until END WHERE id = ${u.id}`;
      throw new Refused(401, "E-mail ou mot de passe incorrect.");
    }
    await sql`UPDATE users SET fails = 0, locked_until = NULL WHERE id = ${u.id}`;
    await openSession(res, u.id);
    return { user: pub(await tagged(u)) };
  },
  async me(req) { return { user: pub(await currentUser(req)) }; },
  async profile(req, res, b) {
    const u = await currentUser(req);
    const wilaya = Number(b.wilaya), detail = text(b.detail, 80), name = text(b.name, 60) || u.name;
    if (!ROLES.includes(b.role)) throw new Refused(400, "Choisissez votre profil.");
    if (!Number.isInteger(wilaya) || wilaya < 1 || wilaya > 69) throw new Refused(400, "Choisissez votre wilaya.");
    if (b.role === "autre" && !detail) throw new Refused(400, "Précisez votre profil.");
    const [n] = await sql`UPDATE users SET name = ${name}, role = ${b.role}, detail = ${detail}, wilaya = ${wilaya} WHERE id = ${u.id} RETURNING *`;
    return { user: pub(n) };
  },
  async password(req, res, b) {
    const u = await currentUser(req);
    if (!(await checkPassword(String(b.current || "").slice(0, 128), u.password))) throw new Refused(400, "Mot de passe actuel incorrect.");
    await sql`UPDATE users SET password = ${await hashPassword(goodPassword(b.password))} WHERE id = ${u.id}`;
    await sql`DELETE FROM sessions WHERE user_id = ${u.id}`;
    await openSession(res, u.id);
    return { ok: true };
  },
  async logout(req, res) {
    const t = tokenOf(req);
    if (t) await sql`DELETE FROM sessions WHERE token = ${sha(t)}`;
    res.setHeader("Set-Cookie", cookie("", 0));
    return { ok: true };
  },
  async remove(req, res, b) {
    const u = await currentUser(req);
    if (!(await checkPassword(String(b.password || "").slice(0, 128), u.password))) throw new Refused(400, "Mot de passe incorrect.");
    await sql`DELETE FROM users WHERE id = ${u.id}`;
    res.setHeader("Set-Cookie", cookie("", 0));
    return { ok: true };
  },
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method !== "POST") throw new Refused(405, "Méthode non autorisée.");
    const origin = req.headers.origin;
    if (origin && new URL(origin).host !== req.headers.host) throw new Refused(403, "Origine refusée.");
    if (!String(req.headers["content-type"]).startsWith("application/json")) throw new Refused(415, "Format refusé.");
    const body = req.body || {};
    const action = Object.hasOwn(actions, body.action) ? actions[body.action] : null;
    if (!action) throw new Refused(400, "Action inconnue.");
    await db();
    res.status(200).json(await action(req, res, body));
  } catch (e) {
    if (e instanceof Refused) return res.status(e.status).json({ error: e.message });
    console.error(e);
    res.status(500).json({ error: "Le serveur est indisponible. Vérifiez la configuration de la base." });
  }
}
