'use strict';
/* ============ Studio vidéo : l'agent IA transforme un sujet ou un script en vidéo pédagogique ============
   1. L'agent écrit le script (ou découpe le script fourni) en scènes : écran + voix off.
   2. Le formateur relit et modifie chaque scène (storyboard).
   3. Aperçu commenté (voix de synthèse), puis fabrication de la vidéo (WebM/MP4) avec sous-titres
      incrustés et, au choix, la voix du formateur enregistrée au micro.
   Fonctionne aussi sans internet : un modèle local rédige le script à partir des fiches métier. */

const ST = { proj: null, sel: 0, play: null, rec: null };
const ST_W = 1280, ST_H = 720, ST_MOTS_S = 2.4;
const ST_C = { navy: '#102A43', navy2: '#1B3A5C', bleu: '#1677FF', bleuT: '#0B5CD1', fond: '#F4F7FB', vert: '#16A36A', orange: '#F59E0B', rouge: '#DC3545', gris: '#5B6B7F', ligne: '#DCE3EC' };
const ST_TYPES = { titre: 'Titre', texte: 'Explication', etapes: 'Étapes', ecran: 'Dans l’application', chiffres: 'Chiffres clés', pause: 'Pause réflexion', quiz: 'Question (QCM)', retenir: 'À retenir', fin: 'Fin' };
const ST_FORMATS = { situation: 'Situation professionnelle à Djibouti', tuto: 'Tutoriel de l’application', metier: 'Portrait métier (partie prenante)', revision: 'Révision express' };
const ST_ACTEURS = ['', 'Responsable de stock', 'Agent de réception (réceptionnaire)', 'Cariste', 'Manutentionnaire', 'Préparateur de commandes', 'Agent d’expédition', 'Transporteur', 'Fournisseur', 'Client'];
const ST_NIVEAUX = ['CAP Opérateur logistique', '2nde BAC PRO Logistique', '1re BAC PRO Logistique', 'Terminale BAC PRO Logistique', 'Formation adulte (agent logistique)'];

/* ---------- Fiches métier du modèle local (sans internet) ---------- */
const ST_SUJETS = {
  circuit: {
    t: 'Le circuit logistique de l’entrepôt', acteur: 'toute l’équipe de l’entrepôt', module: 'Tableau de bord logistique',
    situ: 'Un sac de riz basmati arrive du port de Djibouti. Suivons-le de la commande jusqu’à l’inventaire.',
    docs: ['Bon de commande', 'Bon de réception', 'Bon de préparation', 'Bon de livraison', 'Fiche d’inventaire'],
    etapes: ['Commander : le responsable de stock émet le bon de commande', 'Réceptionner : contrôler, accepter, noter les réserves', 'Stocker : ranger à une adresse précise', 'Préparer : prélever les articles de la commande client', 'Expédier : contrôler et remettre au transporteur', 'Inventorier : compter et analyser les écarts'],
    clics: ['Menu A › Tableau de bord logistique', 'Lire les alertes de stock', 'Ouvrir chaque module dans l’ordre du circuit'],
    chiffres: [['6', 'étapes du circuit'], ['5', 'documents principaux'], ['1', 'stock disponible à jour']],
    question: 'Pourquoi chaque étape du circuit doit-elle produire un document ?',
    qcm: { q: 'Quel document déclenche la préparation ?', c: ['Le bon de réception', 'La commande client', 'La fiche d’inventaire'], r: 1 },
    retenir: ['Chaque étape a un acteur et un document', 'Le document transmis lance l’étape suivante', 'Le stock est juste si chaque mouvement est enregistré'],
    erreurs: ['Oublier d’enregistrer un mouvement', 'Ranger sans adresse', 'Expédier sans contrôle']
  },
  commande: {
    t: 'Passer une commande fournisseur', acteur: 'le responsable de stock', module: 'Tableau de bord logistique',
    situ: 'Le stock de riz basmati passe sous le point de commande : il faut commander avant la rupture.',
    docs: ['Alerte de stock', 'Bon de commande fournisseur'],
    etapes: ['Repérer l’article en alerte sur le tableau de bord', 'Calculer le point de commande : consommation journalière × délai + stock de sécurité', 'Choisir le fournisseur et la quantité à commander', 'Émettre et transmettre le bon de commande'],
    clics: ['Menu A › Tableau de bord logistique', 'Ouvrir l’alerte de l’article', 'Bouton « Nouveau bon de commande »', 'Choisir le fournisseur, saisir les quantités, enregistrer'],
    chiffres: [['20', 'sacs consommés par jour'], ['7', 'jours de délai'], ['180', 'sacs : point de commande (140 + 40 de sécurité)']],
    question: 'Que se passe-t-il si l’on commande après le point de commande ?',
    qcm: { q: 'Le point de commande est égal à…', c: ['Stock maximum − stock actuel', 'Consommation × délai + stock de sécurité', 'Prix × quantité'], r: 1 },
    retenir: ['Surveiller les alertes chaque matin', 'Point de commande = consommation × délai + sécurité', 'Le bon de commande est transmis à la réception'],
    erreurs: ['Oublier le stock de sécurité', 'Commander sans vérifier le délai du fournisseur']
  },
  reception: {
    t: 'La réception des marchandises', acteur: 'l’agent de réception', module: 'Réception des marchandises',
    situ: 'Le camion du fournisseur arrive au quai n°2 avec 262 sacs de riz basmati commandés.',
    docs: ['Bon de commande', 'Bon de livraison du transporteur', 'Bon de réception', 'Fiche de réserves'],
    etapes: ['Comparer le bon de livraison avec le bon de commande', 'Contrôler l’état des colis et compter les quantités', 'Noter des réserves précises en cas d’écart ou de dommage', 'Enregistrer et valider le bon de réception'],
    clics: ['Menu A › Réception des marchandises', 'Bouton « Nouvelle réception », choisir le bon de commande', 'Saisir les quantités reçues et acceptées', 'Valider : le stock physique augmente'],
    chiffres: [['262', 'sacs livrés'], ['11', 'sacs refusés (emballage percé)'], ['251', 'sacs acceptés']],
    question: '262 sacs livrés, 11 percés : quelle quantité acceptez-vous, et que notez-vous ?',
    qcm: { q: 'Quand formuler les réserves ?', c: ['Le lendemain, par téléphone', 'À la livraison, sur le document du transporteur', 'Seulement si le client se plaint'], r: 1 },
    retenir: ['Toujours comparer livraison et commande', 'Réserves précises, datées, signées', 'Seule la quantité acceptée entre en stock'],
    erreurs: ['Signer sans contrôler', 'Écrire « sous réserve de déballage » sans détail']
  },
  stockage: {
    t: 'Stocker et adresser les marchandises', acteur: 'le cariste et le manutentionnaire', module: 'Stockage des marchandises',
    situ: 'Les 251 sacs acceptés attendent au quai : ils doivent rejoindre une adresse de stockage.',
    docs: ['Bon de réception', 'Ordre de transfert', 'Étiquette d’emplacement'],
    etapes: ['Lire l’adresse proposée : allée, travée, niveau', 'Vérifier la charge maximale et l’état de la palette', 'Transporter en sécurité avec l’engin adapté', 'Ranger, puis confirmer le transfert dans l’application'],
    clics: ['Menu A › Stockage des marchandises', 'Choisir l’article et l’emplacement d’arrivée', 'Bouton « Transférer »', 'Contrôler la nouvelle adresse dans la liste'],
    chiffres: [['STK-A-03-2-01', 'zone · allée · travée · niveau · emplacement'], ['1 000', 'kg : charge maximale du niveau'], ['0', 'palette sans adresse']],
    question: 'Pourquoi un emplacement doit-il toujours être étiqueté et enregistré ?',
    qcm: { q: 'Que signifie l’adresse STK-A-03-2-01 ?', c: ['Article 3, lot 2, carton 1', 'Zone stockage, allée A, travée 03, niveau 2, emplacement 01', 'Quai A, camion 3, porte 2'], r: 1 },
    retenir: ['Une marchandise = une adresse', 'Respecter les charges maximales', 'Tout transfert est enregistré'],
    erreurs: ['Ranger « provisoirement » sans enregistrer', 'Dépasser la charge d’un niveau']
  },
  preparation: {
    t: 'Préparer une commande client', acteur: 'le préparateur de commandes', module: 'Préparation de commandes',
    situ: 'Un supermarché de Djibouti-ville commande 40 sacs de riz et 12 cartons d’huile pour demain matin.',
    docs: ['Commande client', 'Bon de préparation (liste de prélèvement)'],
    etapes: ['Lire le bon de préparation trié par emplacement', 'Prélever chaque ligne en contrôlant référence et quantité', 'Signaler tout manque immédiatement', 'Valider la préparation : le stock réservé est sorti'],
    clics: ['Menu A › Préparation de commandes', 'Créer la commande client ou l’ouvrir', 'Lancer la liste de préparation', 'Cocher les lignes prélevées puis valider'],
    chiffres: [['27', 'lignes préparées par heure'], ['2', 'commandes du jour'], ['0', 'erreur de prélèvement visée']],
    question: 'Stock physique 100, réservé 40 : combien pouvez-vous promettre à un nouveau client ?',
    qcm: { q: 'Stock disponible = …', c: ['Stock physique + réservé', 'Stock physique − stock réservé', 'Stock commandé'], r: 1 },
    retenir: ['Suivre l’ordre des emplacements', 'Contrôler référence et quantité à chaque ligne', 'Disponible = physique − réservé'],
    erreurs: ['Prélever le mauvais conditionnement', 'Valider avant d’avoir tout prélevé']
  },
  expedition: {
    t: 'Expédier une commande', acteur: 'l’agent d’expédition', module: 'Expédition des marchandises',
    situ: 'La commande préparée doit partir avec le transporteur à 7 h vers Balbala.',
    docs: ['Bon de préparation validé', 'Bon de livraison', 'Lettre de voiture'],
    etapes: ['Contrôler les colis : nombre, état, étiquettes', 'Choisir le transporteur et le véhicule', 'Éditer le bon de livraison', 'Faire signer le chauffeur et classer le document'],
    clics: ['Menu A › Expédition des marchandises', 'Choisir la préparation validée', 'Sélectionner le transporteur et le chauffeur', 'Éditer et imprimer le bon de livraison'],
    chiffres: [['7 h', 'heure de départ'], ['2', 'exemplaires du bon de livraison'], ['100 %', 'des colis contrôlés']],
    question: 'Pourquoi contrôler une dernière fois avant le départ du camion ?',
    qcm: { q: 'Qui signe le bon de livraison au départ ?', c: ['Le chauffeur du transporteur', 'Le fournisseur', 'Le cariste'], r: 0 },
    retenir: ['Contrôle avant départ obligatoire', 'Le bon de livraison accompagne la marchandise', 'Signature = transfert de responsabilité'],
    erreurs: ['Charger sans compter les colis', 'Oublier la signature du chauffeur']
  },
  inventaire: {
    t: 'Réaliser un inventaire', acteur: 'le responsable de stock et les compteurs', module: 'Inventaire des stocks',
    situ: 'Fin de mois : l’entrepôt compte ses stocks pour vérifier que l’application dit vrai.',
    docs: ['Fiche de comptage', 'État des écarts', 'Procès-verbal d’inventaire'],
    etapes: ['Lancer l’inventaire et figer les mouvements', 'Compter à l’aveugle, emplacement par emplacement', 'Comparer le compté et le théorique', 'Analyser les écarts, puis valider'],
    clics: ['Menu A › Inventaire des stocks', 'Bouton « Lancer un inventaire »', 'Saisir les quantités comptées', 'Valider : le stock est corrigé'],
    chiffres: [['−2', 'sacs d’écart'], ['98,5 %', 'taux de fiabilité'], ['1', 'cause à rechercher']],
    question: 'Un écart de −2 sacs apparaît : quelles causes possibles cherchez-vous ?',
    qcm: { q: 'Compter « à l’aveugle » signifie…', c: ['Compter sans connaître la quantité théorique', 'Compter la nuit', 'Compter seulement les gros articles'], r: 0 },
    retenir: ['Comptage à l’aveugle', 'Écart = compté − théorique', 'Toujours chercher la cause d’un écart'],
    erreurs: ['Corriger le stock sans analyser', 'Compter pendant que des mouvements ont lieu']
  },
  securite: {
    t: 'La sécurité du cariste', acteur: 'le cariste', module: 'Caristes',
    situ: 'Avant de prendre le chariot frontal, le cariste vérifie son engin et son autorisation de conduite.',
    docs: ['Autorisation de conduite (CACES)', 'Fiche de contrôle de l’engin'],
    etapes: ['Vérifier son autorisation et sa validité', 'Faire le tour de l’engin : fourches, freins, klaxon, batterie', 'Circuler fourches basses, à vitesse réduite', 'Garer l’engin, fourches au sol, clé retirée'],
    clics: ['Menu B › Caristes', 'Vérifier l’autorisation et la date de validité', 'Consulter les missions de déplacement'],
    chiffres: [['10', 'km/h maximum dans l’entrepôt'], ['15', 'cm : hauteur des fourches en circulation'], ['0', 'passager sur l’engin']],
    question: 'Quelles vérifications faites-vous avant de démarrer le chariot ?',
    qcm: { q: 'En circulation, les fourches sont…', c: ['Levées à 1 mètre', 'Basses, à environ 15 cm du sol', 'Inclinées vers l’avant'], r: 1 },
    retenir: ['Autorisation à jour', 'Contrôle de l’engin avant usage', 'Fourches basses et vitesse réduite'],
    erreurs: ['Transporter un collègue', 'Circuler charge haute']
  }
};
const ST_SUJ_LISTE = [['circuit', 'Le circuit logistique complet'], ['commande', 'Commande fournisseur et point de commande'], ['reception', 'Réception des marchandises'], ['stockage', 'Stockage et adressage'], ['preparation', 'Préparation de commandes'], ['expedition', 'Expédition'], ['inventaire', 'Inventaire'], ['securite', 'Sécurité du cariste'], ['libre', 'Autre sujet (à préciser)']];

/* ---------- Outils ---------- */
const stMots = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const stAuto = sc => Math.max(sc.type === 'titre' || sc.type === 'fin' ? 4 : 5, Math.round(stMots(sc.voix) / ST_MOTS_S + 1.5));
const stDur = sc => Math.max(2, +sc.duree || stAuto(sc));
const stTotal = p => p.scenes.reduce((s, x) => s + stDur(x), 0);
const stMin = s => `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, '0')} s`;
const stSlug = s => String(s || 'video').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60);
const stCle = () => 'csfop_studio_' + (CU ? CU.login : '');
function stLire() { try { return JSON.parse(localStorage.getItem(stCle()) || '[]'); } catch (e) { return []; } }
function stEcrire(l) { try { localStorage.setItem(stCle(), JSON.stringify(l.slice(0, 30))); return true; } catch (e) { toast('Espace de stockage plein : supprimez d’anciens scripts.', 'e'); return false; } }
function stNorm(o) {
  const sc = (Array.isArray(o.scenes) ? o.scenes : []).map(s => ({
    type: ST_TYPES[s.type] ? s.type : 'texte', titre: String(s.titre || '').slice(0, 140),
    points: (Array.isArray(s.points) ? s.points : String(s.points || '').split('\n')).map(x => String(x).trim()).filter(Boolean).slice(0, 6),
    voix: String(s.voix || '').trim(), r: Number.isInteger(+s.r) ? +s.r : 0, duree: +s.duree > 0 ? Math.min(60, +s.duree) : 0
  })).filter(s => s.titre || s.voix || s.points.length);
  return { id: o.id || 'v' + Date.now(), titre: String(o.titre || 'Vidéo pédagogique').slice(0, 120), public: String(o.public || ''), objectif: String(o.objectif || ''), scenes: sc, ts: o.ts || new Date().toISOString(), source: o.source || '' };
}
function stPhrases(t) { return String(t || '').replace(/\s+/g, ' ').match(/[^.!?;:]+[.!?;:]*/g)?.map(s => s.trim()).filter(Boolean) || []; }
/* Découpe la voix off en sous-titres de 12 mots environ, avec leur part de durée */
function stSousTitres(voix) {
  const out = [];
  for (const ph of stPhrases(voix)) { const m = ph.split(' '); for (let i = 0; i < m.length; i += 12) { const bout = m.slice(i, i + 12); if (m.length - i - 12 > 0 && m.length - i - 12 < 4) { out.push(m.slice(i).join(' ')); break; } out.push(bout.join(' ')); } }
  const tot = out.reduce((s, x) => s + x.length, 0) || 1; let acc = 0;
  return out.map(t => { const a = acc / tot; acc += t.length; return { t, a, b: acc / tot }; });
}

/* ---------- Modèle local : rédige un script sans internet ---------- */
function stLocal(v) {
  const K = ST_SUJETS[v.sujet] || null, min = +v.duree || 2, act = v.acteur || '';
  if (!K) {
    const th = v.plus || 'Sujet à préciser';
    return stNorm({ titre: th, public: v.niveau, source: 'modèle local', scenes: [
      { type: 'titre', titre: th, points: [v.niveau, 'CSFOP-TL · Balbala'], voix: `Bienvenue. Dans cette vidéo, nous allons étudier : ${th}.` },
      { type: 'texte', titre: 'Situation professionnelle', points: ['Décrivez ici la situation', 'Lieu, acteur, problème à résoudre'], voix: 'Complétez cette scène : présentez la situation professionnelle, le lieu et la personne concernée.' },
      { type: 'etapes', titre: 'Les étapes', points: ['Étape 1', 'Étape 2', 'Étape 3'], voix: 'Remplacez ces étapes par la méthode à suivre, dans l’ordre.' },
      { type: 'pause', titre: 'Question à poser au groupe', points: [], voix: 'Pause réflexion. Arrêtez la vidéo et échangez avec le groupe.' },
      { type: 'retenir', titre: 'À retenir', points: ['Idée clé 1', 'Idée clé 2', 'Idée clé 3'], voix: 'Voici l’essentiel à retenir.' },
      { type: 'fin', titre: 'À vous de jouer', points: ['Réalisez l’opération en mode Simulation'], voix: 'À vous de jouer : réalisez l’opération dans l’application, en mode simulation.' }] });
  }
  const qui = act || K.acteur, S = [];
  S.push({ type: 'titre', titre: K.t, points: [v.niveau, v.format === 'metier' && act ? 'Métier : ' + act : 'CSFOP-TL · Balbala, Djibouti'], voix: `Bienvenue au CSFOP-TL. Dans cette vidéo : ${K.t.toLowerCase()}. Objectif : savoir réaliser cette opération sans erreur, comme ${qui} dans un entrepôt de Djibouti.` });
  if (v.format === 'tuto') S.push({ type: 'ecran', titre: K.module, points: K.clics, voix: `Ouvrons CSFOP-TL STOCK. ${K.clics.map((c, i) => (i ? 'Ensuite, ' : 'D’abord, ') + c.replace(/›/g, ', puis').replace(/«\s*|\s*»/g, '') + '.').join(' ')}` });
  if (v.format !== 'revision') S.push({ type: 'texte', titre: 'Situation professionnelle', points: stPhrases(K.situ).slice(0, 2).concat([`Acteur : ${qui}`]), voix: `${K.situ} C’est ${qui} qui intervient.` });
  if (v.format === 'metier') S.push({ type: 'etapes', titre: 'Je reçois, je produis, je transmets', points: [`Je reçois : ${K.docs[0]}`, `Je produis : ${K.docs[K.docs.length - 1]}`, 'Je transmets à l’étape suivante du circuit'], voix: `Dans ce métier, je reçois ${K.docs[0].toLowerCase()}. Je produis ${K.docs[K.docs.length - 1].toLowerCase()}. Puis je transmets l’information à l’étape suivante.` });
  if (min >= 2 && v.format !== 'revision') S.push({ type: 'texte', titre: 'Les documents utilisés', points: K.docs, voix: `Les documents utilisés sont : ${K.docs.join(', ').toLowerCase()}.` });
  if (v.format !== 'revision') { const n = min <= 1 ? K.etapes.length : Math.ceil(K.etapes.length / 2); for (let i = 0; i < K.etapes.length; i += n) S.push({ type: 'etapes', titre: i ? 'La méthode (suite)' : 'La méthode, étape par étape', points: K.etapes.slice(i, i + n), voix: K.etapes.slice(i, i + n).map(e => e + '.').join(' ') }); }
  if (v.format !== 'tuto' && min >= 2) S.push({ type: 'ecran', titre: K.module, points: K.clics, voix: `Dans l’application : ${K.clics.join(', ').replace(/›/g, 'puis').replace(/«\s*|\s*»/g, '')}.` });
  S.push({ type: 'chiffres', titre: 'Les chiffres clés', points: K.chiffres.map(c => c.join(' | ')), voix: K.chiffres.map(([a, b]) => `${a} : ${b}.`).join(' ') });
  if (min >= 2) S.push({ type: 'pause', titre: K.question, points: [], voix: `Pause réflexion. ${K.question} Arrêtez la vidéo et discutez-en avant de continuer.` });
  if (min >= 3 && K.erreurs) S.push({ type: 'texte', titre: 'Les erreurs à éviter', points: K.erreurs, voix: `Attention aux erreurs fréquentes : ${K.erreurs.join(' ; ').toLowerCase()}.` });
  if (min >= 2 || v.format === 'revision') S.push({ type: 'quiz', titre: K.qcm.q, points: K.qcm.c, r: K.qcm.r, voix: `Question : ${K.qcm.q} Réfléchissez… La bonne réponse est : ${K.qcm.c[K.qcm.r]}.` });
  S.push({ type: 'retenir', titre: 'À retenir', points: K.retenir, voix: `À retenir : ${K.retenir.join('. ')}.` });
  S.push({ type: 'fin', titre: 'À vous de jouer', points: ['Réalisez l’opération en mode Simulation', 'L’agent IA de suivi commente chaque action'], voix: 'À vous de jouer : réalisez cette opération dans CSFOP-TL STOCK, en mode simulation. L’agent IA de suivi vous accompagne.' });
  const p = stNorm({ titre: K.t, public: v.niveau, objectif: 'Réaliser : ' + K.t.toLowerCase(), scenes: S, source: 'modèle local' });
  // ajuste le rythme à la durée demandée
  const f = (min * 60) / stTotal(p); if (f > 1.15 || f < 0.85) p.scenes.forEach(s => s.duree = Math.max(4, Math.min(25, Math.round(stDur(s) * Math.max(0.7, Math.min(1.8, f))))));
  return p;
}

/* ---------- Découpe locale d'un script fourni ---------- */
function stDecouper(txt, titre) {
  const L = String(txt || '').replace(/\r/g, '').split('\n'), blocs = []; let cur = null;
  const neuf = t => { cur = { titre: t || '', ecran: [], voix: [] }; blocs.push(cur); };
  for (let l of L) {
    l = l.trim(); if (!l) { if (cur && (cur.voix.length || cur.ecran.length)) cur = null; continue; }
    const h = l.match(/^(?:#+\s*|(?:sc[eè]ne|plan|s[eé]quence|partie)\s*\d*\s*[:.\-–—]?\s*)(.*)$/i);
    if (h && (/^#/.test(l) || /^(sc[eè]ne|plan|s[eé]quence|partie)\b/i.test(l))) { neuf(h[1].replace(/\*/g, '').trim()); continue; }
    if (!cur) neuf('');
    const e = l.match(/^(?:[ÉE]CRAN|IMAGE|VISUEL|TEXTE [ÀA] L.[ÉE]CRAN|INCRUSTATION)\s*:\s*(.*)$/i), vx = l.match(/^(?:VOIX(?: OFF)?|NARRATEUR|COMMENTAIRE|VO)\s*:\s*(.*)$/i);
    if (e) cur.ecran.push(e[1]); else if (vx) cur.voix.push(vx[1]); else if (/^[-•*]\s+/.test(l)) cur.ecran.push(l.replace(/^[-•*]\s+/, '')); else cur.voix.push(l);
  }
  const court = s => { const m = s.replace(/[.;:!?]+$/, '').split(/\s+/); return m.length > 9 ? m.slice(0, 9).join(' ') + '…' : m.join(' '); };
  const S = blocs.filter(b => b.voix.length || b.ecran.length).map(b => {
    const voix = b.voix.join(' '), low = (b.titre + ' ' + voix).toLowerCase();
    const type = /pause|réflexion|reflexion/.test(low) ? 'pause' : /retenir|résumé|synthèse/.test(low) ? 'retenir' : /application|cliquez|menu|bouton/.test(low) ? 'ecran' : /étape|d'abord|ensuite|puis/.test(low) ? 'etapes' : 'texte';
    const points = (b.ecran.length ? b.ecran : stPhrases(voix).slice(0, 4).map(court)).slice(0, 5);
    const sans = voix.replace(/^(pause( de)? r[ée]flexion|[àa] retenir)\s*[:.\-–—]?\s*/i, '');
    if (type === 'pause') return { type, titre: b.titre && !/^pause/i.test(b.titre) ? b.titre : (sans || 'Question au groupe'), points: [], voix: /^pause/i.test(voix) ? voix : 'Pause réflexion. ' + voix };
    if (type === 'retenir' && !b.ecran.length && stPhrases(sans).length < 2 && sans.includes(',')) return { type, titre: 'À retenir', points: sans.replace(/[.]$/, '').split(/\s*,\s*/).map(x => x.charAt(0).toUpperCase() + x.slice(1)), voix };
    return { type, titre: b.titre || court(stPhrases(voix)[0] || 'Scène'), points, voix };
  });
  const t = titre || (S[0] && S[0].titre) || 'Vidéo pédagogique';
  S.unshift({ type: 'titre', titre: t, points: ['CSFOP-TL · Balbala, Djibouti'], voix: `Bienvenue. Cette vidéo présente : ${t}.` });
  S.push({ type: 'fin', titre: 'Merci de votre attention', points: ['Mettez en pratique dans CSFOP-TL STOCK'], voix: 'Merci. Mettez maintenant en pratique dans l’application, en mode simulation.' });
  return stNorm({ titre: t, scenes: S, source: 'script fourni (découpe locale)' });
}

/* ---------- Agent IA (Claude) ---------- */
function stConsignes(minutes) {
  const mods = (typeof MODULES !== 'undefined' ? MODULES.flatMap(g => g.items.map(i => i[1])) : []).join(', ');
  return `Réponds UNIQUEMENT par un objet JSON valide, sans texte avant ou après, sans balise de code. Format :
{"titre":"…","public":"…","objectif":"…","scenes":[{"type":"…","titre":"…","points":["…"],"voix":"…","r":0}]}
Types de scène autorisés : titre, texte, etapes, ecran, chiffres, pause, quiz, retenir, fin.
- "points" : 2 à 5 éléments courts (9 mots maximum chacun) affichés à l'écran.
- "voix" : texte lu en voix off, phrases simples et courtes, vouvoiement, ton de formateur bienveillant.
- type "ecran" : "titre" = nom exact d'un module de l'application CSFOP-TL STOCK (${mods}) et "points" = actions de clic successives.
- type "chiffres" : chaque point au format "valeur | libellé", calculs justes, montants en FDJ.
- type "pause" : "titre" = la question posée au groupe, "points" vide.
- type "quiz" : "titre" = la question, "points" = 3 propositions, "r" = index (0, 1 ou 2) de la bonne réponse ; la voix lit la question puis donne la réponse.
- Commencer par une scène "titre", inclure au moins une "pause", finir par "retenir" puis "fin".
- Durée totale visée : ${minutes} minute(s), soit environ ${Math.round(minutes * 60 * ST_MOTS_S)} mots de voix off au total et ${Math.max(5, Math.round(minutes * 3.5))} scènes.
- Contexte : entrepôt du CSFOP-TL à Balbala (Djibouti), port de Djibouti, monnaie FDJ, pratiques professionnelles exactes.`;
}
function stJSON(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b <= a) throw new Error('Réponse illisible'); return JSON.parse(t.slice(a, b + 1)); }
async function stIA(prompt, etat) {
  let n = 0;
  const r = await SAMPLE(prompt, { modelTier: 'default', cache: false, onText: ({ text }) => { const k = (text.match(/"type"\s*:/g) || []).length; if (k !== n) { n = k; etat(`L’agent a rédigé ${k} scène(s)…`); } } });
  if (r.truncated) toast('Réponse tronquée : réduisez la durée demandée.', 'w');
  return stJSON(r.text || '');
}

/* ---------- Dessin d'une scène sur le canevas 1280 × 720 ---------- */
const ST_LOGO = new Image(); ST_LOGO.src = 'img/logo.png';
const stClamp = x => Math.max(0, Math.min(1, x));
function stLignes(ctx, txt, maxW) {
  const out = []; let l = '';
  for (const m of String(txt).split(/\s+/)) { const e = l ? l + ' ' + m : m; if (ctx.measureText(e).width > maxW && l) { out.push(l); l = m; } else l = e; }
  if (l) out.push(l); return out;
}
function stTexte(ctx, txt, x, y, maxW, lh, max = 9) { let L = stLignes(ctx, txt, maxW); if (L.length > max) { L = L.slice(0, max); L[max - 1] += '…'; } L.forEach((l, i) => ctx.fillText(l, x, y + i * lh)); return L.length * lh; }
function stRond(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function stPolice(ctx, poids, taille, titre) { ctx.font = `${poids} ${taille}px ${titre ? '"Inter Tight",' : ''}Inter, "Segoe UI", Arial, sans-serif`; }

function stDessiner(ctx, p, i, t, opt = {}) {
  const sc = p.scenes[i]; if (!sc) return;
  const fonce = ['titre', 'fin'].includes(sc.type), fondT = { pause: ST_C.orange, retenir: '#EAF7F0' }[sc.type];
  ctx.save(); ctx.clearRect(0, 0, ST_W, ST_H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  // fond
  if (fonce) { const g = ctx.createLinearGradient(0, 0, ST_W, ST_H); g.addColorStop(0, ST_C.navy); g.addColorStop(1, ST_C.navy2); ctx.fillStyle = g; }
  else ctx.fillStyle = fondT || ST_C.fond;
  ctx.fillRect(0, 0, ST_W, ST_H);
  const ap = k => stClamp((t - k) / 0.08), cl = fonce || sc.type === 'pause' ? '#fff' : ST_C.navy;
  // bandeau haut
  if (!fonce) { ctx.globalAlpha = 1; if (ST_LOGO.complete && ST_LOGO.naturalWidth) ctx.drawImage(ST_LOGO, 48, 26, 40, 40); stPolice(ctx, 700, 18, true); ctx.fillStyle = sc.type === 'pause' ? '#fff' : ST_C.navy; ctx.fillText('CSFOP-TL STOCK', 100, 52); stPolice(ctx, 500, 16); ctx.fillStyle = sc.type === 'pause' ? 'rgba(255,255,255,.85)' : ST_C.gris; ctx.textAlign = 'right'; ctx.fillText(p.titre.slice(0, 70), ST_W - 48, 52); ctx.textAlign = 'left'; }
  const zoneBas = opt.st !== false ? 600 : 668;
  if (sc.type === 'titre' || sc.type === 'fin') {
    ctx.globalAlpha = ap(0); if (ST_LOGO.complete && ST_LOGO.naturalWidth) ctx.drawImage(ST_LOGO, 96, 120, 110, 110);
    stPolice(ctx, 600, 22); ctx.fillStyle = '#9CC3F5'; ctx.fillText(sc.type === 'titre' ? 'VIDÉO PÉDAGOGIQUE · CSFOP-TL STOCK' : 'FIN DE LA CAPSULE', 96, 290);
    ctx.globalAlpha = ap(0.05); stPolice(ctx, 800, 64, true); ctx.fillStyle = '#fff'; const h = stTexte(ctx, sc.titre, 96, 370, 1050, 74, 3);
    ctx.globalAlpha = ap(0.15); stPolice(ctx, 500, 26); ctx.fillStyle = '#CFE0F5'; sc.points.slice(0, 3).forEach((x, k) => ctx.fillText(x, 96, 370 + h + 16 + k * 38));
  } else {
    // titre de la scène
    const tag = { texte: '', etapes: 'MÉTHODE', ecran: 'DANS L’APPLICATION', chiffres: 'CHIFFRES CLÉS', pause: 'PAUSE RÉFLEXION', quiz: 'QUESTION', retenir: 'À RETENIR' }[sc.type];
    ctx.globalAlpha = ap(0); let y = 128;
    if (tag) { stPolice(ctx, 800, 18); ctx.fillStyle = sc.type === 'pause' ? '#fff' : sc.type === 'retenir' ? '#0B6B44' : ST_C.bleuT; ctx.fillText(tag, 64, y); y += 46; }
    stPolice(ctx, 800, sc.type === 'pause' || sc.type === 'quiz' ? 44 : 46, true); ctx.fillStyle = cl;
    y += stTexte(ctx, sc.titre, 64, y, sc.type === 'ecran' ? 1150 : 1150, 54, sc.type === 'pause' ? 4 : 2) + 18;
    const n = sc.points.length || 1, pas = 0.55 / n;
    if (sc.type === 'ecran') {
      // maquette de l'application
      const X = 64, Y = y, W = ST_W - 128, H = zoneBas - y - 20;
      ctx.globalAlpha = ap(0.05); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(16,42,67,.18)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; stRond(ctx, X, Y, W, H, 16); ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.save(); stRond(ctx, X, Y, W, H, 16); ctx.clip(); ctx.fillStyle = ST_C.navy; ctx.fillRect(X, Y, 230, H);
      stPolice(ctx, 700, 15); ctx.fillStyle = '#fff'; ctx.fillText('CSFOP-TL STOCK', X + 22, Y + 34);
      for (let k = 0; k < 7; k++) { const on = k === 2; ctx.fillStyle = on ? ST_C.bleu : 'rgba(255,255,255,.14)'; stRond(ctx, X + 14, Y + 58 + k * 38, 202, 28, 7); ctx.fill(); if (on) { stPolice(ctx, 600, 13); ctx.fillStyle = '#fff'; ctx.fillText(sc.titre.slice(0, 26), X + 26, Y + 77 + k * 38); } }
      ctx.restore();
      stPolice(ctx, 800, 22, true); ctx.fillStyle = ST_C.navy; ctx.fillText(sc.titre.slice(0, 48), X + 262, Y + 44);
      let yy = Y + 78; const cur = Math.min(n - 1, Math.floor(stClamp((t - 0.1) / 0.6) * n));
      sc.points.forEach((pt, k) => {
        ctx.globalAlpha = ap(0.1 + k * pas); const on = k === cur;
        ctx.fillStyle = on ? '#EAF2FF' : '#F7F9FC'; stRond(ctx, X + 262, yy, W - 300, 44, 10); ctx.fill();
        if (on) { ctx.strokeStyle = ST_C.bleu; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.fillStyle = ST_C.bleu; ctx.beginPath(); ctx.arc(X + 290, yy + 22, 14, 0, 7); ctx.fill(); stPolice(ctx, 700, 15); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(k + 1, X + 290, yy + 27); ctx.textAlign = 'left';
        stPolice(ctx, 500, 19); ctx.fillStyle = ST_C.navy; ctx.fillText(stLignes(ctx, pt, W - 380)[0] || '', X + 318, yy + 29);
        if (on) { const cx = X + W - 70, cy = yy + 30; ctx.fillStyle = ST_C.navy; ctx.beginPath(); ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 13, cy - 2); ctx.lineTo(cx + 5, cy - 2); ctx.lineTo(cx + 9, cy + 8); ctx.lineTo(cx + 5, cy + 9); ctx.lineTo(cx + 1, cy); ctx.lineTo(cx - 5, cy + 5); ctx.closePath(); ctx.fill(); }
        yy += 54;
      });
    } else if (sc.type === 'chiffres') {
      const w = (ST_W - 128 - (n - 1) * 24) / n;
      sc.points.forEach((pt, k) => {
        const [a, ...b] = pt.includes('|') ? pt.split('|') : pt.split(/\s(.+)/); ctx.globalAlpha = ap(0.08 + k * pas);
        const x = 64 + k * (w + 24); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(16,42,67,.12)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; stRond(ctx, x, y + 10, w, 250, 18); ctx.fill(); ctx.shadowColor = 'transparent';
        stPolice(ctx, 800, n > 3 ? 54 : 72, true); ctx.fillStyle = ST_C.bleuT; ctx.fillText(String(a).trim().slice(0, 10), x + 28, y + 120);
        stPolice(ctx, 500, 22); ctx.fillStyle = ST_C.navy; stTexte(ctx, b.join(' ').trim(), x + 28, y + 168, w - 56, 30, 3);
      });
    } else if (sc.type === 'quiz') {
      const rev = t > 0.68;
      sc.points.slice(0, 4).forEach((pt, k) => {
        ctx.globalAlpha = ap(0.08 + k * 0.1); const bon = rev && k === sc.r, yy = y + k * 76;
        ctx.fillStyle = bon ? '#E3F6EC' : '#fff'; stRond(ctx, 64, yy, ST_W - 128, 62, 14); ctx.fill(); ctx.strokeStyle = bon ? ST_C.vert : ST_C.ligne; ctx.lineWidth = bon ? 3 : 1.5; ctx.stroke();
        ctx.fillStyle = bon ? ST_C.vert : ST_C.navy; ctx.beginPath(); ctx.arc(104, yy + 31, 19, 0, 7); ctx.fill(); stPolice(ctx, 800, 18); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('ABCD'[k], 104, yy + 37); ctx.textAlign = 'left';
        stPolice(ctx, bon ? 700 : 500, 23); ctx.fillStyle = ST_C.navy; ctx.fillText(stLignes(ctx, pt, ST_W - 260)[0] || '', 140, yy + 39);
        if (bon) { stPolice(ctx, 800, 22); ctx.fillStyle = ST_C.vert; ctx.textAlign = 'right'; ctx.fillText('✓ Bonne réponse', ST_W - 92, yy + 39); ctx.textAlign = 'left'; }
      });
    } else if (sc.type === 'pause') {
      ctx.globalAlpha = ap(0.2); stPolice(ctx, 600, 26); ctx.fillStyle = '#fff';
      const yy = Math.min(zoneBas - 40, y + 40); ctx.fillRect(64, yy - 22, 8, 26); ctx.fillRect(78, yy - 22, 8, 26); ctx.fillText('Arrêtez la vidéo : échangez en groupe, puis reprenez.', 104, yy);
    } else {
      const num = sc.type === 'etapes', ret = sc.type === 'retenir'; let yy = y + 6;
      sc.points.forEach((pt, k) => {
        ctx.globalAlpha = ap(0.08 + k * pas); stPolice(ctx, 500, 28); const L = stLignes(ctx, pt, ST_W - 230).slice(0, 2);
        const h = 30 + L.length * 36;
        ctx.fillStyle = '#fff'; stRond(ctx, 64, yy, ST_W - 128, h, 14); ctx.fill();
        ctx.fillStyle = ret ? ST_C.vert : num ? ST_C.bleu : ST_C.navy; ctx.beginPath(); ctx.arc(110, yy + h / 2, 20, 0, 7); ctx.fill();
        stPolice(ctx, 800, 19); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(ret ? '✓' : num ? k + 1 : '•', 110, yy + h / 2 + 7); ctx.textAlign = 'left';
        stPolice(ctx, 500, 28); ctx.fillStyle = ST_C.navy; L.forEach((l, j) => ctx.fillText(l, 150, yy + 42 + j * 36));
        yy += h + 14; if (yy > zoneBas - 40) return;
      });
    }
  }
  ctx.globalAlpha = 1;
  // sous-titres incrustés
  if (opt.st !== false && sc.voix) {
    const s = stSousTitres(sc.voix).find(x => t >= x.a && t < x.b) || null;
    if (s) { stPolice(ctx, 600, 27); const L = stLignes(ctx, s.t, ST_W - 220).slice(0, 2), h = 22 + L.length * 36, w = Math.max(...L.map(l => ctx.measureText(l).width)) + 48;
      ctx.fillStyle = 'rgba(10,22,38,.86)'; stRond(ctx, (ST_W - w) / 2, 690 - h - 14, w, h, 12); ctx.fill(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; L.forEach((l, j) => ctx.fillText(l, ST_W / 2, 690 - h + 18 + j * 36)); ctx.textAlign = 'left'; }
  }
  // progression
  const tot = stTotal(p), avant = p.scenes.slice(0, i).reduce((a, x) => a + stDur(x), 0), pr = (avant + t * stDur(sc)) / tot;
  ctx.fillStyle = fonce ? 'rgba(255,255,255,.15)' : 'rgba(16,42,67,.08)'; ctx.fillRect(0, ST_H - 6, ST_W, 6); ctx.fillStyle = sc.type === 'pause' ? ST_C.navy : ST_C.bleu; ctx.fillRect(0, ST_H - 6, ST_W * pr, 6);
  stPolice(ctx, 600, 14); ctx.fillStyle = fonce || sc.type === 'pause' ? 'rgba(255,255,255,.75)' : ST_C.gris; ctx.textAlign = 'right'; ctx.fillText(`${i + 1} / ${p.scenes.length}`, ST_W - 24, ST_H - 18); ctx.textAlign = 'left';
  ctx.restore();
}

/* ---------- Vues : onglets de la page Vidéos pédagogiques ---------- */
const VID_ONGLETS = () => [['capsules', `Capsules (${VIDEOS.length})`], ['agent', 'Agent IA — créer une vidéo'], ['mes', `Mes scripts vidéo (${stLire().length})`]];
const vidOnglets = cur => `<div id="vdT">${tabs(VID_ONGLETS(), cur)}</div>`;
const _vidCapsules = VIEWS.videos;
VIEWS.videos = () => {
  stStop();
  const cur = VID_ONGLETS().some(o => o[0] === SUB.videos) ? SUB.videos : 'capsules';
  if (cur === 'capsules') { _vidCapsules(); const h = $('main .head') || $('main').firstElementChild; h.insertAdjacentHTML('afterend', vidOnglets('capsules')); }
  else {
    $('main').innerHTML = head('Vidéos pédagogiques', 'L’agent IA vous aide à créer vos propres vidéos : il écrit le script (ou découpe le vôtre) en scènes avec texte à l’écran et voix off, puis fabrique la vidéo, sous-titres compris.') + vidOnglets(cur) + '<div id="vdB"></div>';
    if (cur === 'agent') stAgent($('#vdB')); else stMes($('#vdB'));
  }
  bindTabs($('#vdT'), k => { SUB.videos = k; VIEWS.videos(); });
};

function stAgent(b) {
  const ia = !!SAMPLE;
  b.innerHTML = `<div class="card stagent"><div class="stag-h"><span class="stag-ic">${ic('play')}</span><div><h3>Agent IA vidéo</h3><p class="mut">${ia ? 'L’agent IA (Claude) rédige le script scène par scène, adapté au BAC PRO Logistique et au contexte de Djibouti.' : 'Sans connexion à l’IA, le <b>modèle local</b> rédige le script à partir des fiches métier de l’application. Tout reste modifiable.'}</p></div>
      <span class="tag ${ia ? 'ok' : 'w'} right">${ia ? 'IA connectée' : 'Modèle local (hors ligne)'}</span></div>
    <div class="mode stmode" role="radiogroup" aria-label="Point de départ"><button type="button" class="on" data-stm="sujet" role="radio" aria-checked="true">L’agent écrit le script</button><button type="button" data-stm="script" role="radio" aria-checked="false">J’ai déjà mon script</button></div>
    <form id="stF">
      <div id="stSujet"><div class="f"><label>Sujet<select name="sujet">${opts(ST_SUJ_LISTE, 'reception', null)}</select></label>
        <label>Format<select name="format">${opts(Object.entries(ST_FORMATS), 'situation', null)}</select></label>
        <label>Partie prenante mise en avant<select name="acteur">${opts(ST_ACTEURS.map(a => [a, a || '— Aucune en particulier —']), '', null)}</select></label></div>
        <label>Précisions pour l’agent (facultatif)<textarea name="plus" rows="2" placeholder="Ex. : insister sur les réserves à la livraison ; montrer le calcul du stock disponible ; sujet libre : l’emballage des produits frais…"></textarea></label></div>
      <div id="stScript" hidden><label>Titre de la vidéo<input name="titreS" placeholder="Ex. : La réception d’un conteneur au port de Djibouti"></label>
        <label>Votre script<textarea name="script" rows="9" placeholder="Collez votre script. L’agent le découpe en scènes.&#10;Astuce : « Scène 1 : … », « ÉCRAN : … » et « VOIX OFF : … » sont reconnus.&#10;&#10;Scène 1 : Accueil du camion&#10;ÉCRAN : Quai n°2 – 262 sacs de riz&#10;VOIX OFF : Le camion arrive au quai n°2…"></textarea></label>
        <div class="row" style="gap:8px"><label class="btn s stimp">${ic('download')}Importer un fichier texte (.txt, .md)<input type="file" accept=".txt,.md,text/plain" id="stFic"></label><span class="mut" id="stFicN"></span></div></div>
      <div class="f"><label>Public<select name="niveau">${opts(ST_NIVEAUX, 'Terminale BAC PRO Logistique', null)}</select></label>
        <label>Durée visée<select name="duree">${opts([['1', '1 minute'], ['2', '2 minutes'], ['3', '3 minutes'], ['5', '5 minutes']], '2', null)}</select></label></div>
      <div class="foot"><span class="mut" id="stEtat" role="status"></span><button class="btn p" id="stGo">${ic('play')}Créer le script vidéo</button></div>
    </form></div><div id="stEd"></div>`;
  let mode = 'sujet';
  $$('[data-stm]', b).forEach(x => x.onclick = () => { mode = x.dataset.stm; $$('[data-stm]', b).forEach(y => { y.classList.toggle('on', y === x); y.setAttribute('aria-checked', y === x); }); $('#stSujet').hidden = mode !== 'sujet'; $('#stScript').hidden = mode !== 'script'; $('#stGo').innerHTML = ic('play') + (mode === 'sujet' ? 'Créer le script vidéo' : 'Découper en scènes'); });
  $('#stFic').onchange = async ev => { const f = ev.target.files[0]; if (!f) return; if (f.size > 400000) return toast('Fichier trop lourd (400 Ko maximum).', 'e'); $('#stF').script.value = await f.text(); $('#stFicN').textContent = f.name; if (!$('#stF').titreS.value) $('#stF').titreS.value = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '); };
  $('#stF').onsubmit = async ev => {
    ev.preventDefault(); const v = readForm($('#stF')), etat = m => $('#stEtat').textContent = m, go = $('#stGo');
    if (mode === 'script' && stMots(v.script) < 8) return toast('Collez un script d’au moins quelques phrases.', 'w');
    if (mode === 'sujet' && v.sujet === 'libre' && !v.plus) return toast('Précisez le sujet libre dans « Précisions pour l’agent ».', 'w');
    go.disabled = true; let p = null;
    try {
      if (ia) {
        etat('L’agent IA rédige le script…');
        const base = `Tu es l'agent IA « Studio vidéo » de l'application CSFOP-TL STOCK, au service des formateurs du CSFOP-TL (Balbala, Djibouti), concepteurs de supports du baccalauréat professionnel Logistique.
Public : ${v.niveau}.\n`;
        const prompt = mode === 'sujet'
          ? base + `Conçois le script d'une vidéo pédagogique. Sujet : ${v.sujet === 'libre' ? v.plus : (ST_SUJETS[v.sujet] || {}).t}. Format : ${ST_FORMATS[v.format]}.${v.acteur ? ' Partie prenante mise en avant : ' + v.acteur + '.' : ''}${v.plus && v.sujet !== 'libre' ? ' Précisions : ' + v.plus : ''}\n` + stConsignes(+v.duree)
          : base + `Voici le script d'une vidéo écrit par le formateur${v.titreS ? ' (titre : ' + v.titreS + ')' : ''}. Découpe-le en scènes SANS changer le sens ni inventer de contenu : la voix off reprend son texte (tu peux le corriger légèrement), le texte à l'écran en extrait les mots clés. Ajoute une scène titre, une pause réflexion pertinente et une scène "retenir" si elles manquent.\n--- SCRIPT ---\n${v.script.slice(0, 12000)}\n--- FIN ---\n` + stConsignes(Math.max(1, Math.round(stMots(v.script) / ST_MOTS_S / 60)));
        try { p = stNorm({ ...(await stIA(prompt, etat)), source: 'agent IA' }); if (!p.scenes.length) throw new Error('vide'); }
        catch (e) { if (e && e.name !== 'AbortError') console.warn(e); iaErreur && e && /quota|limit|auth|réseau|network/i.test(e.message || '') && iaErreur(e); toast('L’agent IA n’a pas répondu correctement : le modèle local prend le relais.', 'w'); p = null; }
      }
      if (!p) { etat('Rédaction par le modèle local…'); p = mode === 'sujet' ? stLocal(v) : stDecouper(v.script, v.titreS); }
      if (!p.public) p.public = v.niveau;
      ST.proj = p; ST.sel = 0; etat(`Script prêt : ${p.scenes.length} scènes, ${stMin(stTotal(p))}.`);
      try { log('Vidéos', 'Script vidéo créé', `${p.titre} — ${p.scenes.length} scènes (${p.source})`); } catch (e) { }
      stEditeur($('#stEd')); $('#stEd').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } finally { go.disabled = false; }
  };
  if (ST.proj) stEditeur($('#stEd'));
}

function stScenesHTML(p) {
  return p.scenes.map((s, i) => `<article class="stsc${i === ST.sel ? ' on' : ''}" data-sc="${i}">
    <div class="stsc-h"><button type="button" class="stsc-n" data-voir="${i}" aria-label="Afficher la scène ${i + 1}">${i + 1}</button>
      <select data-k="type" aria-label="Type de la scène ${i + 1}">${opts(Object.entries(ST_TYPES), s.type, null)}</select>
      <label class="stdur">Durée<input type="number" min="2" max="60" data-k="duree" value="${s.duree || ''}" placeholder="${stAuto(s)}" aria-label="Durée de la scène ${i + 1} en secondes"> s</label>
      <span class="right"></span>
      <button type="button" class="btn s" data-mv="-1" aria-label="Monter la scène ${i + 1}" ${i ? '' : 'disabled'}>↑</button><button type="button" class="btn s" data-mv="1" aria-label="Descendre la scène ${i + 1}" ${i < p.scenes.length - 1 ? '' : 'disabled'}>↓</button>
      <button type="button" class="btn s" data-dup aria-label="Dupliquer la scène ${i + 1}">${ic('copy')}</button><button type="button" class="btn s" data-del aria-label="Supprimer la scène ${i + 1}">${ic('trash')}</button></div>
    <label>${s.type === 'pause' || s.type === 'quiz' ? 'Question' : 'Titre à l’écran'}<input data-k="titre" value="${esc(s.titre)}"></label>
    ${s.type === 'pause' ? '' : `<label>${s.type === 'quiz' ? 'Propositions (une par ligne)' : s.type === 'chiffres' ? 'Chiffres (une ligne : valeur | libellé)' : s.type === 'ecran' ? 'Actions dans l’application (une par ligne)' : 'Texte à l’écran (une ligne par point)'}<textarea data-k="points" rows="${Math.max(2, s.points.length)}">${esc(s.points.join('\n'))}</textarea></label>`}
    ${s.type === 'quiz' ? `<label>Bonne réponse<select data-k="r">${opts(s.points.map((x, k) => [k, 'ABCD'[k] + ' — ' + x]), s.r, null)}</select></label>` : ''}
    <label>Voix off (lue et sous-titrée)<textarea data-k="voix" rows="3">${esc(s.voix)}</textarea></label></article>`).join('');
}
function stEditeur(box) {
  const p = ST.proj; if (!p) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="card"><div class="row" style="gap:8px;flex-wrap:wrap;align-items:flex-end">
      <label style="flex:1;min-width:240px;margin:0">Titre de la vidéo<input id="stTit" value="${esc(p.titre)}"></label>
      <span class="mut" id="stTot"></span></div>
      <p class="mut" style="margin:8px 0 0">Source : ${esc(p.source || '—')}${p.public ? ' · ' + esc(p.public) : ''}. Relisez chaque scène : le texte est modifiable, l’aperçu se met à jour.</p></div>
    <div class="stgrid"><div class="stcol"><div id="stL">${stScenesHTML(p)}</div><button type="button" class="btn" id="stAdd">${ic('plus')}Ajouter une scène</button>
      ${SAMPLE ? `<div class="card stdemande"><h3>Demander une modification à l’agent</h3><textarea id="stQ" rows="2" placeholder="Ex. : ajoute une scène sur les réserves ; simplifie la voix off pour des CAP ; ajoute un QCM ; raccourcis à 1 minute…"></textarea><div class="foot"><span class="mut" id="stQe" role="status"></span><button type="button" class="btn p" id="stQgo">${ic('refresh')}Modifier avec l’IA</button></div></div>` : ''}</div>
      <div class="stcol stvue"><div class="card"><canvas id="stCv" width="${ST_W}" height="${ST_H}" aria-label="Aperçu de la vidéo"></canvas>
        <div class="row stctl"><button type="button" class="btn p" id="stPlay">${ic('play')}Aperçu commenté</button><button type="button" class="btn" id="stArr" disabled>Arrêter</button>
          <label class="chk"><input type="checkbox" id="stVoix" checked> Voix de synthèse</label><label class="chk"><input type="checkbox" id="stSt" checked> Sous-titres</label></div>
        <div id="stPrompt" class="stprompt" hidden aria-live="polite"></div>
        <h3 style="margin:16px 0 6px">Fabriquer la vidéo</h3>
        <div class="f"><label>Son de la vidéo<select id="stSon"><option value="aucun">Sans voix (sous-titres seuls)</option><option value="micro">Ma voix au micro (prompteur à l’écran)</option></select></label></div>
        <p class="mut" style="margin:0 0 10px">La vidéo est filmée en temps réel (${'<span id="stTot2"></span>'}) : gardez cet onglet ouvert. Avec le micro, lisez la voix off affichée sous l’aperçu.</p>
        <div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn p" id="stRec">${ic('download')}Créer la vidéo</button>
          <button type="button" class="btn" id="stPdf">${ic('file')}Script PDF</button><button type="button" class="btn" id="stVtt">${ic('file')}Sous-titres (.vtt)</button><button type="button" class="btn" id="stSave">${ic('check')}Enregistrer le script</button></div>
      </div></div></div>`;
  const cv = $('#stCv'), ctx = cv.getContext('2d');
  const maj = () => { $('#stTot').textContent = `${p.scenes.length} scènes · ${stMin(stTotal(p))}`; $('#stTot2').textContent = stMin(stTotal(p)); };
  const voir = () => { if (!ST.play && cv.isConnected && $('#stSt')) stDessiner(ctx, p, Math.min(ST.sel, p.scenes.length - 1), 0.999, { st: $('#stSt').checked }); };
  const relist = () => { $('#stL').innerHTML = stScenesHTML(p); maj(); voir(); };
  ST.redraw = voir; maj(); if (document.fonts) document.fonts.ready.then(voir); ST_LOGO.onload = voir; voir();
  $('#stTit').oninput = e => { p.titre = e.target.value; voir(); };
  $('#stSt').onchange = voir;
  const L = $('#stL');
  L.addEventListener('input', e => {
    const a = e.target.closest('[data-sc]'), k = e.target.dataset.k; if (!a || !k) return; const s = p.scenes[+a.dataset.sc];
    if (k === 'points') s.points = e.target.value.split('\n').map(x => x.trim()).filter(Boolean); else if (k === 'duree') s.duree = +e.target.value || 0; else if (k === 'r') s.r = +e.target.value; else if (k !== 'type') s[k] = e.target.value;
    ST.sel = +a.dataset.sc; maj(); voir();
  });
  L.addEventListener('change', e => { const a = e.target.closest('[data-sc]'); if (!a) return; const s = p.scenes[+a.dataset.sc]; if (e.target.dataset.k === 'type') { s.type = e.target.value; if (s.type === 'quiz' && s.points.length < 2) s.points = ['Proposition A', 'Proposition B', 'Proposition C']; ST.sel = +a.dataset.sc; relist(); } else if (e.target.dataset.k === 'points' && p.scenes[+a.dataset.sc].type === 'quiz') relist(); });
  L.addEventListener('focusin', e => { const a = e.target.closest('[data-sc]'); if (a && +a.dataset.sc !== ST.sel) { ST.sel = +a.dataset.sc; $$('.stsc', L).forEach(x => x.classList.toggle('on', x === a)); voir(); } });
  L.addEventListener('click', e => {
    const a = e.target.closest('[data-sc]'); if (!a) return; const i = +a.dataset.sc, bt = e.target.closest('button'); if (!bt) return;
    if (bt.dataset.voir != null) { ST.sel = i; $$('.stsc', L).forEach(x => x.classList.toggle('on', x === a)); voir(); return; }
    if (bt.dataset.mv) { const j = i + +bt.dataset.mv; [p.scenes[i], p.scenes[j]] = [p.scenes[j], p.scenes[i]]; ST.sel = j; }
    else if (bt.hasAttribute('data-dup')) { p.scenes.splice(i + 1, 0, clone(p.scenes[i])); ST.sel = i + 1; }
    else if (bt.hasAttribute('data-del')) { if (p.scenes.length < 2) return toast('Une vidéo garde au moins une scène.', 'w'); p.scenes.splice(i, 1); ST.sel = Math.max(0, i - 1); }
    else return;
    relist();
  });
  $('#stAdd').onclick = () => { p.scenes.splice(ST.sel + 1, 0, { type: 'texte', titre: 'Nouvelle scène', points: ['Point 1', 'Point 2'], voix: 'Texte de la voix off.', r: 0, duree: 0 }); ST.sel++; relist(); const el = $(`[data-sc="${ST.sel}"] [data-k="titre"]`, L); if (el) el.focus(); };
  if ($('#stQgo')) $('#stQgo').onclick = async () => {
    const q = $('#stQ').value.trim(); if (!q) return toast('Écrivez la modification souhaitée.', 'w');
    const bt = $('#stQgo'); bt.disabled = true; const e = m => $('#stQe').textContent = m;
    try {
      const o = await stIA(`Tu es l'agent IA « Studio vidéo » de CSFOP-TL STOCK (BAC PRO Logistique, Djibouti). Voici le script JSON actuel d'une vidéo pédagogique :\n${JSON.stringify({ titre: p.titre, public: p.public, objectif: p.objectif, scenes: p.scenes.map(({ duree, ...s }) => s) })}\nDemande du formateur : ${q}\nApplique la demande et renvoie le script COMPLET mis à jour.\n` + stConsignes(Math.max(1, Math.round(stTotal(p) / 60))), e);
      const n = stNorm({ ...o, id: p.id, ts: p.ts, source: 'agent IA (modifié)' }); if (!n.scenes.length) throw new Error('vide');
      Object.assign(p, n); ST.sel = 0; $('#stTit').value = p.titre; $('#stQ').value = ''; relist(); e('Script mis à jour par l’agent.'); toast('L’agent a modifié le script.');
    } catch (err) { e(''); if (typeof iaErreur === 'function') iaErreur(err); else toast('Modification impossible.', 'e'); }
    bt.disabled = false;
  };
  $('#stPlay').onclick = () => stApercu(ctx);
  $('#stArr').onclick = () => stStop();
  $('#stRec').onclick = () => stFabriquer(cv, ctx);
  $('#stPdf').onclick = () => savePDFmd(p.titre, stMarkdown(p), 'SCRIPT VIDÉO PÉDAGOGIQUE' + (p.public ? ' - ' + p.public : ''));
  $('#stVtt').onclick = () => saveFile(`CSFOP-TL_${stSlug(p.titre)}.vtt`, new Blob([stVTT(p)], { type: 'text/vtt' }));
  $('#stSave').onclick = () => { const l = stLire().filter(x => x.id !== p.id); p.ts = new Date().toISOString(); p.auteur = CU.nom; if (stEcrire([clone(p), ...l])) { toast('Script enregistré dans « Mes scripts vidéo ».'); const t = $('#vdT [data-tab="mes"]'); if (t) t.textContent = `Mes scripts vidéo (${stLire().length})`; } };
}

/* ---------- Lecture : aperçu commenté (voix de synthèse) ---------- */
function stVoixFR() { const v = (window.speechSynthesis && speechSynthesis.getVoices()) || []; return v.find(x => /^fr[-_]FR/i.test(x.lang)) || v.find(x => /^fr/i.test(x.lang)) || null; }
function stStop() {
  if (ST.play) { ST.play.fin = true; cancelAnimationFrame(ST.play.raf); ST.play = null; }
  try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { }
  if (ST.rec && ST.rec.state !== 'inactive') { ST.rec.annule = true; ST.rec.stop(); }
  const a = $('#stArr'), pl = $('#stPlay'), r = $('#stRec'), pr = $('#stPrompt'); if (a) a.disabled = true; if (pl) pl.disabled = false; if (r) r.disabled = false; if (pr) pr.hidden = true;
  if (ST.redraw) ST.redraw();
}
function stApercu(ctx) {
  stStop(); const p = ST.proj, voix = $('#stVoix').checked && 'speechSynthesis' in window, st = $('#stSt').checked;
  const P = ST.play = { i: Math.min(ST.sel, p.scenes.length - 1), t0: performance.now(), parle: false, fin: false };
  $('#stArr').disabled = false; $('#stPlay').disabled = true; $('#stRec').disabled = true;
  const parler = () => { if (!voix || !p.scenes[P.i].voix) return; const u = new SpeechSynthesisUtterance(p.scenes[P.i].voix), vf = stVoixFR(); u.lang = 'fr-FR'; if (vf) u.voice = vf; u.rate = 1; P.parle = true; u.onend = u.onerror = () => { if (ST.play === P) P.parle = false; }; speechSynthesis.speak(u); };
  parler();
  const tour = now => {
    if (P.fin) return; const d = stDur(p.scenes[P.i]) * 1000, e = now - P.t0;
    stDessiner(ctx, p, P.i, Math.min(0.999, e / d), { st });
    if (e >= d && !P.parle) { if (P.i >= p.scenes.length - 1) { ST.play = null; stStop(); return; } P.i++; ST.sel = P.i; P.t0 = now; $$('.stsc').forEach(x => x.classList.toggle('on', +x.dataset.sc === P.i)); parler(); }
    P.raf = requestAnimationFrame(tour);
  };
  P.raf = requestAnimationFrame(tour);
}

/* ---------- Fabrication de la vidéo (MediaRecorder) ---------- */
function stFormat() {
  if (!window.MediaRecorder) return null;
  for (const [m, ext] of [['video/mp4;codecs=avc1', 'mp4'], ['video/webm;codecs=vp9,opus', 'webm'], ['video/webm;codecs=vp8,opus', 'webm'], ['video/webm', 'webm'], ['video/mp4', 'mp4']]) if (MediaRecorder.isTypeSupported(m)) return { m, ext };
  return null;
}
async function stFabriquer(cv, ctx) {
  const p = ST.proj, fmt = stFormat(), son = $('#stSon').value, st = $('#stSt').checked;
  if (!fmt || !cv.captureStream) return toast('Ce navigateur ne sait pas créer de vidéo. Utilisez Chrome, Edge ou Firefox récents.', 'e');
  stStop(); let micro = null;
  if (son === 'micro') { try { micro = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { return toast('Micro inaccessible : autorisez le micro ou choisissez « Sans voix ».', 'e'); } }
  const flux = cv.captureStream(30); if (micro) micro.getAudioTracks().forEach(t => flux.addTrack(t));
  const rec = ST.rec = new MediaRecorder(flux, { mimeType: fmt.m, videoBitsPerSecond: 3500000 }), bouts = [];
  rec.ondataavailable = e => e.data.size && bouts.push(e.data);
  const P = ST.play = { i: 0, fin: false }, pr = $('#stPrompt'), total = stTotal(p);
  $('#stArr').disabled = false; $('#stPlay').disabled = true; $('#stRec').disabled = true;
  const prompteur = i => { if (!micro) return; pr.hidden = false; pr.innerHTML = `<small>Scène ${i + 1}/${p.scenes.length} — lisez :</small><p>${esc(p.scenes[i].voix || '(silence)')}</p>`; };
  // compte à rebours (non enregistré)
  for (const n of [3, 2, 1]) { if (P.fin) break; stDessiner(ctx, p, 0, 0.999, { st: false }); ctx.fillStyle = 'rgba(16,42,67,.72)'; ctx.fillRect(0, 0, ST_W, ST_H); stPolice(ctx, 800, 160, true); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(n, ST_W / 2, ST_H / 2 + 55); ctx.textAlign = 'left'; prompteur(0); await sleep(1000); }
  if (P.fin) { micro && micro.getTracks().forEach(t => t.stop()); return; }
  const fini = new Promise(res => rec.onstop = res);
  rec.start(1000); const t0 = performance.now(); prompteur(0);
  const bornes = []; p.scenes.reduce((a, s) => { bornes.push(a); return a + stDur(s); }, 0);
  const tour = () => {
    if (P.fin) return; const e = (performance.now() - t0) / 1000;
    if (e >= total) { stDessiner(ctx, p, p.scenes.length - 1, 0.999, { st }); P.fin = true; setTimeout(() => rec.state !== 'inactive' && rec.stop(), 250); return; }
    let i = bornes.length - 1; while (i > 0 && bornes[i] > e) i--;
    if (i !== P.i) { P.i = i; prompteur(i); $$('.stsc').forEach(x => x.classList.toggle('on', +x.dataset.sc === i)); }
    stDessiner(ctx, p, i, Math.min(0.999, (e - bornes[i]) / stDur(p.scenes[i])), { st });
    $('#stEtatRec') && ($('#stEtatRec').textContent = `${Math.round(e / total * 100)} %`);
    P.raf = requestAnimationFrame(tour);
  };
  toast(`Enregistrement de la vidéo (${stMin(total)})…`);
  P.raf = requestAnimationFrame(tour);
  await fini; micro && micro.getTracks().forEach(t => t.stop());
  const annule = rec.annule; ST.rec = null; ST.play = null; stStop();
  if (annule || !bouts.length) return toast('Enregistrement arrêté.', 'w');
  const blob = new Blob(bouts, { type: fmt.m.split(';')[0] }), nom = `CSFOP-TL_${stSlug(p.titre)}.${fmt.ext}`, url = URL.createObjectURL(blob);
  try { log('Vidéos', 'Vidéo fabriquée', `${p.titre} — ${stMin(total)}${micro ? ', voix au micro' : ''}`); } catch (e) { }
  openModal('Votre vidéo est prête', `<video src="${url}" controls playsinline class="stvid"></video>
    <p class="mut">${esc(nom)} · ${(blob.size / 1048576).toFixed(1)} Mo · ${stMin(total)}${micro ? ' · voix enregistrée au micro' : ' · sous-titres incrustés'}. Téléchargez aussi les sous-titres (.vtt) pour les lecteurs qui les gèrent.</p>
    <div class="foot"><button class="btn" id="stVtt2">${ic('file')}Sous-titres (.vtt)</button><button class="btn p" id="stDl">${ic('download')}Télécharger la vidéo</button></div>`, true);
  $('#stDl').onclick = () => saveFile(nom, blob);
  $('#stVtt2').onclick = () => saveFile(nom.replace(/\.\w+$/, '.vtt'), new Blob([stVTT(p)], { type: 'text/vtt' }));
}

/* ---------- Exports : script (Markdown → PDF) et sous-titres WebVTT ---------- */
function stMarkdown(p) {
  let t = 0; const hms = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  return [`**Public :** ${p.public || '—'} · **Durée :** ${stMin(stTotal(p))} · **Scènes :** ${p.scenes.length}`, p.objectif ? `**Objectif :** ${p.objectif}` : '', '',
    '| N° | Temps | Type | À l’écran | Voix off |', '|---|---|---|---|---|',
    ...p.scenes.map((s, i) => { const d = stDur(s), r = `| ${i + 1} | ${hms(t)} – ${hms(t + d)} | ${ST_TYPES[s.type]} | **${s.titre.replace(/\|/g, '/')}**${s.points.length ? '<br>' + s.points.map((x, k) => (s.type === 'quiz' ? 'ABCD'[k] + '. ' : '– ') + x.replace(/\|/g, ':')).join('<br>') : ''}${s.type === 'quiz' ? '<br>Réponse : ' + 'ABCD'[s.r] : ''} | ${s.voix.replace(/\|/g, '/').replace(/\n/g, ' ')} |`; t += d; return r; }),
    '', '## Conseils de tournage', '- Arrêtez la vidéo sur chaque **pause réflexion** pour faire débattre le groupe.', '- Après la vidéo, faites réaliser l’opération en **mode simulation** dans CSFOP-TL STOCK.'].filter(x => x !== null).join('\n').replace(/<br>/g, ' ; ');
}
function stVTT(p) {
  const f = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = (s % 60).toFixed(3).padStart(6, '0'); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${x}`; };
  let t = 0, n = 1; const out = ['WEBVTT', ''];
  for (const s of p.scenes) { const d = stDur(s); for (const x of stSousTitres(s.voix)) { out.push(String(n++), `${f(t + x.a * d)} --> ${f(t + x.b * d)}`, x.t, ''); } t += d; }
  return out.join('\n');
}

/* ---------- Mes scripts vidéo ---------- */
function stMes(b) {
  const L = stLire();
  if (!L.length) { b.innerHTML = `<div class="card"><p style="margin:0">Aucun script enregistré. Créez une vidéo avec l’onglet <b>Agent IA — créer une vidéo</b>, puis cliquez sur « Enregistrer le script ».</p></div>`; return; }
  b.innerHTML = `<div class="card">${table([
    { l: 'Titre', h: x => `<b>${esc(x.titre)}</b><br><small class="mut">${esc(x.public || '')}</small>` }, { l: 'Scènes', k: 'n', r: 1 }, { l: 'Durée', k: 'd' },
    { l: 'Source', k: 'source' }, { l: 'Enregistré le', f: x => fmtD(String(x.ts).slice(0, 10)) },
    { l: '', h: x => `<button class="btn s" data-op="${esc(x.id)}">${ic('edit')}Ouvrir</button> <button class="btn s" data-sp="${esc(x.id)}" aria-label="Supprimer ${esc(x.titre)}">${ic('trash')}</button>` }
  ], L.map(x => ({ ...x, n: x.scenes.length, d: stMin(stTotal(x)) })))}</div>`;
  $$('[data-op]', b).forEach(x => x.onclick = () => { const s = stLire().find(y => y.id === x.dataset.op); if (!s) return; ST.proj = stNorm(s); ST.proj.auteur = s.auteur; ST.sel = 0; SUB.videos = 'agent'; VIEWS.videos(); });
  $$('[data-sp]', b).forEach(x => x.onclick = async () => { const s = stLire().find(y => y.id === x.dataset.sp); if (!s || !await ask(`Supprimer le script « ${s.titre} » ?`, { ok: 'Supprimer', danger: true })) return; stEcrire(stLire().filter(y => y.id !== s.id)); if (ST.proj && ST.proj.id === s.id) ST.proj = null; VIEWS.videos(); });
}
window.addEventListener('hashchange', () => { if (location.hash.slice(1) !== 'videos') stStop(); });
