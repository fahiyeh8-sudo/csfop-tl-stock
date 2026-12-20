/* CSFOP-TL STOCK — étiquettes à imprimer et exports Excel */
function barPattern(code) { // même motif que l'affichage écran (barcodeSVG)
  const s = String(code || ''); let x = 0; const out = [];
  for (const ch of s) { const c = ch.charCodeAt(0); for (let k = 0; k < 4; k++) { const w = 1 + ((c >> k) & 1) + ((c >> (k + 3)) & 1); out.push([x, w]); x += w + 1 + ((c >> (k + 1)) & 1); } }
  return { bars: out, width: x };
}
function pdfBarcode(d, code, x, y, w, h) {
  const p = barPattern(code); if (!p.width) return; const k = w / p.width; d.setFillColor(0, 0, 0);
  p.bars.forEach(([bx, bw]) => d.rect(x + bx * k, y, bw * k, h, 'F'));
  d.setFont('courier', 'normal'); d.setFontSize(7.5); d.setTextColor(0); d.text(pdfTxt(code), x + w / 2, y + h + 3, { align: 'center' });
}
async function etiquettesArticles(list) {
  try {
    const J = getJsPDF(); const d = new J({ unit: 'mm', format: 'a4' });
    const C = 3, R = 8, W = 70, H = 37.125; let i = 0;
    for (const a of list) {
      if (i && i % (C * R) === 0) d.addPage();
      const n = i % (C * R), x = (n % C) * W, y = Math.floor(n / C) * H;
      d.setDrawColor(220); d.setLineWidth(0.1); d.rect(x + 1, y + 1, W - 2, H - 2);
      try { d.addImage(LOGO_PNG, 'PNG', x + 3, y + 3, 8, 8); } catch (e) { }
      d.setTextColor(11, 37, 69); d.setFont('helvetica', 'bold'); d.setFontSize(10); d.text(pdfTxt(a.code), x + 13, y + 6.5);
      d.setFont('helvetica', 'normal'); d.setFontSize(7.5); d.setTextColor(40);
      d.text(d.splitTextToSize(pdfTxt(a.designation), W - 16).slice(0, 2), x + 13, y + 10);
      d.setFontSize(7); d.setTextColor(90); d.text(pdfTxt(`${a.unite || ''} · Empl. ${emp(a.emplacement).code || '-'}`), x + 3, y + 16.5);
      pdfBarcode(d, a.codeBarre || a.code, x + 6, y + 18.5, W - 12, 11);
      i++;
    }
    await saveFile('Etiquettes_articles.pdf', d.output('blob'));
    await log('Articles', 'Étiquettes', list.length + ' étiquette(s)');
  } catch (e) { toast('Étiquettes : ' + e.message, 'e'); console.error(e); }
}
async function etiquettesEmplacements(list) {
  try {
    const J = getJsPDF(); const d = new J({ unit: 'mm', format: 'a4' });
    const C = 2, R = 5, W = 105, H = 59.4; let i = 0;
    const col = { 'Réception': [31, 111, 178], 'Stockage': [11, 37, 69], 'Préparation': [27, 138, 122], 'Expédition': [242, 140, 40] };
    for (const e of list) {
      if (i && i % (C * R) === 0) d.addPage();
      const n = i % (C * R), x = (n % C) * W, y = Math.floor(n / C) * H;
      d.setDrawColor(200); d.setLineWidth(0.2); d.rect(x + 2, y + 2, W - 4, H - 4);
      d.setFillColor(...(col[e.zone] || [11, 37, 69])); d.rect(x + 2, y + 2, W - 4, 9, 'F');
      d.setTextColor(255); d.setFont('helvetica', 'bold'); d.setFontSize(10); d.text(pdfTxt('ZONE ' + String(e.zone || '').toUpperCase()), x + 6, y + 8.2);
      d.setFont('helvetica', 'normal'); d.setFontSize(8); d.text('CSFOP-TL STOCK', x + W - 6, y + 8.2, { align: 'right' });
      d.setTextColor(11, 37, 69); d.setFont('helvetica', 'bold'); d.setFontSize(e.code.length > 8 ? 24 : 34); d.text(pdfTxt(e.code), x + 8, y + 26);
      d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.setTextColor(70); d.text(pdfTxt(e.allee ? `Allée ${e.allee} · Travée ${pad(+e.travee || 0)} · Niveau ${+e.niveau || 0} · Empl. ${pad(+e.position || 0)}` + (e.type ? ' — ' + e.type : '') : (e.type || '')), x + 8, y + 33);
      pdfBarcode(d, e.code, x + 8, y + 37, W - 16, 12);
      i++;
    }
    await saveFile('Etiquettes_emplacements.pdf', d.output('blob'));
    await log('Emplacements', 'Étiquettes', list.length + ' étiquette(s)');
  } catch (e) { toast('Étiquettes : ' + e.message, 'e'); console.error(e); }
}
// Export lisible directement par Excel (séparateur « ; », accents conservés)
async function exportExcel(filename, headers, rows) {
  const q = s => { const v = String(s ?? ''); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const csv = '﻿' + [headers, ...rows].map(r => r.map(q).join(';')).join('\r\n');
  await saveFile(filename, new Blob([csv], { type: 'text/csv;charset=utf-8' }));
}
const xNum = v => String(Math.round((+v || 0) * 100) / 100).replace('.', ',');
function exportArticles() {
  return exportExcel(`Etat_des_stocks_${today()}.csv`, ['Code', 'Désignation', 'Catégorie', 'Code-barres', 'Unité', 'Emplacement principal', 'Stock physique', 'Réservé', 'Disponible', 'Stock min', 'Stock max', 'Prix unitaire (FDJ)', 'Valeur du stock (FDJ)', 'Situation'],
    [...D.articles].sort(by('code')).map(a => { const p = stockPhys(a.id), dv = stockDispo(a.id); return [a.code, a.designation, a.categorie, a.codeBarre, a.unite, emp(a.emplacement).code, xNum(p), xNum(stockRes(a.id)), xNum(dv), xNum(a.stockMin), xNum(a.stockMax), xNum(a.prix), xNum(p * a.prix), dv <= 0 ? 'Rupture' : dv <= +a.stockMin ? 'Sous le minimum' : 'Normal']; }));
}
function exportStocksEmpl() {
  return exportExcel(`Stock_par_emplacement_${today()}.csv`, ['Emplacement', 'Zone', 'Code article', 'Désignation', 'Support', 'Quantité', 'Unité'],
    D.stocks.map(s => [emp(s.emplacement).code, emp(s.emplacement).zone, art(s.article).code, art(s.article).designation, s.support, xNum(s.qte), art(s.article).unite]).sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'fr', { numeric: true })));
}
function exportMouvements() {
  return exportExcel(`Mouvements_${today()}.csv`, ['Date', 'Type', 'Code article', 'Désignation', 'De', 'Vers', 'Quantité', 'Référence', 'Motif', 'Utilisateur'],
    [...D.mouvements].sort((a, b) => String(b.ts).localeCompare(String(a.ts))).map(m => [fmtD(m.ts), m.type, art(m.article).code, art(m.article).designation, m.de ? emp(m.de).code : '', m.vers ? emp(m.vers).code : '', xNum(m.qte), m.ref, m.motif, m.userNom]));
}

/* ---------- Analyse ABC, rotation, couverture (tableau de bord) ---------- */
function calcABC(arts, from, to, days, op) {
  const N = Math.max(1, days);
  const rows = arts.map(a => {
    const q = sum(D.mouvements.filter(m => m.article === a.id && (m.type || '').startsWith('Sortie') && (m.ts || '').slice(0, 10) >= from && (m.ts || '').slice(0, 10) <= to && (!op || op(m))), m => Math.abs(+m.qte || 0));
    const st = stockPhys(a.id), dispo = stockDispo(a.id), cj = q / N, delai = +CFG().delaiAppro || 5;
    return { a, q, v: q * (+a.prix || 0), st, dispo, rot: st > 0 ? q / st : (q ? Infinity : 0), couv: cj > 0 ? dispo / cj : Infinity, cj, pc: Math.ceil(cj * delai + (+a.stockMin || 0)) };
  }).sort((x, y) => y.v - x.v);
  const tot = sum(rows, r => r.v) || 1; let cum = 0;
  rows.forEach(r => { cum += r.v; r.cum = cum / tot; r.cls = r.v === 0 ? 'C' : (r.cum - r.v / tot) < .8 ? 'A' : (r.cum - r.v / tot) < .95 ? 'B' : 'C'; });
  return { rows, tot, N };
}
function abcHTML(R) {
  const n = c => R.rows.filter(r => r.cls === c), pv = c => sum(n(c), r => r.v) / R.tot;
  const jours = x => x === Infinity ? '—' : num(Math.round(x)) + ' j';
  const cls = { A: 'ko', B: 'w', C: '' };
  return `<div class="card" style="margin-top:16px"><div class="row"><h3 style="margin:0">Analyse ABC, rotation et couverture des stocks</h3><button class="btn s right" id="abcX">${ic('download')}Excel</button></div>
  <p class="mut sm">Classement selon la valeur des sorties sur ${R.N} jour(s) (méthode 80/15/5). Rotation = sorties ÷ stock actuel ; couverture = stock disponible ÷ consommation moyenne par jour ; point de commande = consommation journalière × délai d’approvisionnement (${+CFG().delaiAppro || 5} j) + stock minimum.</p>
  <div class="grid" style="margin:10px 0">${['A', 'B', 'C'].map(c => `<div class="kpi"><small>Classe ${c} — ${n(c).length} réf. (${pct(n(c).length / (R.rows.length || 1))})</small><b>${pct(pv(c))} de la valeur</b></div>`).join('')}</div>
  ${table([{ l: 'Classe', h: r => `<span class="tag ${cls[r.cls]}">${r.cls}</span>` }, { l: 'Article', f: r => r.a.code + ' — ' + r.a.designation }, { l: 'Sorties', f: r => num(r.q), r: 1 }, { l: 'Valeur sorties', f: r => fdj(r.v), r: 1 }, { l: '% cumulé', f: r => pct(r.cum), r: 1 }, { l: 'Stock', f: r => num(r.st), r: 1 }, { l: 'Rotation', f: r => r.rot === Infinity ? '—' : num(Math.round(r.rot * 100) / 100), r: 1 }, { l: 'Couverture', f: r => jours(r.couv), r: 1 }, { l: 'Point de cde', f: r => num(r.pc), r: 1 }, { l: 'À commander', h: r => r.dispo <= r.pc ? `<span class="tag w">Oui</span>` : '' }], R.rows.map(r => ({ ...r, _id: r.a.id })), { cls: 'stack' })}</div>`;
}
function exportABC(R) {
  return exportExcel(`Analyse_ABC_${today()}.csv`, ['Classe', 'Code', 'Désignation', 'Sorties', 'Valeur sorties (FDJ)', '% cumulé', 'Stock physique', 'Stock disponible', 'Rotation', 'Conso. moyenne / jour', 'Couverture (jours)', 'Point de commande', 'À commander'],
    R.rows.map(r => [r.cls, r.a.code, r.a.designation, xNum(r.q), xNum(r.v), xNum(r.cum * 100), xNum(r.st), xNum(r.dispo), r.rot === Infinity ? '' : xNum(r.rot), xNum(r.cj), r.couv === Infinity ? '' : xNum(r.couv), xNum(r.pc), r.dispo <= r.pc ? 'Oui' : '']));
}
