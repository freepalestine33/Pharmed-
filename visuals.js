/* Schémas « Où ça agit » et tableaux comparatifs. Dessins originaux (SVG).
   Format d'une règle : "type|cible|effet". Types :
   bl récepteur bloqué · ac récepteur activé · cb canal bloqué · co canal ouvert · tr transporteur/pompe bloqué
   en enzyme bloquée · ge action sur les gènes · ab anticorps · rp apport/remplacement · lo action locale
   w paroi · m membrane · r ribosome · d ADN · t microtubules · f folates (cellule cible) */
(()=>{
/* règle par classe (index de la classe dans data.json) */
const C={
0:"bl|Récepteur H1|Histamine bloquée",1:"bl|Récepteur H1|Histamine bloquée : moins de prurit et de rhinorrhée",2:"rp|Système immunitaire|Exposition progressive à l'allergène : tolérance",
3:"ac|Récepteur opioïde µ|Analgésie profonde",4:"cb|Canal sodique Na+|Influx nerveux bloqué : anesthésie locale",5:"bl|Récepteur nicotinique musculaire|Paralysie des muscles",7:"ac|Récepteur opioïde µ|Analgésie profonde",
8:"en|COX-1 et COX-2|Moins de prostaglandines et de thromboxane",10:"ac|Récepteur opioïde µ|Douleur moins transmise et moins ressentie",11:"en|Prostaglandines (action centrale)|Baisse de la douleur et de la fièvre",12:"en|COX-1 et COX-2|Moins de prostaglandines : moins d'inflammation",
14:"en|COX-2|Anti-inflammatoire avec moins de toxicité digestive",15:"en|COX-1 et COX-2|Moins de prostaglandines : moins d'inflammation",16:"en|COX-1 et COX-2|Moins de prostaglandines : moins d'inflammation",
18:"en|Tyrosine kinase|Signal de prolifération coupé",22:"bl|Plaquette|Agrégation bloquée",23:"bl|Récepteur β-adrénergique|Cœur ralenti, baisse de la tension",
26:"cb|Canaux ioniques du cœur|Rythme stabilisé",27:"cb|Canal calcique Ca2+|Vasodilatation",28:"bl|Récepteur AT1 de l'angiotensine II|Vasodilatation, moins d'aldostérone",29:"en|Enzyme de conversion (ECA)|Moins d'angiotensine II",
30:"bl|Récepteur AT1 de l'angiotensine II|Vasodilatation ; l'autre molécule renforce l'effet",31:"en|HMG-CoA réductase|Moins de cholestérol, plus de récepteurs au LDL",34:"en|Enzyme de conversion (ECA)|Moins d'angiotensine II ; l'autre molécule renforce l'effet",
35:"ac|Récepteur α2 central|Moins de tonus sympathique",38:"r|Germe cutané|Croissance bloquée sur la peau",41:"m|Membrane du champignon (ergostérol)|Champignon détruit",43:"ge|Récepteur aux glucocorticoïdes|Anti-inflammatoire local",
47:"ge|Récepteur aux glucocorticoïdes|Anti-inflammatoire et immunosuppresseur",54:"tr|Pompe H+/K+ ATPase|Dernière étape de la sécrétion acide bloquée",
62:"en|Facteurs de la coagulation|Moins de thrombine : pas de caillot",63:"bl|Récepteur P2Y12 des plaquettes|Agrégation bloquée",66:"rp|Cascade de la coagulation|Apport ou protection des facteurs : saignement arrêté",68:"rp|Plasminogène → plasmine|Caillot dissous",
69:"en|Enzymes du VIH|Réplication du virus bloquée",70:"en|Enzyme virale|Réplication du virus bloquée",72:"r|Sous-unité 30S du ribosome|Protéines anormales : bactéricide",73:"w|Paroi bactérienne (PLP)|Paroi fragile : bactéricide",
75:"rp|Système immunitaire|Protection par anticorps",76:"r|Sous-unité 50S du ribosome|Synthèse des protéines bloquée",77:"en|Enzymes du virus de l'hépatite|Réplication virale bloquée",78:"w|Paroi bactérienne (PLP)|Paroi fragile : bactéricide",
79:"d|ADN gyrase et topoisomérase IV|ADN bactérien bloqué : bactéricide",80:"w|Paroi bactérienne|Bactérie détruite",81:"r|Sous-unité 30S du ribosome|Synthèse des protéines bloquée",82:"w|Paroi bactérienne (PLP)|Paroi fragile : bactéricide",83:"en|Terminase du CMV|Le virus ne s'assemble pas",
84:"d|ADN du germe anaérobie ou parasite|ADN cassé",86:"rp|Eau, sels et nutriments|Apport par voie adaptée",87:"rp|Réserves de l'organisme|Correction d'une carence",88:"rp|Voie métabolique déficiente|Enzyme ou substrat manquant compensé",
89:"en|Enzyme DPP-4|Incrétines prolongées : plus d'insuline",91:"tr|Transporteur SGLT2 du rein|Glucose éliminé dans les urines",93:"ac|Récepteur GLP-1|Plus d'insuline, moins de faim",94:"cb|Canal K+ ATP des cellules β|La cellule β libère de l'insuline",95:"ac|Récepteur de l'insuline|Le glucose entre dans les cellules",
102:"en|Acétylcholinestérase|Plus d'acétylcholine à la plaque motrice",107:"tr|Recapture de la sérotonine|Plus de sérotonine dans la synapse",112:"ge|Récepteur aux glucocorticoïdes|Anti-inflammatoire oculaire",
121:"ge|Récepteur aux glucocorticoïdes|Inflammation bronchique réduite",122:"ac|Récepteur β2 + glucocorticoïde|Bronches ouvertes et moins enflammées",123:"rp|Surface des alvéoles|Les alvéoles restent ouvertes",124:"bl|Récepteur muscarinique M3|Bronches ouvertes",
127:"ac|Récepteur β2-adrénergique|Bronches ouvertes",137:"ge|Récepteur aux glucocorticoïdes|Muqueuse nasale moins enflammée",138:"ac|Récepteur α-adrénergique|Vaisseaux contractés : nez débouché",139:"lo|Muqueuse de la bouche|Germes détruits sur place",
143:"rp|Sang et péritoine (dialyse)|Équilibre des ions et épuration",145:"bl|Récepteur muscarinique de la vessie|Moins de contractions",146:"lo|Peau et surfaces|Antisepsie ou action locale",
};
/* corrections molécule par molécule : [motif sur la DCI, règle, classes (facultatif)] */
const O=[
[/pioglitazone/,"ge|Récepteur PPAR-γ|Meilleure sensibilité à l'insuline"],[/miglitol/,"en|α-glucosidases de l'intestin|Glucose absorbé plus lentement"],[/exenatide/,"ac|Récepteur GLP-1|Plus d'insuline, moins de faim"],[/tirzepatide/,"ac|Récepteurs GLP-1 et GIP|Plus d'insuline, perte de poids"],[/pramlintide/,"ac|Récepteur de l'amyline|Vidange gastrique ralentie, moins de glucagon"],[/colesevelam/,"lo|Intestin|Capte les acides biliaires"],[/insuline (humaine|glulisine|asparte ultra)/,"ac|Récepteur de l'insuline|Le glucose entre dans les cellules"],
[/^desensib/,""],
[/etomidate|propofol|thiopental|sevoflurane|isoflurane|halothane/,"ac|Récepteur GABA-A|Sommeil anesthésique",[6]],[/ketamine/,"cb|Récepteur NMDA|Anesthésie et analgésie",[6,104]],[/protoxy/,"cb|Récepteur NMDA|Analgésie",[6]],[/^oxygene/,"rp|Sang|Oxygénation",[6]],
[/sugammadex/,"lo|Rocuronium / vécuronium|Curare capturé : le muscle récupère"],
[/nefopam/,"tr|Recapture des monoamines|Analgésie centrale",[9]],[/metoclopramide/,"bl|Récepteur dopaminergique D2|Moins de nausées",[9,55]],[/adenosine/,"rp|Cellule|Apport d'ATP",[9]],[/dexketoprofene|acetylsalic/,"en|COX-1 et COX-2|Moins de prostaglandines",[9]],
[/diacereine/,"en|Interleukine 1|Moins de dégradation du cartilage"],[/amylase/,"lo|Zone œdémateuse|Enzyme anti-œdème (efficacité limitée)",[13]],
[/abiraterone/,"en|CYP17 (synthèse des androgènes)|Moins de testostérone"],[/lutamide/,"bl|Récepteur aux androgènes|Signal androgénique bloqué"],[/fluvestrant|fulvestrant|tamoxifene|raloxifene|clomifene/,"bl|Récepteur aux œstrogènes|Signal œstrogénique modulé"],
[/relin|reline/,"ac|Récepteur de la GnRH|En continu : hormones sexuelles effondrées"],[/cetrorelix/,"bl|Récepteur de la GnRH|Pas de pic de LH"],
[/everolimus/,"en|mTOR|Prolifération freinée",[18]],
[/zoledron|clodron|alendron|ridedron|risedron|pamidron/,"en|Ostéoclaste|Résorption osseuse freinée"],[/aprepitant/,"bl|Récepteur NK1|Vomissements retardés prévenus"],[/ondansetron|granisetron|netupitant/,"bl|Récepteurs 5-HT3 (et NK1 si associé)|Moins de vomissements",[19,55]],[/folinate/,"rp|Cellules saines|Contourne le blocage du méthotrexate"],[/mesna/,"lo|Vessie|Neutralise le métabolite toxique"],
[/cyclophosph|ifosf|melphalan|chlorambucil|bendamust|dacarbaz|temozol|oxaliplat/,"d|ADN de la cellule tumorale|ADN ponté ou alkylé : mort cellulaire"],[/daunorub|doxorub|epirub|etoposide|irinotecan/,"d|Topoisomérase et ADN|ADN cassé"],[/bleomycine|radium/,"d|ADN|Cassures de l'ADN"],
[/azacitidine|cytarabine|fludarab|fluorouracil|capecitabine|gemcitabine|trifluridine|hydroxycarb/,"d|Synthèse de l'ADN|Faux nucléotide ou synthèse bloquée"],[/methotrexate|pemetrexed/,"f|Folates (dihydrofolate réductase…)|Pas de bases pour fabriquer l'ADN",[20]],
[/taxel|vinblas|vincris|vinflun|vinorel|eribul/,"t|Microtubules|Division cellulaire bloquée"],[/bortezomib|filzomib|ixazomib/,"en|Protéasome|La cellule accumule ses protéines et meurt"],[/parib/,"en|PARP|Réparation de l'ADN bloquée"],
[/nintedanib|pazopanib|regorafenib|sorafenib|vemurafenib|palbociclib/,"en|Kinases tumorales|Prolifération et vaisseaux freinés"],[/venetoclax/,"en|Protéine BCL-2|La cellule tumorale peut mourir"],[/vismodegib/,"bl|Récepteur Smoothened (Hedgehog)|Signal tumoral coupé"],[/domide/,"ge|Protéine céréblon|Immunomodulation antitumorale"],
[/ciclosporine|tacrolimus/,"en|Calcineurine|Lymphocytes T freinés",[20,147]],[/aflibercept/,"ab|VEGF|Néovaisseaux freinés",[20,111]],[/azathioprine/,"d|Synthèse des purines|Lymphocytes freinés"],[/epidermique/,"ab|EGF|Anticorps induits contre le facteur de croissance",[20]],
[/aprpitant/,"bl|Récepteur NK1|Vomissements prévenus"],
[/atezoliz|avelumab/,"ab|PD-L1|Le lymphocyte T attaque la tumeur"],[/nivolumab|pembrolizumab/,"ab|PD-1|Le frein du lymphocyte T est levé"],[/ipilimumab/,"ab|CTLA-4|Lymphocytes T activés"],[/bevacizumab|ranibizumab|faricimab/,"ab|VEGF|Néovaisseaux freinés"],[/ramucirumab/,"ab|Récepteur VEGFR-2|Néovaisseaux freinés"],
[/cetuximab|panitumumab/,"ab|Récepteur EGFR|Prolifération bloquée"],[/trastuzumab|pertuzumab/,"ab|Récepteur HER2|Cellule HER2+ ciblée"],[/rituximab|ocrelizumab/,"ab|CD20 des lymphocytes B|Lymphocytes B détruits"],[/daratumumab|isatuximab/,"ab|CD38|Plasmocytes détruits"],[/blinatumomab/,"ab|CD19 et CD3|Le lymphocyte T est amené sur la cellule B"],
[/brentux/,"ab|CD30|Toxine livrée dans la cellule"],[/enfortumab/,"ab|Nectine-4|Toxine livrée dans la cellule"],[/inotuzumab/,"ab|CD22|Toxine livrée dans la cellule"],
[/infliximab|golimumab|adalimumab|etanercept|certolizumab/,"ab|TNF-α|Inflammation coupée"],[/ustekinumab/,"ab|Interleukines 12 et 23|Inflammation coupée"],[/risankizumab|guselkumab/,"ab|Interleukine 23|Inflammation coupée"],[/vedolizumab/,"ab|Intégrine α4β7|Lymphocytes retenus hors de l'intestin"],[/natalizumab/,"ab|Intégrine α4|Lymphocytes retenus hors du cerveau"],
[/tocilizumab|satralizumab/,"ab|Récepteur de l'interleukine 6|Inflammation coupée"],[/secukinumab/,"ab|Interleukine 17A|Inflammation coupée"],[/dupilumab/,"ab|Récepteur IL-4 / IL-13|Allergie et eczéma freinés"],[/basiliximab/,"ab|Récepteur IL-2 (CD25)|Rejet de greffe prévenu"],[/thymocytes/,"ab|Lymphocytes T|Lymphocytes détruits"],
[/eculizumab/,"ab|Complément C5|Pas de lyse par le complément"],[/omalizumab/,"ab|IgE|Réaction allergique freinée"],[/denosumab/,"ab|RANKL|Ostéoclastes freinés"],[/evolocumab/,"ab|PCSK9|Plus de récepteurs au LDL"],[/emicizumab/,"ab|Facteurs IXa et X|Remplace le facteur VIII"],[/palivizumab/,"ab|Protéine F du VRS|Virus neutralisé"],[/lanadelumab/,"ab|Kallicréine|Crises d'angiœdème prévenues"],
[/abciximab|tirofiban/,"bl|Récepteur GPIIb/IIIa|Les plaquettes ne s'agrègent plus"],[/clopidogrel|ticlopidine/,"bl|Récepteur P2Y12|Agrégation bloquée"],[/acetylsalic/,"en|COX-1 plaquettaire|Moins de thromboxane : antiagrégant",[63]],
[/acetazolamide/,"en|Anhydrase carbonique|Bicarbonates éliminés",[24]],[/furosemide/,"tr|Cotransporteur Na-K-2Cl (anse de Henle)|Sel et eau éliminés"],[/^(hydrochlorothiazide|indapamide)/,"tr|Cotransporteur Na-Cl (tube distal)|Sel et eau éliminés",[24]],[/amiloride/,"cb|Canal Na+ du tube collecteur (+ thiazidique)|Sel éliminé, potassium épargné"],[/spironolactone|eplerenone|finerenone/,"bl|Récepteur de l'aldostérone|Sel éliminé, potassium retenu"],
[/noradrenaline/,"ac|Récepteurs α1 et β1|Vasoconstriction, tension remontée",[25]],[/^adrenaline|ephedrine/,"ac|Récepteurs α et β|Cœur stimulé, vaisseaux contractés",[25]],[/dobutamine/,"ac|Récepteur β1|Force du cœur augmentée"],[/isoprenaline/,"ac|Récepteurs β1 et β2|Cœur accéléré"],[/levosimendan/,"ac|Troponine C|Contraction renforcée"],[/milrinone/,"en|Phosphodiestérase 3|Plus d'AMPc : contraction et vasodilatation"],
[/digoxine/,"tr|Pompe Na+/K+ ATPase|Plus de Ca2+ : contraction renforcée"],[/amiodarone/,"cb|Canaux K+ (et autres)|Repolarisation allongée"],[/flecainide/,"cb|Canal Na+ cardiaque|Conduction ralentie"],
[/ezetimibe$/,"tr|Transporteur NPC1L1 de l'intestin|Moins de cholestérol absorbé",[31]],[/fenofibrate/,"ge|Récepteur PPAR-α|Triglycérides abaissés"],
[/bosentan/,"bl|Récepteur de l'endothéline|Artères pulmonaires dilatées"],[/iloprost/,"ac|Récepteur de la prostacycline|Vasodilatation"],[/riociguat/,"ac|Guanylate cyclase|Plus de GMPc : vasodilatation"],[/molsidomine/,"ac|Guanylate cyclase (donneur de NO)|Veines et coronaires dilatées"],[/trimetazidine/,"en|Oxydation des acides gras|Le muscle cardiaque économise l'oxygène"],
[/./,"lo|Veines et microcirculation|Effet veinotonique ou vasoactif",[33,36]],
[/aciclovir|ganciclovir/,"en|ADN polymérase virale|Réplication bloquée",[38,70,108]],[/oseltamivir/,"en|Neuraminidase grippale|Le virus reste accroché à la cellule"],[/metronidazole|ornidazole/,"d|ADN du germe|ADN cassé",[38,59]],[/sulfadiazine|mafenide/,"f|Synthèse des folates|Bactérie freinée",[38]],[/chlorhex|hexamidine|iode|povid|polyvidone/,"m|Membrane du germe|Antiseptique : germe détruit",[38,59,108]],
[/nadifloxacine/,"d|ADN gyrase|ADN bactérien bloqué",[38]],
[/acitretine|adapalene|isotretinoine/,"ge|Récepteurs des rétinoïdes|Différenciation de la peau normalisée"],[/apremilast/,"en|Phosphodiestérase 4|Moins d'inflammation"],[/calcipotriol$/,"ge|Récepteur de la vitamine D|Prolifération des kératinocytes freinée"],[/peroxyde de benzoyle/,"lo|Follicule pilosébacé|Bactéries de l'acné détruites"],
[/terbinafine/,"en|Squalène époxydase|Pas d'ergostérol",[41,74]],[/propanolol/,"bl|Récepteur β-adrénergique|Hémangiome qui régresse",[42]],[/minoxidil/,"co|Canal K+|Follicule pileux stimulé"],[/clotrimazole/,"m|Membrane du champignon|Champignon détruit",[42,59]],[/crotamiton|benzyle/,"lo|Peau|Antiparasitaire ou antiprurigineux",[42]],[/./,"lo|Peau|Protège et aide à cicatriser",[42]],
[/gado/,"lo|IRM|Contraste : il renforce le signal",[44]],[/fluodesoxy/,"lo|TEP|Traceur capté par les cellules gourmandes en glucose"],[/dipyridamole/,"en|Recapture de l'adénosine|Coronaires dilatées (test d'effort)"],[/io/,"lo|Radiographie et scanner|Contraste iodé : opacifie les rayons X",[44]],
[/anastrozole|exemestane|letrozole/,"en|Aromatase|Moins d'œstrogènes"],[/danazol/,"bl|Axe hypophyse-ovaire|Hormones ovariennes freinées"],[/dydrogesterone|lynestrenol|nomegestrol|progesterone/,"ac|Récepteur de la progestérone|Effet progestatif",[45]],[/estri|estradiol/,"ac|Récepteur aux œstrogènes|Effet œstrogénique",[45,60]],[/nandrolone/,"ac|Récepteur aux androgènes|Effet anabolisant"],
[/thiouracile|carbimazole/,"en|Thyroperoxydase|Moins d'hormones thyroïdiennes"],[/levothyrox/,"ge|Récepteur des hormones thyroïdiennes|Remplace l'hormone manquante"],
[/bromocriptine|cabergoline/,"ac|Récepteur dopaminergique D2|Moins de prolactine"],[/cinacalcet/,"ac|Récepteur du calcium (parathyroïde)|Moins de PTH"],[/desmopressine/,"ac|Récepteur V2 de la vasopressine|Eau retenue"],[/follitropine|follicul/,"ac|Récepteur de la FSH|Follicules stimulés"],[/reotide/,"ac|Récepteur de la somatostatine|Hormone de croissance freinée"],[/somatropine/,"ac|Récepteur de l'hormone de croissance|Croissance stimulée"],
[/ursodes/,"lo|Bile|Bile moins toxique, calculs dissous"],[/odevixibat/,"tr|Transporteur iléal des sels biliaires|Moins de sels biliaires réabsorbés"],[/betaine|pancreatine|sebelipase/,"rp|Digestion et métabolisme|Enzyme ou substrat apporté",[49]],
[/famotidine/,"bl|Récepteur H2 de l'estomac|Moins d'acide"],[/bismuth/,"lo|Muqueuse gastrique|Protection et action sur H. pylori"],[/loperamide/,"ac|Récepteur opioïde µ de l'intestin|Transit ralenti",[50,52]],[/phloroglucinol|alverine/,"lo|Muscle lisse digestif|Spasme levé",[50,56]],[/./,"lo|Lumière de l'estomac|Acide neutralisé, muqueuse protégée, gaz réduits",[50]],
[/bisacodyle|picosulfate|sene/,"lo|Côlon|Stimule les contractions"],[/./,"lo|Intestin|Attire l'eau ou ramollit les selles",[51]],
[/nifuroxazide/,"lo|Intestin|Antibactérien local"],[/racecadotril/,"en|Enképhalinase|Moins de sécrétion d'eau"],[/./,"lo|Intestin|Adsorbe les toxines ou restaure la flore",[52]],
[/tribenoside/,"lo|Région anale|Apaise et protège",[53]],[/uree/,"lo|Estomac|Test respiratoire de H. pylori"],[/d alluminium/,""],
[/dimenhydrinate/,"bl|Récepteur H1|Moins de mal des transports"],[/domperidone|metopimazine/,"bl|Récepteur dopaminergique D2|Moins de nausées",[55]],[/mebeverine/,"cb|Canal Na+ du muscle lisse|Spasme levé"],[/pinaverium/,"cb|Canal Ca2+ du côlon|Spasme levé"],[/tiemonium/,"bl|Récepteur muscarinique|Spasme levé"],[/trimebutine/,"ac|Récepteurs opioïdes de l'intestin|Motricité régulée"],
[/mesalazine/,"en|Médiateurs de l'inflammation|Muqueuse moins enflammée"],
[/atosiban/,"bl|Récepteur de l'ocytocine|Contractions arrêtées"],[/carbetocine|oxytocine/,"ac|Récepteur de l'ocytocine|Utérus contracté"],[/dinoprostone/,"ac|Récepteur de la prostaglandine E2|Col mûri, travail déclenché"],
[/metronidazole/,"d|ADN du germe|ADN cassé",[59]],[/conazole/,"m|Membrane du champignon (ergostérol)|Champignon détruit",[59,74]],[/neomycine/,"m|Germes vaginaux|Association anti-infectieuse",[59]],[/policresulen/,"lo|Muqueuse|Antiseptique et cicatrisant"],
[/ulipristal/,"bl|Récepteur de la progestérone|Ovulation retardée"],[/cyproterone/,"bl|Récepteur aux androgènes (+ œstrogène)|Acné réduite, ovulation bloquée"],[/promestriene/,"ac|Récepteur aux œstrogènes|Effet local sur la muqueuse"],[/gestrel|gestodene|drospirone|dienogest/,"ac|Récepteurs hormonaux|Ovulation freinée, glaire épaissie",[60,61]],
[/acenocoumarol/,"en|Vitamine K époxyde réductase|Facteurs II, VII, IX, X inactifs"],[/apixaban|rivaroxaban/,"en|Facteur Xa|Pas de thrombine"],[/dabigatran/,"en|Thrombine (IIa)|Pas de fibrine"],[/parine/,"ac|Antithrombine|Xa et IIa neutralisés",[62]],
[/immunoglobuline humaine anti-d/,"ab|Antigène Rhésus D|Allo-immunisation prévenue"],
[/epoet|poietin/,"ac|Récepteur de l'érythropoïétine|Plus de globules rouges"],[/grastim/,"ac|Récepteur du G-CSF|Plus de neutrophiles"],[/trombopag|romiplostim/,"ac|Récepteur de la thrombopoïétine|Plus de plaquettes"],[/./,"rp|Moelle osseuse|Fer ou vitamine pour fabriquer les globules rouges",[65]],
[/tranexam/,"en|Activation du plasminogène|Le caillot n'est plus dissous"],[/phytomen/,"rp|Foie|Vitamine K : facteurs II, VII, IX, X"],
[/./,"rp|Vaisseaux|Volume sanguin restauré",[67]],
[/tenofovir|emtricit|lamivud|abacavir|zidovud/,"en|Transcriptase inverse du VIH|ADN viral non fabriqué",[69]],[/efavirenz|nevirapine|doravirine/,"en|Transcriptase inverse (non nucléosidique)|ADN viral non fabriqué"],[/gravir/,"en|Intégrase du VIH|L'ADN viral n'est pas intégré"],[/navir/,"en|Protéase du VIH|Virus immatures"],
[/entecavir/,"en|ADN polymérase du VHB|Réplication bloquée"],[/ribavirine/,"en|Synthèse de l'ARN viral|Réplication freinée"],[/previr/,"en|Protéase NS3/4A du VHC|Réplication bloquée"],[/sofosbuvir|asvir/,"en|NS5B et/ou NS5A du VHC|Réplication bloquée"],
[/colisti/,"m|Membrane des bactéries Gram négatif|Bactérie détruite"],[/linezolide/,"r|Sous-unité 50S|Synthèse des protéines bloquée"],[/sulfameth/,"f|Deux étapes de la voie des folates|ADN bactérien impossible"],[/fusid/,"r|Facteur d'élongation EF-G|Synthèse des protéines bloquée",[38,71,108]],
[/amphotericine|nystatine/,"m|Ergostérol de la membrane|Membrane percée"],[/fungin/,"w|Paroi du champignon (glucane)|Paroi fragile"],[/griseofulvine/,"t|Microtubules du champignon|Division bloquée"],
[/clindamycine|pristinamycine/,"r|Sous-unité 50S|Synthèse des protéines bloquée",[38]],
[/immunoglobuline/,"rp|Système immunitaire|Anticorps apportés tout faits",[75]],
[/acarbose/,"en|α-glucosidases de l'intestin|Glucose absorbé plus lentement"],[/glucagon/,"ac|Récepteur du glucagon|Glycémie remontée"],[/metformine/,"en|Production de glucose par le foie|Moins de glucose, meilleure sensibilité à l'insuline",[90]],
[/valpro/,"cb|Canaux Na+ (et plus de GABA)|Moins de décharges",[96]],[/carbamaz|phenytoine|lamotrigine|lacosamide/,"cb|Canal sodique Na+|Décharges répétitives freinées"],[/clonazepam/,"ac|Récepteur GABA-A|Neurones freinés",[96]],[/phenobarbital$/,"ac|Récepteur GABA-A|Neurones freinés",[96]],[/gabapentine|pregabaline/,"cb|Canal calcique (sous-unité α2δ)|Moins de glutamate libéré"],[/levetiracetam/,"tr|Protéine vésiculaire SV2A|Libération des neurotransmetteurs régulée"],[/topiramate/,"cb|Canaux Na+ et récepteurs du glutamate|Excitabilité réduite"],
[/donepezil|rivastigmine/,"en|Acétylcholinestérase du cerveau|Plus d'acétylcholine"],[/memantine/,"cb|Récepteur NMDA|Excès de glutamate bloqué"],[/citicoline/,"rp|Membrane des neurones|Précurseur des phospholipides"],
[/interferon/,"ac|Récepteur de l'interféron β|Immunité régulée"],[/fingolimod/,"bl|Récepteur S1P|Lymphocytes retenus dans les ganglions"],[/cladribine/,"d|ADN des lymphocytes|Lymphocytes détruits"],[/dimethyl/,"ge|Voie Nrf2|Effet antioxydant et immunomodulateur"],[/fampridine/,"cb|Canal potassique K+|Meilleure conduction nerveuse"],[/glatiramere/,"rp|Système immunitaire|Leurre qui protège la myéline"],
[/toxine/,"en|Libération d'acétylcholine|Muscle relâché"],[/nusinersen|risdiplam/,"ge|Épissage du gène SMN2|Plus de protéine SMN"],[/modafinil/,"tr|Recapture de la dopamine|Éveil"],[/bromo iso/,"ac|Récepteur GABA-A|Sédation",[99]],
[/triptan/,"ac|Récepteurs 5-HT1B/1D|Vaisseaux crâniens contractés, crise arrêtée"],[/ergotamine/,"ac|Récepteurs de la sérotonine|Vasoconstriction"],[/pizotifene/,"bl|Récepteurs de la sérotonine|Prévention des crises"],
[/levodopa/,"rp|Neurone dopaminergique|Précurseur de la dopamine"],[/entacapone/,"en|COMT|La lévodopa dure plus longtemps"],[/pramipexol|ropinirole/,"ac|Récepteurs dopaminergiques|Remplace l'action de la dopamine"],[/rasagline/,"en|MAO-B|Dopamine moins dégradée"],[/trihexy/,"bl|Récepteur muscarinique|Tremblement réduit"],
[/aripiprazole/,"ac|Récepteur D2 (agoniste partiel)|Dopamine stabilisée"],[/./,"bl|Récepteur D2 (et 5-HT2 pour les atypiques)|Délires et hallucinations réduits",[103]],
[/amitriptyline|clomipramine|trimipramine|duloxetine|venlafaxine/,"tr|Recapture de la sérotonine et noradrénaline|Plus de monoamines dans la synapse"],[/mianserine|mirtazapine/,"bl|Récepteur α2 présynaptique|Plus de noradrénaline et sérotonine"],[/esketamine/,"cb|Récepteur NMDA|Effet antidépresseur rapide"],[/atomoxetine/,"tr|Recapture de la noradrénaline|Attention améliorée"],[/candes|bromo-galacto/,"",[105]],
[/zepam|clorazepate|midazolam|zolpidem/,"ac|Récepteur GABA-A|Anxiolyse, sommeil"],[/etifoxine/,"ac|Récepteur GABA-A|Anxiolyse"],[/hydroxyzine/,"bl|Récepteur H1|Sédation"],[/melatonine/,"ac|Récepteur de la mélatonine|Endormissement"],
[/amidotrizo/,"lo|Radiographie|Contraste iodé"],[/neomycine|framycetine|polymyxine/,"lo|Oreille|Association locale : antibiotique et/ou anti-inflammatoire",[116,117]],[/phenazone/,"lo|Tympan|Antalgique local"],[/docusate|xylene/,"lo|Bouchon de cérumen|Bouchon ramolli",[116]],[/dexamethasone|betamethasone/,"ge|Récepteur aux glucocorticoïdes|Anti-inflammatoire",[108]],
[/atropine|cyclopentolate|tropicamide/,"bl|Récepteur muscarinique de l'œil|Pupille dilatée"],[/phenylephrine/,"ac|Récepteur α1|Pupille dilatée",[109]],[/oxybuprocaine/,"cb|Canal sodique Na+|Cornée anesthésiée"],[/ciclosporine/,"en|Calcineurine|Inflammation oculaire freinée",[109]],[/mercaptamine/,"lo|Cornée|Dissout les cristaux de cystine",[109]],
[/diclofenac|indometacine$|ketorolac|nepafenac/,"en|Cyclo-oxygénases|Moins d'inflammation oculaire",[110]],[/cromogl|aspartyl/,"cb|Mastocyte|Histamine non libérée"],[/./,"bl|Récepteur H1 de la conjonctive|Moins de prurit et de rougeur",[110]],[/verteporfine/,"lo|Néovaisseaux de la rétine|Activée par laser : vaisseaux fermés"],
[/besifloxacine|floxacine/,"d|ADN gyrase et topoisomérase IV|Bactéricide",[108,116]],[/gentamicine|tobramycine|^neomycine/,"r|Sous-unité 30S|Protéines bactériennes anormales",[108]],[/azithro|chloramph/,"r|Sous-unité 50S|Synthèse des protéines bloquée",[108]],[/cycline/,"r|Sous-unité 30S|Synthèse des protéines bloquée",[108]],[/rifamycine/,"d|ARN polymérase bactérienne|Pas d'ARN bactérien",[108,116]],[/picloxydine|borique/,"m|Membrane du germe|Antiseptique",[108]],
[/olol|timolol/,"bl|Récepteur β des procès ciliaires|Moins d'humeur aqueuse",[113]],[/zolamide/,"en|Anhydrase carbonique|Moins d'humeur aqueuse",[113]],[/prost/,"ac|Récepteur des prostaglandines|Meilleure évacuation de l'humeur aqueuse",[113]],[/pilocarpine/,"ac|Récepteur muscarinique|Évacuation de l'humeur aqueuse"],
[/./,"lo|Surface de l'œil|Lubrifie et aide à cicatriser",[114]],
[/betahistine/,"ac|Récepteur H1 (et blocage H3)|Vertiges réduits"],[/gin[kg]|leucine/,"lo|Microcirculation et oreille interne|Effet vasoactif"],
[/albendazole|bendazole/,"t|Microtubules du ver|Le ver ne capte plus le glucose"],[/pyrantel/,"ac|Récepteur nicotinique du ver|Paralysie spastique"],[/artesunate/,"lo|Plasmodium dans le globule rouge|Radicaux libres qui détruisent le parasite"],[/chloroquine/,"en|Détoxification de l'hème|Le parasite s'intoxique",[119]],[/antimoniate/,"en|Métabolisme de la leishmanie|Parasite détruit"],[/tinidazole/,"d|ADN du parasite|ADN cassé"],
[/codeine|pholcodine|dextromet/,"ac|Centre de la toux|Réflexe de toux freiné",[125]],[/./,"lo|Réflexe de la toux|Toux calmée",[125]],
[/./,"lo|Mucus bronchique|Mucus fluidifié, plus facile à expulser",[120]],
[/montelukast/,"bl|Récepteur des leucotriènes|Moins de bronchoconstriction"],[/theophylline/,"en|Phosphodiestérases|Bronches ouvertes"],[/ketotifene/,"bl|Récepteur H1 et mastocyte|Moins d'allergie",[128]],
[/teriparatide/,"ac|Récepteur de la PTH|L'os se reconstruit"],[/calcitonine/,"ac|Récepteur de la calcitonine|Résorption osseuse freinée"],[/strontium/,"rp|Os|Équilibre formation / résorption"],
[/dexamethasone/,"ge|Récepteur aux glucocorticoïdes (+ salicylé)|Anti-inflammatoire local",[130]],[/levomenthol \+ veratrole/,"lo|Peau et articulation|Effet local"],[/diclofenac|ibuprofene|profene|niflum|piroxicam/,"en|Cyclo-oxygénases|Anti-inflammatoire",[130]],
[/hydroxychloroquine/,"en|Activation immunitaire (lysosomes)|Immunité freinée"],[/leflunomide/,"en|Dihydroorotate déshydrogénase|Lymphocytes freinés"],[/methotrexate/,"f|Folates|Immunité freinée",[132]],
[/purinol|febuxostat/,"en|Xanthine oxydase|Moins d'acide urique"],[/colchicine/,"t|Microtubules des neutrophiles|Crise de goutte calmée"],
[/baclofene/,"ac|Récepteur GABA-B|Muscle relâché"],[/thiocolchicoside/,"bl|Récepteurs GABA-A et glycine|Effet myorelaxant"],[/methocarbamol|tolperisone/,"lo|Système nerveux central|Spasme musculaire réduit"],[/./,"lo|Articulation et cartilage|Traitement d'appoint",[131]],
[/./,"lo|Voies nasales et symptômes du rhume|Association : antalgique, décongestionnant et/ou antihistaminique",[135]],[/azelastine/,"bl|Récepteur H1|Moins d'éternuements"],
[/deferasirox|deferiprone|deferoxamine/,"lo|Fer en excès|Chélation puis élimination"],[/naloxone/,"bl|Récepteur opioïde µ|Antidote des opioïdes"],
[/alfuzosine|doxazosine|tamsulosine/,"bl|Récepteur α1 (prostate)|Jet urinaire amélioré"],[/finasteride/,"en|5-α-réductase|La prostate diminue"],[/serenoa/,"lo|Prostate|Extrait végétal"],
[/afil/,"en|Phosphodiestérase 5|Plus de GMPc : érection"],[/alprostadil/,"ac|Récepteur de la prostaglandine E1|Vasodilatation"],[/dapoxetine/,"tr|Recapture de la sérotonine|Éjaculation retardée"],[/mesterolone/,"ac|Récepteur aux androgènes|Effet androgénique"],
[/sevelamer/,"lo|Intestin|Capte le phosphate"],[/tolvaptan/,"bl|Récepteur V2 de la vasopressine|Eau éliminée"],
[/fosfomycine/,"w|Première étape de la paroi (MurA)|Bactéricide"],[/nitroxoline/,"lo|Urine|Antiseptique urinaire"],
[/busulfan/,"d|ADN|Alkylation"],[/citinib/,"en|Janus kinases (JAK)|Signal des cytokines coupé"],[/mycophen/,"en|IMP déshydrogénase|Lymphocytes freinés"],[/sirolimus/,"en|mTOR|Lymphocytes freinés"],
[/glucosidase|sulfase|sidase|cerase|ronidase|olipudase|galsulfase|elosulfate/,"rp|Lysosome|Enzyme manquante apportée"],[/c1 esterase/,"rp|Plasma|Inhibiteur manquant apporté"],
[/cyproheptadine/,"bl|Récepteur H1 et sérotonine|Appétit augmenté",[92]],[/polystirene/,"lo|Intestin|Capte le potassium"],[/citrill|ornithine/,"rp|Métabolisme|Acide aminé apporté",[92]],[/facteur de croissance/,"ac|Récepteur de l'EGF|Cicatrisation stimulée",[92]],
[/cafeine/,"bl|Récepteur de l'adénosine|Stimulant",[126]]
];
const norm=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const rule=(name,i)=>{if(i===2)return C[2];const n=norm(name);const o=O.find(([re,,cl])=>(!cl||cl.includes(i))&&re.test(n));return (o?o[1]:C[i])||""};

/* ---------- dessin « 3D » (dégradés, ombres, mouvement léger) ---------- */
const P=t=>`<path ${t}/>`;
const INK="#C7D2EA";
const txt=(x,y,t,a="middle")=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="${INK}" font-size="11" font-weight="500">${t}</text>`;
const stops=(a)=>a.map(([o,c,op=1])=>`<stop offset="${o}" style="stop-color:${c};stop-opacity:${op}"/>`).join("");
const mix=(p,w)=>`color-mix(in srgb,var(--c) ${p}%,${w})`;
const DEFS=`<defs>
<radialGradient id="gS" cx=".35" cy=".3" r=".75">${stops([[0,"#fff"],[.25,mix(45,"#fff")],[.7,"var(--c)"],[1,mix(45,"#000")]])}</radialGradient>
<radialGradient id="gL" cx=".35" cy=".3" r=".75">${stops([[0,"#fff"],[.35,"#F2C9A8"],[1,"#8A4F45"]])}</radialGradient>
<radialGradient id="gG" cx=".35" cy=".3" r=".75">${stops([[0,"#fff"],[.35,"#AEBBD8"],[1,"#3E4A6E"]])}</radialGradient>
<radialGradient id="gR" cx=".35" cy=".3" r=".75">${stops([[0,"#FFD7D2"],[.45,"#E5483D"],[1,"#6E1210"]])}</radialGradient>
<linearGradient id="gP" x1="0" x2="1">${stops([[0,mix(55,"#000")],[.35,mix(75,"#fff")],[.6,"var(--c)"],[1,mix(40,"#000")]])}</linearGradient>
<radialGradient id="gC" cx=".4" cy=".28" r=".8">${stops([[0,"#FFF1E6",.95],[.55,"#E3B59C",.85],[1,"#8C5A58",.95]])}</radialGradient>
<radialGradient id="gH" cx=".5" cy=".5" r=".5">${stops([[0,"var(--c)",.55],[1,"var(--c)",0]])}</radialGradient>
<filter id="fx" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".5"/></filter>
</defs>`;
const ball=(x,y,r,g="S")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${g})"/>`;
const shadow=(x,y,w)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w/6}" fill="#000" opacity=".3"/>`;
const drug=(x,y,r=15)=>`<g class="moa-drug" filter="url(#fx)">${ball(x,y,r)}<text x="${x}" y="${y+4}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">M</text></g>`;
const cross=(x,y)=>`<g class="moa-pulse" filter="url(#fx)">${ball(x,y,11,"R")}${P(`d="M${x-4} ${y-4}l8 8m0-8l-8 8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"`)}</g>`;
const arrow=(x,y,l)=>P(`class="moa-flow" d="M${x} ${y}v${l}" fill="none" stroke="#7FE3BE" stroke-width="4" stroke-dasharray="7 5"`)+P(`d="M${x-7} ${y+l-3}l7 9 7-9z" fill="#7FE3BE"`);
/* bicouche en relief : rang arrière, queues, rang avant */
const row=(y,r,o,shift=0)=>`<g opacity="${o}">`+Array.from({length:25},(_,i)=>ball(i*14+shift-4,y+Math.sin(i/3.2)*3,r,"L")).join("")+`</g>`;
const tails=Array.from({length:40},(_,i)=>{const x=i*8+3,y=Math.sin(i/5.6)*3;return P(`d="M${x} ${83+y}q4 6 0 12m2 14q-4-6 0-12" fill="none" stroke="#E9B996" stroke-width="1.5" opacity=".55"`)}).join("");
const onMembrane=()=>row(70,5,.4,7)+row(104,5,.4,7)+tails+row(80,7,1)+row(114,7,1)+txt(8,48,"extérieur","start")+txt(8,148,"cellule","start");
/* protéine : faisceau d'hélices */
const helix=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w/2}" fill="url(#gP)"/>`+Array.from({length:Math.floor(h/11)},(_,i)=>P(`d="M${x+2} ${y+9+i*11}q${w/2-2} 7 ${w-4} -2" fill="none" stroke="#fff" stroke-width="1.6" opacity=".35"`)).join("");
const protein=(x,w)=>{const n=w>40?3:2,q=w/n;return shadow(x+w/2,140,w*.6)+`<g filter="url(#fx)">`+Array.from({length:n},(_,i)=>helix(x+i*q,i%2?70:62,q+3,i%2?58:66)).join("")+`</g>`};
const halo=(x,y,r)=>`<circle class="moa-pulse" cx="${x}" cy="${y}" r="${r}" fill="url(#gH)"/>`;
const S={
 bl:()=>onMembrane()+protein(130,60)+drug(160,62)+cross(197,48)+`<g class="moa-drug">${ball(236,36,9,"G")}</g>`+txt(236,18,"messager bloqué"),
 ac:()=>onMembrane()+halo(160,92,66)+protein(130,60)+drug(160,62)+arrow(160,132,24)+txt(218,150,"signal activé"),
 cb:()=>onMembrane()+protein(124,32)+protein(164,32)+drug(160,76)+cross(198,50)+ball(150,34,7,"G")+ball(172,20,7,"G")+ball(138,16,5,"G")+txt(240,30,"ions arrêtés"),
 co:()=>onMembrane()+protein(120,30)+protein(170,30)+drug(212,58)+ball(160,28,7,"G")+ball(160,84,7,"G")+arrow(160,98,50)+txt(238,150,"les ions passent"),
 tr:()=>onMembrane()+protein(128,64)+P(`class="moa-flow" d="M144 158V42M176 42v116" fill="none" stroke="#C7D2EA" stroke-width="2.5" stroke-dasharray="6 6" opacity=".8"`)+drug(160,98)+cross(199,56)+txt(246,38,"transport bloqué"),
 en:()=>shadow(150,158,70)+`<path filter="url(#fx)" d="M146 34c46-4 76 24 74 60s-34 56-76 54-68-28-62-64c4-22 20-38 40-46l20 36z" fill="url(#gS)"/>`+ball(108,108,16)+ball(186,112,20)+ball(178,66,14)+drug(136,54)+ball(46,96,12,"G")+P(`class="moa-flow" d="M62 98h14" stroke="#C7D2EA" stroke-width="2.5" stroke-dasharray="5 4"`)+txt(46,126,"substrat")+P(`d="M226 98h40" stroke="#C7D2EA" stroke-width="2" stroke-dasharray="3 5" opacity=".6"`)+`<g opacity=".35">${ball(284,98,12,"G")}</g>`+txt(284,126,"produit")+cross(244,98),
 ge:()=>shadow(160,166,130)+`<ellipse filter="url(#fx)" cx="160" cy="88" rx="150" ry="72" fill="url(#gC)"/><ellipse filter="url(#fx)" cx="192" cy="90" rx="82" ry="50" fill="url(#gS)" opacity=".9"/>`+P(`d="M134 90q14-26 29 0t29 0t29 0t29 0M134 90q14 26 29 0t29 0t29 0t29 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"`)+drug(58,78)+P(`class="moa-flow" d="M76 82h34" stroke="#0F5C44" stroke-width="4" stroke-dasharray="7 4"`)+P(`d="M108 74l10 8-10 8z" fill="#0F5C44"`)+txt(160,174,"noyau : gènes modifiés"),
 ab:()=>shadow(230,150,46)+halo(230,94,72)+`<g filter="url(#fx)">${ball(230,94,44)}</g>`+ball(212,76,8)+ball(250,110,11)+`<g class="moa-drug" filter="url(#fx)">`+["M50 112H108","M106 108L150 80","M106 116L150 144","M62 96H98L130 74"].map(d=>P(`d="${d}" fill="none" stroke="#E9B996" stroke-width="12" stroke-linecap="round"`)+P(`d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"`)).join("")+`</g>`+ball(168,86,13,"G")+txt(70,152,"anticorps")+txt(230,164,"cible"),
 rp:()=>shadow(232,156,56)+halo(232,92,80)+`<g filter="url(#fx)"><circle cx="232" cy="92" r="56" fill="url(#gC)"/></g>`+ball(232,96,20)+drug(46,58)+drug(72,98,13)+drug(42,128,11)+P(`class="moa-flow" d="M96 92h62" stroke="#7FE3BE" stroke-width="4" stroke-dasharray="8 6"`)+P(`d="M156 83l12 9-12 9z" fill="#7FE3BE"`)+txt(232,166,"apport"),
 lo:()=>[30,78,126,174,222,270].map((x,i)=>`<g filter="url(#fx)"><rect x="${x-10}" y="${104+i%2*4}" width="44" height="60" rx="20" fill="url(#gC)"/>${ball(x+12,134+i%2*4,9,"G")}</g>`).join("")+[50,105,160,215,268].map((x,i)=>drug(x,i%2?48:74,13)).join("")+txt(160,18,"action sur place")
};
const RED=`stroke="#FF5A4E"`;
const CELL={w:["paroi",`<rect x="52" y="30" width="216" height="112" rx="56" fill="none" ${RED} stroke-width="8"/>`,70,44],
 m:["membrane",`<rect x="62" y="40" width="196" height="92" rx="46" fill="none" ${RED} stroke-width="6"/>`,80,54],
 r:["ribosomes",[[112,72],[136,104],[198,66],[216,100]].map(([x,y])=>ball(x,y,10,"R")+ball(x+4,y-11,7,"R")).join(""),112,72],
 d:["ADN",P(`d="M112 86q16-28 32 0t32 0t32 0M112 86q16 28 32 0t32 0t32 0" fill="none" ${RED} stroke-width="4.5" stroke-linecap="round"`)+[128,160,192].map(x=>P(`d="M${x} 74v24" ${RED} stroke-width="2"`)).join(""),160,86],
 t:["microtubules",[[95,64,225,108],[95,108,225,64],[160,52,160,120]].map(([a,b,c,d])=>P(`d="M${a} ${b}L${c} ${d}" ${RED} stroke-width="6" stroke-linecap="round" stroke-dasharray="1 8"`)).join(""),160,86],
 f:["voie des folates",P(`class="moa-flow" d="M105 86h110" ${RED} stroke-width="3" stroke-dasharray="6 5"`)+[105,160,215].map(x=>ball(x,86,13,"R")).join(""),160,86]};
for(const[k,[label,shape,x,y]]of Object.entries(CELL))S[k]=()=>shadow(160,156,104)+`<rect filter="url(#fx)" x="52" y="30" width="216" height="112" rx="56" fill="url(#gC)"/><rect x="62" y="40" width="196" height="92" rx="46" fill="#3B2440" opacity=".28"/><ellipse cx="135" cy="52" rx="60" ry="10" fill="#fff" opacity=".3"/>`+[[90,100],[235,80],[180,118],[100,66]].map(([a,b])=>ball(a,b,5,"L")).join("")+shape+drug(x,y)+txt(160,171,"cible : "+label);

/* ---------- tableaux ---------- */
const ADR=[["α1 (Gq)","Vaisseaux, iris, col vésical, prostate","Contraction : la tension monte, la pupille se dilate"],["α2 (Gi)","Terminaisons sympathiques, tronc cérébral, pancréas","Frein : moins de noradrénaline et d'insuline"],["β1 (Gs)","Cœur, rein","Fréquence et force augmentent, rénine libérée"],["β2 (Gs)","Bronches, vaisseaux, foie, muscles","Muscle lisse relâché, glycogène dégradé, tremblement"]];
const h=(tag,a={},...k)=>{const e=document.createElement(tag);for(const[n,v]of Object.entries(a))e.setAttribute(n,v);e.append(...k);return e};
const table=(title,head,rows)=>h("details",{class:"cmp"},h("summary",{},title),h("div",{class:"cmp-scroll"},h("table",{},h("tr",{},...head.map(t=>h("th",{},t))),...rows.map(r=>h("tr",r.on?{class:"on"}:{},...r.map(t=>h("td",{},t)))))));

/* inclinaison 3D au doigt ou à la souris */
const tilt=fig=>{const v=fig.querySelector("svg"),still=matchMedia("(prefers-reduced-motion:reduce)");
 v.addEventListener("pointermove",e=>{if(still.matches)return;const r=fig.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;v.style.transform=`perspective(700px) rotateY(${x*14}deg) rotateX(${-y*12}deg) scale(1.04)`});
 for(const n of["pointerleave","pointerup","pointercancel"])v.addEventListener(n,()=>v.style.transform="")};
window.visualSection=(m,classes)=>{const out=[],r=rule(m.name,m.S.i);
 if(r){const[type,target,effect]=r.split("|"),fig=h("figure",{class:"moa"});
  fig.innerHTML=`<svg viewBox="0 0 320 180" role="img">${DEFS}${S[type]()}</svg>`;fig.querySelector("svg").setAttribute("aria-label",target+" : "+effect);
  tilt(fig);fig.append(h("figcaption",{},h("b",{},target),h("span",{},effect)));out.push(h("h3",{},"Où ça agit"),fig)}
 /* comparaison des classes du même système, à partir des mêmes règles */
 const rows=classes.filter(s=>s.G===m.G&&!/^Autres/.test(s.name)).map(s=>{
  const all=s.m.map(x=>rule(x.name,s.i)).filter(Boolean),count={};all.forEach(x=>count[x]=(count[x]||0)+1);
  const top=Object.entries(count).sort((a,b)=>b[1]-a[1])[0];if(!top)return null;
  const mixed=top[1]*2<=all.length&&Object.keys(count).length>1,[,t,e]=top[0].split("|");
  const row=[s.name,mixed?"Selon la molécule":t,mixed?"Ouvrir chaque fiche":e];row.on=s===m.S;return row}).filter(Boolean);
 if(rows.length>1)out.push(table("Tableau : "+m.G.name,["Classe","Cible","Effet"],rows));
 if(/adrénergique|Récepteurs? [αβ]/.test(r))out.push(table("Tableau : les 4 récepteurs adrénergiques",["Récepteur","Où","Effet principal"],ADR));
 return out};
window.visualRule=rule;
})();
