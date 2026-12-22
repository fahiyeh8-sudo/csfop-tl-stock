/* ==========================================================================
   CSFOP-TL STOCK — fonctionnement avec et sans internet
   1. Version en ligne : copie locale des données + file d'attente des
      enregistrements faits pendant une coupure, envoyés au retour du réseau.
   2. Version hors ligne (dossier à ouvrir sur un PC) : données dans le navigateur
      du PC, téléchargeable depuis le module Sauvegarde.
   3. Synchronisation par fichier entre les deux versions (le plus récent gagne).
   ========================================================================== */
const PAQUET = window.CSFOP_HORS_LIGNE || null; // présent seulement dans la version hors ligne
const NET = { horsLigne: false, attente: 0, sync: false, derniere: null, ecouteurs: [] };
const QKEY = 'csfop:file-attente';
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const cacheKey = c => 'csfop:cache:' + c;
const fileAttente = () => lsGet(QKEY, []);
const aUnCache = () => { try { return localStorage.getItem(cacheKey('g_users')) != null; } catch (e) { return false; } };
function erreurReseau(e) {
  if (!navigator.onLine) return true;
  const c = String(e && e.code || '').toLowerCase();
  if (['unavailable', 'deadline_exceeded', 'deadline-exceeded', 'timeout', 'network', 'offline'].includes(c)) return true;
  if (e instanceof TypeError) return true;
  return /network|réseau|fetch|offline|délai|timeout|connexion/i.test(e && e.message || '');
}
const avecDelai = (p, ms) => Promise.race([p, sleep(ms).then(() => { throw Object.assign(new Error('Délai dépassé (connexion lente ou absente)'), { code: 'timeout' }); })]);
function netNotifier() { NET.attente = fileAttente().length; NET.ecouteurs.forEach(f => { try { f(); } catch (e) { } }); }
function setHorsLigne(v) { if (NET.horsLigne !== v) { NET.horsLigne = v; netNotifier(); } }

/* Base « en ligne avec copie locale » : lit la base partagée, garde une copie,
   et met en file d'attente ce qui ne peut pas être envoyé. */
function CacheBE(db) {
  let inner = db ? DbBE(db) : null;
  const lire = c => lsGet(cacheKey(c), null);
  const ecrire = (c, a) => lsSet(cacheKey(c), a);
  const appliquer = (c, a) => { // rejoue la file d'attente sur une liste fraîche
    for (const [k, col, o] of fileAttente()) if (col === c) { if (k === 'put') { const i = a.findIndex(x => x.id === o.id); if (i >= 0) a[i] = o; else a.push(o); } else { const i = a.findIndex(x => x.id === o); if (i >= 0) a.splice(i, 1); } }
    return a;
  };
  const patch = (c, k, o) => { const a = lire(c); if (!a) return; if (k === 'put') { const i = a.findIndex(x => x.id === o.id); if (i >= 0) a[i] = o; else a.push(o); } else { const i = a.findIndex(x => x.id === o); if (i >= 0) a.splice(i, 1); } ecrire(c, a); };
  const enfiler = (k, c, o) => { const q = fileAttente(); q.push([k, c, o]); if (!lsSet(QKEY, q)) toast('Mémoire de l’appareil pleine : cette saisie n’a pas pu être gardée hors ligne.', 'e'); netNotifier(); };
  const envoyer = (k, c, o) => avecDelai(k === 'put' ? inner.put(c, o) : inner.del(c, o), 12000);
  const be = { name: 'db', cache: true,
    get connecte() { return !!inner; },
    brancher(d) { if (d && !inner) { inner = DbBE(d); DBREF = d; } },
    async list(c, big) {
      if (inner && navigator.onLine) {
        try { const r = await avecDelai(inner.list(c, big), 15000); ecrire(c, r); setHorsLigne(false); return appliquer(c, r.slice()); }
        catch (e) { if (!erreurReseau(e)) throw e; setHorsLigne(true); }
      } else setHorsLigne(true);
      const r = lire(c);
      if (r) return appliquer(c, r.slice());
      if (c.startsWith('g_users')) throw Object.assign(new Error('Aucune copie locale des données et pas de connexion.'), { code: 'offline' });
      return appliquer(c, []);
    },
    async put(c, o) {
      patch(c, 'put', o);
      if (inner && navigator.onLine && !fileAttente().length) {
        try { await envoyer('put', c, o); setHorsLigne(false); return; } catch (e) { if (!erreurReseau(e)) throw e; setHorsLigne(true); }
      }
      enfiler('put', c, o); planifierSync();
    },
    async del(c, id) {
      patch(c, 'del', id);
      if (inner && navigator.onLine && !fileAttente().length) {
        try { await envoyer('del', c, id); setHorsLigne(false); return; } catch (e) { if (!erreurReseau(e)) throw e; setHorsLigne(true); }
      }
      enfiler('del', c, id); planifierSync();
    },
    async vider() { // envoie la file d'attente dans l'ordre
      if (NET.sync || !navigator.onLine) return false;
      if (!inner && window.claude && window.claude.use) { try { be.brancher(await avecDelai(window.claude.use('db'), 10000)); } catch (e) { } }
      if (!inner) return false;
      let q = fileAttente(); if (!q.length) { setHorsLigne(false); return true; }
      NET.sync = true; netNotifier(); let ok = true, rejet = 0;
      try {
        while ((q = fileAttente()).length) {
          const [k, c, o] = q[0];
          try { await envoyer(k, c, o); }
          catch (e) { if (erreurReseau(e)) { ok = false; setHorsLigne(true); break; } console.warn('Opération refusée par la base :', e); rejet++; }
          q = fileAttente(); q.shift(); lsSet(QKEY, q); netNotifier();
        }
      } finally { NET.sync = false; }
      if (ok) { setHorsLigne(false); NET.derniere = stamp(); netNotifier(); if (rejet) toast(`${rejet} opération(s) refusée(s) par la base partagée (droits insuffisants).`, 'w'); }
      return ok;
    } };
  return be;
}
let syncTimer = null;
function planifierSync(ms = 4000) { clearTimeout(syncTimer); syncTimer = setTimeout(synchroniser, ms); }
async function synchroniser(manuel) {
  if (!S.be || !S.be.vider) return;
  const avant = fileAttente().length;
  const ok = await S.be.vider();
  if (ok && avant) {
    try { await S.loadAll(); if (typeof render === 'function' && CU && !document.querySelector('#modal.on') && !document.querySelector('#askbox')) render(); } catch (e) { }
    toast(`Connexion rétablie : ${avant} enregistrement(s) envoyé(s) à la base du centre.`);
  } else if (manuel) toast(ok ? 'Tout est synchronisé.' : 'Pas de connexion : les saisies restent gardées sur cet appareil.', ok ? undefined : 'w');
  if (!ok && fileAttente().length) planifierSync(30000);
}
window.addEventListener('online', () => { setHorsLigne(false); planifierSync(800); });
window.addEventListener('offline', () => setHorsLigne(true));

/* Indicateur dans la barre du haut */
function netHTML() { return `<button type="button" class="btn s netst" id="netst" aria-live="polite"></button>`; }
function netMaj() {
  const b = $('#netst'); if (!b) return;
  let cls, txt, tip;
  if (PAQUET) { cls = 'pc'; txt = 'Hors ligne (PC)'; tip = 'Version hors ligne : les données sont enregistrées sur ce PC. Synchronisez avec la version en ligne depuis Sauvegarde.'; }
  else if (!S.be || !S.be.cache) { cls = 'pc'; txt = 'Local'; tip = 'Données enregistrées dans ce navigateur.'; }
  else if (NET.sync) { cls = 'sync'; txt = 'Synchronisation…'; tip = 'Envoi des saisies gardées sur l’appareil.'; }
  else if (NET.horsLigne || !navigator.onLine) { cls = 'off'; txt = 'Hors ligne' + (NET.attente ? ' · ' + NET.attente : ''); tip = `Pas de connexion. Vous pouvez continuer à travailler : ${NET.attente} saisie(s) en attente, envoyée(s) automatiquement au retour d’internet.`; }
  else if (NET.attente) { cls = 'sync'; txt = NET.attente + ' en attente'; tip = 'Cliquez pour envoyer maintenant.'; }
  else { cls = 'on'; txt = 'En ligne'; tip = 'Connecté à la base du centre. Tout est synchronisé.'; }
  b.className = 'btn s netst ' + cls; b.innerHTML = `<i></i><span>${esc(txt)}</span>`; b.title = tip; b.setAttribute('aria-label', txt + ' — ' + tip);
  b.onclick = () => PAQUET ? (location.hash = 'sauvegarde') : synchroniser(true);
}
NET.ecouteurs.push(netMaj);

/* ---------- Synchronisation par fichier ---------- */
const T_SYNC_G = ['users', 'config', 'missions', 'rendus', 'demandes'];
async function exportSync() {
  const d = await exportAll(); d.sync = true; d.source = PAQUET ? 'hors-ligne' : 'en-ligne';
  d.suppressions = await S.be.list(colName('suppressions'), false);
  return d;
}
async function fusionner(data, modes, onProg) {
  const res = { ajout: 0, maj: 0, supp: 0, ignores: 0 };
  const taches = [];
  if (modes.includes('g')) for (const t of T_SYNC_G) taches.push([colName(t), data.global && data.global[t]]);
  for (const m of modes.filter(m => m !== 'g')) for (const t of T_MODE) taches.push([colName(t, m), data[m] && data[m][t]]);
  let n = 0;
  const tombes = new Map((await S.be.list(colName('suppressions'), false)).map(s => [s.id, s]));
  for (const [col, rows] of taches) {
    n++; onProg && onProg(n, taches.length);
    const ici = new Map((await S.be.list(col, BIG.includes(col.slice(2)))).map(o => [o.id, o]));
    for (const o of rows || []) {
      const e = ici.get(o.id), tb = tombes.get(col + '|' + o.id);
      if (!e && tb && (tb._maj || 0) >= (o._maj || 0)) { res.ignores++; continue; } // supprimée ici après sa dernière modification
      if (!e) { await S.be.put(col, o); ici.set(o.id, o); res.ajout++; }
      else if ((o._maj || 0) > (e._maj || 0)) { await S.be.put(col, o); ici.set(o.id, o); res.maj++; }
      else res.ignores++;
    }
    for (const s of (data.suppressions || []).filter(s => s.col === col)) {
      const e = ici.get(s.rid);
      if (e && (e._maj || 0) <= (s._maj || 0)) { await S.be.del(col, s.rid); res.supp++; }
    }
  }
  for (const s of data.suppressions || []) { const l = tombes.get(s.id); if (!l || (l._maj || 0) < (s._maj || 0)) await S.be.put(colName('suppressions'), s); }
  await S.loadAll();
  return res;
}

/* ---------- Téléchargement de la version hors ligne (.zip) ---------- */
const APP_FILES = ['index.html', 'confidentialite.html', 'cgu.html', 'css/pages.css', 'manifest.webmanifest', 'favicon.ico', 'img/favicon.svg', 'img/favicon-32.png', 'img/apple-touch-icon.png', 'img/icon-192.png', 'img/icon-512.png', 'js/securite.js', 'js/consent.js', 'img/logo.png', 'img/thumb.png', 'lib/jspdf.umd.min.js', 'lib/jspdf.plugin.autotable.min.js', 'lib/pdf.min.js', 'lib/pdf.worker.min.js',
  'lib/fonts/fonts.css', 'lib/fonts/Inter-latin.woff2', 'lib/fonts/Inter-latin-ext.woff2', 'lib/fonts/InterTight-latin.woff2', 'lib/fonts/InterTight-latin-ext.woff2',
  'js/logo.js', 'js/core.js', 'js/docs.js', 'js/seed.js', 'js/ui.js', 'js/ops.js', 'js/res.js', 'js/admin.js', 'js/pedago.js', 'js/extra.js', 'js/ia.js', 'js/formation.js', 'js/pwd.js',
  'js/annuaire.js', 'js/videos.js', 'js/studio.js', 'js/horloge.js', 'js/chrono.js', 'js/agent.js', 'js/cours.js', 'js/importer.js', 'js/activites.js', 'js/horsligne.js', 'js/main.js', 'livre/CSFOP-TL_STOCK_Guide_utilisation.pdf', 'formation/CSFOP-TL_Formation_de_formateurs_2_jours.pdf', 'formation/CSFOP-TL_Formation_de_formateurs_2_jours.docx',
  'activites/CSFOP-TL_Activites_Niveau1_Decouverte.docx', 'activites/CSFOP-TL_Activites_Niveau1_Decouverte.pdf', 'activites/CSFOP-TL_Activites_Niveau1_Decouverte.pptx', 'activites/CSFOP-TL_Activites_Niveau2_Application.docx', 'activites/CSFOP-TL_Activites_Niveau2_Application.pdf', 'activites/CSFOP-TL_Activites_Niveau2_Application.pptx', 'activites/CSFOP-TL_Activites_Niveau3_Maitrise.docx', 'activites/CSFOP-TL_Activites_Niveau3_Maitrise.pdf', 'activites/CSFOP-TL_Activites_Niveau3_Maitrise.pptx', 'activites/CSFOP-TL_Activites_Corrige_formateur.pdf'];
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(fichiers) { // archive ZIP sans compression (lisible par Windows, macOS, Linux)
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const now = new Date(), dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)), dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate());
  for (const [nom, data] of fichiers) {
    const n = enc.encode(nom), crc = crc32(data), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true);
    h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), n, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), n); off += 30 + n.length + data.length;
  }
  const cs = central.reduce((t, x) => t + x.length, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, fichiers.length, true); e.setUint16(10, fichiers.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
const LISEZ_MOI = d => `CSFOP-TL STOCK — VERSION HORS LIGNE
====================================

Préparée le ${d}.

1. Copiez le dossier « CSFOP-TL_STOCK_hors_ligne » sur le PC (ou sur une clé USB).
   Décompressez-le d'abord : un clic droit sur le fichier .zip, puis « Extraire tout ».
2. Ouvrez le fichier index.html avec Google Chrome, Microsoft Edge ou Firefox
   (double-clic, ou clic droit > Ouvrir avec).
3. Connectez-vous avec votre identifiant habituel. Aucune connexion internet n'est nécessaire.

Les données saisies sont enregistrées dans le navigateur de CE PC.
Utilisez toujours le même PC et le même navigateur.

SYNCHRONISER AVEC LA VERSION EN LIGNE
- Dans la version hors ligne : Sauvegarde > « Exporter pour synchronisation ».
- Dans la version en ligne (avec internet) : Sauvegarde > « Fusionner un fichier ».
- Dans l'autre sens, faites la même chose depuis la version en ligne.
La donnée la plus récente l'emporte. Après une longue période hors ligne,
faites un inventaire des articles manipulés des deux côtés.

CONFIDENTIALITÉ : ce dossier peut contenir les données du centre et les comptes
utilisateurs (mots de passe chiffrés). Gardez la clé USB en lieu sûr.
Les vidéos pédagogiques ne sont pas incluses ; elles restent dans la version en ligne.
`;
async function telechargerPaquet(avecDonnees, onProg) {
  const dossier = 'CSFOP-TL_STOCK_hors_ligne/', enc = new TextEncoder(), fichiers = [];
  let i = 0;
  for (const f of APP_FILES) {
    onProg && onProg(++i, APP_FILES.length + 2);
    const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw new Error('Fichier introuvable : ' + f);
    let data = new Uint8Array(await r.arrayBuffer());
    if (f === 'index.html') {
      const info = JSON.stringify({ cree: stamp(), par: CU ? CU.nom : '', donnees: !!avecDonnees }).replace(/</g, '\\u003c');
      const html = new TextDecoder().decode(data).replace('<script src="lib/jspdf.umd.min.js"></script>', `<script>window.CSFOP_HORS_LIGNE=${info};</script>\n${avecDonnees ? '<script src="js/donnees-initiales.js"></script>\n' : ''}<script src="lib/jspdf.umd.min.js"></script>`);
      data = enc.encode(html);
    }
    fichiers.push([dossier + f, data]);
  }
  if (avecDonnees) { const d = await exportSync(); fichiers.push([dossier + 'js/donnees-initiales.js', enc.encode('window.CSFOP_DONNEES = ' + JSON.stringify(d).replace(/</g, '\\u003c') + ';\n')]); }
  fichiers.push([dossier + 'LISEZ-MOI.txt', enc.encode(LISEZ_MOI(fmtD(stamp())))]);
  onProg && onProg(APP_FILES.length + 2, APP_FILES.length + 2);
  await saveFile(`CSFOP-TL_STOCK_hors_ligne_${today()}.zip`, zipStore(fichiers));
}

/* Démarrage de la version hors ligne : charge les données intégrées au premier lancement */
async function initPaquet(msg) {
  S.be = LocalBE();
  await S.loadTables(T_GLOBAL);
  const d = window.CSFOP_DONNEES;
  if (!D.users.length && d) {
    msg && msg('Installation des données du centre sur ce PC…');
    S.batch = [];
    for (const t of [...T_SYNC_G, 'suppressions']) (t === 'suppressions' ? d.suppressions : d.global && d.global[t] || []).forEach(o => S.batch.push(['put', colName(t), o]));
    for (const m of ['r', 's']) for (const t of T_MODE) (d[m] && d[m][t] || []).forEach(o => S.batch.push(['put', colName(t, m), o]));
    await S.flush();
    await S.loadTables(T_GLOBAL);
  }
}

/* Carte « Avec ou sans internet » du module Sauvegarde */
function syncCardHTML() {
  const q = fileAttente().length;
  return `<div class="card" id="hlCard"><h2>Avec ou sans internet</h2>
   ${PAQUET ? `<p>Vous utilisez la <b>version hors ligne</b> installée sur ce PC${PAQUET.cree ? ' (préparée le ' + esc(fmtD(PAQUET.cree)) + ')' : ''}. Les données sont enregistrées dans ce navigateur.</p>`
    : `<p>État : <b>${NET.horsLigne || !navigator.onLine ? 'hors ligne' : 'en ligne'}</b> · ${q} saisie(s) en attente d’envoi. En cas de coupure, continuez à travailler : les saisies sont gardées sur l’appareil et envoyées automatiquement au retour d’internet.</p>`}
   <div class="g2" style="gap:12px">
    <div><h3>1. Exporter pour synchronisation</h3><p class="mut sm">Fichier contenant toutes les données de cette version, à fusionner dans l’autre version.</p><button class="btn p" id="hlExp">${ic('download')}Exporter pour synchronisation</button></div>
    <div><h3>2. Fusionner un fichier</h3><p class="mut sm">Ajoute les données d’un fichier exporté par l’autre version. Pour chaque fiche, la plus récente est conservée ; rien n’est effacé, sauf les suppressions faites de l’autre côté.</p><input type="file" accept=".json,application/json" id="hlFile" aria-label="Fichier à fusionner"><div class="row" style="margin-top:6px"><label class="chk"><input type="checkbox" id="hlR" checked>Entrepôt réel</label><label class="chk"><input type="checkbox" id="hlS" checked>Simulation</label><label class="chk"><input type="checkbox" id="hlG" checked>Utilisateurs et paramètres</label></div><button class="btn o" id="hlImp" style="margin-top:6px">Fusionner</button></div>
   </div>
   ${PAQUET ? '' : `<hr style="border:0;border-top:1px solid var(--line);margin:14px 0"><h3>Version hors ligne pour un PC sans internet</h3><p class="mut sm">Télécharge un dossier (.zip) à décompresser sur le PC ou sur une clé USB, puis ouvrir <b>index.html</b> avec Chrome, Edge ou Firefox. Elle fonctionne sans aucune connexion. Les vidéos pédagogiques et l’assistant IA restent dans la version en ligne.</p><label class="chk"><input type="checkbox" id="hlDon" checked>Inclure les données actuelles du centre et les comptes (mots de passe chiffrés) — gardez le fichier en lieu sûr</label><button class="btn p" id="hlZip" style="margin-top:8px">${ic('download')}Télécharger la version hors ligne</button>`}
   <p class="mut sm" style="margin-top:10px">Conseil : si un même article est manipulé dans les deux versions pendant la coupure, faites un inventaire de cet article après la fusion.</p></div>`;
}
function syncCardBind(prog, done) {
  $('#hlExp').onclick = async () => { const p = prog('Lecture des données…'); const d = await run(exportSync); if (d) { p(1, 1); await saveFile(`csfop-tl-stock_synchro_${PAQUET ? 'hors-ligne' : 'en-ligne'}_${today()}.json`, new Blob([JSON.stringify(d)], { type: 'application/json' })); await log('Sauvegarde', 'Export pour synchronisation'); } done(); };
  $('#hlImp').onclick = async () => {
    const f = $('#hlFile').files[0]; if (!f) return toast('Choisissez le fichier exporté par l’autre version.', 'w');
    let data; try { data = JSON.parse(await f.text()); } catch (e) { return toast('Fichier illisible.', 'e'); }
    if (data.app !== 'CSFOP-TL STOCK') return toast("Ce fichier n'est pas un fichier CSFOP-TL STOCK.", 'e');
    const modes = [$('#hlR').checked && 'r', $('#hlS').checked && 's', $('#hlG').checked && 'g'].filter(Boolean); if (!modes.length) return;
    if (!(await ask(`Fusionner le fichier du ${fmtD(data.date)} (${data.source === 'hors-ligne' ? 'version hors ligne' : data.source === 'en-ligne' ? 'version en ligne' : 'sauvegarde'}) ?\nLes fiches plus récentes du fichier remplacent celles d’ici ; les autres sont conservées.`, { ok: 'Fusionner' }))) return;
    const p = prog('Fusion des données…'); const r = await run(() => fusionner(data, modes, p));
    if (r) { await log('Sauvegarde', 'Fusion (synchronisation)', `${r.ajout} ajout(s), ${r.maj} mise(s) à jour, ${r.supp} suppression(s)`); toast(`Fusion terminée : ${r.ajout} ajout(s), ${r.maj} mise(s) à jour, ${r.supp} suppression(s).`); }
    done(true);
  };
  const z = $('#hlZip'); if (z) z.onclick = async () => { const p = prog('Préparation de la version hors ligne…'); const ok = await run(() => telechargerPaquet($('#hlDon').checked, p)); if (ok) await log('Sauvegarde', 'Téléchargement version hors ligne', $('#hlDon').checked ? 'avec données' : 'sans données'); done(); };
}
