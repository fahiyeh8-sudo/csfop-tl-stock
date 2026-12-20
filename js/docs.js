'use strict';
/* ============ Documents logistiques : modèle commun -> aperçu HTML + PDF ============ */
const LOGO_SVG = `<img class="logo" src="${LOGO_PNG}" width="46" height="46" alt="Logo CSFOP-TL">`;

function partyF(id) { const f = find('fournisseurs', id) || {}; return { t: 'Fournisseur', l: [f.nom, f.adresse, f.tel && 'Tél. ' + f.tel, f.email, f.contact && 'Contact : ' + f.contact, f.code && 'Code : ' + f.code] }; }
function partyC(id) { const c = find('clients', id) || {}; return { t: 'Client', l: [c.nom, c.adresse, c.tel && 'Tél. ' + c.tel, c.contact && 'Contact : ' + c.contact, c.code && 'Code : ' + c.code] }; }
function partyT(id, immat, chauffeur) { const t = find('transporteurs', id) || {}; return { t: 'Transporteur', l: [t.nom, t.tel && 'Tél. ' + t.tel, immat && 'Véhicule : ' + immat, chauffeur && 'Chauffeur : ' + chauffeur] }; }
const partyCentre = t => ({ t, l: [CFG().sigle + ' — Entrepôt pédagogique', CFG().adresse, CFG().tel && 'Tél. ' + CFG().tel, CFG().email] });
const annul = o => o.annule ? `ANNULÉ le ${fmtD(o.annule.le)} par ${o.annule.par} — motif : ${o.annule.motif}` : '';

const DOCS = {
  bc(b) {
    const rows = b.lignes.map(l => { const a = art(l.article); return [a.code, a.designation, a.unite, num(l.qte), num(l.prix), num(l.qte * l.prix)]; });
    return { titre: 'BON DE COMMANDE', num: b.num, date: b.date, statut: b.statut, annule: annul(b), parties: [partyF(b.fournisseur), partyCentre('Lieu de livraison')],
      info: [['Date de livraison prévue', fmtD(b.dateLivraison)], ['Conditions de paiement', b.paiement || '30 jours fin de mois'], ['Émis par', b.auteurNom || '']],
      cols: ['Code', 'Désignation', 'Unité', 'Quantité', 'P.U. (FDJ)', 'Montant (FDJ)'], num: b.num, rows, right: [3, 4, 5],
      totaux: [['Montant total', fdj(sum(b.lignes, l => l.qte * l.prix))]], obs: b.obs, sign: ['Le responsable des achats', 'Visa de la direction', 'Accusé du fournisseur'] };
  },
  br(r) {
    const rows = r.lignes.map(l => { const a = art(l.article); return [a.code, a.designation, a.unite, num(l.qteCmd), num(l.qteLivree), num(l.qteAcceptee), l.etat || '', emp(l.emplacement).code || '', l.support || '']; });
    return { titre: 'BON DE RÉCEPTION', num: r.num || '(brouillon)', date: r.date, statut: r.statut, annule: annul(r), parties: [partyF(r.fournisseur), partyT(r.transporteur, r.immat, r.chauffeur)],
      info: [['Bon de commande associé', find('commandesF', r.bc)?.num || 'Sans commande'], ['Date et heure de réception', fmtD(r.date)], ['Agent de réception', r.agent || ''], ['Fiche de contrôle', r.controleNum || ''], ['Réserves', (r.reservesNums || []).join(', ') || 'Aucune']],
      cols: ['Code', 'Désignation', 'Unité', 'Commandé', 'Livré', 'Accepté', 'État', 'Empl.', 'Support'], rows, right: [3, 4, 5],
      obs: [r.reserves, r.motifRefus && 'Motif du refus : ' + r.motifRefus].filter(Boolean).join('\n'), photo: r.photo, sign: ['Agent de réception', 'Chauffeur / transporteur', 'Responsable de stock'] };
  },
  fc(f) {
    const C = f.checks || {}; const ck = [['Quantités vérifiées', C.quantite], ['Qualité des produits', C.qualite], ['État des emballages', C.emballage], ['Étiquetage / identification', C.etiquetage], ['Documents d’accompagnement', C.documents], ['Conformité globale', C.conformite]];
    const rows = (f.lignes || []).map(l => { const a = art(l.article); return [a.code, a.designation, num(l.qteCmd), num(l.qteLivree), num(l.qteAcceptee), l.etat || '', l.obs || '']; });
    return { titre: 'FICHE DE CONTRÔLE', num: f.num, date: f.date, statut: f.origine, annule: annul(f), parties: [f.fournisseur ? partyF(f.fournisseur) : partyC(f.client), partyT(f.transporteur)],
      info: [['Opération contrôlée', f.origine + ' ' + (f.ref || '')], ['Contrôleur', f.agent || ''], ...ck.map(([k, v]) => [k, v ? '☑ Conforme' : '☐ Non conforme'])],
      cols: ['Code', 'Désignation', 'Commandé', 'Livré', 'Accepté', 'État', 'Observation'], rows, right: [2, 3, 4], obs: f.observations, sign: ['Le contrôleur', 'Responsable de stock'] };
  },
  fr(r) {
    const a = art(r.article);
    return { titre: 'FICHE DE RÉSERVES', num: r.num, date: r.date, statut: r.decision, annule: annul(r), parties: [r.fournisseur ? partyF(r.fournisseur) : partyC(r.client), partyT(r.transporteur)],
      info: [['Opération', r.origine + ' ' + (r.ref || '')], ['Nature de l’anomalie', r.nature], ['Décision', r.decision], ['Établie par', r.agent || '']],
      cols: ['Code', 'Article concerné', 'Unité', 'Quantité affectée', 'Nature'], rows: [[a.code, a.designation, a.unite, num(r.qte), r.nature]], right: [3],
      obs: [r.observations, r.decisionObs && 'Suite donnée : ' + r.decisionObs].filter(Boolean).join('\n'), photo: r.photo, sign: ['Réceptionnaire', 'Chauffeur / transporteur', 'Responsable de stock'] };
  },
  bp(p) {
    const rows = p.lignes.map(l => { const a = art(l.article); return [emp(l.emplacement).code, a.code, a.designation, a.unite, l.cmdNum || '', num(l.qteDemandee), l.qtePrelevee === '' ? '' : num(l.qtePrelevee), l.anomalie || '']; });
    const cl = [...new Set(p.commandes.map(id => nom('clients', find('commandesC', id)?.client)))].join(', ');
    return { titre: 'BON DE PRÉPARATION', num: p.num || '(brouillon)', date: p.date, statut: p.statut, annule: annul(p), parties: [{ t: 'Préparation', l: ['Méthode : ' + ({ unitaire: 'Préparation unitaire', commande: 'Préparation par commande', lots: 'Préparation par lots' }[p.methode] || p.methode), 'Préparateur : ' + (p.preparateur || ''), 'Commande(s) : ' + p.commandes.map(id => find('commandesC', id)?.num).join(', ')] }, { t: 'Client(s)', l: [cl] }],
      info: [['Zone de dépôt', emp(p.quai).code || ''], ['Conformité', p.statut === 'validée' ? (p.conforme ? 'Conforme' : 'Écarts constatés') : 'En cours']],
      cols: ['Empl.', 'Code', 'Désignation', 'Unité', 'Commande', 'Qté demandée', 'Qté préparée', 'Anomalie'], rows, right: [5, 6], obs: p.obs, sign: ['Préparateur', 'Contrôleur', 'Responsable de stock'] };
  },
  bl(x) {
    const rows = (x.lignes || []).map(l => { const a = art(l.article); return [l.cmdNum, a.code, a.designation, a.unite, num(l.qteCmd), num(l.qte)]; });
    return { titre: 'BON DE LIVRAISON', num: x.num || '(brouillon)', date: x.depart || x.date, statut: x.dansDelais === false ? 'Expédié hors délai' : x.statut, annule: annul(x), parties: [partyC(x.client), partyT(x.transporteur, x.immat, x.chauffeur)],
      info: [['Date et heure de départ', fmtD(x.depart)], ['Nombre de colis', num(x.nbColis)], ['Nombre de palettes', num(x.nbPalettes)], ['Poids total', x.poids ? num(x.poids) + ' kg' : ''], ['Agent d’expédition', x.agent || '']],
      cols: ['Commande', 'Code', 'Désignation', 'Unité', 'Commandé', 'Livré'], rows, right: [4, 5], obs: [x.anomalies && 'Réserves / anomalies : ' + x.anomalies, x.obs].filter(Boolean).join('\n'), photo: x.photo, sign: ['Agent d’expédition', 'Chauffeur', 'Client (réception)'] };
  },
  inv(i) {
    const rows = i.lignes.map(l => { const a = art(l.article); const e = l.physique === '' ? '' : (+l.physique) - (+l.theorique); return [emp(l.emplacement).code, a.code, a.designation, num(l.theorique), l.physique === '' ? '' : num(l.physique), e === '' ? '' : num(e), e === '' ? '' : num(e * (+a.prix || 0)), l.justif || '']; });
    return { titre: "RAPPORT D'INVENTAIRE", num: i.num, date: i.date, statut: i.statut, annule: annul(i), parties: [{ t: 'Inventaire', l: ['Type : ' + i.type, i.portee ? 'Portée : ' + i.portee : '', 'Compteur(s) : ' + (i.compteur || '')] }, { t: 'Résultat', l: i.statut === 'validé' ? ['Lignes comptées : ' + i.lignes.length, 'Écarts : ' + i.nbEcarts, 'Taux de fiabilité : ' + pct(i.fiabilite), 'Valeur des écarts : ' + fdj(i.valeurEcarts)] : ['En cours de comptage'] }],
      info: [['Validé par', i.validePar || ''], ['Validé le', fmtD(i.valeLe || i.valideLe)]],
      cols: ['Empl.', 'Code', 'Désignation', 'Théorique', 'Physique', 'Écart', 'Valeur écart (FDJ)', 'Justification'], rows, right: [3, 4, 5, 6], obs: i.obs, sign: ['Compteur', 'Responsable de stock', 'Formateur / Direction'] };
  }
};

function docHTML(m) {
  const P = m.parties.map(p => `<div><small>${esc(p.t)}</small>${p.l.filter(Boolean).map(esc).join('<br>')}</div>`).join('');
  const I = (m.info || []).filter(r => r[1]).map(([k, v]) => `<div><small>${esc(k)}</small>${esc(v)}</div>`).join('');
  return `<div class="doc">${MODE === 's' ? '<div class="wm">SIMULATION</div>' : ''}
  <div class="dh">${LOGO_SVG}<div class="c"><b>CSFOP-TL STOCK</b><br><span>${esc(CFG().centre)}</span><br><span>${esc(CFG().adresse)}</span></div>
  <div class="dt"><b>${esc(m.titre)}</b>N° ${esc(m.num)}<br>Émis le ${esc(fmtD(m.date))}${m.statut ? '<br>Statut : ' + esc(m.statut) : ''}</div></div>
  ${m.annule ? `<p class="ann">${esc(m.annule)}</p>` : ''}
  <div class="parts">${P}</div>${I ? `<div class="parts">${I}</div>` : ''}
  <div class="scroll"><table><thead><tr>${m.cols.map((c, i) => `<th class="${(m.right || []).includes(i) ? 'r' : ''}">${esc(c)}</th>`).join('')}</tr></thead><tbody>
  ${m.rows.map(r => `<tr>${r.map((c, i) => `<td class="${(m.right || []).includes(i) ? 'r' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
  ${(m.totaux || []).map(([k, v]) => `<p style="text-align:right;font-size:15px"><b>${esc(k)} : ${esc(v)}</b></p>`).join('')}
  <p><b>Observations :</b><br>${esc(m.obs || '—').replace(/\n/g, '<br>')}</p>
  ${m.photo ? `<p><b>Photo jointe :</b><br><img src="${esc(m.photo)}" alt="Photo de l'anomalie" style="max-width:260px;border-radius:6px"></p>` : ''}
  <div class="sig">${m.sign.map(s => `<div>${esc(s)}<br><span style="font-weight:400;color:#666">Nom et signature</span></div>`).join('')}<div>Cachet de l'établissement</div></div></div>`;
}

function getJsPDF() { const J = window.jspdf && window.jspdf.jsPDF; if (!J) throw new Error('Module PDF indisponible.'); const AT = window.jspdfAutoTable; if (AT && AT.applyPlugin && !J.API.autoTable) AT.applyPlugin(J); return J; }
const pdfTxt = s => String(s ?? '').replace(/[  ]/g, ' ').replace(/☑/g, '[X]').replace(/☐/g, '[ ]').replace(/[’]/g, "'").replace(/[—–]/g, '-').replace(/[^\x00-\xff€]/g, '');
function docPDF(m) {
  const J = getJsPDF(); const d = new J({ unit: 'mm', format: 'a4' }); const W = 210, M = 14;
  const navy = [11, 37, 69], or = [242, 140, 40];
  // logo officiel du CSFOP-TL
  try { d.addImage(LOGO_PNG, 'PNG', M, 9, 18, 18); } catch (e) { d.setFillColor(...navy); d.roundedRect(M, 10, 16, 16, 2.5, 2.5, 'F'); }
  d.setTextColor(...navy); d.setFont('helvetica', 'bold'); d.setFontSize(13); d.text('CSFOP-TL STOCK', M + 21, 15);
  d.setFont('helvetica', 'normal'); d.setFontSize(7.5); d.setTextColor(60);
  d.text(d.splitTextToSize(pdfTxt(CFG().centre), 90), M + 21, 19); d.text(pdfTxt(CFG().adresse + (CFG().tel ? ' - Tel. ' + CFG().tel : '')), M + 21, 26.5);
  d.setTextColor(...navy); d.setFont('helvetica', 'bold'); d.setFontSize(14); d.text(pdfTxt(m.titre), W - M, 15, { align: 'right' });
  d.setFont('helvetica', 'normal'); d.setFontSize(9); d.setTextColor(30);
  d.text('N° ' + pdfTxt(m.num), W - M, 20.5, { align: 'right' }); d.text("Date d'émission : " + pdfTxt(fmtD(m.date)), W - M, 25, { align: 'right' });
  if (m.statut) d.text('Statut : ' + pdfTxt(m.statut), W - M, 29.5, { align: 'right' });
  d.setDrawColor(...navy); d.setLineWidth(0.8); d.line(M, 32, W - M, 32);
  let y = 36;
  if (MODE === 's') { d.setTextColor(...or); d.setFont('helvetica', 'bold'); d.setFontSize(9); d.text('DOCUMENT DE SIMULATION PEDAGOGIQUE - SANS VALEUR COMMERCIALE', W / 2, y, { align: 'center' }); y += 5; }
  if (m.annule) { d.setTextColor(214, 69, 69); d.setFont('helvetica', 'bold'); d.setFontSize(9); d.text(d.splitTextToSize(pdfTxt(m.annule), W - 2 * M), M, y); y += 6; }
  const boxes = (list, h0) => {
    const n = list.length; if (!n) return; const w = (W - 2 * M - (n - 1) * 4) / n; let hMax = 0;
    const body = list.map(p => d.splitTextToSize(p.l.filter(Boolean).map(pdfTxt).join('\n'), w - 6));
    body.forEach(b => hMax = Math.max(hMax, b.length * 3.8 + 9));
    list.forEach((p, i) => { const x = M + i * (w + 4); d.setDrawColor(190); d.setLineWidth(0.2); d.roundedRect(x, y, w, Math.max(hMax, h0), 1.5, 1.5); d.setTextColor(...navy); d.setFont('helvetica', 'bold'); d.setFontSize(8.5); d.text(pdfTxt(p.t), x + 3, y + 4.5); d.setTextColor(30); d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.text(body[i], x + 3, y + 8.8); });
    y += Math.max(hMax, h0) + 4;
  };
  boxes(m.parties, 18);
  const info = (m.info || []).filter(r => r[1]);
  if (info.length) {
    d.autoTable({ startY: y, theme: 'plain', body: info.map(([k, v]) => [pdfTxt(k), pdfTxt(v)]), styles: { fontSize: 8.5, cellPadding: 1.2 }, columnStyles: { 0: { fontStyle: 'bold', textColor: navy, cellWidth: 62 } }, margin: { left: M, right: M } });
    y = d.lastAutoTable.finalY + 3;
  }
  const cs = {}; (m.right || []).forEach(i => cs[i] = { halign: 'right' });
  d.autoTable({ startY: y, head: [m.cols.map(pdfTxt)], body: m.rows.map(r => r.map(pdfTxt)), styles: { fontSize: 8.3, cellPadding: 1.8 }, headStyles: { fillColor: navy, textColor: 255 }, alternateRowStyles: { fillColor: [242, 246, 251] }, columnStyles: cs, margin: { left: M, right: M } });
  y = d.lastAutoTable.finalY + 5;
  const need = h => { if (y + h > 285) { d.addPage(); y = 16; } };
  for (const [k, v] of m.totaux || []) { need(8); d.setFont('helvetica', 'bold'); d.setFontSize(11); d.setTextColor(...navy); d.text(pdfTxt(k + ' : ' + v), W - M, y, { align: 'right' }); y += 7; }
  const obs = d.splitTextToSize(pdfTxt(m.obs || '-'), W - 2 * M); need(8 + obs.length * 4);
  d.setFont('helvetica', 'bold'); d.setFontSize(9); d.setTextColor(...navy); d.text('Observations', M, y); d.setFont('helvetica', 'normal'); d.setTextColor(30); d.text(obs, M, y + 4.5); y += 7 + obs.length * 4;
  if (m.photo && /^data:image\/(jpeg|png)/.test(m.photo)) { need(48); try { d.addImage(m.photo, m.photo.includes('png') ? 'PNG' : 'JPEG', M, y, 60, 42); d.setFontSize(7.5); d.text('Photo jointe', M, y + 45); y += 50; } catch (e) { } }
  const sg = [...m.sign, "Cachet de l'etablissement"]; need(34);
  const w = (W - 2 * M - (sg.length - 1) * 3) / sg.length;
  sg.forEach((s, i) => { const x = M + i * (w + 3); d.setDrawColor(170); d.roundedRect(x, y, w, 28, 1.5, 1.5); d.setFont('helvetica', 'bold'); d.setFontSize(7.8); d.setTextColor(...navy); d.text(d.splitTextToSize(pdfTxt(s), w - 4), x + 2, y + 4); d.setFont('helvetica', 'normal'); d.setTextColor(120); d.setFontSize(7); if (i < sg.length - 1) d.text('Nom et signature', x + 2, y + 25.5); });
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) { d.setPage(i); d.setFontSize(7); d.setTextColor(130); d.text(pdfTxt(`CSFOP-TL STOCK - ${m.titre} ${m.num} - page ${i}/${n} - édité le ${fmtD(stamp())} par ${CU ? CU.nom : ''}`), W / 2, 292, { align: 'center' }); }
  return d;
}

let DL = null; // capacité de téléchargement (artefact)
async function saveFile(filename, blob) {
  if (DL) {
    try { const buf = new Uint8Array(await blob.arrayBuffer()); await DL.save({ filename, data: buf, mimeType: blob.type }); toast('Fichier enregistré : ' + filename); return; }
    catch (e) { if (e && /cancel|declin|denied|abort/i.test(e.code + ' ' + e.message)) { toast('Téléchargement annulé.', 'w'); return; } console.warn(e); }
  }
  try { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Téléchargement lancé : ' + filename); }
  catch (e) { toast('Le téléchargement est bloqué dans cette vue. Ouvrez l’application dans un onglet complet.', 'e'); }
}
async function downloadPDF(m) {
  try { const d = docPDF(m); await saveFile(`${m.titre}_${m.num}.pdf`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9.-]+/g, '_'), d.output('blob')); }
  catch (e) { toast('PDF : ' + e.message, 'e'); console.error(e); }
}
function printDoc(m) { try { window.print(); } catch (e) { } downloadPDF(m); }
function showDoc(kind, o) {
  const m = DOCS[kind](o);
  openModal(m.titre + ' ' + m.num, docHTML(m) + `<div class="foot"><button class="btn" data-x="close">Fermer</button><button class="btn" id="dPrint">${ic('print')}Imprimer</button><button class="btn p" id="dPdf">${ic('download')}Télécharger le PDF</button></div>`, true);
  $('#dPdf').onclick = () => downloadPDF(m);
  $('#dPrint').onclick = () => { toast('Le PDF va s’ouvrir : imprimez-le depuis votre lecteur PDF.', 'w'); downloadPDF(m); };
}
