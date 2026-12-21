/* CSFOP-TL STOCK — mot de passe oublié, mots de passe provisoires, changement obligatoire */
function mdpProvisoire() {
  const r = n => { const x = new Uint32Array(1); crypto.getRandomValues(x); return x[0] % n; };
  const p = s => s[r(s.length)], M = 'ABCDEFGHJKLMNPQRSTUVWXYZ', m = 'abcdefghijkmnpqrstuvwxyz', d = '23456789';
  return p(M) + p(m) + p(m) + p(m) + '-' + p(d) + p(d) + p(d) + p(d) + '-' + p(M) + p(m) + p(d); // ex. Kmrt-4829-Pa7
}
// Seul l'administrateur définit et change les mots de passe des utilisateurs
async function definirMdp(u, pw, motif) {
  const n = await makeUser(u, pw);
  await S.put('users', { ...clone(u), salt: n.salt, hash: n.hash, mustChange: false, actif: true, pwdMaj: stamp(), pwdPar: CU ? CU.nom : '' });
  await log('Administration', 'Changement de mot de passe par l’administrateur', u.login + (motif ? ' — ' + motif : ''));
  return pw;
}
async function setProvisoire(u, motif) { return definirMdp(u, mdpProvisoire(), motif); }
function mdpForm(u, { motif = '', apres } = {}) {
  openModal('Changer le mot de passe — ' + u.nom, `<form id="mdF"><p style="margin-top:0">Compte <code>${esc(u.login)}</code> · ${esc(ROLES[u.role] || u.role)}${u.pwdMaj ? ` · dernier changement le ${esc(fmtD(u.pwdMaj))}${u.pwdPar ? ' par ' + esc(u.pwdPar) : ''}` : ''}</p>
    <p class="mut sm">Saisissez le nouveau mot de passe ou cliquez sur <b>Générer</b>. L’ancien mot de passe ne fonctionnera plus. L’utilisateur ne peut pas le modifier lui-même : vous êtes le seul à pouvoir le changer.</p>
    <div class="f"><label>Nouveau mot de passe (6 caractères minimum)<input type="password" name="n" required minlength="6" autocomplete="new-password"></label><label>Confirmation<input type="password" name="c" required minlength="6" autocomplete="new-password"></label></div>
    <label class="chk"><input type="checkbox" id="mdVoir">Afficher les mots de passe</label>
    <div class="foot"><button type="button" class="btn" id="mdGen">${ic('key')}Générer un mot de passe</button><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Enregistrer le mot de passe</button></div></form>`);
  const f = $('#mdF'), voir = on => { f.n.type = f.c.type = on ? 'text' : 'password'; $('#mdVoir').checked = on; };
  $('#mdVoir').onchange = e => voir(e.target.checked);
  $('#mdGen').onclick = () => { const p = mdpProvisoire(); f.n.value = f.c.value = p; voir(true); };
  f.onsubmit = async e => {
    e.preventDefault(); const v = readForm(f);
    if (v.n.length < 6) return toast('Mot de passe : 6 caractères minimum.', 'e');
    if (v.n !== v.c) return toast('La confirmation ne correspond pas.', 'e');
    if (await run(async () => { await definirMdp(find('users', u.id) || u, v.n, motif); if (apres) await apres(); })) { montrerProvisoire(u, v.n); }
  };
}
function montrerProvisoire(u, pw) {
  openModal('Mot de passe enregistré', `<p>Remettez ce mot de passe <b>en main propre</b> à ${esc(u.nom)} (identifiant <code>${esc(u.login)}</code>). Il est valable dès maintenant ; seul l’administrateur pourra le changer.</p>
    <p class="pwdbig">${esc(pw)}</p><p class="mut sm">Il ne sera plus affiché après fermeture de cette fenêtre.</p>
    <div class="foot"><button class="btn" id="cpP">${ic('file')}Copier</button><button class="btn p" data-x="close">Terminé</button></div>`);
  $('#cpP').onclick = async () => { try { await navigator.clipboard.writeText(pw); toast('Mot de passe copié.'); } catch (e) { toast('Copie impossible : notez-le.', 'w'); } };
}
// Lien « Mot de passe oublié ? » de la page de connexion
function oubliForm(loginPre) {
  openModal('Mot de passe oublié', `<form id="obF"><p style="margin-top:0">Indiquez votre identifiant. Votre demande est transmise à l’administrateur de CSFOP-TL STOCK, qui vous remettra un <b>nouveau mot de passe</b>. Seul l’administrateur peut changer les mots de passe.</p>
    <div class="f"><label>Identifiant<input name="login" required autocapitalize="none" autocomplete="username" value="${esc(loginPre || '')}"></label><label>Nom et classe ou service<input name="qui" placeholder="Ex. : Nasra Dirieh, 1re BAC PRO A"></label></div>
    <label>Message (facultatif)<textarea name="message" placeholder="Ex. : je suis en salle 12 jusqu’à 16 h"></textarea></label>
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Envoyer la demande</button></div></form>`);
  SECU.proteger($('#obF'));
  $('#obF').onsubmit = async e => {
    e.preventDefault(); const spam = SECU.controler($('#obF'), { nom: 'oubli', max: 3, fenetreMs: 15 * 60 * 1000 }); if (spam) return toast(spam, 'e');
    const v = readForm($('#obF')); delete v.site_web; const login = v.login.trim().toLowerCase();
    if (!/^[a-z0-9._-]{2,30}$/.test(login)) return toast('Identifiant invalide.', 'e');
    if (!D.demandes.some(d => d.login === login && d.statut === 'en attente')) {
      try { await S.put('demandes', { id: uid(), login, qui: v.qui, message: v.message, date: stamp(), statut: 'en attente' }); }
      catch (err) { return; }
    }
    closeModal();
    openModal('Demande envoyée', `<p>Votre demande a bien été transmise à l’administrateur. Il vous remettra un nouveau mot de passe${PUBLIC_DEMO ? '' : ' (en main propre ou par votre formateur)'}.</p>${PUBLIC_DEMO ? `<p class="mut">Démonstration : connectez-vous avec le compte <b>admin</b> (mot de passe <code>${DEMO_PWD}</code>) pour voir la demande arriver dans Gestion des utilisateurs.</p>` : ''}<div class="foot"><button class="btn p" data-x="close">Compris</button></div>`);
  };
}
// Écran obligatoire après connexion avec un mot de passe provisoire
function forcerChangement(u) {
  return new Promise(res => {
    const r = $('#login .r'); r.innerHTML = `<form id="fcF"><h2>Nouveau mot de passe</h2><p class="mut">Bonjour ${esc(u.prenom || u.nom)}. Vous vous êtes connecté avec un mot de passe provisoire : choisissez votre mot de passe personnel pour continuer.</p>
      <label>Nouveau mot de passe (8 caractères minimum)<input type="password" name="n" required minlength="8" autocomplete="new-password"></label><label>Confirmation<input type="password" name="c" required autocomplete="new-password"></label>
      <button class="btn p" style="justify-content:center">Enregistrer et continuer</button><p class="mut sm" id="fcE" role="alert"></p></form>`;
    const f = $('#fcF'); setTimeout(() => f.n.focus(), 30);
    f.onsubmit = async e => {
      e.preventDefault(); const v = readForm(f); const err = t => { $('#fcE').textContent = t; };
      if (v.n.length < 8) return err('8 caractères minimum.'); if (v.n !== v.c) return err('La confirmation ne correspond pas.');
      if (await hashPwd(v.n, u.salt) === u.hash) return err('Choisissez un mot de passe différent du mot de passe provisoire.');
      const n = await makeUser(u, v.n); Object.assign(u, { salt: n.salt, hash: n.hash, mustChange: false });
      try { await S.put('users', clone(u)); await log('Connexion', 'Mot de passe personnel choisi'); } catch (x) { return; }
      toast('Mot de passe enregistré.'); res(u);
    };
  });
}
// Bloc « demandes » de la gestion des utilisateurs
function demandesHTML() {
  const L = D.demandes.filter(d => d.statut === 'en attente').sort(by('date'));
  if (!L.length) return '';
  return `<div class="card" style="border-color:var(--or)"><h2 style="margin-top:0">Demandes « mot de passe oublié » (${L.length})</h2><p class="mut sm">Vérifiez l’identité de la personne avant de lui remettre un nouveau mot de passe.</p>
    ${table([{ l: 'Date', f: d => fmtD(d.date) }, { l: 'Identifiant', k: 'login' }, { l: 'Compte', h: d => { const u = D.users.find(x => x.login === d.login); return u ? esc(u.nom) + ' · ' + esc(ROLES[u.role]) : '<span class="tag ko">Inconnu</span>'; } }, { l: 'Nom indiqué', k: 'qui' }, { l: 'Message', k: 'message' },
      { l: '', h: d => `${D.users.some(x => x.login === d.login) ? `<button class="btn s p" data-dprov="${esc(d.id)}">Changer le mot de passe</button> ` : ''}<button class="btn s" data-dign="${esc(d.id)}">Classer</button>` }], L.map(d => ({ ...d, _id: d.id })))}</div>`;
}
function bindDemandes(redraw) {
  $$('[data-dprov]').forEach(b => b.onclick = async () => {
    const d = find('demandes', b.dataset.dprov); const u = D.users.find(x => x.login === d.login);
    mdpForm(u, { motif: 'demande « mot de passe oublié »', apres: async () => { await S.put('demandes', { ...clone(d), statut: 'traitée', traiteLe: stamp(), traitePar: CU.nom }); redraw(); } });
  });
  $$('[data-dign]').forEach(b => b.onclick = async () => { const d = find('demandes', b.dataset.dign); if (await run(() => S.put('demandes', { ...clone(d), statut: 'classée', traiteLe: stamp(), traitePar: CU.nom }), 'Demande classée.')) redraw(); });
}
