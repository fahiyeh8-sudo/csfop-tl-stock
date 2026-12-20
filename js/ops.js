'use strict';
/* ============ A. Opérations logistiques ============ */
const VIEWS = {};
let SUB = {}; // onglet courant par module

/* --- éditeur de lignes générique --- */
function linesEd(el, L, cols, { add = true, newRow = () => ({}), onChange } = {}) {
  const cell = (c, r, i) => {
    const a = `data-i="${i}" data-k="${c.k}"`;
    if (c.type === 'ro') return `<span id="c${i}-${c.k}">${c.h ? c.h(r) : esc(c.f ? c.f(r) : r[c.k])}</span>`;
    if (c.type === 'art') return `<select ${a} aria-label="Article">${artOpts(r[c.k])}</select>`;
    if (c.type === 'emp') return `<select ${a} aria-label="Emplacement">${empOpts(r[c.k], c.filt)}</select>`;
    if (c.type === 'sel') return `<select ${a} aria-label="${esc(c.l)}">${opts(c.o, r[c.k], c.ph ?? '—')}</select>`;
    if (c.type === 'chk') return `<input type="checkbox" ${a} ${r[c.k] ? 'checked' : ''} aria-label="${esc(c.l)}" style="width:22px;height:22px">`;
    if (c.type === 'num') return `<input type="number" min="0" step="any" ${a} value="${esc(r[c.k] ?? '')}" style="max-width:110px" aria-label="${esc(c.l)}">`;
    return `<input ${a} value="${esc(r[c.k] ?? '')}" aria-label="${esc(c.l)}">`;
  };
  const draw = () => {
    el.innerHTML = `<div class="scroll"><table class="stack"><thead><tr>${cols.map(c => `<th class="${c.r ? 'r' : ''}">${esc(c.l)}</th>`).join('')}${add ? '<th></th>' : ''}</tr></thead><tbody>${L.map((r, i) => `<tr>${cols.map(c => `<td class="${c.r ? 'r' : ''}">${cell(c, r, i)}</td>`).join('')}${add ? `<td><button type="button" class="btn s d" data-rm="${i}" aria-label="Supprimer la ligne">${ic('x')}</button></td>` : ''}</tr>`).join('')}</tbody></table></div>${L.length ? '' : '<div class="empty">Aucune ligne.</div>'}${add ? `<button type="button" class="btn s" data-addl style="margin-top:8px">${ic('plus')}Ajouter une ligne</button>` : ''}`;
  };
  const upd = (t, redraw) => { const i = +t.dataset.i, k = t.dataset.k, c = cols.find(c => c.k === k); L[i][k] = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value; if (c.set) c.set(L[i], L[i][k]); if (redraw || c.redraw) draw(); else cols.filter(c => c.type === 'ro').forEach(c => { const s = $(`#c${i}-${c.k}`, el); if (s) s.innerHTML = c.h ? c.h(L[i]) : esc(c.f ? c.f(L[i]) : L[i][c.k]); }); onChange && onChange(); };
  el.oninput = e => { if (e.target.dataset.k && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') upd(e.target, false); };
  el.onchange = e => { if (e.target.dataset.k && (e.target.tagName === 'SELECT' || e.target.type === 'checkbox')) upd(e.target, e.target.tagName === 'SELECT'); };
  el.onclick = e => { const rm = e.target.closest('[data-rm]'); if (rm) { L.splice(+rm.dataset.rm, 1); draw(); onChange && onChange(); } if (e.target.closest('[data-addl]')) { L.push(newRow()); draw(); onChange && onChange(); } };
  draw(); return { draw };
}
const dl = (id, list) => `<datalist id="${id}">${[...new Set(list.filter(Boolean))].map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
const vehicules = tid => { const t = find('transporteurs', tid); return t ? String(t.vehicules || '').split(/\n|,/).map(s => s.trim()).filter(Boolean) : []; };
const chauffeurs = tid => { const t = find('transporteurs', tid); return t ? String(t.chauffeurs || '').split(/\n|,/).map(s => s.trim()).filter(Boolean) : []; };
const editableDoc = o => !o || !['validée', 'validé', 'refusée', 'annulée', 'Annulé'].includes(o.statut);

/* ================= ACCUEIL ================= */
VIEWS.accueil = () => {
  const A = alertes(); const quick = [['reception', 'Nouvelle réception', 'inbox'], ['stockage', 'Ranger / transférer', 'boxes'], ['preparation', 'Préparer une commande', 'clip'], ['expedition', 'Expédier', 'truck'], ['inventaire', 'Lancer un inventaire', 'check'], ['tableau-de-bord', 'Tableau de bord', 'gauge']].filter(q => can(q[0]));
  const val = sum(D.stocks, s => s.qte * (+art(s.article).prix || 0));
  $('main').innerHTML = `<section class="hero"><div><div class="row" style="gap:14px">${LOGO_SVG.replace('width="46" height="46"', 'width="64" height="64"')}<div><h1>CSFOP-TL STOCK</h1><p style="margin:6px 0 0">La gestion intelligente des stocks, au service de la formation professionnelle.</p></div></div>
    <p>Bonjour ${esc(CU.prenom || CU.nom)} — ${esc(ROLES[CU.role])}. ${MODE === 's' ? 'Vous travaillez sur les <b>données de simulation</b> : aucune opération n’affecte l’entrepôt réel.' : 'Entrepôt du CSFOP-TL, Balbala.'}</p>
    <div class="acts">${quick.map(([k, l, i]) => `<a href="#${k}">${ic(i)}${esc(l)}</a>`).join('')}</div></div>
    <div>${warehouseSVG()}</div></section>
    <div class="grid">${[['Références', num(D.articles.length)], ['Valeur du stock', fdj(val)], ['Commandes à préparer', num(D.commandesC.filter(c => c.statut === 'à préparer').length)], ['Commandes à expédier', num(D.commandesC.filter(c => c.statut === 'préparée').length)]].map(([l, v]) => `<div class="kpi"><small>${l}</small><b>${esc(v)}</b></div>`).join('')}</div>
    <div class="card" style="margin-top:16px"><h2>Alertes (${A.length})</h2>${A.length ? A.slice(0, 8).map(alertHTML).join('') + (A.length > 8 ? `<a href="#tableau-de-bord">Voir les ${A.length} alertes</a>` : '') : '<p class="mut">Aucune alerte : tout est sous contrôle.</p>'}</div>`;
};
const alertHTML = a => `<div class="alert ${a.k}">${ic('alert')}<div><b>${esc(a.t)}</b>${esc(a.m)} <a href="#${a.go}">Ouvrir</a></div></div>`;
function warehouseSVG() {
  const z = ZONES.map(zn => ({ zn, n: D.emplacements.filter(e => e.zone === zn).length, q: sum(D.stocks.filter(s => emp(s.emplacement).zone === zn), s => s.qte) }));
  const col = ['#4f7cac', '#1d4e89', '#2a9d8f', '#f28c28'];
  return `<svg viewBox="0 0 420 270" style="width:100%;display:block" role="img" aria-label="Plan de l'entrepôt par zone">
  <rect x="2" y="2" width="416" height="256" rx="14" fill="#ffffff0d" stroke="#ffffff40"/>
  ${z.map((o, i) => { const x = 14 + i * 101; return `<rect x="${x}" y="40" width="92" height="170" rx="8" fill="${col[i]}" opacity=".9"/>${[0, 1, 2, 3, 4].map(k => `<rect x="${x + 10}" y="${58 + k * 28}" width="72" height="18" rx="3" fill="#ffffff${o.q ? '55' : '22'}"/>`).join('')}<text x="${x + 46}" y="30" fill="#fff" font-size="13" font-weight="700" text-anchor="middle" font-family="Inter">${o.zn}</text><text x="${x + 46}" y="230" fill="#c9d7ea" font-size="11" text-anchor="middle" font-family="Inter">${o.n} empl. · ${esc(num(o.q))} u.</text>`; }).join('')}
  <path d="M30 248 H390" stroke="#f28c28" stroke-width="3" stroke-dasharray="8 6"/><text x="210" y="264" fill="#f28c28" font-size="10" text-anchor="middle" font-family="Inter">flux : réception → stockage → préparation → expédition</text></svg>`;
}

/* ================= TABLEAU DE BORD ================= */
let DASH = { per: '30', cat: '', art: '', op: '' };
VIEWS['tableau-de-bord'] = () => {
  const cats = [...new Set(D.articles.map(a => a.categorie).filter(Boolean))].sort();
  const ops = [...new Set(D.journal.map(j => j.userNom + '|' + j.user))].map(s => s.split('|')).sort((a, b) => a[0].localeCompare(b[0]));
  $('main').innerHTML = head('Tableau de bord logistique', 'Indicateurs calculés en temps réel à partir des opérations enregistrées.', `${SAMPLE && CU.role !== 'apprenant' ? `<button class="btn o" id="dIA">${ic('school')}Analyse IA</button>` : ''}<button class="btn" id="dRef">${ic('refresh')}Actualiser</button>`) +
    `<div class="card"><div class="f" style="margin:0"><label>Période<select id="fPer">${opts([['7', '7 derniers jours'], ['30', '30 derniers jours'], ['90', '90 derniers jours'], ['365', '12 derniers mois'], ['all', 'Depuis le début']], DASH.per)}</select></label>
    <label>Catégorie<select id="fCat">${opts(cats, DASH.cat, 'Toutes')}</select></label><label>Article<select id="fArt">${artOpts(DASH.art, 'Tous')}</select></label><label>Opérateur<select id="fOp">${opts(ops.map(([n, l]) => [l, n]), DASH.op, 'Tous')}</select></label></div></div><div id="dash"></div>`;
  ['Per', 'Cat', 'Art', 'Op'].forEach(k => $('#f' + k).onchange = e => { DASH[k.toLowerCase()] = e.target.value; dash(); });
  $('#dRef').onclick = async () => { await run(() => S.loadAll()); dash(); };
  if ($('#dIA')) $('#dIA').onclick = analyseIA;
  dash();
};
function dash() {
  const t = today(), from = DASH.per === 'all' ? '0000' : addDays(t, -(+DASH.per) + 1);
  const inP = s => s && s.slice(0, 10) >= from && s.slice(0, 10) <= t;
  const arts = D.articles.filter(a => (!DASH.cat || a.categorie === DASH.cat) && (!DASH.art || a.id === DASH.art));
  const aset = new Set(arts.map(a => a.id)); const okA = id => aset.has(id);
  const op = o => !DASH.op || o.auteur === DASH.op || o.user === DASH.op;
  // stock
  const phys = sum(arts, a => stockPhys(a.id)), val = sum(arts, a => stockPhys(a.id) * (+a.prix || 0));
  const rupt = arts.filter(a => stockPhys(a.id) <= 0).length, sousMin = arts.filter(a => { const d = stockDispo(a.id); return stockPhys(a.id) > 0 && d <= (+a.stockMin || 0); }).length;
  const dispoRate = arts.length ? arts.filter(a => stockDispo(a.id) > 0).length / arts.length : NaN;
  // réception
  const recs = D.receptions.filter(r => r.statut === 'validée' && inP(r.valideLe || r.date) && op(r) && r.lignes.some(l => okA(l.article)));
  const qRec = sum(recs, r => sum(r.lignes.filter(l => okA(l.article)), l => l.qteAcceptee));
  const recConf = recs.length ? recs.filter(r => !(r.reservesNums || []).length).length / recs.length : NaN;
  const resv = D.reserves.filter(r => inP(r.date) && (!r.article || okA(r.article)) && op(r));
  // préparation
  const aPrep = D.commandesC.filter(c => ['à préparer', 'en préparation'].includes(c.statut) && c.lignes.some(l => okA(l.article)));
  const preps = D.preparations.filter(p => p.statut === 'validée' && inP(p.valideLe) && op(p));
  const cmdPrep = sum(preps, p => p.commandes.length);
  const prepConf = preps.length ? preps.filter(p => p.conforme).length / preps.length : NaN;
  // expédition
  const exps = D.expeditions.filter(x => x.statut === 'validée' && inP(x.depart) && op(x));
  const qExp = sum(exps, x => sum((x.lignes || []).filter(l => okA(l.article)), l => l.qte));
  const delai = exps.length ? exps.filter(x => x.dansDelais).length / exps.length : NaN;
  // inventaire
  const invs = D.inventaires.filter(i => i.statut === 'validé' && inP(i.valideLe) && op(i));
  const lInv = invs.flatMap(i => i.lignes.filter(l => okA(l.article)));
  const fiab = lInv.length ? lInv.filter(l => !l.ecart).length / lInv.length : NaN;
  const nEc = lInv.filter(l => l.ecart).length, vEc = sum(lInv, l => Math.abs(l.ecart || 0) * (+art(l.article).prix || 0));
  const K = (l, v, cls = '') => `<div class="kpi ${cls}"><small>${l}</small><b>${esc(v)}</b></div>`;
  const A = alertes();
  $('#dash').innerHTML =
    `<div class="ksec">Stock</div><div class="grid">${K('Stock total (unités)', num(phys))}${K('Nombre de références', num(arts.length))}${K('Valeur totale du stock', fdj(val))}${K('Ruptures', num(rupt), rupt ? 'warn bad' : '')}${K('Sous le stock minimum', num(sousMin), sousMin ? 'warn' : '')}${K('Taux de disponibilité', pct(dispoRate))}</div>
    <div class="ksec">Réception</div><div class="grid">${K('Réceptions validées', num(recs.length))}${K('Quantités reçues', num(qRec))}${K('Taux de conformité', pct(recConf), recConf < .8 ? 'warn' : '')}${K('Réserves enregistrées', num(resv.length), resv.length ? 'warn' : '')}</div>
    <div class="ksec">Préparation</div><div class="grid">${K('Commandes à préparer', num(aPrep.length), aPrep.length ? 'warn' : '')}${K('Commandes préparées', num(cmdPrep))}${K('Commandes en attente d’expédition', num(D.commandesC.filter(c => c.statut === 'préparée').length))}${K('Taux de préparation conforme', pct(prepConf))}</div>
    <div class="ksec">Expédition</div><div class="grid">${K('Commandes expédiées', num(sum(exps, x => x.commandes.length)))}${K('Quantités expédiées', num(qExp))}${K('Taux d’expédition dans les délais', pct(delai), delai < .9 ? 'warn' : '')}</div>
    <div class="ksec">Inventaire</div><div class="grid">${K('Taux de fiabilité des stocks', pct(fiab), fiab < .95 ? 'warn' : '')}${K('Nombre d’écarts', num(nEc))}${K('Valeur des écarts', fdj(vEc))}</div>
    <div class="g2" style="margin-top:16px"><div class="card"><h3>Entrées et sorties de stock</h3><div id="chL"></div></div><div class="card"><h3>Valeur du stock par catégorie</h3><div id="chB"></div></div>
    <div class="card"><h3>Répartition du stock par zone</h3><div id="chP"></div></div><div class="card"><h3>Articles les plus expédiés</h3><div id="chT"></div></div>
    <div class="card"><h3>Commandes clients par statut</h3><div id="chS"></div></div><div class="card"><h3>Alertes automatiques (${A.length})</h3><div style="max-height:330px;overflow:auto">${A.map(alertHTML).join('') || '<p class="mut">Aucune alerte.</p>'}</div></div></div>`;
  // courbe
  const days = DASH.per === 'all' ? Math.min(365, Math.max(7, Math.ceil((Date.parse(t) - Date.parse((D.mouvements.map(m => m.ts).sort()[0] || t).slice(0, 10))) / 864e5) + 1)) : +DASH.per;
  const monthly = days > 92; const keys = [];
  for (let i = days - 1; i >= 0; i--) { const d = addDays(t, -i); const k = monthly ? d.slice(0, 7) : d; if (!keys.includes(k)) keys.push(k); }
  const mv = D.mouvements.filter(m => okA(m.article) && op(m)); const agg = typ => keys.map(k => sum(mv.filter(m => m.type.startsWith(typ) && (m.ts || '').startsWith(k)), m => Math.abs(m.qte)));
  lineChart($('#chL'), keys.map(k => monthly ? k.slice(5) + '/' + k.slice(2, 4) : k.slice(8) + '/' + k.slice(5, 7)), [{ n: 'Entrées (réceptions)', v: agg('Entrée') }, { n: 'Sorties (expéditions)', v: agg('Sortie') }]);
  const cv = {}; arts.forEach(a => cv[a.categorie || 'Sans catégorie'] = (cv[a.categorie || 'Sans catégorie'] || 0) + stockPhys(a.id) * (+a.prix || 0));
  barChart($('#chB'), Object.entries(cv).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ l, v })), fdj);
  pieChart($('#chP'), ZONES.map(z => ({ l: z, v: sum(D.stocks.filter(s => okA(s.article) && emp(s.emplacement).zone === z), s => s.qte) })));
  const te = {}; exps.forEach(x => (x.lignes || []).filter(l => okA(l.article)).forEach(l => te[l.article] = (te[l.article] || 0) + l.qte));
  barChart($('#chT'), Object.entries(te).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([a, v]) => ({ l: art(a).designation, v, c: PAL[1] })));
  const st = {}; D.commandesC.forEach(c => st[c.statut] = (st[c.statut] || 0) + 1);
  pieChart($('#chS'), Object.entries(st).map(([l, v]) => ({ l, v })));
  const R = calcABC(arts, from === '0000' ? addDays(t, -days + 1) : from, t, days, DASH.op ? op : null);
  $('#dash').insertAdjacentHTML('beforeend', abcHTML(R)); $('#abcX').onclick = () => exportABC(R);
}

/* ================= RÉCEPTION ================= */
VIEWS.reception = () => {
  const cur = SUB.reception || 'attente';
  $('main').innerHTML = head('Réception des marchandises', 'Contrôle quantitatif et qualitatif des livraisons fournisseurs, réserves et mise en stock.', `<button class="btn p" id="rNew">${ic('plus')}Nouvelle réception</button>`) + tabs([['attente', 'À réceptionner'], ['liste', 'Toutes les réceptions']], cur) + '<div id="rBody"></div>';
  bindTabs($('main'), k => { SUB.reception = k; VIEWS.reception(); });
  $('#rNew').onclick = () => receptionForm({});
  const b = $('#rBody');
  if (cur === 'attente') {
    const bcs = D.commandesF.filter(x => ['Envoyé', 'Reçu partiellement'].includes(x.statut)).sort(by('dateLivraison'));
    const att = D.receptions.filter(r => r.statut === 'en attente');
    b.innerHTML = `<div class="card"><h2>Bons de commande attendus</h2>${table([{ l: 'N° BC', k: 'num' }, { l: 'Fournisseur', h: r => esc(nom('fournisseurs', r.fournisseur)) + (r.mission ? ' ' + tag('Exercice — ' + (find('users', 'u_' + r.pour)?.nom || r.pour)) : '') }, { l: 'Livraison prévue', h: r => (r.dateLivraison < today() ? '<span class="tag ko">' : '<span>') + esc(fmtD(r.dateLivraison)) + '</span>' }, { l: 'Lignes', f: r => r.lignes.length, r: 1 }, { l: 'Statut', h: r => tag(r.statut) }, { l: '', h: r => `<button class="btn s p" data-bc="${r.id}">Réceptionner</button>` }], bcs.map(x => ({ ...x, _id: x.id })), { empty: 'Aucune livraison attendue.' })}</div>
    <div class="card"><h2>Réceptions enregistrées non validées</h2>${recTable(att)}</div>`;
    $$('[data-bc]', b).forEach(x => x.onclick = () => receptionForm({ bc: x.dataset.bc }));
  } else b.innerHTML = `<div class="card">${recTable(D.receptions.slice().sort(by('date')).reverse())}</div>`;
  $$('[data-row]', b).forEach(tr => tr.onclick = () => { const r = find('receptions', tr.dataset.row); editableDoc(r) ? receptionForm(r) : showDoc('br', r); });
};
const recTable = list => table([{ l: 'N°', f: r => r.num || 'Brouillon' }, { l: 'Date', f: r => fmtD(r.date) }, { l: 'Fournisseur', f: r => nom('fournisseurs', r.fournisseur) }, { l: 'BC', f: r => find('commandesF', r.bc)?.num || '—' }, { l: 'Qté acceptée', f: r => num(sum(r.lignes, l => l.qteAcceptee)), r: 1 }, { l: 'Réserves', f: r => (r.reservesNums || []).length || '' }, { l: 'Durée', f: r => dureeDoc(r.id), r: 1 }, { l: 'Statut', h: r => tag(r.annule ? 'annulée' : r.statut) }], list.map(r => ({ ...r, _id: r.id })), { click: true, empty: 'Aucune réception.' });

function receptionForm(init) {
  const r = init.id ? clone(init) : { id: uid(), date: stamp(), statut: 'en attente', lignes: [], controle: {}, agent: CU.nom, auteur: CU.login };
  const fromBC = id => { const bc = find('commandesF', id); if (!bc) return; r.bc = id; r.fournisseur = bc.fournisseur; r.lignes.splice(0, r.lignes.length, ...bc.lignes.map(l => { const rest = Math.max(l.qte - (+l.qteRecue || 0), 0); return { article: l.article, qteCmd: rest, qteLivree: rest, qteAcceptee: rest, etat: 'Conforme', emplacement: art(l.article).emplacement || D.emplacements.find(e => e.zone === 'Réception')?.id || '', obs: '' }; }).filter(l => l.qteCmd > 0)); };
  if (init.bc && !init.id) fromBC(init.bc);
  const bcs = D.commandesF.filter(x => ['Envoyé', 'Reçu partiellement'].includes(x.statut) || x.id === r.bc);
  const ETATS = ['Conforme', 'Endommagé', 'Manquant', 'Non conforme', 'Excédent'];
  const C = r.controle || {};
  opNext('reception', r.id, 'Réception ' + (r.num || 'nouvelle')); openModal('Réception ' + (r.num || '(nouvelle)'), `<form id="rf">
   <div class="f"><label>Bon de commande<select name="bc">${opts(bcs.map(b => [b.id, b.num + ' — ' + nom('fournisseurs', b.fournisseur)]), r.bc, 'Réception sans commande')}</select></label>
   <label>Fournisseur<select name="fournisseur" required>${listOpts('fournisseurs', r.fournisseur)}</select></label>
   <label>Date et heure de réception<input type="datetime-local" name="date" value="${esc(r.date)}" required></label>
   <label>Transporteur<select name="transporteur">${listOpts('transporteurs', r.transporteur)}</select></label>
   <label>Immatriculation<input name="immat" list="dlImm" value="${esc(r.immat || '')}"></label>
   <label>Chauffeur<input name="chauffeur" list="dlCh" value="${esc(r.chauffeur || '')}"></label>
   <label>Cariste (mise en stock)<select name="cariste">${opts(D.caristes.map(c => `${c.prenom} ${c.nom}`), r.cariste, '—')}</select></label></div>
   <h3>Comparaison commandé / livré / accepté</h3><div id="rl"></div>
   <h3 style="margin-top:16px">Contrôle à réception</h3>
   <div class="f">${[['quantite', 'Quantités vérifiées'], ['qualite', 'Qualité des produits'], ['emballage', 'Emballages en bon état'], ['etiquetage', 'Étiquetage / identification'], ['documents', 'Documents conformes (BL fournisseur)'], ['conformite', 'Conformité globale']].map(([k, l]) => `<label class="chk"><input type="checkbox" name="c_${k}" ${C[k] ? 'checked' : ''}>${l}</label>`).join('')}</div>
   <div class="f"><label style="grid-column:1/-1">Observations du contrôle<textarea name="c_obs">${esc(C.obs || '')}</textarea></label>
   <label style="grid-column:1/-1">Réserves (à porter aussi sur le document du transporteur)<textarea name="reserves" placeholder="Ex. : 2 cartons écrasés, film étirable déchiré…">${esc(r.reserves || '')}</textarea></label>
   <label>Photo de l'anomalie (facultatif)<input type="file" accept="image/*" id="rPhoto"></label>${r.photo ? `<img src="${esc(r.photo)}" alt="Photo jointe" style="max-width:160px;border-radius:6px">` : ''}</div>
   ${dl('dlImm', vehicules(r.transporteur))}${dl('dlCh', chauffeurs(r.transporteur))}
   <div class="foot"><button type="button" class="btn" data-x="close">Fermer</button>${r.statut === 'en attente' && D.receptions.find(x => x.id === r.id) ? `<button type="button" class="btn" id="rPdf">${ic('eye')}Aperçu</button>` : ''}<button type="button" class="btn" id="rSave">Enregistrer (en attente)</button><button type="button" class="btn d" id="rRef">Refuser la livraison</button><button type="button" class="btn p" id="rVal">Valider la réception</button></div></form>`, true);
  const f = $('#rf');
  const ed = linesEd($('#rl'), r.lignes, [
    { k: 'article', l: 'Article', type: 'art', redraw: 1 }, { k: 'qteCmd', l: 'Commandé', type: r.bc ? 'ro' : 'num', f: l => num(l.qteCmd), r: 1 },
    { k: 'qteLivree', l: 'Livré', type: 'num', set: (l, v) => { if (l.etat === 'Conforme') l.qteAcceptee = v; } }, { k: 'qteAcceptee', l: 'Accepté', type: 'num' },
    { k: 'ecart', l: 'Écart', type: 'ro', h: l => { const e = (+l.qteLivree || 0) - (+l.qteCmd || 0); return e ? `<span class="tag ${e < 0 ? 'ko' : 'w'}">${esc((e > 0 ? '+' : '') + num(e))}</span>` : '<span class="tag ok">0</span>'; } },
    { k: 'etat', l: 'État', type: 'sel', o: ETATS, ph: null }, { k: 'emplacement', l: 'Destination', type: 'emp', filt: e => e.zone !== 'Expédition' }, { k: 'obs', l: 'Observation', type: 'text' }],
    { newRow: () => ({ article: '', qteCmd: 0, qteLivree: '', qteAcceptee: '', etat: 'Conforme', emplacement: D.emplacements.find(e => e.zone === 'Réception')?.id || '', obs: '' }) });
  f.bc.onchange = () => { if (f.bc.value) { fromBC(f.bc.value); f.fournisseur.value = r.fournisseur; } else { r.bc = ''; } ed.draw(); };
  f.transporteur.onchange = () => { $('#dlImm').outerHTML = dl('dlImm', vehicules(f.transporteur.value)); $('#dlCh').outerHTML = dl('dlCh', chauffeurs(f.transporteur.value)); };
  const collect = async () => {
    const v = readForm(f); Object.assign(r, { bc: v.bc, fournisseur: v.fournisseur, date: v.date, transporteur: v.transporteur, immat: v.immat, chauffeur: v.chauffeur, cariste: v.cariste, reserves: v.reserves });
    r.controle = { quantite: v.c_quantite, qualite: v.c_qualite, emballage: v.c_emballage, etiquetage: v.c_etiquetage, documents: v.c_documents, conformite: v.c_conformite, obs: v.c_obs };
    const ph = await readPhoto($('#rPhoto')); if (ph) r.photo = ph;
    if (!r.fournisseur) throw new Error('Choisissez le fournisseur.');
    r.lignes = r.lignes.filter(l => l.article);
  };
  const pdf = $('#rPdf'); if (pdf) pdf.onclick = () => showDoc('br', r);
  $('#rSave').onclick = async () => { if (await run(async () => { await collect(); r.statut = 'en attente'; await S.put('receptions', r); await log('Réception', 'Enregistrement réception (en attente)', nom('fournisseurs', r.fournisseur)); }, 'Réception enregistrée (en attente de validation).')) { closeModal(); render(); } };
  $('#rVal').onclick = async () => { if (!(await ask('Valider la réception ? Les quantités acceptées seront ajoutées au stock et les documents générés.'))) return; if (await run(async () => { await collect(); await validerReception(r); }, 'Réception validée : stock mis à jour.')) { render(); showDoc('br', r); } };
  $('#rRef').onclick = async () => { const m = await ask('Motif du refus de la livraison :', { input: true, ok: 'Refuser', danger: true, ph: 'Ex. : marchandise non commandée, palette effondrée…' }); if (!m) return; if (await run(async () => { await collect(); await refuserReception(r, m); }, 'Livraison refusée : fiche de réserves générée.')) { render(); showDoc('br', r); } };
}

/* ================= STOCKAGE ================= */
VIEWS.stockage = () => {
  const cur = SUB.stockage || 'plan';
  $('main').innerHTML = head('Stockage des marchandises', 'Emplacements codifiés, palettes et colis, transferts et historique des mouvements.', `<button class="btn" id="sXls">${ic('download')}Excel</button><button class="btn p" id="sTr">${ic('move')}Nouveau transfert</button>`) + tabs([['plan', 'Plan de l’entrepôt'], ['stocks', 'Stock par emplacement'], ['mvts', 'Historique des mouvements']], cur) + '<div id="sBody"></div>';
  bindTabs($('main'), k => { SUB.stockage = k; VIEWS.stockage(); });
  $('#sTr').onclick = () => transfertForm({});
  $('#sXls').onclick = () => cur === 'mvts' ? exportMouvements() : exportStocksEmpl();
  const b = $('#sBody');
  if (cur === 'plan') {
    b.innerHTML = `<div class="plan">${ZONES.map(z => `<div class="zone card" style="margin:0"><h3>Zone ${esc(z.toLowerCase())}</h3><div class="cells">${D.emplacements.filter(e => e.zone === z).sort(by('code')).map(e => { const q = sum(D.stocks.filter(s => s.emplacement === e.id), s => s.qte), cap = +e.capacite || 0, r = cap ? Math.min(q / cap, 1) : (q ? .5 : 0), n = D.stocks.filter(s => s.emplacement === e.id).length; return `<div class="cell ${r >= .9 ? 'full' : ''}" data-e="${e.id}" tabindex="0" role="button"><b>${esc(e.code)}</b>${esc(n)} réf. · ${esc(num(q))} u.<div class="bar"><i style="width:${(r * 100).toFixed(0)}%"></i></div></div>`; }).join('') || '<span class="mut sm">Aucun emplacement.</span>'}</div></div>`).join('')}</div><p class="mut sm">Barre orange : emplacement occupé à plus de 90 % de sa capacité.</p>`;
    $$('[data-e]', b).forEach(c => c.onclick = c.onkeydown = ev => { if (ev.type === 'keydown' && ev.key !== 'Enter') return; empDetail(c.dataset.e); });
  } else if (cur === 'stocks') {
    b.innerHTML = `<div class="card"><div class="row" style="margin-bottom:10px"><select id="sZ" style="max-width:220px" aria-label="Zone">${opts(ZONES, SUB.zone, 'Toutes les zones')}</select><input id="sQ" placeholder="Rechercher un article…" style="max-width:300px" aria-label="Rechercher"></div><div id="sT"></div></div>`;
    const draw = () => { const q = $('#sQ').value.toLowerCase(); $('#sT').innerHTML = table([{ l: 'Empl.', f: s => emp(s.emplacement).code }, { l: 'Zone', f: s => emp(s.emplacement).zone }, { l: 'Code', f: s => art(s.article).code }, { l: 'Désignation', f: s => art(s.article).designation }, { l: 'Support', k: 'support' }, { l: 'Quantité', f: s => num(s.qte) + ' ' + art(s.article).unite, r: 1 }, { l: 'Valeur', f: s => fdj(s.qte * art(s.article).prix), r: 1 }, { l: 'MAJ', f: s => fmtD(s.maj) }, { l: '', h: s => `<button class="btn s" data-tr="${s.id}">${ic('move')}Transférer</button>` }], D.stocks.filter(s => (!SUB.zone || emp(s.emplacement).zone === SUB.zone) && (!q || (art(s.article).code + art(s.article).designation + emp(s.emplacement).code).toLowerCase().includes(q))).sort((a, b) => emp(a.emplacement).code.localeCompare(emp(b.emplacement).code, 'fr', { numeric: true })).map(s => ({ ...s, _id: s.id }))); $$('[data-tr]', b).forEach(x => x.onclick = () => { const s = find('stocks', x.dataset.tr); transfertForm({ article: s.article, de: s.emplacement }); }); };
    $('#sZ').onchange = e => { SUB.zone = e.target.value; draw(); }; $('#sQ').oninput = draw; draw();
  } else b.innerHTML = `<div class="card">${mvtTable(D.mouvements)}</div>`;
};
const mvtTable = (list, n = 300) => table([{ l: 'Date', f: m => fmtD(m.ts) }, { l: 'Type', h: m => tag(m.type) }, { l: 'Article', f: m => art(m.article).code + ' — ' + art(m.article).designation }, { l: 'De', f: m => m.de ? emp(m.de).code : '' }, { l: 'Vers', f: m => m.vers ? emp(m.vers).code : '' }, { l: 'Qté', f: m => num(m.qte), r: 1 }, { l: 'Réf.', k: 'ref' }, { l: 'Cariste / motif', f: m => [m.cariste, m.motif].filter(Boolean).join(' — ') }, { l: 'Utilisateur', k: 'userNom' }], list.slice().sort(by('ts')).reverse().slice(0, n).map(m => ({ ...m, _id: m.id })), { empty: 'Aucun mouvement.' });
function empDetail(eid) {
  const e = emp(eid), L = D.stocks.filter(s => s.emplacement === eid);
  openModal(`Emplacement ${e.code} — zone ${e.zone}`, `<p class="mut">${esc(e.description || '')} ${e.capacite ? '· Capacité ' + esc(num(e.capacite)) + ' unités' : ''}</p>` + table([{ l: 'Code', f: s => art(s.article).code }, { l: 'Désignation', f: s => art(s.article).designation }, { l: 'Support', k: 'support' }, { l: 'Quantité', f: s => num(s.qte), r: 1 }, { l: '', h: s => `<button class="btn s" data-tr="${s.article}">Transférer</button>` }], L.map(s => ({ ...s, _id: s.id })), { empty: 'Emplacement vide.' }) + '<h3 style="margin-top:14px">Derniers mouvements</h3>' + mvtTable(D.mouvements.filter(m => m.de === eid || m.vers === eid), 15), true);
  $$('#modal [data-tr]').forEach(b => b.onclick = () => transfertForm({ article: b.dataset.tr, de: eid }));
}
function transfertForm(v) {
  opNext('transfert'); openModal('Transfert / rangement entre emplacements', `<form id="tf"><div class="f">
   <label>Article<select name="article" required>${artOpts(v.article)}</select></label><label>Emplacement de départ<select name="de" required></select></label>
   <label>Emplacement d'arrivée<select name="vers" required>${empOpts(v.vers)}</select></label><label>Quantité<input type="number" name="qte" min="0" step="any" required></label>
   <label>Cariste affecté<select name="cariste">${opts(D.caristes.map(c => `${c.prenom} ${c.nom}`), '', '—')}</select></label><label>Motif<select name="motif">${opts(['Rangement après réception', 'Réapprovisionnement zone de préparation', 'Optimisation des emplacements', 'Regroupement de palettes', 'Mise en quai d’expédition', 'Autre'], 'Rangement après réception', null)}</select></label></div>
   <p class="mut sm" id="tInfo"></p><div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Valider le transfert</button></div></form>`);
  const f = $('#tf');
  const fill = () => { const a = f.article.value; const L = D.stocks.filter(s => s.article === a); f.de.innerHTML = opts(L.map(s => [s.id.split('__')[1], `${emp(s.emplacement).code} (${num(s.qte)} dispo)`]), v.de, L.length ? null : 'Aucun stock pour cet article'); $('#tInfo').textContent = a ? `Stock global : ${num(stockPhys(a))} ${art(a).unite} — le transfert ne modifie pas le stock global.` : ''; };
  f.article.onchange = () => { v.de = ''; fill(); }; fill();
  f.onsubmit = async e => { e.preventDefault(); const x = readForm(f); if (await run(async () => { await transferer(x.article, x.de, x.vers, x.qte, x.cariste, x.motif); await log('Stockage', 'Transfert', `${art(x.article).code} ${num(x.qte)} : ${emp(x.de).code} → ${emp(x.vers).code}`); }, 'Transfert enregistré.')) { closeModal(); render(); } };
}

/* ================= PRÉPARATION ================= */
const METHODES = [['commande', 'Préparation par commande'], ['unitaire', 'Préparation unitaire (ligne par ligne)'], ['lots', 'Préparation par lots (plusieurs commandes)']];
VIEWS.preparation = () => {
  const cur = SUB.preparation || 'commandes';
  $('main').innerHTML = head('Préparation de commandes', 'Commandes clients, listes de prélèvement, contrôle et validation.', `<button class="btn" id="pCmd">${ic('plus')}Nouvelle commande client</button><button class="btn p" id="pNew">${ic('clip')}Lancer une préparation</button>`) + tabs([['commandes', 'Commandes clients'], ['preps', 'Préparations']], cur) + '<div id="pBody"></div>';
  bindTabs($('main'), k => { SUB.preparation = k; VIEWS.preparation(); });
  $('#pCmd').onclick = () => commandeForm({}); $('#pNew').onclick = () => lancerPrep([]);
  const b = $('#pBody');
  if (cur === 'commandes') {
    b.innerHTML = `<div class="card">${table([{ l: '', h: c => c.statut === 'à préparer' ? `<input type="checkbox" data-sel="${c.id}" aria-label="Sélectionner" style="width:20px;height:20px">` : '' }, { l: 'N°', k: 'num' }, { l: 'Date', f: c => fmtD(c.date) }, { l: 'Client', f: c => nom('clients', c.client) }, { l: 'Livraison souhaitée', f: c => fmtD(c.dateSouhaitee) }, { l: 'Lignes', f: c => c.lignes.length, r: 1 }, { l: 'Disponibilité', h: c => c.statut === 'à préparer' ? (c.lignes.every(l => stockDispo(l.article) >= l.qte) ? tag('Disponible') : tag('Rupture partielle')) : '' }, { l: 'Statut', h: c => tag(c.statut) }], D.commandesC.slice().sort(by('num')).reverse().map(c => ({ ...c, _id: c.id })), { click: true, empty: 'Aucune commande client.' })}
    <div class="row"><button class="btn o" id="pSel">Préparer la sélection</button><span class="mut sm">Cochez une ou plusieurs commandes « à préparer ».</span></div></div>`;
    $$('[data-sel]', b).forEach(x => x.onclick = e => e.stopPropagation());
    $('#pSel').onclick = () => { const ids = $$('[data-sel]:checked', b).map(x => x.dataset.sel); if (!ids.length) return toast('Sélectionnez au moins une commande.', 'w'); lancerPrep(ids); };
    $$('[data-row]', b).forEach(tr => tr.onclick = e => { if (e.target.closest('[data-sel]')) return; const c = find('commandesC', tr.dataset.row); c.statut === 'à préparer' ? commandeForm(c) : commandeDetail(c); });
  } else {
    b.innerHTML = `<div class="card">${table([{ l: 'N°', f: p => p.num || 'Brouillon' }, { l: 'Date', f: p => fmtD(p.date) }, { l: 'Méthode', f: p => METHODES.find(m => m[0] === p.methode)?.[1] }, { l: 'Commandes', f: p => p.commandes.map(id => find('commandesC', id)?.num).join(', ') }, { l: 'Préparateur', k: 'preparateur' }, { l: 'Durée', f: p => dureeDoc(p.id), r: 1 }, { l: 'Conformité', h: p => p.statut === 'validée' ? tag(p.conforme ? 'Conforme' : 'Écarts') : '' }, { l: 'Statut', h: p => tag(p.annule ? 'annulée' : p.statut) }], D.preparations.slice().sort(by('date')).reverse().map(p => ({ ...p, _id: p.id })), { click: true, empty: 'Aucune préparation.' })}</div>`;
    $$('[data-row]', b).forEach(tr => tr.onclick = () => { const p = find('preparations', tr.dataset.row); p.statut === 'en cours' ? prepForm(p) : showDoc('bp', p); });
  }
};
function commandeDetail(c) {
  openModal('Commande ' + c.num, `<p>${tag(c.statut)} Client : <b>${esc(nom('clients', c.client))}</b> · reçue le ${esc(fmtD(c.date))} · livraison souhaitée le ${esc(fmtD(c.dateSouhaitee))}</p>` + table([{ l: 'Code', f: l => art(l.article).code }, { l: 'Désignation', f: l => art(l.article).designation }, { l: 'Commandé', f: l => num(l.qte), r: 1 }, { l: 'Préparé', f: l => l.qtePrelevee == null ? '' : num(l.qtePrelevee), r: 1 }, { l: 'Écart', f: l => l.ecart ? num(l.ecart) : '', r: 1 }], c.lignes) + `<p class="mut sm">${c.preparation ? 'Bon de préparation ' + esc(c.preparation) + ' par ' + esc(c.preparateur) + '. ' : ''}${c.bl ? 'Bon de livraison ' + esc(c.bl) + '.' : ''}</p><div class="foot">${c.statut !== 'expédiée' && c.statut !== 'annulée' && isValidator() ? '<button class="btn d" id="cAnn">Annuler la commande</button>' : ''}<button class="btn" data-x="close">Fermer</button></div>`, true);
  const a = $('#cAnn'); if (a) a.onclick = async () => { const m = await ask('Motif de l’annulation de la commande :', { input: true, danger: true, ok: 'Annuler la commande' }); if (m && await run(() => annulerDoc('commandesC', c, m), 'Commande annulée.')) { closeModal(); render(); } };
}
function commandeForm(init) {
  const c = init.id ? clone(init) : { id: uid(), date: stamp(), dateSouhaitee: addDays(today(), 3), statut: 'à préparer', lignes: [{ article: '', qte: '' }], auteur: CU.login };
  opNext('commandeC', c.id, 'Commande client ' + (c.num || 'nouvelle')); openModal('Commande client ' + (c.num || '(nouvelle)'), `<form id="cf"><div class="f"><label>Client<select name="client" required>${listOpts('clients', c.client)}</select></label><label>Date de la commande<input type="datetime-local" name="date" value="${esc(c.date)}"></label><label>Date de livraison souhaitée<input type="date" name="dateSouhaitee" value="${esc(c.dateSouhaitee)}" required></label><label>Réf. client<input name="refClient" value="${esc(c.refClient || '')}"></label></div>
   <div id="cl"></div><label style="margin-top:10px">Observations<textarea name="obs">${esc(c.obs || '')}</textarea></label>
   <div class="foot">${init.id ? '<button type="button" class="btn d" id="cAnn">Annuler la commande</button>' : ''}<button type="button" class="btn" data-x="close">Fermer</button><button class="btn p">Enregistrer la commande</button></div></form>`, true);
  linesEd($('#cl'), c.lignes, [{ k: 'article', l: 'Article', type: 'art', redraw: 1 }, { k: 'qte', l: 'Quantité', type: 'num' }, { k: 'u', l: 'Unité', type: 'ro', f: l => l.article ? art(l.article).unite : '' }, { k: 'd', l: 'Disponible', type: 'ro', h: l => l.article ? (stockDispo(l.article) >= (+l.qte || 0) ? `<span class="tag ok">${esc(num(stockDispo(l.article)))}</span>` : `<span class="tag ko">${esc(num(stockDispo(l.article)))} — rupture</span>`) : '', r: 1 }], { newRow: () => ({ article: '', qte: '' }) });
  const a = $('#cAnn'); if (a) a.onclick = async () => { const m = await ask('Motif de l’annulation :', { input: true, danger: true, ok: 'Annuler la commande' }); if (m && await run(() => annulerDoc('commandesC', c, m), 'Commande annulée.')) { closeModal(); render(); } };
  $('#cf').onsubmit = async e => { e.preventDefault(); const v = readForm($('#cf')); Object.assign(c, { client: v.client, date: v.date, dateSouhaitee: v.dateSouhaitee, refClient: v.refClient, obs: v.obs });
    c.lignes = c.lignes.filter(l => l.article && +l.qte > 0); if (!c.lignes.length) return toast('Ajoutez au moins une ligne avec une quantité.', 'e');
    if (await run(async () => { c.num = c.num || nextNum('CC', 'commandesC'); await S.put('commandesC', c); await log('Préparation', (init.id ? 'Modification' : 'Création') + ' commande ' + c.num, nom('clients', c.client)); }, 'Commande enregistrée.')) { closeModal(); render(); } };
}
function lancerPrep(ids) {
  const dispo = D.commandesC.filter(c => c.statut === 'à préparer');
  if (!dispo.length) return toast('Aucune commande à préparer.', 'w');
  opNext('lancement'); openModal('Lancer une préparation', `<form id="lp"><div class="f"><label>Méthode de préparation<select name="methode">${opts(METHODES, ids.length > 1 ? 'lots' : 'commande', null)}</select></label>
   <label>Préparateur affecté<input name="preparateur" list="dlPrep" value="${esc(['prep', 'apprenant', 'manut'].includes(CU.role) ? CU.nom : '')}" required></label>
   <label>Quai / zone de dépôt<select name="quai">${empOpts(D.emplacements.find(e => e.zone === 'Expédition')?.id, e => e.zone === 'Expédition' || e.zone === 'Préparation', null)}</select></label></div>${dl('dlPrep', personnel())}
   <p class="mut sm" id="mInfo"></p><div class="scroll">${dispo.map(c => `<label class="chk" style="padding:6px 0"><input type="checkbox" name="cmd_${c.id}" ${ids.includes(c.id) ? 'checked' : ''}>${esc(c.num)} — ${esc(nom('clients', c.client))} — ${c.lignes.length} ligne(s) — souhaitée le ${esc(fmtD(c.dateSouhaitee))}</label>`).join('')}</div>
   <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Générer la liste de préparation</button></div></form>`);
  const f = $('#lp'); const info = () => $('#mInfo').textContent = { commande: 'Une commande complète est préparée en un seul passage.', unitaire: 'Une seule commande : chaque ligne est prélevée puis confirmée l’une après l’autre.', lots: 'Plusieurs commandes regroupées : le préparateur suit un circuit unique trié par emplacement.' }[f.methode.value]; f.methode.onchange = info; info();
  f.onsubmit = async e => { e.preventDefault(); const v = readForm(f); const sel = dispo.filter(c => v['cmd_' + c.id]);
    if (!sel.length) return toast('Cochez au moins une commande.', 'e'); if (v.methode !== 'lots' && sel.length > 1) return toast('Plusieurs commandes : choisissez la préparation par lots.', 'e');
    const p = { id: uid(), date: stamp(), methode: v.methode, preparateur: v.preparateur, quai: v.quai, commandes: sel.map(c => c.id), lignes: genererListe(sel), statut: 'en cours', auteur: CU.login };
    if (await run(async () => { p.num = nextNum('BP', 'preparations'); await S.put('preparations', p); for (const c of sel) await S.put('commandesC', { ...clone(c), statut: 'en préparation', preparation: p.num }); await log('Préparation', 'Liste de préparation ' + p.num, `${sel.length} commande(s), méthode ${v.methode}`); })) prepForm(p);
  };
}
function prepForm(p0) {
  const p = clone(p0); const ANOM = ['Rupture', 'Erreur d’article', 'Casse', 'Quantité manquante', 'Emplacement vide'];
  opNext('preparation', p.id, 'Préparation ' + p.num); openModal('Préparation ' + p.num + ' — ' + (METHODES.find(m => m[0] === p.methode)?.[1] || ''), `<p class="mut">Préparateur : <b>${esc(p.preparateur)}</b> · dépôt en ${esc(emp(p.quai).code)} · ${p.commandes.length} commande(s). Prélevez dans l’ordre des emplacements.</p><div id="pl"></div>
   <label style="margin-top:10px">Observations<textarea id="pObs">${esc(p.obs || '')}</textarea></label>
   <div class="foot"><button type="button" class="btn d" id="pAnn">Abandonner</button><button type="button" class="btn" id="pPdf">${ic('print')}Bon de préparation</button><button type="button" class="btn" id="pSave">Enregistrer</button><button type="button" class="btn p" id="pVal">Contrôler et valider</button></div>`, true);
  const cols = [{ k: 'emplacement', l: 'Empl.', type: 'ro', h: l => `<b>${esc(emp(l.emplacement).code)}</b>` }, { k: 'article', l: 'Article', type: 'ro', f: l => art(l.article).code + ' — ' + art(l.article).designation }, { k: 'cmdNum', l: 'Commande', type: 'ro' }, { k: 'qteDemandee', l: 'À prélever', type: 'ro', f: l => num(l.qteDemandee) + ' ' + art(l.article).unite, r: 1 }, { k: 'st', l: 'En stock', type: 'ro', f: l => num(stockAt(l.article, l.emplacement)), r: 1 }, { k: 'qtePrelevee', l: 'Prélevé', type: 'num' }, { k: 'ctl', l: 'Contrôle', type: 'ro', h: l => l.qtePrelevee === '' ? '' : (+l.qtePrelevee === +l.qteDemandee ? '<span class="tag ok">OK</span>' : `<span class="tag ko">${esc(num(+l.qtePrelevee - l.qteDemandee))}</span>`) }, { k: 'anomalie', l: 'Anomalie', type: 'sel', o: ANOM }];
  if (p.methode === 'unitaire') cols.unshift({ k: 'ok', l: 'Confirmé', type: 'chk' });
  linesEd($('#pl'), p.lignes, cols, { add: false });
  const collect = () => { p.obs = $('#pObs').value; };
  $('#pPdf').onclick = () => { collect(); showDoc('bp', p); };
  $('#pSave').onclick = async () => { collect(); if (await run(() => S.put('preparations', p), 'Préparation enregistrée.')) { closeModal(); render(); } };
  $('#pVal').onclick = async () => { collect(); const ec = p.lignes.filter(l => l.qtePrelevee !== '' && +l.qtePrelevee !== +l.qteDemandee).length; if (!(await ask(`Valider la préparation ${p.num} ?${ec ? `\n${ec} ligne(s) présentent un écart : elles seront signalées.` : '\nToutes les quantités sont conformes.'}\nLes quantités préparées seront réservées et déposées en ${emp(p.quai).code}.`))) return; if (await run(() => validerPreparation(p), 'Préparation validée : quantités réservées.')) { render(); showDoc('bp', p); } };
  $('#pAnn').onclick = async () => { const m = await ask('Abandonner cette préparation ? Les commandes repasseront « à préparer ».\nMotif :', { input: true, danger: true, ok: 'Abandonner' }); if (!m) return; if (await run(async () => { await annulerDoc('preparations', p, m); for (const id of p.commandes) { const c = find('commandesC', id); if (c && c.statut === 'en préparation') await S.put('commandesC', { ...clone(c), statut: 'à préparer', preparation: '' }); } }, 'Préparation abandonnée.')) { closeModal(); render(); } };
}

/* ================= EXPÉDITION ================= */
VIEWS.expedition = () => {
  const cur = SUB.expedition || 'aexp';
  $('main').innerHTML = head('Expédition des marchandises', 'Contrôle des colis, affectation du transporteur, départ et bon de livraison.') + tabs([['aexp', 'Commandes préparées'], ['liste', 'Expéditions']], cur) + '<div id="eBody"></div>';
  bindTabs($('main'), k => { SUB.expedition = k; VIEWS.expedition(); });
  const b = $('#eBody');
  if (cur === 'aexp') {
    const L = D.commandesC.filter(c => c.statut === 'préparée');
    b.innerHTML = `<div class="card">${table([{ l: '', h: c => `<input type="checkbox" data-sel="${c.id}" style="width:20px;height:20px" aria-label="Sélectionner">` }, { l: 'N°', k: 'num' }, { l: 'Client', f: c => nom('clients', c.client) }, { l: 'Préparée le', f: c => fmtD(c.datePrep) }, { l: 'Livraison souhaitée', h: c => c.dateSouhaitee < today() ? tag('Retard — ' + fmtD(c.dateSouhaitee)) : esc(fmtD(c.dateSouhaitee)) }, { l: 'Qté préparée', f: c => num(sum(c.lignes, l => l.qtePrelevee)), r: 1 }, { l: 'Écarts', h: c => c.lignes.some(l => l.ecart) ? tag('Écarts') : tag('Conforme') }], L.map(c => ({ ...c, _id: c.id })), { empty: 'Aucune commande préparée en attente d’expédition.' })}
     <div class="row"><button class="btn p" id="eGo">${ic('truck')}Expédier la sélection</button><span class="mut sm">Les commandes d’un même envoi doivent concerner le même client.</span></div></div>`;
    $('#eGo').onclick = () => { const ids = $$('[data-sel]:checked', b).map(x => x.dataset.sel); if (!ids.length) return toast('Sélectionnez une commande préparée.', 'w'); const cl = new Set(ids.map(id => find('commandesC', id).client)); if (cl.size > 1) return toast('Un bon de livraison ne peut concerner qu’un seul client.', 'e'); expForm(ids); };
  } else {
    b.innerHTML = `<div class="card">${table([{ l: 'N° BL', k: 'num' }, { l: 'Départ', f: x => fmtD(x.depart) }, { l: 'Client', f: x => nom('clients', x.client) }, { l: 'Transporteur', f: x => nom('transporteurs', x.transporteur) }, { l: 'Véhicule', k: 'immat' }, { l: 'Colis / palettes', f: x => `${num(x.nbColis)} / ${num(x.nbPalettes)}` }, { l: 'Durée', f: x => dureeDoc(x.id), r: 1 }, { l: 'Délais', h: x => tag(x.dansDelais ? 'Dans les délais' : 'En retard') }, { l: 'Statut', h: x => tag(x.annule ? 'annulée' : x.statut) }], D.expeditions.slice().sort(by('depart')).reverse().map(x => ({ ...x, _id: x.id })), { click: true, empty: 'Aucune expédition.' })}</div>`;
    $$('[data-row]', b).forEach(tr => tr.onclick = () => showDoc('bl', find('expeditions', tr.dataset.row)));
  }
};
function expForm(ids) {
  const cmds = ids.map(id => find('commandesC', id)); const tot = sum(cmds, c => sum(c.lignes, l => l.qtePrelevee));
  const x = { id: uid(), commandes: ids, depart: stamp(), statut: 'en cours', quai: find('preparations', D.preparations.find(p => p.num === cmds[0].preparation)?.id)?.quai, agent: CU.nom, auteur: CU.login };
  opNext('expedition', x.id, 'Expédition ' + cmds.map(c => c.num).join(', ')); openModal('Expédition — ' + cmds.map(c => c.num).join(', '), `<form id="ef">${table([{ l: 'Commande', f: l => l.c }, { l: 'Article', f: l => art(l.article).code + ' — ' + art(l.article).designation }, { l: 'Commandé', f: l => num(l.qte), r: 1 }, { l: 'Préparé', f: l => num(l.qtePrelevee), r: 1 }, { l: 'Stock physique', f: l => num(stockPhys(l.article)), r: 1 }], cmds.flatMap(c => c.lignes.map(l => ({ ...l, c: c.num }))))}
   <h3 style="margin-top:14px">Contrôle avant départ</h3><div class="f">${[['conf', 'Marchandises conformes à la commande'], ['colis', 'Nombre de colis vérifié'], ['etiq', 'Colis étiquetés (adresse, n° commande)'], ['arrim', 'Chargement arrimé / filmé'], ['docs', 'Documents remis au chauffeur']].map(([k, l]) => `<label class="chk"><input type="checkbox" name="k_${k}">${l}</label>`).join('')}</div>
   <div class="f"><label>Nombre de colis<input type="number" name="nbColis" min="0" required></label><label>Nombre de palettes<input type="number" name="nbPalettes" min="0" value="0"></label><label>Poids total (kg)<input type="number" name="poids" min="0" step="any"></label>
   <label>Transporteur<select name="transporteur" required>${listOpts('transporteurs')}</select></label><label>Immatriculation du véhicule<input name="immat" list="dlImm2" required></label><label>Chauffeur<input name="chauffeur" list="dlCh2" required></label>
   <label>Date et heure de départ<input type="datetime-local" name="depart" value="${esc(x.depart)}" required></label>
   <label style="grid-column:1/-1">Anomalies / réserves éventuelles<textarea name="anomalies" placeholder="Laisser vide si aucune anomalie"></textarea></label><label>Photo (facultatif)<input type="file" accept="image/*" id="ePhoto"></label></div>
   ${dl('dlImm2', [])}${dl('dlCh2', [])}<p class="mut sm">Total préparé : ${esc(num(tot))} unité(s). Une expédition validée diminue le stock physique et disponible.</p>
   <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Confirmer l’expédition</button></div></form>`, true);
  const f = $('#ef');
  f.transporteur.onchange = () => { $('#dlImm2').outerHTML = dl('dlImm2', vehicules(f.transporteur.value)); $('#dlCh2').outerHTML = dl('dlCh2', chauffeurs(f.transporteur.value)); };
  f.onsubmit = async e => { e.preventDefault(); const v = readForm(f);
    const nk = ['conf', 'colis', 'etiq', 'arrim', 'docs'].filter(k => !v['k_' + k]);
    if (nk.length && !(await ask(`${nk.length} point(s) de contrôle non coché(s). Expédier quand même ?`, { ok: 'Expédier' }))) return;
    Object.assign(x, { nbColis: v.nbColis, nbPalettes: v.nbPalettes, poids: v.poids, transporteur: v.transporteur, immat: v.immat, chauffeur: v.chauffeur, depart: v.depart, anomalies: v.anomalies, controle: Object.fromEntries(['conf', 'colis', 'etiq', 'arrim', 'docs'].map(k => [k, v['k_' + k]])), photo: await readPhoto($('#ePhoto')) });
    if (await run(async () => { await validerExpedition(x); const fc = { id: uid(), num: nextNum('FC', 'controles'), date: stamp(), origine: 'Expédition', ref: x.num, refId: x.id, client: x.client, transporteur: x.transporteur, agent: CU.nom, auteur: CU.login, checks: { quantite: x.controle.colis, qualite: x.controle.conf, emballage: x.controle.arrim, etiquetage: x.controle.etiq, documents: x.controle.docs, conformite: x.controle.conf && !x.anomalies }, observations: x.anomalies || '', lignes: x.lignes.map(l => ({ article: l.article, qteCmd: l.qteCmd, qteLivree: l.qte, qteAcceptee: l.qte, etat: 'Expédié' })) }; await S.put('controles', fc); }, 'Expédition confirmée : bon de livraison généré.')) { render(); showDoc('bl', x); } };
}

/* ================= INVENTAIRE ================= */
const JUSTIFS = ['Erreur de saisie', 'Erreur de rangement', 'Casse / détérioration', 'Perte / vol', 'Erreur de prélèvement', 'Réception non enregistrée', 'Non expliqué'];
VIEWS.inventaire = () => {
  $('main').innerHTML = head('Inventaire des stocks', 'Comptage physique, comparaison avec le stock théorique, justification et régularisation des écarts.', `<button class="btn p" id="iNew">${ic('plus')}Nouvel inventaire</button>`) +
    `<div class="card">${table([{ l: 'N°', k: 'num' }, { l: 'Date', f: i => fmtD(i.date) }, { l: 'Type', k: 'type' }, { l: 'Portée', k: 'portee' }, { l: 'Lignes', f: i => i.lignes.length, r: 1 }, { l: 'Écarts', f: i => i.statut === 'validé' ? i.nbEcarts : i.lignes.filter(l => l.physique !== '' && +l.physique !== +l.theorique).length, r: 1 }, { l: 'Durée', f: i => dureeDoc(i.id), r: 1 }, { l: 'Fiabilité', f: i => i.statut === 'validé' ? pct(i.fiabilite) : '' }, { l: 'Valeur écarts', f: i => i.statut === 'validé' ? fdj(i.valeurEcarts) : '', r: 1 }, { l: 'Statut', h: i => tag(i.annule ? 'annulée' : i.statut) }], D.inventaires.slice().sort(by('date')).reverse().map(i => ({ ...i, _id: i.id })), { click: true, empty: 'Aucun inventaire.' })}</div>`;
  $('#iNew').onclick = invNew;
  $$('main [data-row]').forEach(tr => tr.onclick = () => { const i = find('inventaires', tr.dataset.row); i.statut === 'en cours' ? invForm(i) : showDoc('inv', i); });
};
function invNew() {
  const cats = [...new Set(D.articles.map(a => a.categorie).filter(Boolean))].sort();
  opNext('invNew'); openModal('Nouvel inventaire', `<form id="inf"><div class="f"><label>Type d'inventaire<select name="type">${opts(['Inventaire général', 'Inventaire tournant', 'Inventaire par emplacement', 'Inventaire par catégorie'], 'Inventaire tournant', null)}</select></label>
   <label id="lN">Nombre d'articles (les moins récemment inventoriés)<input type="number" name="n" value="5" min="1"></label><label id="lE">Emplacement<select name="emp">${empOpts('', null, 'Choisir…')}</select></label><label id="lC">Catégorie<select name="cat">${opts(cats, '', 'Choisir…')}</select></label>
   <label>Compteur(s)<input name="compteur" list="dlCnt" value="${esc(CU.nom)}" required></label><label class="chk"><input type="checkbox" name="aveugle" checked>Comptage à l'aveugle (stock théorique masqué)</label></div>${dl('dlCnt', personnel())}
   <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Générer la feuille de comptage</button></div></form>`);
  const f = $('#inf'); const sh = () => { const t = f.type.value; $('#lN').style.display = t.includes('tournant') ? '' : 'none'; $('#lE').style.display = t.includes('emplacement') ? '' : 'none'; $('#lC').style.display = t.includes('catégorie') ? '' : 'none'; }; f.type.onchange = sh; sh();
  f.onsubmit = async e => { e.preventDefault(); const v = readForm(f); let st = D.stocks.slice(), portee = 'Tout l’entrepôt';
    if (v.type.includes('tournant')) { const last = {}; D.inventaires.filter(i => i.statut === 'validé').forEach(i => i.lignes.forEach(l => { if (!last[l.article] || last[l.article] < i.valideLe) last[l.article] = i.valideLe; })); const ids = D.articles.filter(a => a.actif !== false).sort((a, b) => (last[a.id] || '').localeCompare(last[b.id] || '') || a.code.localeCompare(b.code)).slice(0, v.n || 5).map(a => a.id); st = st.filter(s => ids.includes(s.article)); portee = ids.map(id => art(id).code).join(', '); }
    if (v.type.includes('emplacement')) { if (!v.emp) return toast('Choisissez un emplacement.', 'e'); st = st.filter(s => s.emplacement === v.emp); portee = 'Emplacement ' + emp(v.emp).code; }
    if (v.type.includes('catégorie')) { if (!v.cat) return toast('Choisissez une catégorie.', 'e'); st = st.filter(s => art(s.article).categorie === v.cat); portee = 'Catégorie ' + v.cat; }
    const inv = { id: uid(), date: stamp(), type: v.type, portee, compteur: v.compteur, aveugle: v.aveugle, statut: 'en cours', auteur: CU.login, lignes: st.sort((a, b) => emp(a.emplacement).code.localeCompare(emp(b.emplacement).code, 'fr', { numeric: true })).map(s => ({ article: s.article, emplacement: s.emplacement, theorique: s.qte, physique: '', justif: '', comment: '' })) };
    if (await run(async () => { inv.num = nextNum('INV', 'inventaires'); await S.put('inventaires', inv); await log('Inventaire', 'Lancement ' + inv.num, v.type + ' — ' + portee); })) invForm(inv);
  };
}
function invForm(i0) {
  const inv = clone(i0); const valid = isValidator() && CU.role !== 'apprenant'; let blind = !!inv.aveugle && !valid;
  opNext('inventaire', inv.id, inv.num + ' — ' + inv.type); openModal(`${inv.num} — ${inv.type}`, `<p class="mut">Portée : ${esc(inv.portee)} · Compteur : ${esc(inv.compteur)}${blind ? ' · comptage à l’aveugle' : ''}</p>${valid && inv.aveugle ? '<label class="chk"><input type="checkbox" id="iBl">Masquer le stock théorique (comptage à l’aveugle)</label>' : ''}<div id="il"></div>
   <div class="foot"><button type="button" class="btn d" id="iAnn">Abandonner</button><button type="button" class="btn" id="iPdf">${ic('print')}Feuille / rapport</button><button type="button" class="btn" id="iSave">Enregistrer le comptage</button>${valid ? '<button type="button" class="btn p" id="iVal">Valider et régulariser</button>' : ''}</div>`, true);
  const draw = () => linesEd($('#il'), inv.lignes, [{ k: 'e', l: 'Empl.', type: 'ro', h: l => l.emplacement ? `<b>${esc(emp(l.emplacement).code)}</b>` : '' }, { k: 'a', l: 'Article', type: 'ro', f: l => l.article ? art(l.article).code + ' — ' + art(l.article).designation : '' }, { k: 'theorique', l: 'Théorique', type: 'ro', f: l => blind ? '•••' : num(l.theorique), r: 1 }, { k: 'physique', l: 'Physique', type: 'num' }, { k: 'ec', l: 'Écart', type: 'ro', h: l => blind || l.physique === '' ? '' : (+l.physique - l.theorique ? `<span class="tag ko">${esc(num(+l.physique - l.theorique))}</span>` : '<span class="tag ok">0</span>'), r: 1 }, { k: 'v', l: 'Valeur', type: 'ro', f: l => blind || l.physique === '' ? '' : fdj((+l.physique - l.theorique) * (+art(l.article).prix || 0)), r: 1 }, { k: 'justif', l: 'Justification', type: 'sel', o: JUSTIFS }, { k: 'comment', l: 'Commentaire', type: 'text' }], { add: false });
  draw();
  const bl = $('#iBl'); if (bl) { bl.checked = blind; bl.onchange = () => { blind = bl.checked; draw(); }; }
  const foot = document.createElement('div'); foot.className = 'row'; foot.style.marginTop = '8px'; foot.innerHTML = `<select id="iA" style="max-width:280px" aria-label="Article trouvé">${artOpts('', 'Article trouvé non prévu…')}</select><select id="iE" style="max-width:200px" aria-label="Emplacement">${empOpts('')}</select><button type="button" class="btn s" id="iAdd">${ic('plus')}Ajouter</button>`; $('#il').after(foot);
  $('#iAdd').onclick = () => { const a = $('#iA').value, e = $('#iE').value; if (!a || !e) return toast('Choisissez l’article et l’emplacement.', 'w'); if (inv.lignes.some(l => l.article === a && l.emplacement === e)) return toast('Cette ligne existe déjà.', 'w'); inv.lignes.push({ article: a, emplacement: e, theorique: stockAt(a, e), physique: '', justif: '', comment: 'Ajouté au comptage' }); draw(); };
  $('#iPdf').onclick = () => showDoc('inv', inv);
  $('#iSave').onclick = async () => { if (await run(() => S.put('inventaires', inv), 'Comptage enregistré.')) { closeModal(); render(); } };
  const v = $('#iVal'); if (v) v.onclick = async () => { const ne = inv.lignes.filter(l => l.physique !== '' && +l.physique !== +l.theorique).length; if (!(await ask(`Valider l'inventaire ${inv.num} ?\n${ne} écart(s) seront régularisés dans le stock, avec traçabilité (utilisateur, date, motif).`))) return; if (await run(() => validerInventaire(inv), 'Inventaire validé : stock régularisé.')) { render(); showDoc('inv', inv); } };
  $('#iAnn').onclick = async () => { const m = await ask('Motif de l’abandon de cet inventaire :', { input: true, danger: true, ok: 'Abandonner' }); if (m && await run(() => annulerDoc('inventaires', inv, m), 'Inventaire abandonné.')) { closeModal(); render(); } };
}
