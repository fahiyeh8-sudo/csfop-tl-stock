'use strict';
/* ============ Chronométrage automatique des opérations logistiques et point actif des utilisateurs ============ */
const OPS_CHRONO = {
  reception: ['Réception', 'Réception des marchandises', 'inbox'],
  transfert: ['Stockage', 'Rangement / transfert', 'boxes'],
  commandeF: ['Bons de commande', 'Bon de commande fournisseur', 'file'],
  commandeC: ['Préparation', 'Saisie de commande client', 'clip'],
  lancement: ['Préparation', 'Lancement de préparation', 'clip'],
  preparation: ['Préparation', 'Préparation de commandes', 'clip'],
  expedition: ['Expédition', 'Expédition', 'truck'],
  inventaire: ['Inventaire', 'Inventaire (comptage)', 'check'],
  invNew: ['Inventaire', 'Ouverture d’inventaire', 'check'],
  reserve: ['Réserves', 'Fiche de réserves', 'alert']
};
const opLabel = k => (OPS_CHRONO[k] || [, k])[1];
const SUPERVISEURS = ['admin', 'resp', 'formateur'];
let OPC = null, OP_NEXT = null, opTimer = null;

/* À appeler juste avant openModal() d'un formulaire d'opération */
function opNext(op, docId, ref) { OP_NEXT = { op, docId: docId || '', ref: ref || '' }; }

function opFinir(motif) {
  const o = OPC; OPC = null; clearInterval(opTimer);
  if (!o || !CU) return;
  const ms = Date.now() - o.t0;
  const issue = o.action ? (/refus/i.test(o.action) ? 'refusée' : /annul|abandon/i.test(o.action) ? 'annulée' : /valid|départ|expédi/i.test(o.action) ? 'validée' : 'enregistrée') : 'interrompue';
  if (issue === 'interrompue' && ms < 5000) { presencePing(true); return; } // simple consultation
  const rec = { id: uid(), debut: o.debut, fin: stamp(), ts: stamp(), ms, user: CU.login, userNom: CU.nom, role: CU.role, op: o.op, module: OPS_CHRONO[o.op]?.[0] || '', docId: o.docId, ref: o.detail || o.ref || '', action: o.action || motif || 'Fenêtre fermée sans enregistrer', issue };
  S.put('chronos', rec).catch(() => { });
  if (issue !== 'interrompue') toast(`${opLabel(o.op)} : ${dureeTxt(ms)} chronométrées.`);
  presencePing(true);
}
function opDemarrer(n) {
  OPC = { ...n, t0: Date.now(), debut: stamp(), action: '', detail: '' };
  const mh = $('#modal .mh');
  if (mh) { const s = document.createElement('span'); s.className = 'opchr'; s.title = 'Chronométrage automatique de l’opération'; s.innerHTML = ic('clock') + '<b id="opChr">00:00</b>'; mh.querySelector('h2').after(s); }
  clearInterval(opTimer); opTimer = setInterval(() => { const b = $('#opChr'); if (b && OPC) b.textContent = duree(Date.now() - OPC.t0); }, 500);
  presencePing(true);
}
// Branchement sur la fenêtre modale et sur le journal
{
  const _open = openModal, _close = closeModal, _log = log;
  openModal = function (...a) { if (OPC) opFinir(); const n = OP_NEXT; OP_NEXT = null; _open(...a); if (n && CU) opDemarrer(n); };
  closeModal = function (...a) { if (OPC) opFinir(); OP_NEXT = null; return _close(...a); };
  log = function (module, action, detail) { if (OPC) { OPC.action = action; OPC.detail = detail || ''; } return _log(module, action, detail); };
}
const chronosDoc = id => D.chronos.filter(c => c.docId && c.docId === id);
const dureeDoc = id => { const l = chronosDoc(id); return l.length ? duree(sum(l, c => c.ms)) : ''; };

/* ---------- Présence (point actif) ---------- */
let presDernier = 0, presTimer = null;
function presenceRec(extra = {}) {
  return { id: CU.login, login: CU.login, nom: CU.nom, role: CU.role, vu: Date.now(), depuis: HL.t0, enLigne: true, mode: MODE, page: (location.hash.slice(1) || 'accueil'),
    op: OPC ? { op: OPC.op, t0: OPC.t0, ref: OPC.ref } : null, ...extra };
}
function presencePing(force) {
  if (!CU || (typeof NET !== 'undefined' && NET.horsLigne)) return;
  if (!force && Date.now() - presDernier < 55000) return;
  presDernier = Date.now();
  S.put('presence', presenceRec()).catch(() => { });
}
async function presenceQuit() { if (!CU) return; try { if (OPC) opFinir('Déconnexion'); await S.put('presence', presenceRec({ enLigne: false, op: null })); } catch (e) { } }
function presenceInit() { clearInterval(presTimer); presDernier = 0; presencePing(true); presTimer = setInterval(() => presencePing(false), 60000); }
window.addEventListener('hashchange', () => presencePing(true));
window.addEventListener('pagehide', () => { if (CU && S.be) try { S.be.put(colName('presence'), presenceRec({ enLigne: false, op: null })); } catch (e) { } });

function statutUser(p) {
  const age = p ? Date.now() - (+p.vu || 0) : Infinity;
  if (!p || !p.enLigne || age > 15 * 60000) return ['Hors ligne', 'off'];
  if (p.op && age < 3 * 60000) return ['En opération', 'op'];
  if (age < 3 * 60000) return ['En ligne', 'on'];
  return ['Inactif', 'idle'];
}
const ilYa = ms => ms < 60000 ? 'à l’instant' : 'il y a ' + dureeTxt(ms).replace(/ \d+ s$/, '');
const initiales = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('');
function statsOps(list) { const ms = list.map(c => +c.ms || 0); return { n: ms.length, tot: sum(ms, x => x), moy: ms.length ? sum(ms, x => x) / ms.length : 0, min: ms.length ? Math.min(...ms) : 0, max: ms.length ? Math.max(...ms) : 0 }; }

/* ---------- Vue ---------- */
let CHF = { per: 'j', user: '', op: '' };
const voitTout = () => CU && SUPERVISEURS.includes(CU.role);
function chronosFiltres(f = CHF) {
  const lim = { j: today(), s: addDays(today(), -6), m: addDays(today(), -29), t: '' }[f.per] || '';
  return D.chronos.filter(c => (!lim || String(c.debut).slice(0, 10) >= lim) && (!f.user || c.user === f.user) && (!f.op || c.op === f.op) && (voitTout() || c.user === CU.login));
}
let chrTimer = null, chrLast = 0;
// Onglets du menu « Gestion des utilisateurs » (administrateur)
const UTAB = [['liste', 'Utilisateurs'], ['direct', 'Point actif des utilisateurs'], ['ops', 'Opérations chronométrées'], ['stats', 'Temps moyens']];
function chronoOnglet(cur) {
  SUB.chronometrage = cur;
  $('main').innerHTML = head('Gestion des utilisateurs', 'Chaque opération logistique est chronométrée automatiquement, de l’ouverture du formulaire à sa validation. Le point actif montre en temps réel ce que fait chaque utilisateur.',
    `<button class="btn" id="chCsv">${ic('download')}Exporter (CSV)</button>`) + tabs(UTAB, cur) + '<div id="chBody"></div>';
  bindTabs($('main'), k => { SUB.utilisateurs = k; VIEWS.utilisateurs(); });
  $('#chCsv').onclick = exportChronos;
  chrRendre();
  clearInterval(chrTimer);
  chrTimer = setInterval(async () => {
    if ((location.hash.slice(1) || 'accueil') !== 'utilisateurs' || !$('#chBody')) return clearInterval(chrTimer);
    $$('[data-t0]').forEach(e => e.textContent = duree(Date.now() - +e.dataset.t0));
    if (Date.now() - chrLast > 15000 && !$('#modal').classList.contains('on')) { chrLast = Date.now(); try { await S.loadTables(['presence', 'chronos', 'users']); chrRendre(); } catch (e) { } }
  }, 1000);
  chrLast = Date.now();
}
function chrFiltresHTML(avecPer = true) {
  const us = D.users.filter(u => u.actif !== false).sort(by('nom'));
  return `<div class="card"><div class="f" style="margin:0">${avecPer ? `<label>Période<select id="chPer">${opts([['j', 'Aujourd’hui'], ['s', '7 derniers jours'], ['m', '30 derniers jours'], ['t', 'Tout']], CHF.per)}</select></label>` : ''}
   ${voitTout() ? `<label>Utilisateur<select id="chUser">${opts(us.map(u => [u.login, u.nom + ' — ' + (ROLES[u.role] || u.role)]), CHF.user, 'Tous les utilisateurs')}</select></label>` : ''}
   <label>Opération<select id="chOp">${opts(Object.keys(OPS_CHRONO).map(k => [k, opLabel(k)]), CHF.op, 'Toutes les opérations')}</select></label></div></div>`;
}
function chrBindFiltres() { [['chPer', 'per'], ['chUser', 'user'], ['chOp', 'op']].forEach(([id, k]) => { const s = $('#' + id); if (s) s.onchange = () => { CHF[k] = s.value; chrRendre(); }; }); }
function chrRendre() {
  const b = $('#chBody'); if (!b) return;
  const cur = SUB.chronometrage || 'direct';
  const modeTxt = `<p class="mut sm">Données ${MODE === 's' ? 'de la <b>simulation pédagogique</b>' : 'de l’<b>entrepôt réel</b>'} · actualisation automatique toutes les 15 secondes.</p>`;
  if (cur === 'direct') {
    const users = D.users.filter(u => u.actif !== false && (voitTout() || u.login === CU.login));
    const pres = Object.fromEntries(D.presence.map(p => [p.login || p.id, p]));
    const jour = D.chronos.filter(c => String(c.debut).slice(0, 10) === today());
    const rang = { op: 0, on: 1, idle: 2, off: 3 };
    const L = users.map(u => ({ u, p: pres[u.login], st: statutUser(pres[u.login]), j: jour.filter(c => c.user === u.login && c.issue !== 'interrompue') }))
      .sort((a, b) => rang[a.st[1]] - rang[b.st[1]] || b.j.length - a.j.length || a.u.nom.localeCompare(b.u.nom));
    const enL = L.filter(x => x.st[1] !== 'off').length, enOp = L.filter(x => x.st[1] === 'op').length;
    const jv = jour.filter(c => c.issue !== 'interrompue' && (voitTout() || c.user === CU.login));
    b.innerHTML = `<div class="grid">${[['Utilisateurs en ligne', enL + ' / ' + L.length], ['En opération maintenant', enOp], ['Opérations chronométrées aujourd’hui', jv.length], ['Temps de travail mesuré aujourd’hui', jv.length ? dureeTxt(sum(jv, c => c.ms)) : '0 s']].map(([l, v]) => `<div class="kpi"><small>${l}</small><b>${esc(v)}</b></div>`).join('')}</div>${modeTxt}
    <div class="ptgrid">${L.map(({ u, p, st, j }) => {
      const s = statsOps(j), der = D.chronos.filter(c => c.user === u.login).sort(by('fin')).pop();
      return `<button class="pt ${st[1]}" data-pu="${esc(u.login)}"><div class="pth"><span class="av">${esc(initiales(u.nom))}<i></i></span><div><b>${esc(u.nom)}</b><small>${esc(ROLES[u.role] || u.role)}${u.groupe ? ' · ' + esc(u.groupe) : ''}</small></div><span class="ptst">${esc(st[0])}</span></div>
      ${st[1] === 'op' && p.op ? `<div class="ptop">${ic(OPS_CHRONO[p.op.op]?.[2] || 'clock')}<span>${esc(opLabel(p.op.op))}</span><b data-t0="${+p.op.t0}">${duree(Date.now() - p.op.t0)}</b></div>` : ''}
      <dl><div><dt>Aujourd’hui</dt><dd>${s.n} opération${s.n > 1 ? 's' : ''}</dd></div><div><dt>Temps mesuré</dt><dd>${s.n ? dureeTxt(s.tot) : '—'}</dd></div><div><dt>Durée moyenne</dt><dd>${s.n ? dureeTxt(s.moy) : '—'}</dd></div>
      <div><dt>${st[1] === 'off' ? 'Vu' : 'Connecté depuis'}</dt><dd>${p ? (st[1] === 'off' ? (p.vu ? esc(ilYa(Date.now() - p.vu)) : '—') : esc(dureeTxt(Date.now() - (+p.depuis || p.vu)))) : 'jamais'}</dd></div></dl>
      <p class="ptder">${der ? `Dernière opération : <b>${esc(opLabel(der.op))}</b> (${esc(der.issue)}, ${esc(dureeTxt(der.ms))}) — ${esc(fmtD(der.fin))}` : 'Aucune opération chronométrée.'}</p></button>`;
    }).join('') || '<div class="empty">Aucun utilisateur.</div>'}</div>`;
    $$('[data-pu]', b).forEach(x => x.onclick = () => pointUser(x.dataset.pu));
  } else if (cur === 'ops') {
    const list = chronosFiltres().sort(by('debut')).reverse();
    const s = statsOps(list.filter(c => c.issue !== 'interrompue'));
    b.innerHTML = chrFiltresHTML() + `<div class="grid">${[['Opérations terminées', s.n], ['Temps total', s.n ? dureeTxt(s.tot) : '—'], ['Durée moyenne', s.n ? dureeTxt(s.moy) : '—'], ['Saisies interrompues', list.length - s.n]].map(([l, v]) => `<div class="kpi"><small>${l}</small><b>${esc(v)}</b></div>`).join('')}</div>${modeTxt}
    <div class="card">${table([{ l: 'Début', f: c => fmtD(c.debut) }, { l: 'Fin', f: c => String(c.fin || '').slice(11, 16) }, { l: 'Utilisateur', f: c => c.userNom }, { l: 'Opération', f: c => opLabel(c.op) }, { l: 'Référence / détail', f: c => c.ref }, { l: 'Durée', h: c => `<b>${esc(duree(c.ms))}</b>`, r: 1 }, { l: 'Issue', h: c => tag(c.issue) }], list.slice(0, 400), { empty: 'Aucune opération chronométrée pour ces critères.' })}</div>`;
    chrBindFiltres();
  } else {
    const list = chronosFiltres().filter(c => c.issue !== 'interrompue');
    const parOp = Object.keys(OPS_CHRONO).map(k => ({ k, ...statsOps(list.filter(c => c.op === k)) })).filter(x => x.n);
    const mx = Math.max(1, ...parOp.map(x => x.moy));
    const users = [...new Set(list.map(c => c.user))];
    b.innerHTML = chrFiltresHTML() + modeTxt + `<div class="card"><h2>Durée moyenne par opération</h2>${parOp.length ? `<div class="bars">${parOp.map(x => `<div class="bar"><span>${esc(opLabel(x.k))}</span><i style="width:${Math.max(2, x.moy / mx * 100)}%"></i><b>${esc(dureeTxt(x.moy))}</b></div>`).join('')}</div>` : ''}
     ${table([{ l: 'Opération', f: x => opLabel(x.k) }, { l: 'Nombre', f: x => x.n, r: 1 }, { l: 'Moyenne', f: x => duree(x.moy), r: 1 }, { l: 'Plus rapide', f: x => duree(x.min), r: 1 }, { l: 'Plus lente', f: x => duree(x.max), r: 1 }, { l: 'Temps total', f: x => dureeTxt(x.tot), r: 1 }], parOp, { empty: 'Aucune opération terminée pour ces critères.' })}</div>
     ${users.length ? `<div class="card"><h2>Comparaison par utilisateur (durée moyenne)</h2>${table([{ l: 'Utilisateur', f: u => list.find(c => c.user === u)?.userNom || u }, ...parOp.map(o => ({ l: opLabel(o.k), r: 1, f: u => { const s = statsOps(list.filter(c => c.user === u && c.op === o.k)); return s.n ? duree(s.moy) + ' (' + s.n + ')' : '—'; } })), { l: 'Total', r: 1, f: u => dureeTxt(sum(list.filter(c => c.user === u), c => c.ms)) }], users)}<p class="mut sm">Entre parenthèses : nombre d’opérations. Comparez à la durée moyenne de l’équipe pour repérer les besoins d’accompagnement.</p></div>` : ''}`;
    chrBindFiltres();
  }
}
function pointUser(login) {
  const u = D.users.find(x => x.login === login); if (!u) return;
  const p = D.presence.find(x => (x.login || x.id) === login), st = statutUser(p);
  const mine = D.chronos.filter(c => c.user === login), ok = mine.filter(c => c.issue !== 'interrompue');
  const j = statsOps(ok.filter(c => String(c.debut).slice(0, 10) === today())), s7 = statsOps(ok.filter(c => String(c.debut).slice(0, 10) >= addDays(today(), -6)));
  const parOp = Object.keys(OPS_CHRONO).map(k => ({ k, ...statsOps(ok.filter(c => c.op === k)) })).filter(x => x.n);
  const act = D.journal.filter(x => x.user === login && String(x.ts).slice(0, 10) === today()).length;
  openModal('Point actif — ' + u.nom, `<p>${tag(st[0])} ${esc(ROLES[u.role] || u.role)}${u.groupe ? ' · ' + esc(u.groupe) : ''}${p && st[1] !== 'off' ? ` · connecté depuis ${esc(dureeTxt(Date.now() - (+p.depuis || p.vu)))}` : ''}${p && p.op && st[1] === 'op' ? ` · <b>en cours : ${esc(opLabel(p.op.op))}</b> depuis ${esc(dureeTxt(Date.now() - p.op.t0))}` : ''}</p>
   <div class="grid">${[['Opérations aujourd’hui', j.n], ['Temps mesuré aujourd’hui', j.n ? dureeTxt(j.tot) : '—'], ['Opérations sur 7 jours', s7.n], ['Actions au journal aujourd’hui', act]].map(([l, v]) => `<div class="kpi"><small>${l}</small><b>${esc(v)}</b></div>`).join('')}</div>
   <h3 style="margin:18px 0 6px">Temps par opération (toutes périodes)</h3>${table([{ l: 'Opération', f: x => opLabel(x.k) }, { l: 'Nombre', f: x => x.n, r: 1 }, { l: 'Moyenne', f: x => duree(x.moy), r: 1 }, { l: 'Plus rapide', f: x => duree(x.min), r: 1 }, { l: 'Plus lente', f: x => duree(x.max), r: 1 }], parOp, { empty: 'Aucune opération chronométrée.' })}
   <h3 style="margin:18px 0 6px">Dernières opérations</h3>${table([{ l: 'Début', f: c => fmtD(c.debut) }, { l: 'Opération', f: c => opLabel(c.op) }, { l: 'Détail', f: c => c.ref }, { l: 'Durée', f: c => duree(c.ms), r: 1 }, { l: 'Issue', h: c => tag(c.issue) }], mine.slice().sort(by('debut')).reverse().slice(0, 15), { empty: 'Aucune opération.' })}
   <div class="foot"><button class="btn" data-x="close">Fermer</button><button class="btn p" id="ptPdf">${ic('download')}Point d’activité (PDF)</button></div>`, true);
  $('#ptPdf').onclick = () => pointPDF(u, parOp, mine, { j, s7, act, st });
}
async function pointPDF(u, parOp, mine, k) {
  try {
    const J = getJsPDF(), d = new J({ unit: 'mm', format: 'a4' }), c = CFG();
    d.setFontSize(9); d.setTextColor(90); d.text(`${c.sigle} — ${c.adresse}`, 14, 12); d.text('Édité le ' + fmtD(stamp()), 196, 12, { align: 'right' });
    d.setTextColor(20); d.setFontSize(16); d.text('Point d’activité — ' + u.nom, 14, 24);
    d.setFontSize(10); d.text(`${ROLES[u.role] || u.role}${u.groupe ? ' · ' + u.groupe : ''} · Statut : ${k.st[0]} · Données : ${MODE === 's' ? 'simulation pédagogique' : 'entrepôt réel'}`, 14, 31);
    d.autoTable({ startY: 37, head: [['Indicateur', 'Valeur']], body: [['Opérations terminées aujourd’hui', String(k.j.n)], ['Temps mesuré aujourd’hui', k.j.n ? dureeTxt(k.j.tot) : '—'], ['Durée moyenne aujourd’hui', k.j.n ? dureeTxt(k.j.moy) : '—'], ['Opérations sur 7 jours', String(k.s7.n)], ['Temps mesuré sur 7 jours', k.s7.n ? dureeTxt(k.s7.tot) : '—'], ['Actions au journal aujourd’hui', String(k.act)]], theme: 'grid', headStyles: { fillColor: [21, 52, 92] }, styles: { fontSize: 9 } });
    d.autoTable({ startY: d.lastAutoTable.finalY + 6, head: [['Opération', 'Nombre', 'Moyenne', 'Plus rapide', 'Plus lente', 'Total']], body: parOp.map(x => [opLabel(x.k), x.n, duree(x.moy), duree(x.min), duree(x.max), dureeTxt(x.tot)]), theme: 'grid', headStyles: { fillColor: [21, 52, 92] }, styles: { fontSize: 9 } });
    d.autoTable({ startY: d.lastAutoTable.finalY + 6, head: [['Début', 'Opération', 'Détail', 'Durée', 'Issue']], body: mine.slice().sort(by('debut')).reverse().slice(0, 40).map(x => [fmtD(x.debut), opLabel(x.op), String(x.ref || '').slice(0, 60), duree(x.ms), x.issue]), theme: 'striped', headStyles: { fillColor: [21, 52, 92] }, styles: { fontSize: 8 } });
    await saveFile(`Point_activite_${u.login}_${today()}.pdf`, d.output('blob'));
  } catch (e) { toast('PDF impossible : ' + (e.message || e), 'e'); }
}
async function exportChronos() {
  const list = (SUB.utilisateurs || 'liste') === 'direct' ? chronosFiltres({ per: 't', user: '', op: '' }) : chronosFiltres();
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const rows = [['Début', 'Fin', 'Utilisateur', 'Rôle', 'Opération', 'Référence', 'Durée (s)', 'Durée', 'Issue', 'Action'], ...list.sort(by('debut')).map(c => [c.debut, c.fin, c.userNom, ROLES[c.role] || c.role, opLabel(c.op), c.ref, Math.round(c.ms / 1000), duree(c.ms), c.issue, c.action])];
  await saveFile(`Chronometrage_${MODE === 's' ? 'simulation' : 'entrepot'}_${today()}.csv`, new Blob(['﻿' + rows.map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
}
