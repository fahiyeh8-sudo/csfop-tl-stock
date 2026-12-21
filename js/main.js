'use strict';
/* ============ Démarrage, connexion, navigation ============ */
let lastLoad = 0;
const APP_VERSION = 'version 2.0';
const sess = { get(k) { try { return sessionStorage.getItem('csfop_' + k); } catch (e) { return null; } }, set(k, v) { try { v == null ? sessionStorage.removeItem('csfop_' + k) : sessionStorage.setItem('csfop_' + k, v); } catch (e) { } } };

function render() {
  if (!CU) return;
  let r = location.hash.slice(1) || 'accueil'; if (!MODMAP[r]) r = 'accueil';
  const old = $('main'), m = document.createElement('main'); old.replaceWith(m);
  document.body.classList.remove('menu');
  $$('#side .nav').forEach(a => a.classList.toggle('on', a.dataset.m === (NAV_PARENT[r] || r)));
  $('#top .t').textContent = MODMAP[NAV_PARENT[r] || r].t;
  if (r === 'pedagogie' && CU.role === 'apprenant') $('#top .t').textContent = 'Mes missions';
  if (!can(r)) { m.innerHTML = head('Accès refusé', `Votre profil (${esc(ROLES[CU.role])}) n’a pas accès à ce module. Contactez l’administrateur.`); return; }
  try { VIEWS[r](); } catch (e) { console.error(e); m.innerHTML = head('Erreur d’affichage', esc(e.message)); }
  document.title = MODMAP[NAV_PARENT[r] || r].t + ' — CSFOP-TL STOCK';
  m.insertAdjacentHTML('beforeend', `<footer class="pied"><span><b>CSFOP-TL STOCK</b> ${APP_VERSION}</span><span>Centre sectoriel de formation professionnelle aux métiers du transport et de la logistique — Balbala, Djibouti</span><span>© ${new Date().getFullYear()} CSFOP-TL</span></footer>`);
  const n = alertes().length; $('#bellN').textContent = n; $('#bellN').hidden = !n; $('#bell').setAttribute('aria-label', n ? 'Alertes : ' + n : 'Alertes');
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', async () => { if (!CU) return; if (Date.now() - lastLoad > 45000) { await reloadData(); } render(); });
async function reloadData() { try { await S.loadAll(); lastLoad = Date.now(); } catch (e) { toast('Actualisation impossible : ' + (e.message || e), 'e'); } }

function buildNav() {
  $('#side').innerHTML = `<div class="brand">${LOGO_SVG}<div><b>CSFOP-TL STOCK</b><small>Gestion d’entrepôt · Balbala</small></div></div>` +
    MODULES.map(g => { const it = g.items.filter(([id]) => can(id) && !NAV_PARENT[id]); return it.length ? `<div class="grp">${esc(g.g)}</div>` + it.map(([id, t, i]) => `<a class="nav" href="#${id}" data-m="${id}">${ic(i)}<span>${esc(id === 'pedagogie' && CU.role === 'apprenant' ? 'Mes missions' : t)}</span>${id === 'pedagogie' && CU.role === 'apprenant' ? `<span class="n">${mesMissions().filter(m => (rendu(m.id, CU.login)?.statut || 'à faire') === 'à faire').length || ''}</span>` : ''}</a>`).join('') : ''; }).join('') + `<p class="legal"><a href="confidentialite.html" target="_blank" rel="noopener">Confidentialité</a> · <a href="cgu.html" target="_blank" rel="noopener">Conditions d’utilisation</a> · <a href="#" data-cookies>Gérer les cookies</a></p>`;
  const r = location.hash.slice(1) || 'accueil'; $$('#side .nav').forEach(a => a.classList.toggle('on', a.dataset.m === (NAV_PARENT[r] || r)));
}
async function setupInstall() {
  try {
    const inst = DESK && DESK.install; if (!inst || DESK.fs) return; // déjà dans l'application de bureau
    const st = await inst.state(); if (st !== 'available' && st !== 'installed') return;
    const b = document.createElement('button'); b.className = 'btn s'; b.id = 'inst';
    b.innerHTML = ic('download') + '<span>' + (st === 'installed' ? 'Ouvrir l’app' : 'Installer') + '</span>';
    b.title = st === 'installed' ? 'Ouvrir dans l’application de bureau' : 'Installer CSFOP-TL STOCK comme application de bureau';
    b.onclick = async () => { try { if (st === 'installed') await inst.open?.(); else await inst.request(); } catch (e) { toast('Installation : ' + (e.message || e), 'w'); } };
    const p = $('#pwd') || $('#logout'); if (p) p.before(b);
  } catch (e) { }
}
function buildApp() {
  $('#root').innerHTML = `<div id="simbar">MODE SIMULATION PÉDAGOGIQUE — données séparées de l’entrepôt réel</div><div id="localbar">${DEMO_CHOISIE ? 'Démonstration : données fictives enregistrées dans ce navigateur, la base réelle du centre n’est pas modifiée. <a href="#" id="quitterDemo2" style="color:#fff;font-weight:700">Quitter la démonstration</a>' : PUBLIC_DEMO ? 'Version de démonstration publique : vos manipulations restent dans ce navigateur et n’affectent pas les données du CSFOP-TL.' : 'Base de données partagée indisponible dans cette vue : les données sont enregistrées dans ce navigateur uniquement.'}</div>
  <a class="skip" href="#" id="skipMain">Aller au contenu</a><div id="app"><aside id="side" aria-label="Menu principal"></aside><div><header id="top">
   <button class="btn s" id="burger" aria-label="Menu">${ic('menu')}</button><span class="t"></span>
   ${canSwitchMode() ? `<div class="mode" role="group" aria-label="Données"><button id="mR">Entrepôt réel</button><button id="mS" class="sim">Simulation</button></div>` : CU.role === 'apprenant' ? '<span class="tag w">Simulation</span>' : ''}
   ${horlogeHTML()}
   ${netHTML()}
   <button class="btn s" id="refresh" title="Actualiser les données" aria-label="Actualiser">${ic('refresh')}</button>
   <button class="btn s bell" id="bell" aria-label="Alertes">${ic('bell')}<span class="c" id="bellN" hidden>0</span></button>
   <div class="who"><b>${esc(CU.nom)}</b><br><small>${esc(ROLES[CU.role])}</small></div>
   ${CU.role === 'admin' ? `<button class="btn s" id="pwd" title="Changer mon mot de passe" aria-label="Changer mon mot de passe">${ic('key')}</button>` : ''}<button class="btn s" id="logout" title="Déconnexion">${ic('out')}<span>Quitter</span></button></header><main></main></div></div>`;
  if (S.be.name !== 'db' && !PAQUET) $('#localbar').style.display = 'block';
  netMaj();
  if ($('#quitterDemo2')) $('#quitterDemo2').onclick = e => { e.preventDefault(); basculerDemo(false); };
  setupInstall();
  demarrerHorloge();
  presenceInit();
  agentInit();
  buildNav(); syncMode();
  $('#skipMain').onclick = e => { e.preventDefault(); const m = $('main'); m.tabIndex = -1; m.focus(); };
  $('#burger').onclick = () => document.body.classList.toggle('menu');
  $('#side').onclick = e => { if (e.target.closest('.nav')) document.body.classList.remove('menu'); };
  document.addEventListener('click', e => { if (document.body.classList.contains('menu') && !e.target.closest('#side') && !e.target.closest('#burger')) document.body.classList.remove('menu'); });
  if ($('#mR')) { $('#mR').onclick = () => setMode('r'); $('#mS').onclick = () => setMode('s'); }
  $('#refresh').onclick = async () => { await reloadData(); buildNav(); render(); toast('Données actualisées.'); };
  $('#bell').onclick = () => { const A = alertes(); openModal(`Alertes automatiques (${A.length})`, (A.map(alertHTML).join('') || '<p class="mut">Aucune alerte.</p>') + '<div class="foot"><button class="btn" data-x="close">Fermer</button></div>'); $$('#modal a').forEach(a => a.addEventListener('click', closeModal)); };
  $('#logout').onclick = async () => { await presenceQuit(); await log('Connexion', 'Déconnexion'); CU = null; sess.set('uid', null); loginScreen(); };
  if ($('#pwd')) $('#pwd').onclick = pwdForm;
}
function syncMode() { document.body.classList.toggle('sim', MODE === 's'); if ($('#mR')) { $('#mR').classList.toggle('on', MODE === 'r'); $('#mS').classList.toggle('on', MODE === 's'); } }
async function setMode(m) {
  if (m === MODE) return; if (CU.role === 'apprenant' && m === 'r') return;
  MODE = m; sess.set('mode', m); syncMode();
  $('main').innerHTML = '<div class="empty">Chargement des données…</div>';
  await run(() => S.loadTables(T_MODE)); lastLoad = Date.now(); buildNav(); render();
  toast(m === 's' ? 'Mode simulation : données pédagogiques.' : 'Entrepôt réel.', m === 's' ? 'w' : '');
}
function pwdForm() {
  if (!CU || CU.role !== 'admin') return toast('Seul l’administrateur peut changer les mots de passe.', 'e');
  openModal('Changer mon mot de passe', `<form id="pw"><div class="f"><label>Mot de passe actuel<input type="password" name="a" required autocomplete="current-password"></label><label>Nouveau mot de passe<input type="password" name="n" required minlength="6" autocomplete="new-password"></label><label>Confirmation<input type="password" name="c" required autocomplete="new-password"></label></div><div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Enregistrer</button></div></form>`);
  $('#pw').onsubmit = async e => { e.preventDefault(); const v = readForm($('#pw')); const u = find('users', CU.id);
    if (await hashPwd(v.a, u.salt) !== u.hash) return toast('Mot de passe actuel incorrect.', 'e'); if (v.n.length < 6) return toast('6 caractères minimum.', 'e'); if (v.n !== v.c) return toast('La confirmation ne correspond pas.', 'e');
    const n = await makeUser(u, v.n); if (await run(async () => { await S.put('users', { ...clone(u), salt: n.salt, hash: n.hash, mustChange: false, pwdMaj: stamp(), pwdPar: CU.nom }); await log('Connexion', 'Changement de mot de passe'); }, 'Mot de passe modifié.')) closeModal(); };
}

async function enter(u) {
  CU = u; sess.set('uid', u.id);
  MODE = u.role === 'apprenant' ? 's' : (canSwitchMode() && sess.get('mode') === 's' ? 's' : 'r');
  $('#root').innerHTML = '<div class="empty" style="padding:80px">Chargement de l’entrepôt…</div>';
  await S.loadTables(T_MODE); lastLoad = Date.now();
  buildApp(); render();
  if (u.role === 'admin') autoBackup(false).catch(e => console.warn('Sauvegarde auto', e));
}
function loginScreen() {
  closeModal();
  document.body.classList.remove('sim');
  $('#root').innerHTML = `<div id="login"><div class="l">${LOGO_SVG.replace('width="46" height="46"', 'width="84" height="84"')}<h1>CSFOP-TL STOCK</h1><p>La gestion intelligente des stocks, au service de la formation professionnelle.</p>
   <div style="max-width:460px">${warehouseSVG()}</div><p style="font-size:14px">${esc(CFG().centre)} — ${esc(CFG().adresse)}</p></div>
   <div class="r"><form id="lf"><h2>Connexion</h2>${PUBLIC_DEMO ? '<p class="demo" style="margin-top:0"><b>Démonstration publique.</b> Essayez l’application avec un compte de démonstration ci-dessous : chaque profil (administrateur, réception, préparation, formateur, apprenant…) a ses propres écrans.</p>' : ''}<label>Identifiant<input name="login" autocomplete="username" required autocapitalize="none"></label><label>Mot de passe<input type="password" name="pwd" autocomplete="current-password" required></label><button class="btn p" style="justify-content:center">Se connecter</button><a href="#" id="oubli">Mot de passe oublié ?</a>
   ${CFG().demoComptes ? `<div class="demo"><b>Comptes de démonstration</b> (mot de passe <code>${DEMO_PWD}</code>) :<br>${DEMO_USERS.map(u => `<a href="#" data-demo="${u[0]}">${u[0]}</a>`).join(' · ')}${PUBLIC_DEMO ? '' : '<br><span>À désactiver dans Paramètres avant l’utilisation réelle.</span>'}</div>` : ''}
   ${DBREF && !DEMO_CHOISIE ? `<div class="demo"><b>Découvrir l’application</b><br><span>Ouvrez la démonstration : comptes d’essai (mot de passe <code>${DEMO_PWD}</code>) sur des données fictives, sans toucher à la base réelle du centre.</span><br><button type="button" class="btn s" id="ouvrirDemo" style="margin-top:6px">Ouvrir la démonstration</button></div>` : ''}
   ${DEMO_CHOISIE ? `<div class="demo"><button type="button" class="btn s" id="quitterDemo">Quitter la démonstration (base réelle)</button></div>` : ''}
   <p class="mut sm" id="lErr" role="alert"></p><p class="legal"><a href="confidentialite.html" target="_blank" rel="noopener">Confidentialité</a> · <a href="cgu.html" target="_blank" rel="noopener">Conditions d’utilisation</a> · <a href="#" data-cookies>Gérer les cookies</a></p></form></div></div>`;
  const f = $('#lf'); setTimeout(() => f.login.focus(), 30);
  $('#oubli').onclick = e => { e.preventDefault(); oubliForm(f.login.value); };
  if ($('#ouvrirDemo')) $('#ouvrirDemo').onclick = () => basculerDemo(true);
  if ($('#quitterDemo')) $('#quitterDemo').onclick = () => basculerDemo(false);
  $$('[data-demo]').forEach(a => a.onclick = e => { e.preventDefault(); f.login.value = a.dataset.demo; f.pwd.value = DEMO_PWD; f.requestSubmit(); });
  f.onsubmit = async e => { e.preventDefault(); const v = readForm(f); v.login = v.login.trim().toLowerCase();
    const bloque = SECU.verrou(v.login); if (bloque) { $('#lErr').textContent = `Trop de tentatives incorrectes. Pour protéger le compte, la connexion est bloquée pendant ${SECU.dureeTexte(bloque)}.`; return; }
    const bad = () => { const b = SECU.echec(v.login); if (b) { $('#lErr').textContent = `Trop de tentatives incorrectes. Pour protéger le compte, la connexion est bloquée pendant ${SECU.dureeTexte(b)}.`; return; } $('#lErr').textContent = PUBLIC_DEMO ? 'Identifiant ou mot de passe incorrect. Vous êtes dans la démonstration : utilisez un compte de démonstration (mot de passe ' + DEMO_PWD + ').' : 'Identifiant ou mot de passe incorrect.'; };
    const ok = async () => { const x = D.users.find(y => y.login === v.login); if (!x) return null; for (const p of new Set([v.pwd, v.pwd.trim()])) if (await hashPwd(p, x.salt) === x.hash) return x; return null; };
    let u = await ok();
    // mot de passe changé entre-temps (par l'administrateur) : relire les comptes avant de refuser
    if (!u && S.be.name === 'db') { try { await S.loadTables(['users']); } catch (e) { } u = await ok(); }
    if (!u) return bad(); SECU.reussite(v.login); if (u.actif === false) { $('#lErr').textContent = 'Ce compte est désactivé.'; return; }
    const u2 = { ...clone(u), derniere: stamp() }; CU = u2;
    try { await S.put('users', u2); MODE = u.role === 'apprenant' ? 's' : 'r'; await log('Connexion', 'Connexion', ROLES[u.role]); } catch (e) { }
    if (u2.mustChange) { u2.mustChange = false; try { await S.put('users', u2); } catch (e) { } }
    if (!location.hash) location.hash = u.role === 'apprenant' ? 'pedagogie' : 'accueil';
    await enter(u2);
  };
}
function firstRun() {
  $('#root').innerHTML = `<div id="login"><div class="l">${LOGO_SVG.replace('width="46" height="46"', 'width="84" height="84"')}<h1>Bienvenue dans CSFOP-TL STOCK</h1><p>Première installation : créez le compte administrateur. Vous pouvez charger des données de démonstration (articles, fournisseurs, clients, 40 jours d’activité) pour l’entrepôt et pour la simulation pédagogique.</p></div>
   <div class="r"><form id="fr"><h2>Installation</h2><label>Identifiant administrateur<input name="login" value="admin" required></label><label>Nom complet<input name="nom" value="Administrateur CSFOP-TL" required></label><label>Mot de passe (6 caractères minimum)<input type="password" name="pwd" required minlength="6" autocomplete="new-password"></label>
   <label class="chk"><input type="checkbox" name="demo" checked>Charger les données de démonstration</label><label class="chk"><input type="checkbox" name="comptes" checked>Créer les comptes de démonstration (un par profil, mot de passe ${DEMO_PWD})</label>
   <button class="btn p" style="justify-content:center">Installer</button>${PAQUET ? `<div class="demo"><b>Vous avez un fichier du centre ?</b><br><span>Importez le fichier « Exporter pour synchronisation » (ou une sauvegarde) de la version en ligne pour retrouver les comptes et les données.</span><input type="file" accept=".json,application/json" id="frFile" style="margin-top:6px"></div>` : ''}<div id="frP" hidden><b id="frM">Installation…</b><div class="prog" style="margin-top:6px"><i id="frB"></i></div></div></form></div></div>`;
  const f = $('#fr');
  const ff = $('#frFile'); if (ff) ff.onchange = async () => { let data; try { data = JSON.parse(await ff.files[0].text()); } catch (e) { return toast('Fichier illisible.', 'e'); } if (data.app !== 'CSFOP-TL STOCK') return toast("Ce fichier n'est pas un fichier CSFOP-TL STOCK.", 'e');
    $('#frP').hidden = false; const r = await run(() => fusionner(data, ['g', 'r', 's'], (d, n) => { $('#frM').textContent = `Import des données (${d}/${n})`; $('#frB').style.width = d / n * 100 + '%'; }));
    if (r && D.users.length) { toast('Données du centre importées : connectez-vous avec votre identifiant.'); loginScreen(); } else $('#frP').hidden = true; };
  f.onsubmit = async e => { e.preventDefault(); const v = readForm(f); if (!/^[a-z0-9._-]{3,30}$/.test(v.login.toLowerCase())) return toast('Identifiant : 3 à 30 caractères (minuscules, chiffres, . _ -).', 'e');
    f.querySelector('button').disabled = true; $('#frP').hidden = false;
    const P = msg => (d, n) => { $('#frM').textContent = `${msg} (${d}/${n})`; $('#frB').style.width = (n ? d / n * 100 : 100) + '%'; };
    try {
      const users = v.comptes ? (await seedUsers()).filter(u => u.login !== v.login.toLowerCase()) : [];
      const admin = await makeUser({ id: 'u_' + v.login.toLowerCase(), login: v.login.toLowerCase(), prenom: '', nom: v.nom, role: 'admin' }, v.pwd);
      CU = admin;
      if (v.demo) { await seedDemo('r', P('Entrepôt réel')); await seedDemo('s', P('Simulation pédagogique')); }
      S.batch = [];
      for (const u of [admin, ...users]) await S.put('users', u);
      await S.put('config', { ...DEFAULT_CONFIG, demoComptes: !!v.comptes, installe: stamp() });
      await S.flush(P('Comptes'));
      await S.loadAll(); MODE = 'r';
      await log('Système', 'Installation', v.demo ? 'avec données de démonstration' : 'base vide');
      location.hash = 'accueil'; await enter(admin);
    } catch (err) { console.error(err); toast('Installation interrompue : ' + (err.message || err), 'e'); f.querySelector('button').disabled = false; }
  };
}

let DESK = null; // capacité « desktop » : installation comme application de bureau
let DBREF = null; // base partagée du centre (si accessible)
let DEMO_CHOISIE = false; // l'utilisateur a ouvert la démonstration depuis la page de connexion
async function basculerDemo(on) {
  try { await S.flush(); } catch (e) { }
  CU = null; sess.set('uid', null);
  if (on) { sess.set('demo', '1'); DEMO_CHOISIE = true; S.be = LocalBE(); PUBLIC_DEMO = true; await S.loadTables(T_GLOBAL); if (!D.users.length) await installDemoLocale(() => { }); try { await completerDemoClasses(); } catch (e) { console.error(e); } }
  else { sess.set('demo', null); DEMO_CHOISIE = false; S.be = DbBE(DBREF); PUBLIC_DEMO = false; await S.loadTables(T_GLOBAL); }
  loginScreen();
  toast(on ? 'Démonstration ouverte : choisissez un compte de démonstration.' : 'Retour à la base réelle du centre.');
}
let PUBLIC_DEMO = false; // visiteur sans accès à la base du centre : démonstration locale
async function installDemoLocale(msg) {
  const P = t => (d, n) => msg(`${t}… ${n ? Math.round(d / n * 100) : 100} %`);
  msg('Préparation de la démonstration…');
  const users = await seedUsers(); CU = users.find(u => u.role === 'admin') || users[0];
  await seedDemo('r', P('Entrepôt de démonstration')); await seedDemo('s', P('Simulation pédagogique'));
  S.batch = []; for (const u of users) await S.put('users', u);
  await S.put('config', { ...DEFAULT_CONFIG, demoComptes: true, installe: stamp() });
  await S.flush(); CU = null; await S.loadTables(T_GLOBAL);
}
(async () => {
  const msg = t => { const b = $('#bootmsg'); if (b) b.textContent = t; };
  let db = null;
  if (window.claude && typeof window.claude.use === 'function') {
    try { db = await Promise.race([window.claude.use('db'), sleep(12000).then(() => null)]); } catch (e) { db = null; }
    try { DL = await Promise.race([window.claude.use('downloads'), sleep(4000).then(() => null)]); } catch (e) { DL = null; }
    try { SAMPLE = await Promise.race([window.claude.use('sample'), sleep(4000).then(() => null)]); } catch (e) { SAMPLE = null; }
    try { DESK = await Promise.race([window.claude.use('desktop'), sleep(4000).then(() => null)]); } catch (e) { DESK = null; }
  }
  if (PAQUET) { // version hors ligne installée sur un PC
    await initPaquet(msg);
    $('#boot').remove(); netMaj();
    if (!D.users.length) return firstRun();
    const sid0 = sess.get('uid'); const u0 = sid0 && D.users.find(x => x.id === sid0 && x.actif !== false);
    if (u0) await enter(u0); else loginScreen();
    return;
  }
  S.be = db ? CacheBE(db) : aUnCache() ? CacheBE(null) : LocalBE();
  msg('Chargement des données…');
  try { await S.loadTables(T_GLOBAL); } catch (e) {
    console.warn('Base partagée non accessible :', e && (e.code || e.message));
    if (S.be.cache && erreurReseau(e)) { $('#boot').innerHTML = `<div style="max-width:460px;text-align:center;padding:20px"><h2>Pas de connexion internet</h2><p>La première ouverture de l’application sur cet appareil nécessite internet, pour copier les données du centre. Ensuite, elle fonctionne aussi sans connexion.</p><p>Sur un PC sans internet, utilisez la <b>version hors ligne</b> (module Sauvegarde, avec un compte administrateur).</p><button class="btn p" data-recharger="1">Réessayer</button></div>`; return; }
    if (db) { S.be = LocalBE(); await S.loadTables(T_GLOBAL); } }
  if (S.be.name === 'db' && !D.users.length) {
    // base vide : vraie première installation, ou visiteur sans droit d'accès (les règles masquent les données)
    let acces = true;
    try { await db.doc('g_config/sonde').set({ id: 'sonde', ts: stamp() }); await db.doc('g_config/sonde').delete(); } catch (e) { acces = false; }
    if (!acces) { S.be = LocalBE(); await S.loadTables(T_GLOBAL); }
  }
  if (S.be.name === 'db') DBREF = db;
  if (S.be.cache && fileAttente().length) planifierSync(1500);
  if (DBREF && sess.get('demo')) { DEMO_CHOISIE = true; S.be = LocalBE(); await S.loadTables(T_GLOBAL); }
  PUBLIC_DEMO = S.be.name !== 'db';
  if (PUBLIC_DEMO && !D.users.length) { try { await installDemoLocale(msg); } catch (e) { console.error(e); } }
  try { await completerDemoClasses(); } catch (e) { console.error(e); }
  $('#boot').remove();
  if (!D.users.length) return firstRun();
  const sid = sess.get('uid'); const u = sid && D.users.find(x => x.id === sid && x.actif !== false);
  if (u) await enter(u); else loginScreen();
})();
