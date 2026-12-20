/* CSFOP-TL STOCK — Importer un cours ou des exercices depuis un fichier de l'ordinateur
   Formats : Word (.docx), LibreOffice (.odt), PDF, texte (.txt, .md), page web (.html). Tout est lu dans le navigateur. */
const IMP_ACCEPT = '.docx,.odt,.pdf,.txt,.md,.markdown,.html,.htm';

/* --- Lecture d'une archive ZIP (docx / odt) --- */
async function impUnzip(buf) {
  const v = new DataView(buf); let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Fichier abîmé ou non reconnu.');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true); const F = {};
  for (let i = 0; i < n; i++) {
    const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true);
    F[new TextDecoder().decode(new Uint8Array(buf, p + 46, nl))] = { m: v.getUint16(p + 10, true), sz: v.getUint32(p + 20, true), off: v.getUint32(p + 42, true) };
    p += 46 + nl + xl + cl;
  }
  return async nom => {
    const f = F[nom]; if (!f) return null;
    const d = new Uint8Array(buf, f.off + 30 + v.getUint16(f.off + 26, true) + v.getUint16(f.off + 28, true), f.sz);
    if (f.m === 0) return new TextDecoder().decode(d);
    if (typeof DecompressionStream === 'undefined') throw new Error('Navigateur trop ancien pour lire ce fichier : enregistrez-le en .txt.');
    return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  };
}
const impXML = s => new DOMParser().parseFromString(s, 'application/xml');
const impKids = (el, nom) => [...el.childNodes].filter(x => x.localName === nom);
const impMdTable = rows => rows.length ? [rows[0], rows[0].map(() => '---'), ...rows.slice(1)].map(r => '| ' + r.map(c => c.replace(/\|/g, '/').replace(/\s+/g, ' ').trim()).join(' | ') + ' |').join('\n') : '';

/* --- Word .docx --- */
async function impDocx(buf) {
  const lire = await impUnzip(buf), xml = await lire('word/document.xml');
  if (!xml) throw new Error("Ce fichier n'est pas un document Word (.docx).");
  const body = impXML(xml).getElementsByTagNameNS('*', 'body')[0]; let titre = '';
  const att = (el, n) => (el && (el.getAttribute('w:' + n) || el.getAttributeNS('*', n))) || '';
  const run = r => { let t = ''; r.childNodes.forEach(x => { if (x.localName === 't') t += x.textContent; else if (x.localName === 'tab') t += ' '; else if (x.localName === 'br') t += ' '; }); return t; };
  const para = p => {
    let out = '', gras = false, buf2 = '';
    const flush = () => { if (buf2) { out += gras && buf2.trim() ? buf2.replace(/^(\s*)(.*?)(\s*)$/, '$1**$2**$3') : buf2; buf2 = ''; } };
    const runs = [...p.getElementsByTagNameNS('*', 'r')];
    runs.forEach(r => { const pr = impKids(r, 'rPr')[0], b = pr && impKids(pr, 'b')[0], g = !!b && !/^(0|false)$/.test(att(b, 'val')); if (g !== gras) { flush(); gras = g; } buf2 += run(r); });
    flush(); return out.replace(/\*\*\*\*/g, '');
  };
  const L = [];
  for (const el of body.childNodes) {
    if (el.localName === 'p') {
      const pr = impKids(el, 'pPr')[0], st = pr && impKids(pr, 'pStyle')[0], sty = att(st, 'val'), liste = pr && impKids(pr, 'numPr').length;
      const brut = para(el), txt = brut.replace(/\*\*/g, '').trim(); if (!txt) { L.push(''); continue; }
      const h = sty.match(/^(?:heading|titre)\s*(\d)$/i);
      if (/^(title|titre)$/i.test(sty)) { if (!titre) titre = txt; else L.push('## ' + txt); }
      else if (h) L.push('', '#'.repeat(Math.min(+h[1] + 1, 4)) + ' ' + txt, '');
      else if (liste || /list/i.test(sty)) L.push('- ' + brut.trim());
      else L.push('', brut.trim());
    } else if (el.localName === 'tbl') {
      const rows = impKids(el, 'tr').map(tr => impKids(tr, 'tc').map(tc => impKids(tc, 'p').map(p => para(p).replace(/\*\*/g, '')).join(' ')));
      L.push('', impMdTable(rows), '');
    }
  }
  return { titre, md: L.join('\n') };
}

/* --- LibreOffice .odt --- */
async function impOdt(buf) {
  const lire = await impUnzip(buf), xml = await lire('content.xml');
  if (!xml) throw new Error("Ce fichier n'est pas un document LibreOffice (.odt).");
  const L = []; let titre = ''; const doc = impXML(xml), parent = {}, gras = new Set();
  [...doc.getElementsByTagNameNS('*', 'style')].forEach(s => { const n = s.getAttribute('style:name'); if (!n) return; parent[n] = s.getAttribute('style:parent-style-name') || '';
    const tp = [...s.childNodes].find(c => c.localName === 'text-properties'); if (tp && /bold|[6-9]00/.test(tp.getAttribute('fo:font-weight') || '')) gras.add(n); });
  const niveau = x => { const m = ((parent[x.getAttribute('text:style-name')] || x.getAttribute('text:style-name') || '')).match(/^(?:Heading_20_(\d)|(Title))$/); return m ? (m[2] ? 0 : +m[1]) : null; };
  const txt = el => { let t = ''; el.childNodes.forEach(x => { if (x.nodeType === 3) t += x.textContent; else if (x.localName === 's' || x.localName === 'tab') t += ' '; else if (x.localName === 'span' && gras.has(x.getAttribute('text:style-name')) && x.textContent.trim()) t += '**' + txt(x).trim() + '** '; else if (x.localName !== 'note') t += txt(x); }); return t; };
  const walk = el => el.childNodes.forEach(x => {
    if (x.localName === 'h') { const t = txt(x).trim(), lv = +(x.getAttribute('text:outline-level') || 1); if (!t) return; if (lv === 1 && !titre) titre = t; else L.push('', '#'.repeat(Math.min(lv + 1, 4)) + ' ' + t, ''); }
    else if (x.localName === 'p') { const t = txt(x).trim(), lv = niveau(x); if (!t) return; if (lv === 0 || (lv === 1 && !titre && !L.length)) { if (!titre) titre = t.replace(/\*\*/g, ''); else L.push('', '## ' + t); } else if (lv) L.push('', '#'.repeat(Math.min(lv + 1, 4)) + ' ' + t.replace(/\*\*/g, ''), ''); else L.push('', t); }
    else if (x.localName === 'list') x.getElementsByTagNameNS('*', 'list-item').length && [...x.childNodes].filter(i => i.localName === 'list-item').forEach(i => { const t = txt(i).trim(); if (t) L.push('- ' + t); });
    else if (x.localName === 'table') L.push('', impMdTable([...x.getElementsByTagNameNS('*', 'table-row')].map(r => [...r.childNodes].filter(c => c.localName === 'table-cell').map(c => txt(c)))), '');
    else if (x.childNodes && x.childNodes.length) walk(x);
  });
  walk(doc.getElementsByTagNameNS('*', 'text')[0] || doc.documentElement);
  return { titre, md: L.join('\n') };
}

/* --- Page web .html --- */
function impHtml(s) {
  const doc = new DOMParser().parseFromString(s, 'text/html'); const L = []; let titre = (doc.querySelector('h1') || doc.querySelector('title') || {}).textContent || '';
  const inl = el => [...el.childNodes].map(x => x.nodeType === 3 ? x.textContent : /^(B|STRONG)$/.test(x.nodeName) ? '**' + x.textContent.trim() + '** ' : inl(x)).join('').replace(/\s+/g, ' ').trim();
  const walk = el => [...el.children].forEach(x => {
    const n = x.nodeName;
    if (n === 'H1') { if (inl(x) !== titre.trim()) L.push('', '## ' + inl(x), ''); }
    else if (/^H[2-6]$/.test(n)) L.push('', '#'.repeat(Math.min(+n[1] + 1, 4)) + ' ' + inl(x), '');
    else if (n === 'P') { const t = inl(x); if (t) L.push('', t); }
    else if (n === 'UL' || n === 'OL') [...x.children].filter(i => i.nodeName === 'LI').forEach(i => L.push('- ' + inl(i)));
    else if (n === 'TABLE') L.push('', impMdTable([...x.querySelectorAll('tr')].map(r => [...r.children].map(c => c.textContent))), '');
    else if (!/^(SCRIPT|STYLE|NAV|HEAD)$/.test(n)) walk(x);
  });
  walk(doc.body); return { titre: titre.trim(), md: L.join('\n') };
}

/* --- PDF (bibliothèque pdf.js chargée seulement si besoin) --- */
let impPdfLib = null;
function impChargerPdf() {
  if (impPdfLib) return impPdfLib;
  impPdfLib = new Promise((ok, ko) => { if (window.pdfjsLib) return ok(window.pdfjsLib); const s = document.createElement('script'); s.src = 'lib/pdf.min.js';
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; ok(window.pdfjsLib); }; s.onerror = () => { impPdfLib = null; ko(new Error('Lecteur PDF indisponible.')); }; document.head.appendChild(s); });
  return impPdfLib;
}
async function impPdf(buf) {
  const lib = await impChargerPdf(), pdf = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
  const lignes = [];
  for (let n = 1; n <= Math.min(pdf.numPages, 60); n++) {
    const tc = await (await pdf.getPage(n)).getTextContent(); let cur = null;
    tc.items.forEach(it => { if (!it.str && !it.hasEOL) return; const y = Math.round(it.transform[5]), h = Math.abs(it.transform[3]) || it.height || 10;
      if (!cur || Math.abs(cur.y - y) > h * 0.5) { cur = { y, h, t: '' }; lignes.push(cur); } cur.t += it.str; cur.h = Math.max(cur.h, h); });
    lignes.push({ saut: 1 });
  }
  const hs = lignes.filter(l => l.t && l.t.trim()).map(l => l.h).sort((a, b) => a - b), corps = hs[Math.floor(hs.length / 2)] || 10;
  const L = []; let titre = '', prev = null, para = '';
  const fin = () => { if (para.trim()) L.push('', para.trim()); para = ''; };
  lignes.forEach(l => {
    if (l.saut) { fin(); prev = null; return; } const t = l.t.replace(/\s+/g, ' ').trim(); if (!t) { fin(); return; }
    if (l.h > corps * 1.25 && t.length < 120) { fin(); if (!titre) titre = t; else L.push('', (l.h > corps * 1.6 ? '## ' : '### ') + t, ''); prev = l; return; }
    if (/^[•●▪◦–\-\uf000-\uf8ff]\s*/.test(t)) { fin(); L.push('- ' + t.replace(/^[•●▪◦–\-\uf000-\uf8ff]\s*/, '').replace(/\s+[\uf000-\uf8ff•●▪◦]\s*/g, '\n- ')); prev = l; return; }
    if (prev && !prev.saut && Math.abs(prev.y - l.y) > l.h * 2) fin();
    para = para ? (para.endsWith('-') ? para.slice(0, -1) + t : para + ' ' + t) : t; prev = l;
  });
  fin(); return { titre, md: L.join('\n'), lignes: lignes.filter(l => l.t).map(l => l.t.trim()).join('\n') };
}

/* --- Point d'entrée : un fichier -> { titre, md } --- */
async function impLireFichier(file) {
  if (file.size > 25 * 1048576) throw new Error('Fichier trop lourd (25 Mo au plus).');
  const ext = (file.name.match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '', buf = await file.arrayBuffer();
  let r;
  if (ext === 'docx') r = await impDocx(buf);
  else if (ext === 'odt') r = await impOdt(buf);
  else if (ext === 'pdf') r = await impPdf(buf);
  else if (ext === 'doc') throw new Error('Ancien format Word (.doc) : ouvrez-le dans Word et enregistrez-le en .docx.');
  else {
    let s = new TextDecoder('utf-8').decode(buf); if (s.includes('�')) s = new TextDecoder('windows-1252').decode(buf);
    s = s.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    if (ext === 'html' || ext === 'htm') r = impHtml(s);
    else { const m = s.match(/^\s*#\s+(.+)\n/); r = { titre: m ? m[1].trim() : '', md: m ? s.replace(/^\s*#\s+.+\n/, '') : s }; }
  }
  if (r.lignes) { r.lignes = (r.titre ? r.titre + '\n' : '') + r.lignes; }
  r.md = r.md.replace(/\n{3,}/g, '\n\n').trim();
  // Pas de titre : le premier titre unique de plus haut niveau devient le titre du cours
  const tit = [...r.md.matchAll(/^(#{2,4}) (.+)$/gm)];
  if (!r.titre && tit.length) { const min = Math.min(...tit.map(m => m[1].length)), haut = tit.filter(m => m[1].length === min);
    if (haut.length === 1 && r.md.indexOf(haut[0][0]) === 0 && tit.length > 1) { r.titre = haut[0][2].replace(/\*\*/g, '').trim(); r.md = r.md.slice(haut[0][0].length).trim(); } }
  // Les parties commencent au niveau « ## »
  const lv = [...r.md.matchAll(/^(#{2,6}) /gm)].map(m => m[1].length);
  if (lv.length && Math.min(...lv) > 2) { const d = Math.min(...lv) - 2; r.md = r.md.replace(/^(#{3,6}) /gm, (m, h) => '#'.repeat(h.length - d) + ' '); }
  if (!r.titre) r.titre = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
  if (!r.md) throw new Error(ext === 'pdf' ? "Aucun texte trouvé dans ce PDF (c'est peut-être une image scannée)." : 'Le fichier est vide.');
  return r;
}

/* --- Exercices : lecture du modèle --- */
const impSansAccent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function impExos(texte, coursDefaut) {
  const C = coursListe(), out = []; let e = null, q = null, champ = null;
  const finQ = () => { if (q && e) e.q.push(q); q = null; };
  const finE = () => { finQ(); if (e) out.push(e); e = null; };
  const trouveCours = s => { const n = impSansAccent(s).trim(); return (C.find(c => impSansAccent(c.t) === n) || C.find(c => impSansAccent(c.t).includes(n) || n.includes(impSansAccent(c.t))) || {}).id; };
  for (let ligne of texte.split('\n')) {
    ligne = ligne.replace(/\*\*/g, '').replace(/^#+\s*/, '').trim(); if (!ligne) continue;
    const k = impSansAccent(ligne).match(/^(exercice|titre|cours|enonce|question|q|reponse|bonne reponse|unite|tolerance|corrige)\s*(?:n°|no)?\s*\d*\s*[:：]\s*/);
    const val = k ? ligne.slice(k[0].length).trim() : '';
    if (k) {
      const c = k[1];
      if (c === 'exercice' || c === 'titre') { finE(); e = { t: val, c: coursDefaut, enonce: '', q: [], err: [] }; champ = null; continue; }
      if (!e) { e = { t: '', c: coursDefaut, enonce: '', q: [], err: [] }; }
      if (c === 'cours') { const id = trouveCours(val); if (id) e.c = id; else e.err.push(`cours « ${val} » introuvable`); }
      else if (c === 'enonce') { e.enonce = val; champ = 'enonce'; }
      else if (c === 'question' || c === 'q') { finQ(); q = { q: val, t: 'num', c: [], corr: '' }; champ = 'q'; }
      else if (!q) e.err.push(`« ${ligne.slice(0, 30)} » avant la première QUESTION`);
      else if (c === 'reponse') { const m = val.match(/^[-+]?[\d\s  .,]*\d/); if (m) { q.r = coursNorm(m[0]); q.u = val.slice(m[0].length).trim(); } else q.rTxt = val; champ = null; }
      else if (c === 'bonne reponse') { q.ok = parseInt(val, 10) - 1; champ = null; }
      else if (c === 'unite') q.u = val;
      else if (c === 'tolerance') q.tol = Math.abs(coursNorm(val));
      else if (c === 'corrige') { q.corr = val; champ = 'corr'; }
      continue;
    }
    const ch = ligne.match(/^(?:[-*•●▪✓✔☐☑]|\(?[a-hA-H1-9][).]|\[[ xX]\])\s+(.*)$/);
    if (q && ch && champ !== 'corr') { let t = ch[1]; const bon = /^[*✓✔☑]/.test(ligne) || /^\[[xX]\]/.test(ligne) || /\((juste|bonne|vrai|x)\)\s*$/i.test(t); t = t.replace(/\s*\((juste|bonne|vrai|x)\)\s*$/i, '').trim(); if (bon) q.ok = q.c.length; q.c.push(t); champ = 'choix'; continue; }
    if (!e) continue;
    if (champ === 'enonce') e.enonce += (e.enonce ? ' ' : '') + ligne;
    else if (champ === 'q' && q) q.q += ' ' + ligne;
    else if (champ === 'corr' && q) q.corr += ' ' + ligne;
    else if (!q) e.enonce += (e.enonce ? ' ' : '') + ligne;
  }
  finE();
  return out.filter(x => x.t || x.q.length).map(x => {
    x.q = x.q.map((q, i) => {
      const n = `question ${i + 1} : `;
      if (q.c.length) { if (q.c.length < 2) x.err.push(n + 'au moins 2 choix'); if (q.ok == null || q.ok < 0 || q.ok >= q.c.length) x.err.push(n + 'bon choix non indiqué'); return { q: q.q, t: 'qcm', c: q.c, r: q.ok, corr: q.corr }; }
      if (q.r == null || isNaN(q.r)) x.err.push(n + (q.rTxt ? `réponse « ${q.rTxt} » : mettez des choix pour un QCM` : 'RÉPONSE manquante'));
      const o = { q: q.q, t: 'num', r: q.r, u: q.u || '', corr: q.corr }; if (q.tol != null && !isNaN(q.tol)) o.tol = q.tol; return o;
    });
    if (!x.t) x.err.push('titre manquant'); if (!x.enonce) x.err.push('énoncé manquant'); if (!x.q.length) x.err.push('aucune question');
    x.q.forEach((q, i) => { if (!q.q) x.err.push(`question ${i + 1} : texte manquant`); if (!q.corr) x.err.push(`question ${i + 1} : CORRIGÉ manquant`); });
    if (!C.some(c => c.id === x.c)) x.err.push('cours non choisi');
    return x;
  });
}

const IMP_MODELE = `EXERCICE : Livraison au port de Djibouti
COURS : La réception des marchandises
ÉNONCÉ : Un camion livre 60 cartons de lait en poudre. 4 cartons sont écrasés et refusés.

QUESTION : Combien de cartons sont acceptés ?
RÉPONSE : 56 cartons
CORRIGÉ : 60 − 4 = 56 cartons acceptés.

QUESTION : Taux de conformité, en % ?
RÉPONSE : 93,3 %
TOLÉRANCE : 0,1
CORRIGÉ : 56 ÷ 60 × 100 = 93,3 %.

QUESTION : Où le chauffeur signe-t-il les réserves ?
- Sur la facture
- Sur la lettre de voiture (juste)
- Sur le bon de commande
CORRIGÉ : Les réserves sont écrites sur la lettre de voiture signée par le chauffeur.

EXERCICE : Deuxième exercice (facultatif)
COURS : La gestion des stocks
ÉNONCÉ : Écrivez ici la situation et les données.

QUESTION : Écrivez la question.
RÉPONSE : 120 FDJ
CORRIGÉ : Écrivez le corrigé détaillé.`;

function impModeleDocx() {
  const x = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const aide = ['Mode d’emploi : un bloc par exercice. Gardez les mots-clés en début de ligne (EXERCICE, COURS, ÉNONCÉ, QUESTION, RÉPONSE, TOLÉRANCE, CORRIGÉ).',
    'Calcul : écrivez la RÉPONSE juste (nombre puis unité). QCM : une ligne par choix commençant par un tiret, et (juste) à la fin du bon choix.',
    'Le COURS doit porter le titre exact d’un cours de l’application. Enregistrez puis importez ce fichier dans Cours et exercices > Ajouter / supprimer.', ''];
  const p = (t, i) => `<w:p>${i ? '<w:pPr><w:rPr><w:i/></w:rPr></w:pPr>' : ''}<w:r>${i ? '<w:rPr><w:i/><w:color w:val="666666"/></w:rPr>' : /^[A-ZÉ ]+\s*:/.test(t) ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`;
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${aide.map(t => p(t, 1)).join('')}${IMP_MODELE.split('\n').map(t => p(t)).join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const enc = new TextEncoder();
  return new Blob([zipStore([
    ['[Content_Types].xml', enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')],
    ['_rels/.rels', enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')],
    ['word/document.xml', enc.encode(doc)]])], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

/* --- Fenêtre « Importer depuis mon ordinateur » --- */
function impZone(id) { return `<label class="impzone" id="${id}Z"><input type="file" id="${id}" accept="${IMP_ACCEPT}" hidden>${ic('download')}<b>Choisir un fichier sur mon ordinateur</b><small>ou le glisser ici · Word (.docx), PDF, LibreOffice (.odt), texte (.txt), page web</small><span class="impnom"></span></label>`; }
function impBrancher(id, cb) {
  const inp = $('#' + id), z = $('#' + id + 'Z');
  const go = async f => { if (!f) return; $('.impnom', z).textContent = 'Lecture de « ' + f.name + ' »…'; z.classList.add('lit');
    try { await cb(f); $('.impnom', z).textContent = '✔ ' + f.name; } catch (e) { $('.impnom', z).textContent = ''; toast(e.message || 'Lecture impossible.', 'e'); } z.classList.remove('lit'); inp.value = ''; };
  inp.onchange = () => go(inp.files[0]);
  z.ondragover = e => { e.preventDefault(); z.classList.add('sur'); }; z.ondragleave = () => z.classList.remove('sur');
  z.ondrop = e => { e.preventDefault(); z.classList.remove('sur'); go(e.dataTransfer.files[0]); };
}

function impOuvrir() {
  const C = coursListe();
  openModal('Importer depuis mon ordinateur', `<div class="row" style="gap:16px;flex-wrap:wrap;margin-bottom:8px"><label class="chk" style="margin:0"><input type="radio" name="impT" value="cours" checked> Un cours</label><label class="chk" style="margin:0"><input type="radio" name="impT" value="exos"> Des exercices</label></div>
    <div id="impC"><p class="mut" style="margin-top:0">Le texte du fichier devient un cours : les titres, listes, caractères gras et tableaux sont conservés. Vous pourrez le relire et le corriger avant d'enregistrer.</p>${impZone('impFC')}</div>
    <div id="impE" hidden><p class="mut" style="margin-top:0">Préparez vos exercices dans Word avec le modèle (mots-clés EXERCICE, COURS, ÉNONCÉ, QUESTION, RÉPONSE, CORRIGÉ), puis importez le fichier. Un même fichier peut contenir plusieurs exercices.</p>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><button type="button" class="btn s" id="impMW">${ic('download')}Modèle Word (.docx)</button><button type="button" class="btn s" id="impMT">${ic('download')}Modèle texte (.txt)</button></div>
      <label>Cours par défaut (si la ligne COURS manque)<select id="impCD">${opts(C.map(c => [c.id, c.t]), C[0] && C[0].id, null)}</select></label>
      ${impZone('impFE')}<div id="impRes"></div></div>`, 1);
  $$('[name=impT]').forEach(r => r.onchange = () => { const e = $('[name=impT]:checked').value === 'exos'; $('#impC').hidden = e; $('#impE').hidden = !e; });
  $('#impMW').onclick = () => saveFile('Modele_exercices_CSFOP-TL.docx', impModeleDocx());
  $('#impMT').onclick = () => saveFile('Modele_exercices_CSFOP-TL.txt', new Blob(['﻿' + IMP_MODELE.replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' }));
  impBrancher('impFC', async f => { const r = await impLireFichier(f); closeModal(); coursFormC(null, { t: r.titre, md: r.md, src: f.name }); });
  impBrancher('impFE', async f => {
    const r = await impLireFichier(f), L = impExos((/^\s*(exercice|titre)\s*[:：]/i.test(impSansAccent(r.titre)) ? r.titre + '\n' : '') + (r.lignes || r.md), $('#impCD').value);
    if (!L.length) throw new Error("Aucun exercice trouvé : chaque exercice doit commencer par une ligne « EXERCICE : titre ». Téléchargez le modèle.");
    const pris = new Set([...EXOS, ...coursPerso('exo')].map(e => e.t.toLowerCase()));
    L.forEach(e => { if (pris.has(e.t.toLowerCase())) e.err.push('titre déjà utilisé'); pris.add(e.t.toLowerCase()); });
    const ok = L.filter(e => !e.err.length), nomC = id => (C.find(c => c.id === id) || {}).t || '—';
    $('#impRes').innerHTML = `<h3>${L.length} exercice(s) trouvé(s) — ${ok.length} prêt(s)</h3>${table([{ l: 'Exercice', k: 't' }, { l: 'Cours', f: e => nomC(e.c) }, { l: 'Questions', f: e => e.q.length }, { l: 'Vérification', h: e => e.err.length ? `<span class="tag w">À corriger</span> <small>${esc(e.err.join(' ; '))}</small>` : '<span class="tag ok">Prêt</span>' }], L)}
      <div class="foot">${ok.length ? `<button type="button" class="btn p" id="impSv">${ic('check')}Enregistrer ${ok.length} exercice(s)</button>` : '<span class="mut">Corrigez le fichier puis importez-le de nouveau.</span>'}</div>`;
    if ($('#impSv')) $('#impSv').onclick = async () => {
      const ts = Date.now();
      if (await run(async () => { for (const [i, e] of ok.entries()) await S.put('cours', { id: 'pe' + uid(), kind: 'exo', c: e.c, t: e.t, enonce: e.enonce, q: e.q, auteur: CU.nom || CU.login, auteurId: CU.id, src: f.name, ts: new Date(ts + i).toISOString() }); await log('Cours', 'Exercices importés', `${ok.length} depuis ${f.name}`); }, `${ok.length} exercice(s) ajouté(s).`)) { closeModal(); VIEWS.cours(); }
    };
  });
}
