'use strict';
/* ============ CSFOP-TL STOCK — noyau : utilitaires, base de données, règles de gestion ============ */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
let CLOCK = null; // horloge forcée (données de démonstration)
const now = () => CLOCK ? new Date(CLOCK) : new Date();
const pad = (n, l = 2) => String(n).padStart(l, '0');
const isoLocal = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const stamp = () => isoLocal(now());
const today = () => stamp().slice(0, 10);
const addDays = (iso, n) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); const x = new Date(y, m - 1, d + n); return isoLocal(x).slice(0, 10); };
const fmtD = s => { if (!s) return ''; const [d, t] = String(s).split('T'); const [y, m, j] = d.split('-'); return `${j}/${m}/${y}` + (t ? ' ' + t.slice(0, 5) : ''); };
const NF = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const num = n => NF.format(+n || 0).replace(/[  ]/g, ' ');
const fdj = n => num(Math.round(+n || 0)) + ' FDJ';
const pct = x => isFinite(x) ? (Math.round(x * 1000) / 10).toString().replace('.', ',') + ' %' : '—';
const clone = o => JSON.parse(JSON.stringify(o));
const sum = (a, f) => a.reduce((t, x) => t + (+f(x) || 0), 0);
const by = k => (a, b) => String(a[k] ?? '').localeCompare(String(b[k] ?? ''), 'fr', { numeric: true });

/* ---------- Rôles, modules et droits ---------- */
/* Classes / groupes d'apprenants proposés dans les listes (l'administrateur peut aussi saisir une autre classe) */
const CLASSES = ['1re année CAP Magasinier', '2e année CAP Magasinier', '1re année CAP CRO', '2e année CAP CRO', 'CFP Cariste', '2nde TIOD', '1re TIOD', 'Tle TIOD', '1re BAC PRO Logistique A', 'Tle BAC PRO Logistique'];
const classesListe = () => [...new Set([...CLASSES, ...((typeof D !== 'undefined' && D.users) || []).map(u => u.groupe).filter(Boolean)])];
const ROLES = { admin: 'Administrateur', resp: 'Responsable de stock', recep: 'Agent de réception', prep: 'Préparateur', exped: "Agent d'expédition", cariste: 'Cariste', manut: 'Manutentionnaire', formateur: 'Formateur', apprenant: 'Apprenant' };
const ALL = Object.keys(ROLES);
const OPS = ['admin', 'resp', 'formateur', 'apprenant'];
const MODULES = [
  { g: 'Accueil', items: [['accueil', 'Accueil', 'home', ALL], ['pedagogie', 'Mode pédagogique', 'school', ['admin', 'formateur', 'apprenant']], ['cours', 'Cours et exercices', 'book', ALL], ['activites', 'Activités guidées', 'check', ALL]] },
  { g: 'A. Opérations logistiques', items: [
    ['tableau-de-bord', 'Tableau de bord logistique', 'gauge', ALL],
    ['reception', 'Réception des marchandises', 'inbox', [...OPS, 'recep', 'cariste', 'manut']],
    ['stockage', 'Stockage des marchandises', 'boxes', [...OPS, 'cariste', 'manut', 'recep', 'prep']],
    ['preparation', 'Préparation de commandes', 'clip', [...OPS, 'prep', 'manut', 'exped']],
    ['expedition', 'Expédition des marchandises', 'truck', [...OPS, 'exped', 'cariste']],
    ['inventaire', 'Inventaire des stocks', 'check', [...OPS, 'cariste', 'manut']]] },
  { g: 'B. Ressources', items: [
    ['articles', 'Articles et références', 'tag', [...OPS, 'recep', 'prep', 'exped', 'cariste', 'manut']],
    ['emplacements', 'Emplacements de stockage', 'grid', [...OPS, 'cariste', 'manut', 'recep', 'prep']],
    ['fournisseurs', 'Fournisseurs', 'factory', [...OPS, 'recep']],
    ['clients', 'Clients', 'store', [...OPS, 'exped', 'prep']],
    ['transporteurs', 'Transporteurs', 'truck', [...OPS, 'recep', 'exped']],
    ['caristes', 'Caristes', 'lift', ['admin', 'resp', 'formateur', 'cariste']],
    ['manutentionnaires', 'Manutentionnaires', 'users', ['admin', 'resp', 'formateur', 'manut', 'prep']]] },
  { g: 'C. Documents', items: [
    ['bons-commande', 'Bons de commande', 'file', [...OPS, 'recep']],
    ['bons-livraison', 'Bons de livraison', 'file', [...OPS, 'exped']],
    ['bons-preparation', 'Bons de préparation', 'file', [...OPS, 'prep', 'manut']],
    ['fiches-reception', 'Fiches de réception', 'file', [...OPS, 'recep']],
    ['fiches-controle', 'Fiches de contrôle', 'filecheck', [...OPS, 'recep', 'exped']],
    ['fiches-reserves', 'Fiches de réserves', 'alert', [...OPS, 'recep', 'exped']],
    ['documents', 'Historique des documents', 'archive', [...OPS, 'recep', 'prep', 'exped']]] },
  { g: 'D. Administration', items: [
    ['utilisateurs', 'Gestion des utilisateurs', 'usercog', ['admin']],
    ['droits', "Droits d'accès", 'key', ['admin']],
    ['parametres', "Paramètres de l'application", 'cog', ['admin']],
    ['historique', 'Historique des opérations', 'history', ['admin', 'resp', 'formateur']],
    ['sauvegarde', 'Sauvegarde et restauration', 'db', ['admin']],
    ['guide', "Guide d'utilisation", 'book', ALL], ['videos', 'Vidéos pédagogiques', 'play', ALL]] }
];
const MODMAP = {}; MODULES.forEach(g => g.items.forEach(([id, t, ic, roles]) => MODMAP[id] = { id, t, ic, roles, g: g.g }));
// Pages rangées comme onglet d’une autre page : absentes du menu, l’entrée parente reste surlignée
const NAV_PARENT = { activites: 'cours' };

/* ---------- Base de données ---------- */
const T_GLOBAL = ['users', 'config', 'missions', 'rendus', 'backups', 'demandes', 'suppressions', 'cours', 'activites', 'presence'];
const T_MODE = ['articles', 'emplacements', 'stocks', 'fournisseurs', 'clients', 'transporteurs', 'caristes', 'manutentionnaires', 'commandesF', 'receptions', 'controles', 'reserves', 'commandesC', 'preparations', 'expeditions', 'inventaires', 'mouvements', 'journal', 'chronos'];
const BIG = ['mouvements', 'journal'];
let MODE = 'r'; // r = entrepôt réel, s = simulation pédagogique
const D = {}; [...T_GLOBAL, ...T_MODE].forEach(t => D[t] = []);
const colName = (t, m = MODE) => T_GLOBAL.includes(t) ? 'g_' + t : m + '_' + t;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function LocalBE() {
  const mem = {}; let ok = true;
  try { localStorage.setItem('csfop:test', '1'); } catch (e) { ok = false; }
  const read = c => { if (!ok) return mem[c] || {}; try { return JSON.parse(localStorage.getItem('csfop:' + c) || '{}'); } catch (e) { return {}; } };
  const write = (c, m) => { if (!ok) { mem[c] = m; return; } try { localStorage.setItem('csfop:' + c, JSON.stringify(m)); } catch (e) { ok = false; mem[c] = m; } };
  return { name: ok ? 'local' : 'memoire',
    async list(c) { return Object.values(read(c)); },
    async put(c, o) { const m = read(c); m[o.id] = o; write(c, m); },
    async del(c, id) { const m = read(c); delete m[id]; write(c, m); } };
}
function DbBE(db) {
  const chains = {};
  async function retry(fn) {
    for (let i = 0; ; i++) {
      try { return await fn(); } catch (e) {
        const c = e && e.code;
        if (i < 5 && (c === 'resource_exhausted' || c === 'unavailable')) { await sleep(400 * (i + 1) + Math.random() * 400); continue; }
        throw e;
      }
    }
  }
  const serial = (path, fn) => (chains[path] = (chains[path] || Promise.resolve()).catch(() => {}).then(() => retry(fn)));
  return { name: 'db',
    async list(c, big) {
      for (let i = 0; i < 4; i++) {
        let q = db.collection(c);
        q = big ? q.orderBy('ts', 'desc').limit(1000) : q.limit(1000);
        const s = await retry(() => q.get());
        if (!s.empty || !s.metadata.fromCache || i === 3) return s.docs.map(d => ({ ...d.data(), id: d.id }));
        await sleep(1200);
      }
    },
    put(c, o) { const p = c + '/' + o.id; return serial(p, () => db.doc(p).set(o)); },
    del(c, id) { const p = c + '/' + id; return serial(p, () => db.doc(p).delete()); } };
}
const S = {
  be: null, batch: null,
  async loadTables(ts) { await Promise.all(ts.map(async t => { D[t] = (await S.be.list(colName(t), BIG.includes(t))) || []; })); if (ts.includes('emplacements')) normEmplacements(); },
  async loadAll() { await S.loadTables([...T_GLOBAL, ...T_MODE]); },
  async put(t, o, mode) {
    if (!o.id) o.id = uid();
    if (!S.batch) o._maj = Date.now(); // date de modification, utilisée par la synchronisation
    const c = clone(o);
    if (!mode || mode === MODE || T_GLOBAL.includes(t)) { const a = D[t], i = a.findIndex(x => x.id === o.id); if (i >= 0) a[i] = c; else a.push(c); }
    if (S.batch) { S.batch.push(['put', colName(t, mode), c]); return c; }
    try { await S.be.put(colName(t, mode), c); } catch (e) { writeError(e); throw e; }
    return c;
  },
  async del(t, id, mode) {
    if (!mode || mode === MODE || T_GLOBAL.includes(t)) D[t] = D[t].filter(x => x.id !== id);
    if (S.batch) { S.batch.push(['del', colName(t, mode), id]); return; }
    try { await S.be.del(colName(t, mode), id); } catch (e) { writeError(e); throw e; }
    if (t !== 'suppressions' && t !== 'backups') { const col = colName(t, mode); try { await S.put('suppressions', { id: col + '|' + id, col, rid: id }); } catch (e) { } }
  },
  async flush(onProg) {
    const ops = S.batch || []; S.batch = null; let done = 0;
    const worker = async () => { while (ops.length) { const [k, c, o] = ops.shift(); if (k === 'put') await S.be.put(c, o); else await S.be.del(c, o); done++; onProg && onProg(done); } };
    await Promise.all([1, 2, 3, 4, 5].map(worker));
  }
};
function writeError(e) {
  const c = e && e.code;
  if (c === 'invalid_argument') toast("Écriture refusée : votre accès à cette application est en lecture seule (demandez l'accès « Contributeur »).", 'e');
  else if (c === 'quota_exceeded') toast('Base de données pleine : supprimez des sauvegardes anciennes ou purgez l’historique (module Sauvegarde).', 'e');
  else toast("Erreur d'enregistrement : " + (e && e.message || e), 'e');
}

/* ---------- Configuration ---------- */
const DEFAULT_CONFIG = { id: 'config', delaiAppro: 5, centre: 'Centre sectoriel de formation professionnelle aux métiers du transport et de la logistique (CSFOP-TL)', sigle: 'CSFOP-TL', adresse: 'Balbala, Djibouti', tel: '+253 21 36 70 18', email: 'contact@csfop-tl.dj', responsable: 'Le responsable de stock', devise: 'FDJ', delaiPrep: 1, joursSauvegarde: 5, droits: null };
const CFG = () => D.config.find(c => c.id === 'config') || DEFAULT_CONFIG;
function rightsFor(mod) { const d = CFG().droits; return (d && d[mod]) || MODMAP[mod].roles; }
let CU = null; // utilisateur connecté
const can = mod => !!CU && (CU.role === 'admin' || rightsFor(mod).includes(CU.role));
const isValidator = () => CU && ['admin', 'resp', 'formateur'].includes(CU.role) || (CU && CU.role === 'apprenant' && MODE === 's');
const canSwitchMode = () => CU && ['admin', 'formateur', 'resp'].includes(CU.role);

/* ---------- Authentification ---------- */
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function hashPwd(p, salt) { let h = salt + '|' + p; for (let i = 0; i < 300; i++) h = await sha(h + salt); return h; }
async function makeUser(o, pwd) { const salt = uid(); return { ...o, salt, hash: await hashPwd(pwd, salt), actif: o.actif !== false, cree: stamp() }; }

/* ---------- Référentiels ---------- */
const art = id => D.articles.find(a => a.id === id) || { id, code: '?', designation: '(article supprimé)', unite: '', prix: 0 };
const emp = id => D.emplacements.find(e => e.id === id) || { id, code: '?', zone: '' };
const find = (t, id) => D[t].find(x => x.id === id);
const nom = (t, id) => { const x = find(t, id); return x ? (x.nom || x.raison || x.code) : ''; };
const ZONES = ['Réception', 'Stockage', 'Préparation', 'Expédition'];
/* Adresse de stockage : ZONE-ALLÉE-TRAVÉE-NIVEAU-EMPLACEMENT (ex. STK-A-02-1-01) */
const ZCODE = { 'Réception': 'REC', 'Stockage': 'STK', 'Préparation': 'PRE', 'Expédition': 'EXP' };
const ADR_RE = /^([A-Z]{2,4})-([A-Z0-9]{1,3})-(\d{1,3})-(\d{1,2})-(\d{1,3})$/;
function adresse(o) { return [ZCODE[o.zone] || 'ZON', String(o.allee || '').trim().toUpperCase(), pad(+o.travee || 0), String(+o.niveau || 0), pad(+o.position || 0)].join('-'); }
// Déduit les 5 composantes d'un ancien code (QR-01, A01, C02, P03, QE-01…) ou d'une adresse déjà composée
function adrParts(code, e = {}) {
  const c = String(code || '').toUpperCase(); let m;
  if ((m = c.match(ADR_RE))) return { allee: m[2], travee: +m[3], niveau: +m[4], position: +m[5] };
  if ((m = c.match(/^Q([RE])-?(\d{1,3})$/))) return { zone: m[1] === 'R' ? 'Réception' : 'Expédition', allee: 'Q', travee: 1, niveau: 0, position: +m[2] };
  if ((m = c.match(/^([A-Z])(\d{1,3})$/))) {
    const L = m[1], i = +m[2];
    if (e.type === 'Stockage au sol' || L === 'C') return { allee: L, travee: 1, niveau: 0, position: i };
    if (e.type === 'Étagère' || L === 'P') return { allee: L, travee: 1, niveau: Math.ceil(i / 2), position: (i - 1) % 2 + 1 };
    return { allee: L, travee: Math.ceil(i / 2), niveau: (i - 1) % 2 + 1, position: 1 };
  }
  return null;
}
// Les emplacements enregistrés avec l'ancien codage reçoivent leur adresse complète au chargement
function normEmplacements() {
  for (const e of D.emplacements || []) {
    if (e.allee) continue;
    const p = adrParts(e.code, e); if (!p) continue;
    Object.assign(e, p, { zone: e.zone || p.zone }); e.ancienCode = e.code; e.code = adresse(e);
  }
}
const adrLib = e => e.allee ? `Zone ${e.zone} · allée ${e.allee} · travée ${pad(+e.travee || 0)} · niveau ${+e.niveau || 0} · emplacement ${pad(+e.position || 0)}` : '';
const zoneRank = z => ({ 'Expédition': 0, 'Préparation': 1, 'Stockage': 2, 'Réception': 3 }[z] ?? 4);

/* ---------- Stocks ---------- */
const stockPhys = aid => sum(D.stocks.filter(s => s.article === aid), s => s.qte);
const stockRes = (aid, except) => sum(D.commandesC.filter(c => c.statut === 'préparée' && c.id !== except), c => sum(c.lignes.filter(l => l.article === aid), l => l.qtePrelevee));
const stockDispo = aid => stockPhys(aid) - stockRes(aid);
const stockAt = (aid, eid) => { const s = D.stocks.find(x => x.id === aid + '__' + eid); return s ? +s.qte || 0 : 0; };
async function addStock(aid, eid, q, extra = {}) {
  const id = aid + '__' + eid; const old = D.stocks.find(x => x.id === id);
  const s = old ? clone(old) : { id, article: aid, emplacement: eid, qte: 0 };
  s.qte = Math.round(((+s.qte || 0) + q) * 1000) / 1000; s.maj = stamp(); Object.assign(s, extra);
  if (s.qte < 0) throw new Error(`Stock négatif interdit : ${art(aid).code} en ${emp(eid).code}`);
  if (s.qte === 0) return S.del('stocks', id);
  return S.put('stocks', s);
}
async function mvt(o) { return S.put('mouvements', { id: uid(), ts: stamp(), user: CU ? CU.login : 'système', userNom: CU ? CU.nom : 'Système', ...o }); }
async function log(module, action, detail = '') { return S.put('journal', { id: uid(), ts: stamp(), user: CU ? CU.login : 'système', userNom: CU ? CU.nom : 'Système', role: CU ? CU.role : '', module, action, detail }); }
function nextNum(prefix, table) {
  const y = now().getFullYear(), p = `${prefix}-${MODE === 's' ? 'S' : ''}${y}-`;
  const m = D[table].map(x => x.num || '').filter(n => n.startsWith(p)).map(n => +n.slice(p.length) || 0);
  return p + pad((m.length ? Math.max(...m) : 0) + 1, 4);
}
function supportId() { return 'PAL-' + today().replace(/-/g, '').slice(2) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); }

/* ---------- Règles de gestion ---------- */
// 1. Réception validée -> augmente le stock
async function validerReception(rec) {
  if (rec.statut === 'validée') throw new Error('Réception déjà validée.');
  if (!rec.lignes.length) throw new Error('Aucune ligne à réceptionner.');
  for (const l of rec.lignes) {
    if (!l.article) throw new Error('Ligne sans article.');
    if (+l.qteAcceptee > +l.qteLivree) throw new Error(`${art(l.article).code} : la quantité acceptée dépasse la quantité livrée.`);
    if (+l.qteAcceptee > 0 && !l.emplacement) throw new Error(`${art(l.article).code} : choisissez l'emplacement de destination.`);
  }
  rec.num = rec.num || nextNum('BR', 'receptions');
  for (const l of rec.lignes) {
    const q = +l.qteAcceptee || 0; if (q <= 0) continue;
    l.support = l.support || supportId();
    await addStock(l.article, l.emplacement, q, { support: l.support });
    await mvt({ type: 'Entrée (réception)', article: l.article, vers: l.emplacement, qte: q, ref: rec.num, cariste: rec.cariste || '', support: l.support });
  }
  rec.statut = 'validée'; rec.valideLe = stamp(); rec.validePar = CU.nom; rec.agent = rec.agent || CU.nom; rec.auteur = rec.auteur || CU.login;
  // fiche de contrôle
  const fc = { id: uid(), num: nextNum('FC', 'controles'), date: stamp(), origine: 'Réception', ref: rec.num, refId: rec.id, fournisseur: rec.fournisseur, transporteur: rec.transporteur, checks: rec.controle || {}, observations: rec.controle?.obs || '', agent: CU.nom, auteur: CU.login,
    lignes: rec.lignes.map(l => ({ article: l.article, qteCmd: l.qteCmd, qteLivree: l.qteLivree, qteAcceptee: l.qteAcceptee, etat: l.etat, obs: l.obs || '' })) };
  await S.put('controles', fc); rec.controleNum = fc.num;
  // réserves automatiques
  const res = [];
  for (const l of rec.lignes) {
    const dif = (+l.qteLivree || 0) - (+l.qteCmd || 0);
    let nature = l.etat && l.etat !== 'Conforme' ? l.etat : (dif < 0 && rec.bc ? 'Manquant' : (dif > 0 && rec.bc ? 'Excédent' : ''));
    if (!nature && +l.qteAcceptee < +l.qteLivree) nature = 'Non conforme';
    if (!nature) continue;
    const qa = nature === 'Manquant' ? -dif : nature === 'Excédent' ? dif : Math.max((+l.qteLivree || 0) - (+l.qteAcceptee || 0), 0) || (+l.qteLivree || 0);
    const r = { id: uid(), num: nextNum('FR', 'reserves'), date: stamp(), origine: 'Réception', ref: rec.num, refId: rec.id, article: l.article, nature, qte: qa, observations: [l.obs, rec.reserves].filter(Boolean).join(' — '), photo: rec.photo || '', decision: 'En attente', fournisseur: rec.fournisseur, transporteur: rec.transporteur, agent: CU.nom, auteur: CU.login };
    await S.put('reserves', r); res.push(r.num);
  }
  rec.reservesNums = res;
  await S.put('receptions', rec);
  await majBC(rec.bc);
  await log('Réception', 'Validation réception ' + rec.num, `${rec.lignes.length} ligne(s), ${res.length} réserve(s)`);
  return rec;
}
async function majBC(bcId) {
  const bc = find('commandesF', bcId); if (!bc || bc.statut === 'Annulé') return;
  const recs = D.receptions.filter(r => r.bc === bcId && r.statut === 'validée');
  const b = clone(bc); let complet = true, recu = false;
  for (const l of b.lignes) { l.qteRecue = sum(recs, r => sum(r.lignes.filter(x => x.article === l.article), x => x.qteAcceptee)); if (l.qteRecue < l.qte) complet = false; if (l.qteRecue > 0) recu = true; }
  b.statut = complet ? 'Soldé' : recu ? 'Reçu partiellement' : b.statut;
  await S.put('commandesF', b);
}
async function refuserReception(rec, motif) {
  rec.num = rec.num || nextNum('BR', 'receptions');
  rec.statut = 'refusée'; rec.motifRefus = motif; rec.valideLe = stamp(); rec.validePar = CU.nom; rec.auteur = rec.auteur || CU.login;
  const r = { id: uid(), num: nextNum('FR', 'reserves'), date: stamp(), origine: 'Réception', ref: rec.num, refId: rec.id, article: rec.lignes[0]?.article || '', nature: 'Livraison refusée', qte: sum(rec.lignes, l => l.qteLivree), observations: motif + (rec.reserves ? ' — ' + rec.reserves : ''), photo: rec.photo || '', decision: 'Retour fournisseur', fournisseur: rec.fournisseur, transporteur: rec.transporteur, agent: CU.nom, auteur: CU.login };
  await S.put('reserves', r); rec.reservesNums = [r.num];
  await S.put('receptions', rec);
  await log('Réception', 'Refus réception ' + rec.num, motif);
}
// 2. Transfert : modifie les emplacements, pas le stock global
async function transferer(aid, from, to, q, cariste, motif, type = 'Transfert') {
  q = +q; if (!(q > 0)) throw new Error('Quantité invalide.');
  if (from === to) throw new Error('Emplacements de départ et d’arrivée identiques.');
  const dispo = stockAt(aid, from); if (q > dispo) throw new Error(`Quantité insuffisante en ${emp(from).code} (${num(dispo)} disponible).`);
  const sup = D.stocks.find(x => x.id === aid + '__' + from)?.support;
  await addStock(aid, from, -q); await addStock(aid, to, q, sup ? { support: sup } : {});
  await mvt({ type, article: aid, de: from, vers: to, qte: q, cariste: cariste || '', motif: motif || '', support: sup || '' });
}
// 3. Préparation validée -> réserve les quantités (et les dépose en zone d'expédition)
const PRI = z => ({ 'Préparation': 0, 'Stockage': 1, 'Réception': 2 }[z] ?? 3);
function allouer(aid, q, used = {}) {
  const lots = D.stocks.filter(s => s.article === aid && s.qte > 0 && emp(s.emplacement).zone !== 'Expédition')
    .sort((a, b) => PRI(emp(a.emplacement).zone) - PRI(emp(b.emplacement).zone) || emp(a.emplacement).code.localeCompare(emp(b.emplacement).code, 'fr', { numeric: true }));
  const out = []; let r = q;
  for (const s of lots) { if (r <= 0) break; const k = aid + '__' + s.emplacement; const free = s.qte - (used[k] || 0); if (free <= 0) continue; const t = Math.min(r, free); used[k] = (used[k] || 0) + t; out.push({ emplacement: s.emplacement, q: t }); r -= t; }
  if (r > 0) out.push({ emplacement: lots[0]?.emplacement || art(aid).emplacement || '', q: r, rupture: true });
  return out;
}
function genererListe(cmds) {
  const lignes = [], used = {};
  for (const c of cmds) for (const l of c.lignes) for (const a of allouer(l.article, +l.qte, used)) lignes.push({ cmd: c.id, cmdNum: c.num, article: l.article, emplacement: a.emplacement, qteDemandee: a.q, qtePrelevee: '', anomalie: a.rupture ? 'Rupture' : '', ok: false });
  return lignes.sort((a, b) => emp(a.emplacement).code.localeCompare(emp(b.emplacement).code, 'fr', { numeric: true }));
}
async function validerPreparation(p) {
  if (p.statut === 'validée') throw new Error('Préparation déjà validée.');
  const need = {};
  for (const l of p.lignes) {
    if (l.qtePrelevee === '' || l.qtePrelevee == null) throw new Error(`${art(l.article).code} en ${emp(l.emplacement).code} : saisissez la quantité prélevée (0 si rupture).`);
    if (p.methode === 'unitaire' && !l.ok) throw new Error('Préparation unitaire : confirmez chaque prélèvement ligne par ligne.');
    const k = l.article + '__' + l.emplacement; need[k] = (need[k] || 0) + (+l.qtePrelevee);
  }
  for (const k in need) { const [a, e] = k.split('__'); if (need[k] > stockAt(a, e)) throw new Error(`Rupture : ${art(a).code} — ${num(need[k])} demandé(s) en ${emp(e).code}, ${num(stockAt(a, e))} en stock.`); }
  const quai = p.quai || D.emplacements.find(e => e.zone === 'Expédition')?.id;
  p.num = p.num || nextNum('BP', 'preparations');
  for (const l of p.lignes) if (+l.qtePrelevee > 0 && quai && l.emplacement !== quai) await transferer(l.article, l.emplacement, quai, +l.qtePrelevee, p.preparateur, 'Prélèvement ' + p.num, 'Prélèvement (préparation)');
  let conforme = true;
  for (const cid of p.commandes) {
    const c = clone(find('commandesC', cid));
    for (const cl of c.lignes) {
      const pl = p.lignes.filter(l => l.cmd === cid && l.article === cl.article);
      cl.qtePrelevee = sum(pl, l => l.qtePrelevee);
      cl.ecart = cl.qtePrelevee - cl.qte;
      if (cl.ecart !== 0 || pl.some(l => l.anomalie)) conforme = false;
    }
    c.statut = 'préparée'; c.preparation = p.num; c.preparateur = p.preparateur; c.datePrep = stamp();
    await S.put('commandesC', c);
  }
  p.statut = 'validée'; p.conforme = conforme; p.valideLe = stamp(); p.validePar = CU.nom; p.quai = quai; p.auteur = p.auteur || CU.login;
  await S.put('preparations', p);
  await log('Préparation', 'Validation préparation ' + p.num, `${p.commandes.length} commande(s), ${conforme ? 'conforme' : 'avec écarts'}`);
}
// 4. Expédition validée -> diminue le stock physique et disponible
async function validerExpedition(x) {
  if (x.statut === 'validée') throw new Error('Expédition déjà validée.');
  const cmds = x.commandes.map(id => find('commandesC', id));
  if (cmds.some(c => !c || c.statut !== 'préparée')) throw new Error('Seules les commandes préparées peuvent être expédiées.');
  if (!x.transporteur) throw new Error('Affectez un transporteur.');
  if (!x.immat) throw new Error("Saisissez l'immatriculation du véhicule.");
  if (!x.chauffeur) throw new Error('Identifiez le chauffeur.');
  const need = {};
  cmds.forEach(c => c.lignes.forEach(l => need[l.article] = (need[l.article] || 0) + (+l.qtePrelevee || 0)));
  for (const a in need) if (need[a] > stockPhys(a)) throw new Error(`Expédition impossible : ${art(a).code} — ${num(need[a])} à expédier, ${num(stockPhys(a))} en stock.`);
  if (Object.values(need).every(q => q <= 0)) throw new Error('Rien à expédier (quantités préparées nulles).');
  x.num = x.num || nextNum('BL', 'expeditions');
  for (const a in need) {
    let r = need[a];
    const lots = D.stocks.filter(s => s.article === a && s.qte > 0).sort((p, q) => (p.emplacement === x.quai ? -1 : 0) - (q.emplacement === x.quai ? -1 : 0) || zoneRank(emp(p.emplacement).zone) - zoneRank(emp(q.emplacement).zone));
    for (const s of lots) { if (r <= 0) break; const t = Math.min(r, s.qte); await addStock(a, s.emplacement, -t); await mvt({ type: 'Sortie (expédition)', article: a, de: s.emplacement, qte: t, ref: x.num }); r -= t; }
  }
  for (const c0 of cmds) { const c = clone(c0); c.statut = 'expédiée'; c.bl = x.num; c.dateExp = x.depart; await S.put('commandesC', c); }
  const limite = cmds.map(c => c.dateSouhaitee).filter(Boolean).sort()[0];
  x.dansDelais = !limite || x.depart.slice(0, 10) <= limite;
  x.client = cmds[0].client; x.statut = 'validée'; x.valideLe = stamp(); x.validePar = CU.nom; x.auteur = x.auteur || CU.login;
  x.lignes = []; cmds.forEach(c => c.lignes.forEach(l => x.lignes.push({ cmdNum: c.num, article: l.article, qteCmd: l.qte, qte: +l.qtePrelevee || 0 })));
  await S.put('expeditions', x);
  if (x.anomalies) { const r = { id: uid(), num: nextNum('FR', 'reserves'), date: stamp(), origine: 'Expédition', ref: x.num, refId: x.id, article: x.lignes[0]?.article, nature: 'Anomalie expédition', qte: 0, observations: x.anomalies, photo: x.photo || '', decision: 'En attente', transporteur: x.transporteur, client: x.client, agent: CU.nom, auteur: CU.login }; await S.put('reserves', r); }
  await log('Expédition', 'Expédition ' + x.num, `${cmds.map(c => c.num).join(', ')} — ${x.dansDelais ? 'dans les délais' : 'EN RETARD'}`);
}
// 5. Inventaire validé -> régularisation tracée
async function validerInventaire(inv) {
  if (inv.statut === 'validé') throw new Error('Inventaire déjà validé.');
  for (const l of inv.lignes) {
    if (l.physique === '' || l.physique == null) throw new Error(`${art(l.article).code} en ${emp(l.emplacement).code} : comptage manquant.`);
    l.ecart = (+l.physique) - (+l.theorique);
    if (l.ecart !== 0 && !l.justif) throw new Error(`${art(l.article).code} en ${emp(l.emplacement).code} : justifiez l'écart de ${num(l.ecart)}.`);
  }
  for (const l of inv.lignes) if (l.ecart) {
    const cur = stockAt(l.article, l.emplacement); const target = Math.max(cur + l.ecart, 0); const delta = target - cur;
    if (delta) { await addStock(l.article, l.emplacement, delta); await mvt({ type: 'Régularisation inventaire', article: l.article, vers: l.emplacement, qte: delta, ref: inv.num, motif: l.justif + (l.comment ? ' — ' + l.comment : '') }); }
  }
  inv.statut = 'validé'; inv.valideLe = stamp(); inv.validePar = CU.nom; inv.auteur = inv.auteur || CU.login;
  inv.nbEcarts = inv.lignes.filter(l => l.ecart).length; inv.fiabilite = inv.lignes.length ? 1 - inv.nbEcarts / inv.lignes.length : 1;
  inv.valeurEcarts = sum(inv.lignes, l => l.ecart * (+art(l.article).prix || 0));
  await S.put('inventaires', inv);
  await log('Inventaire', 'Validation inventaire ' + inv.num, `${inv.nbEcarts} écart(s), fiabilité ${pct(inv.fiabilite)}`);
}
// Annulation tracée (jamais de suppression silencieuse)
async function annulerDoc(t, o, motif) {
  const x = clone(o); x.annule = { par: CU.nom, login: CU.login, le: stamp(), motif }; x.statutAvant = x.statut; x.statut = t === 'commandesF' ? 'Annulé' : 'annulée';
  await S.put(t, x); await log('Documents', 'Annulation ' + (x.num || x.id), motif);
}

/* ---------- Alertes automatiques ---------- */
function alertes() {
  const A = [], t = today();
  for (const a of D.articles.filter(a => a.actif !== false)) {
    const p = stockPhys(a.id), d = p - stockRes(a.id);
    if (p <= 0) A.push({ k: 'ko', t: 'Rupture de stock', m: `${a.code} — ${a.designation}`, go: 'articles' });
    else if (d <= (+a.stockMin || 0)) A.push({ k: 'w', t: 'Stock minimum atteint', m: `${a.code} — ${a.designation} : ${num(d)} disponible(s) (min ${num(a.stockMin)})`, go: 'articles' });
  }
  for (const b of D.commandesF.filter(b => b.statut === 'Envoyé' || b.statut === 'Reçu partiellement')) if ((b.dateLivraison || '') <= t) A.push({ k: 'w', t: 'Réception en attente', m: `${b.num} — ${nom('fournisseurs', b.fournisseur)} (prévue le ${fmtD(b.dateLivraison)})`, go: 'reception' });
  for (const r of D.receptions.filter(r => r.statut === 'en attente')) A.push({ k: 'w', t: 'Réception non validée', m: `${r.num || 'Brouillon'} — ${nom('fournisseurs', r.fournisseur)}`, go: 'reception' });
  const dl = +CFG().delaiPrep || 1;
  for (const c of D.commandesC.filter(c => c.statut === 'à préparer' || c.statut === 'en préparation')) if (addDays(c.date, dl) <= t) A.push({ k: 'w', t: 'Commande non préparée', m: `${c.num} — ${nom('clients', c.client)} (reçue le ${fmtD(c.date)})`, go: 'preparation' });
  for (const c of D.commandesC.filter(c => !['expédiée', 'annulée'].includes(c.statut))) if (c.dateSouhaitee && c.dateSouhaitee < t) A.push({ k: 'ko', t: 'Expédition en retard', m: `${c.num} — ${nom('clients', c.client)} (attendue le ${fmtD(c.dateSouhaitee)})`, go: 'expedition' });
  const inv = D.inventaires.filter(i => i.statut === 'validé').sort(by('valideLe')).pop();
  if (inv && inv.nbEcarts) A.push({ k: 'i', t: "Écart d'inventaire", m: `${inv.num} : ${inv.nbEcarts} écart(s), valeur ${fdj(inv.valeurEcarts)}`, go: 'inventaire' });
  for (const i of D.inventaires.filter(i => i.statut === 'en cours')) { const n = i.lignes.filter(l => l.physique !== '' && +l.physique !== +l.theorique).length; if (n) A.push({ k: 'i', t: "Écart d'inventaire à justifier", m: `${i.num} : ${n} écart(s) constaté(s)`, go: 'inventaire' }); }
  if (typeof CU !== 'undefined' && CU && CU.role === 'admin') { const n = (D.demandes || []).filter(d => d.statut === 'en attente').length; if (n) A.unshift({ k: 'w', t: 'Mot de passe oublié', m: `${n} demande(s) de réinitialisation à traiter`, go: 'utilisateurs' }); }
  return A;
}
