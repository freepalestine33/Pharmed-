// Comptes Pharmed : une seule fonction Vercel, base Neon (variable DATABASE_URL).
import { neon } from "@neondatabase/serverless";
import { randomBytes, scrypt, timingSafeEqual, createHash, createPublicKey, verify } from "node:crypto";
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
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS admin BOOLEAN NOT NULL DEFAULT false`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_seen TIMESTAMPTZ`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS device TEXT`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS installed BOOLEAN NOT NULL DEFAULT false`;
    await sql`CREATE TABLE IF NOT EXISTS visits (
      user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, day DATE NOT NULL, hits INT NOT NULL DEFAULT 1, PRIMARY KEY (user_id, day))`;
    await sql`CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, kind TEXT NOT NULL,
      message TEXT NOT NULL, context TEXT NOT NULL DEFAULT '', done BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS notice (id SERIAL PRIMARY KEY, text TEXT NOT NULL)`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS google TEXT`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS tg_id BIGINT`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS tg_code TEXT`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS tg_ok BOOLEAN NOT NULL DEFAULT false`;
    await sql`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`;
    await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS place TEXT`;
    await sql`CREATE TABLE IF NOT EXISTS duels (code TEXT PRIMARY KEY, host INT NOT NULL REFERENCES users(id) ON DELETE CASCADE, title TEXT NOT NULL,
      questions JSONB NOT NULL, start_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS duel_players (code TEXT NOT NULL REFERENCES duels(code) ON DELETE CASCADE, user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      answers JSONB NOT NULL DEFAULT '{}', points INT NOT NULL DEFAULT 0, joined_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (code, user_id))`;
    /* chacun avance à son rythme : question en cours, son heure de début, temps total de réponse */
    await sql`ALTER TABLE duel_players ADD COLUMN IF NOT EXISTS qi INT NOT NULL DEFAULT -1`;
    await sql`ALTER TABLE duel_players ADD COLUMN IF NOT EXISTS qstart TIMESTAMPTZ`;
    await sql`ALTER TABLE duel_players ADD COLUMN IF NOT EXISTS ms INT NOT NULL DEFAULT 0`;
    await sql`CREATE TABLE IF NOT EXISTS prices (id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id) ON DELETE SET NULL, brand TEXT NOT NULL, dci TEXT NOT NULL,
      dosage TEXT NOT NULL, pack TEXT NOT NULL DEFAULT '', ppa NUMERIC(10,2) NOT NULL, remb BOOLEAN NOT NULL, year INT NOT NULL,
      ok BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
  })().catch(e => { ready = null; throw e; });
  return ready;
}

const sha = t => createHash("sha256").update(t).digest("hex");
async function hashPassword(p, salt = randomBytes(16).toString("hex")) {
  return salt + ":" + (await hashAsync(p, salt, 64)).toString("hex");
}
async function checkPassword(p, stored) {
  if (!stored.includes(":")) return false; // compte Google, sans mot de passe
  const again = await hashPassword(p, stored.split(":")[0]);
  return timingSafeEqual(Buffer.from(again), Buffer.from(stored));
}
const pub = u => ({ email: u.email, name: u.name, role: u.role, detail: u.detail, wilaya: u.wilaya, place: u.place || "", anon: isAnon(u), tag: u.tag, admin: u.admin === true, pwd: u.password !== "!" });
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

/* tableau de bord : le droit d'administrateur est lu dans la base, jamais dans ce que le navigateur envoie */
async function adminOnly(req) {
  const u = await currentUser(req);
  if (u.admin !== true) throw new Refused(403, "Réservé à l'administrateur.");
  return u;
}
const today = () => algiers().toISOString().slice(0, 10);
const daysBefore = n => new Date(algiers().getTime() - n * 86400000).toISOString().slice(0, 10);

/* annonce en cours : la dernière ligne ; un texte vide signifie aucune annonce */
const currentNotice = async () => {
  const [n] = await sql`SELECT id, text FROM notice ORDER BY id DESC LIMIT 1`;
  return n && n.text ? n : null;
};

/* Connexion Google : le jeton est vérifié ici (signature, destinataire, expiration), jamais cru sur parole */
let googleKeys = [];
/* identifiant public de l'application chez Google ; la variable Vercel, si elle existe, le remplace */
const GOOGLE_ID = process.env.GOOGLE_CLIENT_ID || "91517629908-e9mt6nc9732lmouirmd67ca6c5jb5r82.apps.googleusercontent.com";
async function googleIdentity(token) {
  const bad = () => new Refused(401, "Connexion Google refusée. Réessayez.");
  const clientId = GOOGLE_ID;
  const parts = typeof token === "string" && token.length < 4096 ? token.split(".") : [];
  if (parts.length !== 3) throw bad();
  const read = p => { try { return JSON.parse(Buffer.from(p, "base64url").toString()) || {}; } catch { return {}; } };
  const head = read(parts[0]), claims = read(parts[1]);
  if (head.alg !== "RS256") throw bad();
  if (!googleKeys.some(k => k.kid === head.kid)) googleKeys = (await (await fetch("https://www.googleapis.com/oauth2/v3/certs")).json()).keys || [];
  const jwk = googleKeys.find(k => k.kid === head.kid);
  if (!jwk || !verify("RSA-SHA256", Buffer.from(parts[0] + "." + parts[1]), createPublicKey({ key: jwk, format: "jwk" }), Buffer.from(parts[2], "base64url"))) throw bad();
  if (!["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) || claims.aud !== clientId
    || !(claims.exp * 1000 > Date.now()) || claims.email_verified !== true || !claims.sub || !claims.email) throw bad();
  return claims;
}

/* Canal Telegram : un bot, administrateur du canal, vérifie que la personne l'a rejoint.
   Le jeton du bot reste dans la variable Vercel TELEGRAM_BOT_TOKEN, jamais dans le code. */
const CHANNEL = "@PharMedl";
const botToken = () => process.env.TELEGRAM_BOT_TOKEN || "";
const hookSecret = () => sha("webhook:" + botToken()).slice(0, 48);
async function telegram(method, data) {
  const j = await (await fetch(`https://api.telegram.org/bot${botToken()}/${method}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data || {}), signal: AbortSignal.timeout(8000) })).json();
  if (!j.ok) throw new Error("Telegram " + method + " : " + j.description);
  return j.result;
}
const inChannel = async id => {
  const m = await telegram("getChatMember", { chat_id: CHANNEL, user_id: Number(id) });
  return ["creator", "administrator", "member"].includes(m.status) || (m.status === "restricted" && m.is_member === true);
};
const setting = async key => (await sql`SELECT value FROM settings WHERE key = ${key}`)[0]?.value;
const saveSetting = (key, value) => sql`INSERT INTO settings (key, value) VALUES (${key}, ${value}) ON CONFLICT (key) DO UPDATE SET value = excluded.value`;
async function verifyMember(u) {
  let member = false;
  try { member = await inChannel(u.tg_id); } catch (e) { console.error(e.message); }
  if (member) await sql`UPDATE users SET tg_ok = true WHERE id = ${u.id}`;
  return member;
}
/* messages reçus par le bot ; la réponse part directement dans la réponse HTTP */
async function botMessage(update) {
  const m = update?.message;
  if (!m?.from || m.chat?.type !== "private" || !String(m.text || "").startsWith("/start")) return {};
  const say = text => ({ method: "sendMessage", chat_id: m.chat.id, text });
  const code = m.text.split(/\s+/)[1] || "";
  const [u] = code ? await sql`UPDATE users SET tg_id = ${m.from.id} WHERE tg_code = ${code} RETURNING *` : [];
  if (!u) return say("Pour vérifier votre compte, ouvrez Pharmed et touchez « Vérifier avec Telegram ».");
  return say(await verifyMember(u) ? "✅ Compte vérifié. Bienvenue ! Retournez dans Pharmed."
    : `Rejoignez d'abord le canal https://t.me/${CHANNEL.slice(1)} puis retournez dans Pharmed et touchez « J'ai rejoint ».`);
}

const duelCode = b => { const c = text(b.code, 8).toUpperCase(); if (!/^[A-Z2-9]{6}$/.test(c)) throw new Refused(400, "Code de 6 caractères attendu."); return c; };
const findDuel = async code => {
  const [d] = await sql`SELECT code, host, title, questions, extract(epoch FROM start_at) * 1000 AS start, extract(epoch FROM now()) * 1000 AS now
    FROM duels WHERE code = ${code} AND created_at > now() - interval '1 day'`;
  if (!d) throw new Refused(404, "Partie introuvable ou terminée depuis plus d'un jour.");
  return { ...d, start: d.start === null ? null : Number(d.start), now: Number(d.now) };
};
async function duelView(d, u) {
  const rows = await sql`SELECT p.user_id, p.answers, p.points, p.ms, x.name, x.anon, x.ranked, x.tag, x.id
    FROM duel_players p JOIN users x ON x.id = p.user_id WHERE p.code = ${d.code} ORDER BY p.joined_at`;
  const me = rows.find(r => r.user_id === u.id);
  if (!me) throw new Refused(403, "Rejoignez d'abord la partie.");
  const n = d.questions.length;
  const players = await Promise.all(rows.map(async r => {
    const list = Object.values(r.answers);
    return { name: isAnon(r) ? `Anonyme #${(await tagged(r)).tag}` : shortName(r.name), points: r.points, ms: r.ms, me: r.user_id === u.id,
      answered: list.length, done: list.length >= n, good: list.filter(a => a[1]).length };
  }));
  /* à points égaux : celui qui a terminé, puis le plus rapide */
  players.sort((a, b) => b.points - a.points || b.done - a.done || a.ms - b.ms);
  return {
    code: d.code, title: d.title, host: d.host === u.id, count: n, over: players.every(p => p.done),
    startsIn: d.start === null ? null : Math.round(d.start - d.now),
    players,
    /* la bonne réponse ne sort que pour une question à laquelle ce joueur a déjà répondu */
    questions: d.start === null ? [] : d.questions.map((q, i) => ({ k: q.k, s: q.s, o: q.o, t: q.t, answered: !!me.answers[i], mine: me.answers[i]?.[0] ?? null, a: me.answers[i] ? q.a : null })),
  };
}

const actions = {
  async duelCreate(req, res, b) {
    const u = await currentUser(req);
    const list = Array.isArray(b.questions) ? b.questions : [];
    const seconds = [0, 10, 15, 20, 30, 45].includes(b.seconds) ? b.seconds : 0;
    if (list.length < 3 || list.length > 30) throw new Refused(400, "Entre 3 et 30 questions.");
    const questions = list.map(q => {
      const k = text(q?.k, 120), s = text(q?.s, 200), o = Array.isArray(q?.o) ? q.o.map(x => text(x, 160)) : [];
      if (!k || !s || o.length < 2 || o.length > 4 || o.some(x => !x) || !Number.isInteger(q.a) || q.a < 0 || q.a >= o.length) throw new Refused(400, "Question invalide.");
      return { k, s, o, a: q.a, t: seconds || Math.min(30, Math.max(12, Math.round(10 + (k.length + s.length + o.join("").length) / 12))) };
    });
    await sql`DELETE FROM duels WHERE created_at < now() - interval '1 day'`;
    const [c] = await sql`SELECT count(*)::int AS n FROM duels WHERE host = ${u.id}`;
    if (c.n >= 30) throw new Refused(429, "Vous avez créé beaucoup de parties aujourd'hui.");
    const code = [...randomBytes(6)].map(x => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("");
    await sql`INSERT INTO duels (code, host, title, questions) VALUES (${code}, ${u.id}, ${text(b.title, 80) || "Compétition"}, ${JSON.stringify(questions)}::jsonb)`;
    await sql`INSERT INTO duel_players (code, user_id) VALUES (${code}, ${u.id})`;
    return duelView(await findDuel(code), u);
  },
  async duelJoin(req, res, b) {
    const u = await currentUser(req), d = await findDuel(duelCode(b));
    const [me] = await sql`SELECT 1 AS x FROM duel_players WHERE code = ${d.code} AND user_id = ${u.id}`;
    if (!me) {
      if (d.start !== null && d.now - d.start > 3600000) throw new Refused(409, "Cette partie a commencé il y a plus d'une heure.");
      const [c] = await sql`SELECT count(*)::int AS n FROM duel_players WHERE code = ${d.code}`;
      if (c.n >= 20) throw new Refused(409, "La partie est complète (20 joueurs).");
      await sql`INSERT INTO duel_players (code, user_id) VALUES (${d.code}, ${u.id}) ON CONFLICT DO NOTHING`;
    }
    return duelView(d, u);
  },
  async duelState(req, res, b) {
    const u = await currentUser(req);
    return duelView(await findDuel(duelCode(b)), u);
  },
  async duelStart(req, res, b) {
    const u = await currentUser(req), code = duelCode(b);
    const [d] = await sql`UPDATE duels SET start_at = coalesce(start_at, now() + interval '5 seconds') WHERE code = ${code} AND host = ${u.id} RETURNING code`;
    if (!d) throw new Refused(403, "Seul le créateur lance la partie.");
    return duelView(await findDuel(code), u);
  },
  /* le joueur ouvre sa prochaine question : le serveur note l'heure (un rechargement ne la remet pas à zéro) */
  async duelQuestion(req, res, b) {
    const u = await currentUser(req), d = await findDuel(duelCode(b)), i = b.i;
    if (d.start === null || d.now < d.start - 2000) throw new Refused(409, "La partie n'a pas commencé.");
    const [me] = await sql`SELECT answers FROM duel_players WHERE code = ${d.code} AND user_id = ${u.id}`;
    if (!me) throw new Refused(403, "Rejoignez d'abord la partie.");
    if (i !== Object.keys(me.answers).length || i >= d.questions.length) throw new Refused(409, "Question déjà jouée.");
    await sql`UPDATE duel_players SET qi = ${i}, qstart = now() WHERE code = ${d.code} AND user_id = ${u.id} AND qi < ${i}`;
    const [r] = await sql`SELECT extract(epoch FROM (now() - qstart)) * 1000 AS elapsed FROM duel_players WHERE code = ${d.code} AND user_id = ${u.id}`;
    return { elapsed: Math.max(0, Math.round(Number(r.elapsed))) };
  },
  /* choice null : temps écoulé */
  async duelAnswer(req, res, b) {
    const u = await currentUser(req), d = await findDuel(duelCode(b)), i = b.i;
    if (!Number.isInteger(i) || i < 0 || i >= d.questions.length || b.choice !== null && (!Number.isInteger(b.choice) || b.choice < 0 || b.choice >= d.questions[i].o.length)) throw new Refused(400, "Réponse invalide.");
    const [me] = await sql`SELECT qi, extract(epoch FROM (now() - qstart)) * 1000 AS elapsed FROM duel_players WHERE code = ${d.code} AND user_id = ${u.id}`;
    if (!me || me.qi !== i) throw new Refused(409, "Cette question n'est pas en cours.");
    const limit = d.questions[i].t * 1000, elapsed = Math.max(0, Number(me.elapsed));
    const choice = b.choice === null || elapsed > limit + 2500 ? null : b.choice;
    const good = choice === d.questions[i].a;
    const points = good ? 100 + Math.round(50 * Math.max(0, Math.min(1, 1 - elapsed / limit))) : 0;
    const spent = Math.round(choice === null ? limit : Math.min(elapsed, limit));
    const saved = await sql`UPDATE duel_players SET answers = answers || jsonb_build_object(${String(i)}::text, ${JSON.stringify([choice, good])}::jsonb), points = points + ${points}, ms = ms + ${spent}
      WHERE code = ${d.code} AND user_id = ${u.id} AND NOT answers ? ${String(i)} RETURNING points, ms`;
    if (!saved.length) throw new Refused(409, "Déjà répondu.");
    return { good, a: d.questions[i].a, late: b.choice !== null && choice === null, gained: points, total: saved[0].points, ms: saved[0].ms };
  },
  /* prix relevés sur les vignettes : proposés par les utilisateurs, publiés après validation */
  async prices() {
    return { list: await sql`SELECT brand, dci, dosage, pack, ppa::float AS ppa, remb, year FROM prices WHERE ok ORDER BY year DESC, id DESC LIMIT 5000` };
  },
  async priceAdd(req, res, b) {
    const u = await currentUser(req);
    const brand = text(b.brand, 60), dci = text(b.dci, 120), dosage = text(b.dosage, 30), pack = text(b.pack, 30);
    const ppa = Math.round(Number(String(b.ppa).replace(",", ".")) * 100) / 100, year = Number(b.year);
    if (!brand || !dci || !dosage) throw new Refused(400, "Indiquez la marque et le dosage.");
    if (!(ppa >= 1 && ppa <= 1000000)) throw new Refused(400, "Indiquez le PPA en dinars.");
    if (!Number.isInteger(year) || year < 2015 || year > algiers().getUTCFullYear()) throw new Refused(400, "Année de fabrication invalide.");
    const [c] = await sql`SELECT count(*)::int AS n FROM prices WHERE user_id = ${u.id} AND created_at > now() - interval '1 day'`;
    if (c.n >= 20) throw new Refused(429, "Merci ! Revenez demain pour en proposer d'autres.");
    await sql`INSERT INTO prices (user_id, brand, dci, dosage, pack, ppa, remb, year, ok) VALUES (${u.id}, ${brand}, ${dci}, ${dosage}, ${pack}, ${ppa}, ${b.remb === true}, ${year}, ${u.admin === true})`;
    return { published: u.admin === true };
  },
  async pricePending(req) {
    await adminOnly(req);
    return { list: await sql`SELECT p.id, p.brand, p.dci, p.dosage, p.pack, p.ppa::float AS ppa, p.remb, p.year, u.name FROM prices p LEFT JOIN users u ON u.id = p.user_id WHERE NOT p.ok ORDER BY p.id LIMIT 200` };
  },
  async priceReview(req, res, b) {
    await adminOnly(req);
    if (!Number.isInteger(b.id)) throw new Refused(400, "Prix inconnu.");
    if (b.ok === true) await sql`UPDATE prices SET ok = true WHERE id = ${b.id}`;
    else await sql`DELETE FROM prices WHERE id = ${b.id}`;
    return { ok: true };
  },
  async tgStatus(req) {
    const u = await currentUser(req);
    if (u.admin || u.tg_ok || !botToken() || await setting("tg_on") !== "1") return { required: false };
    if (u.tg_id && await verifyMember(u)) return { required: false };
    const code = u.tg_code || randomBytes(12).toString("base64url");
    if (!u.tg_code) await sql`UPDATE users SET tg_code = ${code} WHERE id = ${u.id}`;
    return { required: true, started: !!u.tg_id, channel: `https://t.me/${CHANNEL.slice(1)}`, bot: `https://t.me/${await setting("tg_bot")}?start=${code}` };
  },
  async tgSetup(req, res, b) {
    await adminOnly(req);
    if (b.on !== true) { await saveSetting("tg_on", "0"); return { ok: true }; }
    if (!botToken()) throw new Refused(400, "Ajoutez d'abord TELEGRAM_BOT_TOKEN dans Vercel, puis redéployez.");
    let bot;
    try { bot = await telegram("getMe"); } catch { throw new Refused(400, "Le jeton du bot est refusé par Telegram. Vérifiez TELEGRAM_BOT_TOKEN."); }
    let role = "";
    try { role = (await telegram("getChatMember", { chat_id: CHANNEL, user_id: bot.id })).status; } catch {}
    if (role !== "administrator") throw new Refused(400, `Ajoutez @${bot.username} comme administrateur du canal ${CHANNEL}, puis réessayez.`);
    await telegram("setWebhook", { url: `https://${req.headers.host}/api/compte`, secret_token: hookSecret(), allowed_updates: ["message"], drop_pending_updates: true });
    await saveSetting("tg_bot", bot.username);
    await saveSetting("tg_on", "1");
    return { ok: true };
  },
  async config() { return { google: GOOGLE_ID }; },
  async google(req, res, b) {
    const g = await googleIdentity(b.credential);
    const email = String(g.email).toLowerCase().slice(0, 254), name = text(g.name, 60) || email.split("@")[0].slice(0, 60);
    let [u] = await sql`SELECT * FROM users WHERE google = ${g.sub}`;
    if (!u) {
      const [same] = await sql`SELECT * FROM users WHERE email = ${email}`;
      if (same) {
        /* Google ne garantit l'adresse que pour Gmail et les domaines qu'il héberge */
        if (same.google || !(email.endsWith("@gmail.com") || g.hd)) throw new Refused(409, "Un compte existe déjà avec cet e-mail. Connectez-vous avec son mot de passe.");
        /* l'adresse n'avait jamais été vérifiée : l'ancien mot de passe et les sessions sont annulés */
        [u] = await sql`UPDATE users SET google = ${g.sub}, password = '!', fails = 0, locked_until = NULL WHERE id = ${same.id} RETURNING *`;
        await sql`DELETE FROM sessions WHERE user_id = ${u.id}`;
      } else {
        [u] = await sql`INSERT INTO users (email, name, password, google) VALUES (${email}, ${name}, '!', ${g.sub}) ON CONFLICT (email) DO NOTHING RETURNING *`;
        if (!u) throw new Refused(409, "Réessayez.");
      }
    }
    await openSession(res, u.id);
    return { user: pub(await tagged(u)) };
  },
  async setNotice(req, res, b) {
    await adminOnly(req);
    const text = typeof b.text === "string" ? b.text.trim() : "";
    if (text.length > 300) throw new Refused(400, "300 caractères au maximum.");
    await sql`INSERT INTO notice (text) VALUES (${text})`;
    return { notice: await currentNotice() };
  },
  /* mot de passe oublié : l'administrateur donne un mot de passe temporaire, après avoir vérifié la personne */
  async resetPassword(req, res, b) {
    await adminOnly(req);
    if (!Number.isInteger(b.id)) throw new Refused(400, "Compte inconnu.");
    const [u] = await sql`SELECT id, admin FROM users WHERE id = ${b.id}`;
    if (!u) throw new Refused(404, "Compte inconnu.");
    if (u.admin) throw new Refused(403, "Le mot de passe d'un administrateur ne se réinitialise pas ici.");
    const password = [...randomBytes(12)].map(x => "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 56]).join("");
    await sql`UPDATE users SET password = ${await hashPassword(password)}, fails = 0, locked_until = NULL WHERE id = ${u.id}`;
    await sql`DELETE FROM sessions WHERE user_id = ${u.id}`;
    return { password };
  },
  /* signalements et suggestions */
  async report(req, res, b) {
    const u = await currentUser(req);
    const kind = ["erreur", "probleme", "suggestion"].includes(b.kind) ? b.kind : null;
    const message = typeof b.message === "string" ? b.message.trim() : "";
    const context = typeof b.context === "string" ? b.context.trim().slice(0, 200) : "";
    if (!kind) throw new Refused(400, "Choisissez un type de message.");
    if (message.length < 5 || message.length > 1000) throw new Refused(400, "Écrivez entre 5 et 1 000 caractères.");
    const [c] = await sql`SELECT count(*)::int AS n FROM reports WHERE user_id = ${u.id} AND created_at > now() - interval '1 day'`;
    if (c.n >= 10) throw new Refused(429, "Vous avez envoyé beaucoup de messages aujourd'hui. Réessayez demain.");
    await sql`INSERT INTO reports (user_id, kind, message, context) VALUES (${u.id}, ${kind}, ${message}, ${context})`;
    return { ok: true };
  },
  async reports(req) {
    await adminOnly(req);
    const list = await sql`SELECT r.id, r.kind, r.message, r.context, r.done, r.created_at, u.name, u.email
      FROM reports r JOIN users u ON u.id = r.user_id ORDER BY r.done, r.created_at DESC LIMIT 200`;
    return { list };
  },
  async reportDone(req, res, b) {
    await adminOnly(req);
    if (!Number.isInteger(b.id)) throw new Refused(400, "Message inconnu.");
    await sql`UPDATE reports SET done = ${b.done === true} WHERE id = ${b.id}`;
    return { ok: true };
  },
  /* présence : envoyé toutes les 5 minutes tant que l'application est à l'écran */
  async ping(req, res, b) {
    const u = await currentUser(req);
    const device = ["telephone", "tablette", "ordinateur"].includes(b.device) ? b.device : null;
    await sql`UPDATE users SET last_seen = now(), device = ${device}, installed = installed OR ${b.installed === true} WHERE id = ${u.id}`;
    await sql`INSERT INTO visits (user_id, day) VALUES (${u.id}, ${today()}) ON CONFLICT (user_id, day) DO UPDATE SET hits = visits.hits + 1`;
    return { ok: true, notice: await currentNotice() };
  },
  async live(req) {
    await adminOnly(req);
    const online = await sql`SELECT name, role, wilaya, place, device, last_seen FROM users
      WHERE last_seen > now() - interval '7 minutes' ORDER BY last_seen DESC LIMIT 100`;
    const [c] = await sql`SELECT (SELECT count(*) FROM users)::int AS users,
      (SELECT count(*) FROM users WHERE (created_at AT TIME ZONE 'UTC' + interval '1 hour')::date = ${today()}::date)::int AS new_today,
      (SELECT count(*) FROM visits WHERE day = ${today()}::date)::int AS active_today,
      (SELECT count(*) FROM users WHERE last_seen > now() - interval '7 minutes')::int AS online,
      (SELECT count(*) FROM reports WHERE NOT done)::int AS pending, (SELECT coalesce(max(id), 0) FROM reports)::int AS last_report`;
    const [v] = await sql`SELECT count(*) FILTER (WHERE tg_ok)::int AS verified FROM users`;
    const tg = { token: !!botToken(), on: await setting("tg_on") === "1", bot: await setting("tg_bot") || "", verified: v.verified };
    return { ...c, list: online, notice: await currentNotice(), tg, at: new Date().toISOString() };
  },
  async stats(req) {
    await adminOnly(req);
    const since = daysBefore(29), year = monthOf(11) + "-01", month = monthOf(0) + "-01";
    const daily = await sql`SELECT day::text, count(*)::int AS n, sum(hits)::int AS hits FROM visits WHERE day >= ${since}::date GROUP BY day`;
    const monthly = await sql`SELECT to_char(day, 'YYYY-MM') AS month, count(DISTINCT user_id)::int AS n FROM visits WHERE day >= ${year}::date GROUP BY 1`;
    const [active] = await sql`SELECT count(DISTINCT user_id) FILTER (WHERE day >= ${daysBefore(6)}::date)::int AS week,
      count(DISTINCT user_id) FILTER (WHERE day >= ${month}::date)::int AS month FROM visits`;
    const users = await sql`SELECT u.id, u.name, u.email, u.role, u.detail, u.wilaya, u.place, u.device, u.installed, u.last_seen,
      (u.created_at AT TIME ZONE 'UTC' + interval '1 hour')::date::text AS joined,
      (SELECT count(*) FROM visits v WHERE v.user_id = u.id)::int AS days,
      EXISTS (SELECT 1 FROM visits v WHERE v.user_id = u.id AND v.day >= (u.created_at AT TIME ZONE 'UTC' + interval '1 hour')::date + 7) AS back
      FROM users u ORDER BY u.last_seen DESC NULLS LAST, u.created_at DESC`;
    const progress = await sql`SELECT user_id, data FROM progress`;
    /* réponses justes par jour, et médicaments les plus travaillés */
    const answers = {}, mine = {}, drugs = {};
    for (const p of progress) {
      const d = clean(p.data);
      for (const [day, o] of Object.entries(d.a)) {
        const n = Object.values(o).reduce((s, x) => s + x, 0);
        if (day >= since) answers[day] = (answers[day] || 0) + n;
        mine[p.user_id] = (mine[p.user_id] || 0) + n;
      }
      for (const [key, v] of Object.entries(d.m)) if (v[0] > 0) { const name = key.split("|")[0]; drugs[name] = (drugs[name] || 0) + 1; }
    }
    return { today: today(), daily, monthly, active, answers,
      top: Object.entries(drugs).sort((a, b) => b[1] - a[1]).slice(0, 10),
      users: users.map(u => ({ ...u, answers: mine[u.id] || 0 })) };
  },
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
    if (!Number.isInteger(wilaya) || (wilaya < 1 || wilaya > 69) && wilaya !== 99) throw new Refused(400, "Choisissez votre wilaya.");
    const place = wilaya === 99 ? text(b.place, 60) : "";
    if (wilaya === 99 && !place) throw new Refused(400, "Indiquez votre ville et pays.");
    if (b.role === "autre" && !detail) throw new Refused(400, "Précisez votre profil.");
    const [n] = await sql`UPDATE users SET name = ${name}, role = ${b.role}, detail = ${detail}, wilaya = ${wilaya}, place = ${place} WHERE id = ${u.id} RETURNING *`;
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
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method !== "POST") throw new Refused(405, "Méthode non autorisée.");
    const hook = req.headers["x-telegram-bot-api-secret-token"];
    if (hook !== undefined) { // appel de Telegram, reconnu par son secret
      if (!botToken() || sha(String(hook)) !== sha(hookSecret())) throw new Refused(403, "Refusé.");
      await db();
      return res.status(200).json(await botMessage(req.body));
    }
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
