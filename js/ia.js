/* CSFOP-TL STOCK — assistant IA : sujets type BAC PRO Logistique et analyse du stock */
let SAMPLE = null; // capacité « sample » (Claude), null si indisponible

/* ---------- Markdown sûr (tout est échappé avant mise en forme) ---------- */
function mdHTML(src) {
  const L = String(src || '').replace(/\r/g, '').split('\n'); let out = '', ul = false, tb = [];
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>');
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
  const closeUl = () => { if (ul) { out += '</ul>'; ul = false; } };
  const closeTb = () => {
    if (!tb.length) return; const rows = tb.filter(r => !/^\|?\s*:?-{2,}/.test(r.trim())); const [h, ...b] = rows;
    out += `<div class="scroll"><table><thead><tr>${cells(h).map(c => `<th>${inl(c)}</th>`).join('')}</tr></thead><tbody>${b.map(r => `<tr>${cells(r).map(c => `<td>${inl(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; tb = [];
  };
  for (const l of L) {
    if (/^\s*\|/.test(l)) { closeUl(); tb.push(l); continue; } closeTb();
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { closeUl(); const n = Math.min(m[1].length + 2, 5); out += `<h${n}>${inl(m[2])}</h${n}>`; }
    else if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { closeUl(); out += '<hr>'; }
    else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${inl(m[1])}</li>`; }
    else if (!l.trim()) closeUl();
    else { closeUl(); out += `<p>${inl(l)}</p>`; }
  }
  closeUl(); closeTb(); return out;
}

/* ---------- PDF d'un texte Markdown (sujet, corrigé, analyse) ---------- */
function mdPDF(titre, src, sousTitre) {
  const J = getJsPDF(); const d = new J({ unit: 'mm', format: 'a4' }); const W = 210, M = 16, navy = [11, 37, 69]; let y = 0;
  const header = () => {
    try { d.addImage(LOGO_PNG, 'PNG', M, 9, 15, 15); } catch (e) { }
    d.setTextColor(...navy); d.setFont('helvetica', 'bold'); d.setFontSize(12); d.text('CSFOP-TL STOCK', M + 18, 14);
    d.setFont('helvetica', 'normal'); d.setFontSize(7.5); d.setTextColor(70); d.text(d.splitTextToSize(pdfTxt(CFG().centre), 120), M + 18, 18.5);
    d.setFont('helvetica', 'bold'); d.setFontSize(9); d.setTextColor(...navy); d.text(pdfTxt(sousTitre || ''), W - M, 14, { align: 'right' });
    d.setDrawColor(...navy); d.setLineWidth(0.6); d.line(M, 27, W - M, 27); y = 33;
  };
  const need = h => { if (y + h > 282) { d.addPage(); header(); } };
  const plain = s => pdfTxt(String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'));
  const para = (s, size = 9.5, bold = false, indent = 0) => { d.setFont('helvetica', bold ? 'bold' : 'normal'); d.setFontSize(size); d.setTextColor(25); const t = d.splitTextToSize(plain(s), W - 2 * M - indent); need(t.length * size * 0.45 + 2); d.text(t, M + indent, y); y += t.length * size * 0.45 + 1.6; };
  header();
  d.setFont('helvetica', 'bold'); d.setFontSize(15); d.setTextColor(...navy); const tt = d.splitTextToSize(pdfTxt(titre), W - 2 * M); d.text(tt, M, y + 2); y += tt.length * 7 + 3;
  const L = String(src || '').replace(/\r/g, '').split('\n'); let tb = [];
  const flushTb = () => {
    if (!tb.length) return; const rows = tb.filter(r => !/^\|?\s*:?-{2,}/.test(r.trim())).map(r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => plain(c.trim())));
    need(14); d.autoTable({ startY: y, head: [rows[0]], body: rows.slice(1), styles: { fontSize: 8.3, cellPadding: 1.6 }, headStyles: { fillColor: navy, textColor: 255 }, alternateRowStyles: { fillColor: [242, 246, 251] }, margin: { left: M, right: M, top: 33 }, didDrawPage: () => { } });
    y = d.lastAutoTable.finalY + 4; tb = [];
  };
  for (const l of L) {
    if (/^\s*\|/.test(l)) { tb.push(l); continue; } flushTb(); let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { const lv = m[1].length; need(12); y += 2; d.setFont('helvetica', 'bold'); d.setFontSize(lv <= 2 ? 12.5 : 10.5); d.setTextColor(...navy); const t = d.splitTextToSize(plain(m[2]), W - 2 * M); d.text(t, M, y); y += t.length * 5.6 + 1.5; }
    else if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { need(4); d.setDrawColor(200); d.line(M, y, W - M, y); y += 4; }
    else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { d.setFont('helvetica', 'normal'); d.setFontSize(9.5); need(5); d.text('-', M + 2, y); para(m[1], 9.5, false, 6); }
    else if (!l.trim()) y += 1.5;
    else para(l);
  }
  flushTb();
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) { d.setPage(i); d.setFont('helvetica', 'normal'); d.setFontSize(7); d.setTextColor(130); d.text(pdfTxt(`CSFOP-TL STOCK - ${titre} - page ${i}/${n}`), W / 2, 291, { align: 'center' }); }
  return d;
}
async function savePDFmd(titre, src, sous) {
  try { await saveFile((titre + '.pdf').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9.-]+/g, '_'), mdPDF(titre, src, sous).output('blob')); }
  catch (e) { toast('PDF : ' + e.message, 'e'); console.error(e); }
}

/* ---------- Contexte de l'entrepôt envoyé à Claude ---------- */
function contexteEntrepot() {
  const A = D.articles.filter(a => a.actif !== false).sort(by('code')).map(a => `${a.code} | ${a.designation} | ${a.categorie || ''} | ${a.unite || ''} | PU ${a.prix} FDJ | stock ${stockPhys(a.id)} (dispo ${stockDispo(a.id)}) | min ${a.stockMin} / max ${a.stockMax} | empl. ${emp(a.emplacement).code}`);
  const E = [...D.emplacements].sort(by('code')).map(e => `${e.code} (${e.zone}${e.type ? ', ' + e.type : ''})`);
  const tiers = (t, f) => D[t].map(f).join(' ; ');
  const depuis = addDays(today(), -30);
  const sorties = {}; D.mouvements.filter(m => m.type === 'Expédition' && (m.ts || '') >= depuis).forEach(m => sorties[m.article] = (sorties[m.article] || 0) + (+m.qte || 0));
  return `Centre : ${CFG().centre}, ${CFG().adresse}. Monnaie : franc Djibouti (FDJ).
Articles (code | désignation | catégorie | unité | prix | stock | seuils | emplacement) :
${A.join('\n')}
Emplacements : ${E.join(', ')}
Fournisseurs : ${tiers('fournisseurs', f => `${f.code} ${f.nom}`)}
Clients : ${tiers('clients', c => `${c.code} ${c.nom} (${c.adresse || ''})`)}
Transporteurs : ${tiers('transporteurs', t => `${t.nom}${t.vehicules ? ' – ' + t.vehicules : ''}`)}
Sorties des 30 derniers jours : ${Object.entries(sorties).map(([id, q]) => art(id).code + ' ' + q).join(', ') || 'aucune'}`;
}
function iaErreur(e) {
  const c = e && e.code;
  if (c === 'not_granted') toast("L'assistant IA n'est pas autorisé dans cette vue.", 'e');
  else if (c === 'rate_limited') toast('Trop de demandes pour le moment : réessayez dans quelques minutes.', 'w');
  else toast('Assistant IA : ' + (e && e.message || e), 'e');
}

/* ---------- Générateur de sujets (formateur) ---------- */
const IA_ACT = {
  reception: 'Réception des marchandises (contrôle quantitatif et qualitatif, réserves, fiche de réception, rangement)',
  stockage: 'Stockage (adressage, rangement, transferts, optimisation des emplacements, sécurité)',
  preparation: 'Préparation de commandes (liste de prélèvement, méthodes, colisage, contrôle, productivité)',
  expedition: 'Expédition (contrôle avant départ, bon de livraison, choix du transporteur, chargement, poids et volume)',
  inventaire: 'Inventaire (comptage, écarts, valorisation, taux de fiabilité, régularisation)',
  gestion: 'Gestion des stocks (stock moyen, rotation, couverture, stock de sécurité, point de commande, quantité à commander, valorisation)',
  complet: 'Sujet complet couvrant le flux réception → stockage → préparation → expédition et un volet gestion des stocks'
};
function sujetIA(b) {
  b.innerHTML = `<div class="card"><p class="mut" style="margin-top:0">L’assistant rédige un sujet d’évaluation dans l’esprit du BAC PRO Logistique, construit sur les <b>données de l’entrepôt ${MODE === 's' ? 'de simulation' : 'réel'}</b> (articles, emplacements, clients, prix en FDJ), avec barème et corrigé. Relisez-le et modifiez-le avant de le donner.</p>
   <form id="iaF"><div class="f"><label>Activité évaluée<select name="act">${opts(Object.entries(IA_ACT).map(([k, v]) => [k, v.split(' (')[0]]), 'reception', null)}</select></label>
   <label>Classe<select name="classe">${opts([['2nde BAC PRO Logistique', '2nde BAC PRO'], ['1re BAC PRO Logistique', '1re BAC PRO'], ['Terminale BAC PRO Logistique', 'Terminale BAC PRO']], '1re BAC PRO Logistique', null)}</select></label>
   <label>Durée<select name="duree">${opts([['1 heure', '1 h'], ['2 heures', '2 h'], ['3 heures', '3 h'], ['4 heures', '4 h']], '2 heures', null)}</select></label>
   <label>Difficulté<select name="niv">${opts([['découverte', 'Découverte'], ['intermédiaire', 'Intermédiaire'], ['examen', 'Niveau examen']], 'intermédiaire', null)}</select></label></div>
   <label>Consignes particulières (facultatif)<textarea name="plus" placeholder="Ex. : inclure une livraison avec 2 colis endommagés et un calcul de taux de service ; exercice en binôme ; utiliser le client Port de Djibouti…"></textarea></label>
   <div class="foot"><button class="btn p" id="iaGo">${ic('school')}Générer le sujet</button></div></form></div>
   <div id="iaOut"></div>`;
  const f = $('#iaF'); let ctl = null;
  f.onsubmit = async e => {
    e.preventDefault(); const v = readForm(f); if (ctl) ctl.abort(); ctl = new AbortController();
    const out = $('#iaOut'); out.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">Sujet en cours de rédaction…</h2><button class="btn s right" id="iaStop">Arrêter</button></div><div class="md" id="iaTxt"><p class="mut">L’assistant réfléchit…</p></div></div>`;
    $('#iaStop').onclick = () => ctl.abort(); $('#iaGo').disabled = true;
    const prompt = `Tu es concepteur de sujets du baccalauréat professionnel Logistique et formateur au CSFOP-TL (Djibouti).
Rédige un sujet d'évaluation en français pour : ${v.classe}. Durée : ${v.duree}. Difficulté : ${v.niv}.
Activité évaluée : ${IA_ACT[v.act]}.
${v.plus ? 'Consignes du formateur : ' + v.plus + '\n' : ''}
Règles :
- Utilise UNIQUEMENT les données réelles de l'entrepôt pédagogique ci-dessous (codes articles, désignations, emplacements, clients, fournisseurs, prix en FDJ), pour que les apprenants puissent réaliser l'exercice dans l'application CSFOP-TL STOCK.
- L'apprenant est agent logistique à l'entrepôt pédagogique du CSFOP-TL à Balbala.
- Mélange calculs (avec résultats vérifiables), analyse, rédaction ou complétion de documents, et manipulations dans l'application.
- Format Markdown strict, sans texte avant le titre, sans emoji, sans code. Tableaux en Markdown.
Structure :
# (titre du sujet)
**Classe :** … · **Durée :** … · **Barème :** 20 points
## Situation professionnelle
## Documents ressources
(Document 1, Document 2… sous forme de tableaux : bon de commande, bon de livraison fournisseur avec écarts, extrait d'état de stock, commande client, etc.)
## Travail à faire
(Parties et questions numérotées 1.1, 1.2…, chaque question suivie de ses points entre parenthèses, total exactement 20 points)
## Barème
(tableau Question | Compétence évaluée | Points)
Puis une ligne contenant exactement : ===CORRIGÉ===
## Corrigé détaillé
(réponse à chaque question, calculs posés, critères de réussite)

Données de l'entrepôt :
${contexteEntrepot()}`;
    let txt = '';
    try {
      const r = await SAMPLE(prompt, { modelTier: 'complex', signal: ctl.signal, cache: false, onText: ({ text }) => { txt = text; $('#iaTxt').innerHTML = mdHTML(text.replace('===CORRIGÉ===', '\n---\n')); } });
      txt = r.text || txt; if (r.truncated) toast('Réponse tronquée : relancez avec une durée plus courte.', 'w');
    } catch (err) { if (err && err.name === 'AbortError') toast('Génération arrêtée.', 'w'); else iaErreur(err); txt = (err && err.text) || txt; }
    $('#iaGo').disabled = false; if (!txt.trim()) { out.innerHTML = ''; return; }
    const [sujet, corrige = ''] = txt.split(/^.*===CORRIG[ÉE]===.*$/m);
    const titre = ((sujet.match(/^#\s+(.+)/m) || [])[1] || 'Sujet BAC PRO Logistique').replace(/\*/g, '').trim();
    out.innerHTML = `<div class="card"><div class="row" style="gap:8px"><h2 style="margin:0">Sujet généré</h2><span class="right"></span>
      <button class="btn s" id="iaPdf">${ic('download')}Sujet (PDF)</button><button class="btn s" id="iaPdfC">${ic('download')}Corrigé (PDF)</button><button class="btn s" id="iaEdit">${ic('edit')}Modifier</button><button class="btn s p" id="iaMis">${ic('plus')}En faire une mission</button></div>
      <div class="md" id="iaTxt">${mdHTML(sujet)}</div>${corrige.trim() ? `<details style="margin-top:14px"><summary><b>Voir le corrigé</b> (réservé au formateur)</summary><div class="md">${mdHTML(corrige)}</div></details>` : ''}</div>`;
    let S1 = sujet.trim(), C1 = corrige.trim();
    $('#iaPdf').onclick = () => savePDFmd(titre, S1.replace(/^#\s+.+\n?/, ''), 'SUJET - ' + v.classe);
    $('#iaPdfC').onclick = () => C1 ? savePDFmd('Corrigé - ' + titre, C1, 'CORRIGÉ - DOCUMENT FORMATEUR') : toast('Pas de corrigé dans la réponse.', 'w');
    $('#iaEdit').onclick = () => {
      openModal('Modifier le sujet', `<form id="iaE"><label>Sujet (Markdown)<textarea name="s" style="min-height:300px;font-family:monospace;font-size:13px">${esc(S1)}</textarea></label><label>Corrigé<textarea name="c" style="min-height:160px;font-family:monospace;font-size:13px">${esc(C1)}</textarea></label><div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Appliquer</button></div></form>`, true);
      $('#iaE').onsubmit = ev => { ev.preventDefault(); const x = readForm($('#iaE')); S1 = x.s; C1 = x.c; $('#iaTxt').innerHTML = mdHTML(S1); closeModal(); toast('Sujet modifié.'); };
    };
    $('#iaMis').onclick = () => {
      const aps = apprenants(); const groupes = [...new Set(aps.map(u => u.groupe).filter(Boolean))];
      openModal('Attribuer le sujet comme mission', `<form id="iaM"><div class="f"><label>Titre<input name="titre" required value="${esc(titre)}"></label><label>Échéance<input type="date" name="echeance" value="${addDays(today(), 7)}" required></label></div>
        <div class="row" style="margin:10px 0">${groupes.map(g => `<button type="button" class="btn s" data-g="${esc(g)}">Classe « ${esc(g)} »</button>`).join('')}</div>
        <div class="f">${aps.map(u => `<label class="chk"><input type="checkbox" name="ap_${esc(u.login)}">${esc(u.nom)} <span class="mut sm">${esc(u.groupe || '')}</span></label>`).join('') || '<p class="mut">Aucun compte apprenant.</p>'}</div>
        <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Créer la mission</button></div></form>`, true);
      const g = $('#iaM'); $$('[data-g]', g).forEach(x => x.onclick = () => aps.filter(u => u.groupe === x.dataset.g).forEach(u => g['ap_' + u.login].checked = true));
      g.onsubmit = async ev => {
        ev.preventDefault(); const x = readForm(g); const sel = aps.filter(u => x['ap_' + u.login]).map(u => u.login);
        if (!sel.length) return toast('Choisissez au moins un apprenant.', 'e');
        const m = { id: uid(), num: 'MIS-' + pad(D.missions.length + 1, 3), titre: x.titre, type: 'libre', md: true, consignes: S1, echeance: x.echeance, apprenants: sel, statut: 'active', date: stamp(), creePar: CU.nom, data: { corrige: C1, ia: true } };
        await run(async () => { await S.put('missions', m); await log('Mode pédagogique', 'Mission IA', `${m.num} — ${m.titre} (${sel.length} apprenant(s))`); }, `Mission ${m.num} créée.`);
        closeModal(); SUB.pedagogie = 'missions'; pedaFormateur();
      };
    };
  };
}
// consignes d'une mission (Markdown pour les sujets IA)
function consignesHTML(m) {
  return m.md ? `<div class="md">${mdHTML(String(m.consignes).replace(/^#\s+.+\n?/, ''))}</div><p><button class="btn s" data-sujetpdf="${esc(m.id)}">${ic('download')}Télécharger le sujet (PDF)</button></p>` : `<p style="white-space:pre-line">${esc(m.consignes)}</p>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-sujetpdf]'); if (!b) return;
  const m = find('missions', b.dataset.sujetpdf); if (m) savePDFmd(m.titre, String(m.consignes).replace(/^#\s+.+\n?/, ''), m.num + ' - à rendre le ' + fmtD(m.echeance));
});

/* ---------- Analyse IA du tableau de bord ---------- */
async function analyseIA() {
  openModal('Analyse IA de l’entrepôt', `<div class="md" id="anTxt"><p class="mut">L’assistant analyse les stocks, les mouvements et les alertes…</p></div><div class="foot"><button class="btn" data-x="close">Fermer</button><button class="btn" id="anPdf" disabled>${ic('download')}PDF</button></div>`, true);
  const A = alertes().map(a => `${a.t} : ${a.m}`);
  const val = sum(D.articles, a => stockPhys(a.id) * (+a.prix || 0));
  const prompt = `Tu es responsable d'entrepôt et formateur en logistique au CSFOP-TL (Djibouti). Analyse la situation de l'entrepôt ${MODE === 's' ? 'de simulation pédagogique' : 'pédagogique'} à la date du ${fmtD(today())}.
Valeur totale du stock : ${fdj(val)}. Alertes en cours :
${A.join('\n') || 'aucune'}
${contexteEntrepot()}
Réponds en français, en Markdown, sans emoji, 350 mots maximum, avec exactement ces parties :
## Situation générale
## Points d'alerte
## Réapprovisionnement conseillé
(tableau Article | Disponible | Stock max | Quantité à commander, en ramenant au stock maximum les articles sous leur minimum)
## Actions prioritaires
## Idée d'exercice pour les apprenants`;
  let txt = '';
  try {
    const r = await SAMPLE(prompt, { modelTier: 'default', onText: ({ text }) => { txt = text; const el = $('#anTxt'); if (el) el.innerHTML = mdHTML(text); } });
    txt = r.text || txt;
  } catch (e) { iaErreur(e); txt = (e && e.text) || txt; }
  const el = $('#anTxt'); if (!el) return; if (!txt) { el.innerHTML = '<p class="mut">Aucune analyse obtenue.</p>'; return; }
  el.innerHTML = mdHTML(txt); const p = $('#anPdf'); p.disabled = false; p.onclick = () => savePDFmd('Analyse de l’entrepôt du ' + fmtD(today()), txt, 'ANALYSE IA');
}

/* ---------- QCM générés par l'IA, corrigés automatiquement ---------- */
function choisirApprenants(titreDef, onCreate) {
  const aps = apprenants(); const groupes = [...new Set(aps.map(u => u.groupe).filter(Boolean))];
  openModal('Attribuer aux apprenants', `<form id="caF"><div class="f"><label>Titre<input name="titre" required value="${esc(titreDef)}"></label><label>Échéance<input type="date" name="echeance" value="${addDays(today(), 7)}" required></label></div>
    <div class="row" style="margin:10px 0">${groupes.map(g => `<button type="button" class="btn s" data-g="${esc(g)}">Classe « ${esc(g)} »</button>`).join('')}</div>
    <div class="f">${aps.map(u => `<label class="chk"><input type="checkbox" name="ap_${esc(u.login)}">${esc(u.nom)} <span class="mut sm">${esc(u.groupe || '')}</span></label>`).join('') || '<p class="mut">Aucun compte apprenant.</p>'}</div>
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Créer la mission</button></div></form>`, true);
  const g = $('#caF'); $$('[data-g]', g).forEach(x => x.onclick = () => aps.filter(u => u.groupe === x.dataset.g).forEach(u => g['ap_' + u.login].checked = true));
  g.onsubmit = async ev => {
    ev.preventDefault(); const x = readForm(g); const sel = aps.filter(u => x['ap_' + u.login]).map(u => u.login);
    if (!sel.length) return toast('Choisissez au moins un apprenant.', 'e');
    const m = { id: uid(), num: 'MIS-' + pad(D.missions.length + 1, 3), titre: x.titre, echeance: x.echeance, apprenants: sel, statut: 'active', date: stamp(), creePar: CU.nom, ...onCreate() };
    if (await run(async () => { await S.put('missions', m); await log('Mode pédagogique', 'Mission ' + MTYPES[m.type], `${m.num} — ${m.titre} (${sel.length} apprenant(s))`); }, `Mission ${m.num} créée.`)) { closeModal(); SUB.pedagogie = 'missions'; pedaFormateur(); }
  };
}
function parseQCM(txt) {
  const s = String(txt || ''); const i = s.indexOf('{'), j = s.lastIndexOf('}'); if (i < 0 || j < i) throw new Error('réponse illisible');
  const o = JSON.parse(s.slice(i, j + 1));
  const qs = (o.questions || []).filter(q => q && q.q && Array.isArray(q.choix) && q.choix.length >= 2 && Number.isInteger(+q.bonne) && +q.bonne >= 0 && +q.bonne < q.choix.length)
    .map(q => ({ q: String(q.q), choix: q.choix.map(String).slice(0, 5), bonne: +q.bonne, explication: String(q.explication || '') }));
  if (!qs.length) throw new Error('aucune question valable');
  return { titre: String(o.titre || 'QCM Logistique'), questions: qs };
}
function qcmIA(b) {
  b.innerHTML = `<div class="card"><p class="mut" style="margin-top:0">L’assistant prépare un QCM sur les données de l’entrepôt. Les apprenants y répondent dans « Mes missions » ; la note sur 20 est calculée automatiquement et la correction s’affiche après le rendu.</p>
   <form id="qF"><div class="f"><label>Thème<select name="act">${opts(Object.entries(IA_ACT).map(([k, v]) => [k, v.split(' (')[0]]), 'gestion', null)}</select></label>
   <label>Classe<select name="classe">${opts([['2nde BAC PRO Logistique', '2nde BAC PRO'], ['1re BAC PRO Logistique', '1re BAC PRO'], ['Terminale BAC PRO Logistique', 'Terminale BAC PRO']], '1re BAC PRO Logistique', null)}</select></label>
   <label>Nombre de questions<select name="n">${opts([['5', '5'], ['10', '10'], ['15', '15'], ['20', '20']], '10', null)}</select></label>
   <label>Difficulté<select name="niv">${opts([['découverte', 'Découverte'], ['intermédiaire', 'Intermédiaire'], ['examen', 'Niveau examen']], 'intermédiaire', null)}</select></label></div>
   <label>Précisions (facultatif)<input name="plus" placeholder="Ex. : insister sur le calcul du stock moyen et de la rotation"></label>
   <div class="foot"><button class="btn p" id="qGo">${ic('school')}Générer le QCM</button></div></form></div><div id="qOut"></div>`;
  const f = $('#qF');
  f.onsubmit = async e => {
    e.preventDefault(); const v = readForm(f); $('#qGo').disabled = true;
    const out = $('#qOut'); out.innerHTML = `<div class="card"><p class="mut" id="qSt">L’assistant rédige les questions…</p></div>`;
    const prompt = `Tu es formateur en BAC PRO Logistique au CSFOP-TL (Djibouti). Rédige un QCM de ${v.n} questions en français pour ${v.classe}, difficulté ${v.niv}.
Thème : ${IA_ACT[v.act]}. ${v.plus ? 'Précisions : ' + v.plus : ''}
Mélange questions de connaissances, de vocabulaire professionnel et de calculs, en t'appuyant sur les données réelles de l'entrepôt ci-dessous (codes, quantités, prix en FDJ). Chaque question a 4 choix et une seule bonne réponse ; varie la position de la bonne réponse ; vérifie chaque calcul.
Réponds UNIQUEMENT avec un objet JSON, sans texte autour, de la forme :
{"titre":"...","questions":[{"q":"énoncé","choix":["A","B","C","D"],"bonne":0,"explication":"courte justification ou calcul"}]}
("bonne" est l'indice, de 0 à 3, du bon choix.)

Données de l'entrepôt :
${contexteEntrepot()}`;
    let Q;
    try {
      const r = await SAMPLE(prompt, { modelTier: 'complex', cache: false, onText: ({ text }) => { const s = $('#qSt'); if (s) s.textContent = `Rédaction en cours… ${(text.match(/"q"\s*:/g) || []).length} question(s)`; } });
      Q = parseQCM(r.text);
    } catch (err) { $('#qGo').disabled = false; if (err && err.code) iaErreur(err); else toast('QCM : ' + (err.message || err) + '. Relancez la génération.', 'e'); out.innerHTML = ''; return; }
    $('#qGo').disabled = false;
    const draw = () => {
      out.innerHTML = `<div class="card"><div class="row" style="gap:8px"><h2 style="margin:0">${esc(Q.titre)}</h2><span class="mut sm">${Q.questions.length} question(s)</span><span class="right"></span><button class="btn s" id="qPdf">${ic('download')}PDF (avec corrigé)</button><button class="btn s p" id="qMis">${ic('plus')}En faire une mission</button></div>
       ${Q.questions.map((q, i) => `<div class="qcm"><div class="row"><b>${i + 1}. ${esc(q.q)}</b><button class="btn s d right" data-qdel="${i}" title="Retirer cette question">${ic('x')}</button></div><ol type="A">${q.choix.map((c, k) => `<li class="${k === q.bonne ? 'ok' : ''}">${esc(c)}${k === q.bonne ? ' ✔' : ''}</li>`).join('')}</ol>${q.explication ? `<p class="mut sm">${esc(q.explication)}</p>` : ''}</div>`).join('')}</div>`;
      $$('[data-qdel]', out).forEach(x => x.onclick = () => { if (Q.questions.length > 1) { Q.questions.splice(+x.dataset.qdel, 1); draw(); } });
      $('#qPdf').onclick = () => savePDFmd(Q.titre, qcmMD(Q, true), 'QCM - ' + v.classe + ' - CORRIGÉ');
      $('#qMis').onclick = () => choisirApprenants(Q.titre, () => ({ type: 'qcm', consignes: `QCM de ${Q.questions.length} questions (${v.classe}). Une seule bonne réponse par question. La note est calculée automatiquement au rendu.`, data: { qcm: clone(Q.questions) } }));
    };
    draw();
  };
}
function qcmMD(Q, corrige) {
  return Q.questions.map((q, i) => `### ${i + 1}. ${q.q}\n${q.choix.map((c, k) => `- ${'ABCDE'[k]}. ${c}${corrige && k === q.bonne ? ' **(bonne réponse)**' : ''}`).join('\n')}${corrige && q.explication ? '\n\n*' + q.explication + '*' : ''}`).join('\n\n');
}
// affichage d'une mission QCM (apprenant : formulaire, puis correction ; formateur : corrigé)
function qcmSpec(m, prof) {
  const Q = (m.data && m.data.qcm) || []; const r = prof ? null : rendu(m.id, CU.login); const fait = r && r.reponses;
  if (prof) return `<details><summary><b>Voir les ${Q.length} questions et le corrigé</b></summary>${Q.map((q, i) => `<div class="qcm"><b>${i + 1}. ${esc(q.q)}</b><ol type="A">${q.choix.map((c, k) => `<li class="${k === q.bonne ? 'ok' : ''}">${esc(c)}</li>`).join('')}</ol></div>`).join('')}</details>`;
  return `<form class="qcmf" data-qcm="${esc(m.id)}">${Q.map((q, i) => { const rep = fait ? r.reponses[i] : undefined;
    return `<fieldset class="qcm"><legend><b>${i + 1}. ${esc(q.q)}</b></legend>${q.choix.map((c, k) => `<label class="chk ${fait ? (k === q.bonne ? 'ok' : (+rep === k ? 'ko' : '')) : ''}"><input type="radio" name="q${i}" value="${k}" ${+rep === k && rep !== undefined && rep !== null ? 'checked' : ''} ${fait ? 'disabled' : ''}>${'ABCDE'[k]}. ${esc(c)}</label>`).join('')}${fait && q.explication ? `<p class="mut sm">${+rep === q.bonne ? '✔ Bonne réponse. ' : '✘ '}${esc(q.explication)}</p>` : ''}</fieldset>`; }).join('')}</form>`;
}
function lireQCM(mid) {
  const f = document.querySelector(`form[data-qcm="${CSS.escape(mid)}"]`); const m = find('missions', mid); const rep = {};
  ((m.data && m.data.qcm) || []).forEach((q, i) => { const x = f && f.querySelector(`input[name="q${i}"]:checked`); rep[i] = x ? +x.value : null; });
  return rep;
}
