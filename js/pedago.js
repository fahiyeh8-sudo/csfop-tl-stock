'use strict';
/* ============ Mode pédagogique : exercices, missions, évaluation ============ */
const MTYPES = { reception: 'Exercice de réception', preparation: 'Commande client simulée (préparation)', expedition: 'Préparation + expédition', inventaire: 'Inventaire organisé', libre: 'Mission libre', qcm: 'QCM (IA)' };
const COMPS = { reception: ['Contrôler quantitativement la livraison', 'Contrôler l’état des marchandises', 'Émettre des réserves motivées', 'Renseigner les documents de réception'], preparation: ['Exploiter la liste de préparation', 'Prélever les bonnes quantités', 'Signaler les anomalies', 'Respecter les délais'], expedition: ['Préparer la commande', 'Contrôler avant expédition', 'Renseigner le bon de livraison', 'Respecter les délais'], inventaire: ['Compter avec méthode', 'Identifier les écarts', 'Justifier les écarts'], libre: ['Réaliser la tâche demandée', 'Respecter les consignes et la sécurité'] , qcm: ['Connaissances professionnelles', 'Vocabulaire logistique', 'Calculs logistiques']};
const NIV = ['Acquis', 'En cours d’acquisition', 'Non acquis'];
const apprenants = () => D.users.filter(u => u.role === 'apprenant' && u.actif !== false).sort(by('nom'));
/* Boutons « Toute la classe » : un par classe connue, avec le nombre d'apprenants */
const classesBoutons = (attr, lib) => classesListe().map(g => { const n = apprenants().filter(u => u.groupe === g).length; return `<button type="button" class="btn s" ${attr}="${esc(g)}" title="${n} apprenant${n > 1 ? 's' : ''}">${lib} « ${esc(g)} » (${n})</button>`; }).join('');
const cocherClasse = (g, form) => { const L = apprenants().filter(u => u.groupe === g); if (!L.length) return toast(`Aucun apprenant dans la classe « ${g} » : créez d'abord les comptes dans Gestion des utilisateurs (profil Apprenant, groupe « ${g} »).`, 'e'); L.forEach(u => { if (form['ap_' + u.login]) form['ap_' + u.login].checked = true; }); toast(`${L.length} apprenant${L.length > 1 ? 's' : ''} de la classe « ${g} » sélectionné${L.length > 1 ? 's' : ''}.`); };
const rendu = (mid, login) => D.rendus.find(r => r.id === mid + '_' + login);
const mesMissions = () => D.missions.filter(m => (m.apprenants || []).includes(CU.login) && m.statut !== 'archivée');

VIEWS.pedagogie = () => CU.role === 'apprenant' ? pedaApprenant() : pedaFormateur();

function pedaFormateur() {
  const cur = SUB.pedagogie || 'missions';
  $('main').innerHTML = head('Mode pédagogique', 'Exercices, missions attribuées aux apprenants, évaluation et résultats. Les opérations des apprenants se font sur les données de simulation, séparées de l’entrepôt réel.', MODE !== 's' ? `<button class="btn o" id="toSim">Passer en mode simulation</button>` : '') + tabs([['missions', 'Missions'], ['creer', 'Créer un exercice'], ['formation', 'Formation de formateurs'], ...(SAMPLE ? [['ia', 'Sujet BAC PRO (IA)'], ['qcm', 'QCM (IA)']] : []), ['resultats', 'Résultats']], cur) + '<div id="pgB"></div>';
  bindTabs($('main'), k => { SUB.pedagogie = k; pedaFormateur(); }); const ts = $('#toSim'); if (ts) ts.onclick = () => setMode('s');
  const b = $('#pgB');
  if (cur === 'missions') {
    b.innerHTML = `<div class="card">${table([{ l: 'N°', k: 'num' }, { l: 'Titre', k: 'titre' }, { l: 'Type', f: m => MTYPES[m.type] }, { l: 'Échéance', f: m => fmtD(m.echeance) }, { l: 'Apprenants', f: m => (m.apprenants || []).length, r: 1 }, { l: 'Rendues', f: m => (m.apprenants || []).filter(l => ['rendue', 'évaluée'].includes(rendu(m.id, l)?.statut)).length, r: 1 }, { l: 'Évaluées', f: m => (m.apprenants || []).filter(l => rendu(m.id, l)?.statut === 'évaluée').length, r: 1 }, { l: 'Statut', h: m => tag(m.statut === 'archivée' ? 'Terminé' : 'En cours') }], D.missions.slice().sort(by('date')).reverse().map(m => ({ ...m, _id: m.id })), { click: true, empty: 'Aucune mission. Créez un exercice.' })}</div>`;
    $$('[data-row]', b).forEach(tr => tr.onclick = () => missionDetail(find('missions', tr.dataset.row)));
  } else if (cur === 'creer') creerExercice(b);
  else if (cur === 'formation') fdfVue(b);
  else if (cur === 'ia' && SAMPLE) sujetIA(b);
  else if (cur === 'qcm' && SAMPLE) qcmIA(b);
  else resultats(b);
}

function creerExercice(b) {
  if (MODE !== 's') { b.innerHTML = `<div class="card"><p>Les exercices créent des documents (bons de commande, commandes clients, anomalies de stock) dans les <b>données de simulation</b>. Passez en mode simulation pour continuer.</p><button class="btn o" id="toSim2">Passer en mode simulation</button></div>`; $('#toSim2').onclick = () => setMode('s'); return; }
  b.innerHTML = `<form class="card" id="xf"><div class="f"><label>Type d'exercice<select name="type">${opts(Object.entries(MTYPES), 'reception', null)}</select></label><label>Titre<input name="titre" required value="Réception de la livraison fournisseur"></label><label>Échéance<input type="date" name="echeance" value="${esc(addDays(today(), 7))}" required></label></div>
   <label>Consignes données aux apprenants<textarea name="consignes">Réceptionnez la livraison : contrôlez les quantités et l'état des colis, émettez les réserves nécessaires, rangez la marchandise puis validez la réception.</textarea></label>
   <div id="xSpec" style="margin-top:14px"></div>
   <h3 style="margin-top:14px">Attribuer à</h3><div class="row" style="margin-bottom:8px">${classesBoutons('data-grp', 'Toute la classe')}</div>
   <div class="f">${apprenants().map(u => `<label class="chk"><input type="checkbox" name="ap_${esc(u.login)}">${esc(u.nom)} <span class="mut sm">${esc(u.groupe || '')}</span></label>`).join('') || '<p class="mut">Aucun compte apprenant : créez-en dans Gestion des utilisateurs.</p>'}</div>
   <div class="foot"><button class="btn p">Créer et attribuer la mission</button></div></form>`;
  const f = $('#xf'); let L = [], anomalies = [];
  $$('[data-grp]', f).forEach(x => x.onclick = () => cocherClasse(x.dataset.grp, f));
  const TITLES = { reception: ['Réception de la livraison fournisseur', "Réceptionnez la livraison : contrôlez les quantités et l'état des colis, émettez les réserves nécessaires, rangez la marchandise puis validez la réception."], preparation: ['Préparation d’une commande client', 'Préparez la commande client indiquée : générez la liste de préparation, prélevez les quantités, signalez les anomalies et validez la préparation.'], expedition: ['Préparation et expédition d’une commande', 'Préparez la commande puis expédiez-la : contrôle avant départ, colis et palettes, transporteur, véhicule, chauffeur et bon de livraison.'], inventaire: ['Inventaire de l’emplacement', 'Réalisez le comptage physique de l’emplacement indiqué, saisissez les quantités trouvées et justifiez chaque écart. Enregistrez votre comptage (ne validez pas) puis rendez la mission.'], libre: ['Mission', ''] };
  const spec = () => {
    const t = f.type.value; const s = $('#xSpec');
    if (t === 'reception') {
      L = L.length && L[0].qteLivree !== undefined ? L : [{ article: '', qte: 20, qteLivree: 20, dommage: 0 }];
      s.innerHTML = `<h3>Livraison simulée</h3><p class="mut sm">Un bon de commande est créé pour chaque apprenant. Indiquez ce qui est réellement livré par le camion : un manquant (livré &lt; commandé) ou des unités endommagées créent les anomalies à détecter.</p><div class="f"><label>Fournisseur<select name="fournisseur" required>${listOpts('fournisseurs')}</select></label><label>Transporteur<select name="transporteur">${listOpts('transporteurs')}</select></label></div><div id="xl"></div>`;
      linesEd($('#xl'), L, [{ k: 'article', l: 'Article', type: 'art' }, { k: 'qte', l: 'Commandé', type: 'num' }, { k: 'qteLivree', l: 'Réellement livré', type: 'num' }, { k: 'dommage', l: 'Dont endommagé', type: 'num' }], { newRow: () => ({ article: '', qte: 10, qteLivree: 10, dommage: 0 }) });
    } else if (t === 'preparation' || t === 'expedition') {
      L = L.length && L[0].qteLivree === undefined && L[0].delta === undefined ? L : [{ article: '', qte: 5 }];
      s.innerHTML = `<h3>Commande client simulée</h3><p class="mut sm">Une commande client est créée pour chaque apprenant.</p><div class="f"><label>Client<select name="client" required>${listOpts('clients')}</select></label><label>Livraison souhaitée<input type="date" name="souhaitee" value="${esc(addDays(today(), 2))}"></label></div><div id="xl"></div>`;
      linesEd($('#xl'), L, [{ k: 'article', l: 'Article', type: 'art', redraw: 1 }, { k: 'qte', l: 'Quantité', type: 'num' }, { k: 'd', l: 'Disponible', type: 'ro', f: l => l.article ? num(stockDispo(l.article)) : '' }], { newRow: () => ({ article: '', qte: 5 }) });
    } else if (t === 'inventaire') {
      anomalies = [];
      s.innerHTML = `<h3>Inventaire et anomalie cachée</h3><p class="mut sm">Choisissez l’emplacement à inventorier. Vous pouvez fausser le stock <b>théorique</b> de simulation (sans toucher aux marchandises physiques de l’entrepôt pédagogique) : les apprenants doivent retrouver l’écart par le comptage physique.</p><div class="f"><label>Emplacement<select name="emp" required>${empOpts('', e => D.stocks.some(s => s.emplacement === e.id), 'Choisir…')}</select></label></div><div id="xl"></div>`;
      const drawA = () => { const e = f.emp.value; anomalies = D.stocks.filter(s => s.emplacement === e).map(s => ({ article: s.article, emplacement: e, theorique: s.qte, delta: 0 })); linesEd($('#xl'), anomalies, [{ k: 'a', l: 'Article', type: 'ro', f: l => art(l.article).code + ' — ' + art(l.article).designation }, { k: 'theorique', l: 'Stock actuel', type: 'ro', f: l => num(l.theorique), r: 1 }, { k: 'delta', l: 'Écart à simuler (+/−)', type: 'text' }], { add: false }); };
      f.emp.onchange = drawA;
    } else s.innerHTML = '';
  };
  f.type.onchange = () => { const [t, c] = TITLES[f.type.value]; f.titre.value = t; f.consignes.value = c; spec(); }; spec();
  f.onsubmit = async e => {
    e.preventDefault(); const v = readForm(f); const aps = apprenants().filter(u => v['ap_' + u.login]).map(u => u.login);
    if (!aps.length) return toast('Attribuez la mission à au moins un apprenant.', 'e');
    const m = { id: uid(), num: 'MIS-' + pad(D.missions.length + 1, 3), titre: v.titre, type: v.type, consignes: v.consignes, echeance: v.echeance, apprenants: aps, statut: 'active', date: stamp(), creePar: CU.nom, data: {} };
    const ok = await run(async () => {
      if (v.type === 'reception') {
        const lignes = L.filter(l => l.article && +l.qte > 0); if (!lignes.length || !v.fournisseur) throw new Error('Indiquez le fournisseur et au moins une ligne.');
        m.data = { fournisseur: v.fournisseur, transporteur: v.transporteur, livraison: lignes.map(l => ({ article: l.article, qte: +l.qte, qteLivree: +l.qteLivree, dommage: +l.dommage || 0 })), bc: {} };
        for (const a of aps) { const bc = { id: uid(), num: nextNum('BC', 'commandesF'), date: stamp(), dateLivraison: today(), statut: 'Envoyé', fournisseur: v.fournisseur, paiement: 'Exercice ' + m.num, obs: `Exercice ${m.num} — ${find('users', 'u_' + a)?.nom || a}`, auteur: CU.login, auteurNom: CU.nom, lignes: lignes.map(l => ({ article: l.article, qte: +l.qte, prix: art(l.article).prix })), mission: m.id, pour: a }; await S.put('commandesF', bc); m.data.bc[a] = bc.id; }
      } else if (v.type === 'preparation' || v.type === 'expedition') {
        const lignes = L.filter(l => l.article && +l.qte > 0); if (!lignes.length || !v.client) throw new Error('Indiquez le client et au moins une ligne.');
        m.data = { client: v.client, lignes: lignes.map(l => ({ article: l.article, qte: +l.qte })), cmd: {} };
        for (const a of aps) { const c = { id: uid(), num: nextNum('CC', 'commandesC'), date: stamp(), dateSouhaitee: v.souhaitee || addDays(today(), 2), client: v.client, statut: 'à préparer', refClient: 'Exercice ' + m.num, obs: `Exercice ${m.num} — ${find('users', 'u_' + a)?.nom || a}`, lignes: lignes.map(l => ({ article: l.article, qte: +l.qte })), auteur: CU.login, mission: m.id, pour: a }; await S.put('commandesC', c); m.data.cmd[a] = c.id; }
      } else if (v.type === 'inventaire') {
        if (!v.emp) throw new Error('Choisissez un emplacement.');
        const an = anomalies.filter(x => +x.delta).map(x => ({ article: x.article, emplacement: x.emplacement, delta: +x.delta, theorique: x.theorique }));
        for (const x of an) { if (x.theorique + x.delta < 0) throw new Error('Écart simulé trop important.'); await addStock(x.article, x.emplacement, x.delta); await mvt({ type: 'Anomalie simulée (formateur)', article: x.article, vers: x.emplacement, qte: x.delta, ref: m.num, motif: 'Exercice d’inventaire' }); }
        m.data = { emplacement: v.emp, anomalies: an.map(({ article, emplacement, delta }) => ({ article, emplacement, delta })), reel: D.stocks.filter(s => s.emplacement === v.emp).map(s => ({ article: s.article, physique: s.qte - (an.find(x => x.article === s.article)?.delta || 0) })) };
      }
      await S.put('missions', m);
      for (const a of aps) await S.put('rendus', { id: m.id + '_' + a, mission: m.id, login: a, statut: 'à faire' });
      await log('Pédagogie', 'Création mission ' + m.num, `${MTYPES[m.type]} — ${aps.length} apprenant(s)`);
    }, 'Mission créée et attribuée.');
    if (ok) { SUB.pedagogie = 'missions'; pedaFormateur(); }
  };
}

// Vérification automatique du travail de l'apprenant
function autoCheck(m, login, rep) {
  const C = [], add = (ok, t) => C.push({ ok: !!ok, t });
  if (m.type === 'qcm') {
    rep = rep || rendu(m.id, login)?.reponses || {};
    ((m.data && m.data.qcm) || []).forEach((q, i) => { const r = rep[i]; add(r !== null && r !== undefined && +r === q.bonne, `Question ${i + 1} : ${r === null || r === undefined ? 'sans réponse' : 'réponse ' + 'ABCDE'[+r]} (bonne réponse ${'ABCDE'[q.bonne]})`); });
  } else if (m.type === 'reception') {
    const bcId = m.data.bc?.[login]; const r = D.receptions.filter(x => x.bc === bcId && x.statut !== 'annulée').sort(by('date')).pop();
    if (!r) { add(false, 'Aucune réception enregistrée sur le bon de commande de l’exercice.'); }
    else {
      add(r.statut === 'validée' || r.statut === 'refusée', `Réception ${r.num || ''} ${r.statut}`);
      for (const l of m.data.livraison) { const x = r.lignes.find(y => y.article === l.article) || {}; const a = art(l.article).code;
        add(+x.qteLivree === l.qteLivree, `${a} : quantité livrée saisie ${num(x.qteLivree)} (attendu ${num(l.qteLivree)})`);
        add(+x.qteAcceptee === l.qteLivree - l.dommage, `${a} : quantité acceptée ${num(x.qteAcceptee)} (attendu ${num(l.qteLivree - l.dommage)})`);
        if (l.dommage) add(x.etat && x.etat !== 'Conforme', `${a} : état « ${x.etat || '—'} » (endommagement à signaler)`);
        if (l.qteLivree < l.qte || l.dommage) add((r.reservesNums || []).length || r.reserves, `${a} : réserve émise`); }
      add(r.controle && Object.values(r.controle).some(Boolean), 'Fiche de contrôle renseignée');
    }
  } else if (m.type === 'preparation' || m.type === 'expedition') {
    const c = find('commandesC', m.data.cmd?.[login]);
    if (!c) add(false, 'Commande de l’exercice introuvable.');
    else {
      const p = D.preparations.filter(p => p.commandes.includes(c.id) && p.statut === 'validée').pop();
      add(p, 'Préparation validée' + (p ? ' (' + p.num + ')' : ''));
      if (p) { add(p.conforme || p.lignes.every(l => l.qtePrelevee == l.qteDemandee || l.anomalie), 'Quantités préparées conformes ou anomalies signalées'); add(p.lignes.every(l => l.qtePrelevee !== ''), 'Toutes les lignes renseignées'); add(c.datePrep && c.datePrep.slice(0, 10) <= (m.echeance || '9999'), 'Préparation dans le délai de la mission'); }
      if (m.type === 'expedition') { const x = D.expeditions.find(x => x.commandes.includes(c.id) && x.statut === 'validée'); add(x, 'Expédition confirmée' + (x ? ' (' + x.num + ')' : '')); if (x) { add(x.immat && x.chauffeur && x.transporteur, 'Transporteur, véhicule et chauffeur identifiés'); add(x.controle && Object.values(x.controle).every(Boolean), 'Contrôle avant départ complet'); add(x.dansDelais, 'Expédition dans les délais'); } }
    }
  } else if (m.type === 'inventaire') {
    const inv = D.inventaires.filter(i => i.auteur === login && i.statut !== 'annulée' && i.lignes.some(l => l.emplacement === m.data.emplacement)).sort(by('date')).pop();
    if (!inv) add(false, 'Aucun inventaire de l’emplacement ' + emp(m.data.emplacement).code + ' saisi.');
    else for (const r of m.data.reel) { const l = inv.lignes.find(x => x.article === r.article && x.emplacement === m.data.emplacement); const a = art(r.article).code; const an = m.data.anomalies.find(x => x.article === r.article);
      add(l && l.physique !== '' && +l.physique === r.physique, `${a} : compté ${l && l.physique !== '' ? num(l.physique) : '—'} (réel ${num(r.physique)})`);
      if (an) add(l && l.justif, `${a} : écart justifié (${l?.justif || 'non justifié'})`); }
  } else add(true, 'Mission libre : évaluation par le formateur.');
  const score = C.length ? C.filter(c => c.ok).length / C.length : 0;
  return { score, details: C, le: stamp() };
}

function missionDetail(m) {
  const rows = (m.apprenants || []).map(l => { const u = D.users.find(x => x.login === l) || { nom: l }; const r = rendu(m.id, l) || { statut: 'à faire' }; return { _id: l, nom: u.nom, ...r }; });
  openModal(`${m.num} — ${m.titre}`, `<p>${tag(MTYPES[m.type])} Échéance : <b>${esc(fmtD(m.echeance))}</b> · créée par ${esc(m.creePar)} le ${esc(fmtD(m.date))}</p>${consignesHTML(m)}${missionSpec(m, true)}
    <h3 style="margin-top:14px">Suivi des apprenants</h3>${table([{ l: 'Apprenant', k: 'nom' }, { l: 'Statut', h: r => tag(r.statut) }, { l: 'Rendue le', f: r => fmtD(r.rendueLe) }, { l: 'Vérif. auto', f: r => r.auto ? pct(r.auto.score) : '' }, { l: 'Note /20', f: r => r.note ?? '', r: 1 }, { l: '', h: r => `<button class="btn s p" data-ev="${esc(r._id)}">Évaluer</button>` }], rows)}
    <div class="foot"><button class="btn d" id="mArch">${m.statut === 'archivée' ? 'Réactiver' : 'Clôturer la mission'}</button><button class="btn" data-x="close">Fermer</button></div>`, true);
  $$('[data-ev]').forEach(b => b.onclick = () => evaluer(m, b.dataset.ev));
  $('#mArch').onclick = async () => { if (await run(() => S.put('missions', { ...clone(m), statut: m.statut === 'archivée' ? 'active' : 'archivée' }), 'Mission mise à jour.')) { closeModal(); pedaFormateur(); } };
}
function missionSpec(m, prof) {
  if (m.type === 'qcm') return qcmSpec(m, prof);
  if (m.type === 'reception') return `${prof ? '' : `<p>Votre bon de commande : <b>${esc(find('commandesF', m.data.bc?.[CU.login])?.num || '—')}</b> (module Réception → « Réceptionner »).</p>`}<div class="card" style="background:var(--soft)"><b>Bordereau du transporteur (livraison simulée)</b> — ${esc(nom('fournisseurs', m.data.fournisseur))}, transporteur ${esc(nom('transporteurs', m.data.transporteur) || '—')}${table([{ l: 'Article', f: l => art(l.article).code + ' — ' + art(l.article).designation }, ...(prof ? [{ l: 'Commandé', f: l => num(l.qte), r: 1 }] : []), { l: 'Colis déchargés', f: l => num(l.qteLivree) + ' ' + art(l.article).unite, r: 1 }, { l: 'Constat visuel au déchargement', f: l => l.dommage ? `${num(l.dommage)} ${art(l.article).unite}(s) écrasé(s) / abîmé(s)` : 'RAS' }], m.data.livraison)}</div>`;
  if (m.type === 'preparation' || m.type === 'expedition') return `<p class="mut">Client : ${esc(nom('clients', m.data.client))} — ${m.data.lignes.length} ligne(s). ${prof ? '' : 'Votre commande : ' + esc(find('commandesC', m.data.cmd?.[CU.login])?.num || '—')}</p>`;
  if (m.type === 'inventaire') return `<p class="mut">Emplacement à inventorier : <b>${esc(emp(m.data.emplacement).code)}</b>${prof ? ` — anomalies cachées : ${m.data.anomalies.map(a => esc(art(a.article).code + ' (' + (a.delta > 0 ? '+' : '') + a.delta + ')')).join(', ') || 'aucune'}` : ''}</p>`;
  return '';
}
function evaluer(m, login) {
  const r = clone(rendu(m.id, login) || { id: m.id + '_' + login, mission: m.id, login, statut: 'à faire' });
  const auto = autoCheck(m, login); const u = D.users.find(x => x.login === login) || { nom: login };
  const comps = COMPS[m.type]; r.competences = r.competences || {};
  openModal(`Évaluation — ${u.nom}`, `<p>${esc(m.num)} ${esc(m.titre)} · ${tag(r.statut)}</p><h3>Vérification automatique : ${esc(pct(auto.score))}</h3>
    <ul style="padding-left:18px">${auto.details.map(c => `<li style="color:${c.ok ? 'var(--green)' : 'var(--red)'}">${c.ok ? '✔' : '✘'} <span style="color:var(--ink)">${esc(c.t)}</span></li>`).join('')}</ul>
    <form id="evf"><h3>Compétences</h3><div class="scroll"><table><tbody>${comps.map((c, i) => `<tr><td>${esc(c)}</td><td><select name="c${i}" aria-label="${esc(c)}">${opts(NIV, r.competences[c], '—')}</select></td></tr>`).join('')}</tbody></table></div>
    <div class="f" style="margin-top:12px"><label>Note sur 20<input type="number" name="note" min="0" max="20" step="0.5" value="${esc(r.note ?? Math.round(auto.score * 40) / 2)}" required></label></div><label>Appréciation<textarea name="appreciation">${esc(r.appreciation || '')}</textarea></label>
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Enregistrer l'évaluation</button></div></form>`, true);
  $('#evf').onsubmit = async e => { e.preventDefault(); const v = readForm($('#evf')); if (v.note > 20) return toast('Note maximale : 20.', 'e'); comps.forEach((c, i) => r.competences[c] = v['c' + i]); Object.assign(r, { note: v.note, appreciation: v.appreciation, auto, statut: 'évaluée', evalPar: CU.nom, evalLe: stamp() });
    if (await run(async () => { await S.put('rendus', r); await log('Pédagogie', 'Évaluation ' + m.num, `${u.nom} : ${v.note}/20`); }, 'Évaluation enregistrée.')) missionDetail(find('missions', m.id)); };
}
function resultats(b) {
  const aps = apprenants();
  const rows = aps.map(u => { const R = D.rendus.filter(r => r.login === u.login); const ev = R.filter(r => r.statut === 'évaluée'); const ops = MODE === 's' ? D.journal.filter(j => j.user === u.login).length : null; const preps = MODE === 's' ? D.preparations.filter(p => p.auteur === u.login && p.statut === 'validée') : [];
    return { _id: u.login, nom: u.nom, groupe: u.groupe, assign: R.length, rendues: R.filter(r => r.statut !== 'à faire').length, moy: ev.length ? sum(ev, r => r.note) / ev.length : null, auto: R.filter(r => r.auto).length ? sum(R.filter(r => r.auto), r => r.auto.score) / R.filter(r => r.auto).length : null, ops, prepConf: preps.length ? preps.filter(p => p.conforme).length / preps.length : null }; });
  const ev = D.rendus.filter(r => r.statut === 'évaluée');
  b.innerHTML = `<div class="grid">${[['Apprenants', num(aps.length)], ['Missions attribuées', num(D.rendus.length)], ['Missions rendues', num(D.rendus.filter(r => r.statut !== 'à faire').length)], ['Moyenne collective', ev.length ? num(sum(ev, r => r.note) / ev.length) + ' / 20' : '—']].map(([l, v]) => `<div class="kpi"><small>${l}</small><b>${esc(v)}</b></div>`).join('')}</div>
   <div class="card" style="margin-top:16px"><h2>Résultats individuels</h2>${table([{ l: 'Apprenant', k: 'nom' }, { l: 'Classe', k: 'groupe' }, { l: 'Missions', f: r => `${r.rendues} / ${r.assign}`, r: 1 }, { l: 'Moyenne /20', f: r => r.moy == null ? '—' : num(r.moy), r: 1 }, { l: 'Vérif. auto', f: r => r.auto == null ? '—' : pct(r.auto), r: 1 }, { l: 'Opérations (simulation)', f: r => r.ops == null ? '(passer en simulation)' : num(r.ops), r: 1 }, { l: 'Préparations conformes', f: r => r.prepConf == null ? '—' : pct(r.prepConf), r: 1 }], rows, { click: true, empty: 'Aucun apprenant.' })}</div>
   <div class="card"><h2>Acquisition des compétences (collectif)</h2><div id="cmpB"></div></div>`;
  const cnt = {}; ev.forEach(r => Object.entries(r.competences || {}).forEach(([c, n]) => { if (!n) return; cnt[c] = cnt[c] || { a: 0, t: 0 }; cnt[c].t++; if (n === 'Acquis') cnt[c].a++; }));
  barChart($('#cmpB'), Object.entries(cnt).map(([l, o]) => ({ l, v: Math.round(o.a / o.t * 100) })), v => v + ' % acquis');
  $$('[data-row]', b).forEach(tr => tr.onclick = () => histApprenant(tr.dataset.row));
}
function histApprenant(login) {
  const u = D.users.find(x => x.login === login);
  const R = D.rendus.filter(r => r.login === login).map(r => ({ ...r, m: find('missions', r.mission) })).filter(r => r.m);
  openModal('Historique — ' + u.nom, `<p class="mut">${esc(u.groupe || '')} · dernière connexion ${esc(fmtD(u.derniere))}</p>${table([{ l: 'Mission', f: r => r.m.num + ' — ' + r.m.titre }, { l: 'Statut', h: r => tag(r.statut) }, { l: 'Vérif. auto', f: r => r.auto ? pct(r.auto.score) : '', r: 1 }, { l: 'Note', f: r => r.note ?? '', r: 1 }, { l: 'Appréciation', k: 'appreciation' }], R)}
   <h3 style="margin-top:14px">Opérations réalisées (simulation)</h3>${MODE === 's' ? table([{ l: 'Date', f: j => fmtD(j.ts) }, { l: 'Module', k: 'module' }, { l: 'Action', k: 'action' }, { l: 'Détail', k: 'detail' }], D.journal.filter(j => j.user === login).sort(by('ts')).reverse().slice(0, 100)) : '<p class="mut">Passez en mode simulation pour afficher les opérations.</p>'}`, true);
}

function pedaApprenant() {
  const M = mesMissions().sort(by('echeance'));
  $('main').innerHTML = head('Mes missions', `Bonjour ${esc(CU.prenom || CU.nom)}. Réalisez chaque mission dans le module indiqué puis cliquez sur « Rendre la mission ».`) +
    (M.length ? M.map(m => { const r = rendu(m.id, CU.login) || { statut: 'à faire' }; const go = { reception: 'reception', preparation: 'preparation', expedition: 'preparation', inventaire: 'inventaire', libre: 'accueil', qcm: '' }[m.type];
      return `<div class="card"><div class="row"><h2>${esc(m.titre)}</h2>${tag(r.statut)}<span class="mut sm right">${esc(m.num)} · à rendre le ${esc(fmtD(m.echeance))}</span></div>${consignesHTML(m)}${missionSpec(m, false)}
      ${r.statut === 'évaluée' ? `<div class="alert i"><div><b>Évaluation : ${esc(num(r.note))} / 20</b>${esc(r.appreciation || '')}<br><span class="sm">${Object.entries(r.competences || {}).filter(e => e[1]).map(([c, n]) => esc(c) + ' : ' + esc(n)).join(' · ')}</span></div></div>` : ''}
      ${r.auto ? `<p class="mut sm">Vérification automatique au rendu : ${esc(pct(r.auto.score))}</p>` : ''}
      <div class="row">${go ? `<a class="btn" href="#${go}">Aller au module</a>` : ''}${r.statut !== 'évaluée' ? `<button class="btn p" data-rd="${m.id}">${r.statut === 'rendue' ? 'Rendre à nouveau' : 'Rendre la mission'}</button>` : ''}</div></div>`; }).join('') : '<div class="card empty">Aucune mission pour le moment.</div>');
  $$('[data-rd]').forEach(b => b.onclick = async () => { const m = find('missions', b.dataset.rd);
    if (m.type === 'qcm') return rendreQCM(m);
    const auto = autoCheck(m, CU.login);
    if (!(await ask(`Rendre la mission « ${m.titre} » ?\nVérification automatique : ${pct(auto.score)} des points de contrôle réussis.`, { ok: 'Rendre' }))) return;
    const r = { ...(clone(rendu(m.id, CU.login) || { id: m.id + '_' + CU.login, mission: m.id, login: CU.login })), statut: 'rendue', rendueLe: stamp(), auto };
    if (await run(async () => { await S.put('rendus', r); await log('Pédagogie', 'Rendu mission ' + m.num, pct(auto.score)); }, 'Mission rendue à votre formateur.')) pedaApprenant(); });
}

async function rendreQCM(m) {
  const rep = lireQCM(m.id); const Q = m.data.qcm || []; const vides = Q.filter((q, i) => rep[i] === null).length;
  if (!(await ask(`Rendre le QCM « ${m.titre} » ?${vides ? `\n${vides} question(s) sans réponse.` : ''}\nVous ne pourrez plus modifier vos réponses.`, { ok: 'Rendre' }))) return;
  const auto = autoCheck(m, CU.login, rep); const ok = auto.details.filter(c => c.ok).length; const note = Math.round(auto.score * 40) / 2;
  const r = { ...(clone(rendu(m.id, CU.login) || { id: m.id + '_' + CU.login, mission: m.id, login: CU.login })), reponses: rep, statut: 'évaluée', rendueLe: stamp(), auto, note, appreciation: ` — Correction automatique : ${ok}/${Q.length} bonne(s) réponse(s).`, evalPar: 'Correction automatique', evalLe: stamp(), competences: {} };
  if (await run(async () => { await S.put('rendus', r); await log('Pédagogie', 'QCM ' + m.num, `${ok}/${Q.length} — ${note}/20`); }, `QCM rendu : ${note}/20.`)) pedaApprenant();
}
