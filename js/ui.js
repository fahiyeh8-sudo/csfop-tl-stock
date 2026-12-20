'use strict';
/* ============ Interface : icônes, fenêtres, tableaux génériques, graphiques ============ */
const ICONS = {
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7',
  chat: 'M4 20l1.5-4A8 8 0 1 1 8 18.5zM9 10h6M9 13h4',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  play: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M10 8.5v7l6-3.5z',
  home: 'M3 11l9-8 9 8M5 10v10h14V10', gauge: 'M12 14l4-4M4 18a9 9 0 1 1 16 0', inbox: 'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z',
  boxes: 'M3 13h8v8H3zM13 13h8v8h-8zM8 3h8v8H8z', clip: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h4', truck: 'M2 6h11v10H2zM13 10h5l3 3v3h-8M6 19a2 2 0 1 0 0-.1M17 19a2 2 0 1 0 0-.1',
  check: 'M4 5h10M4 12h10M4 19h10M17 6l2 2 3-4M17 13l2 2 3-4', tag: 'M3 3h8l10 10-8 8L3 11zM7.5 7.5h.01', grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  factory: 'M3 21V10l6 4V10l6 4V5h6v16z', store: 'M4 9l1-5h14l1 5M4 9v11h16V9M4 9h16M9 20v-6h6v6', lift: 'M4 4v16h4M4 14h8l2-6h4v12M18 20a2 2 0 1 0 0-.1M8 20a2 2 0 1 0 0-.1M14 8h4',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 1 0 0-6M22 21c0-3-2-5-5-5', file: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6',
  filecheck: 'M6 2h9l5 5v15H6zM14 2v6h6M9 15l2 2 4-4', alert: 'M12 3l10 18H2zM12 10v5M12 18h.01', archive: 'M3 4h18v4H3zM5 8v12h14V8M10 12h4',
  usercog: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21c0-4 3-6 7-6M18 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4M18 12v1M18 21v1M15 17h-1M22 17h-1', key: 'M15 7a4 4 0 1 0-3.5 6L5 19v2h3v-2h2v-2h2l1.5-1.5A4 4 0 0 0 15 7',
  cog: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6M19 12l2-1-1-3-2 .5-1.5-1.5.5-2-3-1-1 2h-2L9 3 6 4l.5 2L5 7.5 3 7l-1 3 2 1v2l-2 1 1 3 2-.5L6.5 18 6 20l3 1 1-2h2l1 2 3-1-.5-2 1.5-1.5 2 .5 1-3-2-1z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2', history: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 3', db: 'M4 6c0-2 16-2 16 0v12c0 2-16 2-16 0zM4 6c0 2 16 2 16 0M4 12c0 2 16 2 16 0', book: 'M4 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4zM20 4h-4a2 2 0 0 0-2 2',
  school: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', plus: 'M12 5v14M5 12h14', download: 'M12 4v11M7 10l5 5 5-5M4 20h16',
  print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', menu: 'M4 6h16M4 12h16M4 18h16',
  out: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10', move: 'M5 9l-3 3 3 3M19 9l3 3-3 3M9 5l3-3 3 3M9 19l3 3 3-3M2 12h20M12 2v20', refresh: 'M4 4v6h6M20 20v-6h-6M5 15a8 8 0 0 0 14 2M19 9A8 8 0 0 0 5 7', edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', x: 'M6 6l12 12M18 6L6 18'
};
const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICONS[k] || ICONS.file}"/></svg>`;

function toast(m, k = '') { const t = document.createElement('div'); t.className = k; t.textContent = m; $('#toast').appendChild(t); setTimeout(() => t.remove(), k === 'e' ? 7000 : 3800); }
let MODAL_RET = null;
function openModal(title, html, wide) {
  if (!$('#modal').classList.contains('on')) MODAL_RET = document.activeElement;
  const b = $('#modal .box'); b.className = 'box' + (wide ? ' w' : '');
  b.innerHTML = `<div class="mh"><h2>${esc(title)}</h2><button class="btn s" data-x="close" aria-label="Fermer">${ic('x')}</button></div>${html}`;
  $('#modal').classList.add('on'); const f = b.querySelector('input:not([type=hidden]),select,textarea'); if (f && !f.closest('.doc')) setTimeout(() => f.focus(), 30); else setTimeout(() => { const x = b.querySelector('[data-x=close]'); if (x) x.focus(); }, 30);
}
function closeModal() { $('#modal').classList.remove('on'); $('#modal .box').innerHTML = ''; const r = MODAL_RET; MODAL_RET = null; if (r && r.isConnected && r.focus) r.focus(); }
// Garder le focus clavier dans la fenêtre ouverte (WCAG 2.4.3)
document.addEventListener('keydown', e => { if (e.key !== 'Tab') return; const m = $('#modal'); if (!m || !m.classList.contains('on')) return;
  const f = [...m.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
  if (!f.length) return; const a = f[0], z = f[f.length - 1];
  if (!m.contains(document.activeElement)) { e.preventDefault(); a.focus(); }
  else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
document.addEventListener('click', e => { if (e.target.closest('[data-x=close]') || e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').classList.contains('on') && !$('#askbox')) closeModal(); });
// Boîte de confirmation / saisie (alert/confirm/prompt sont bloqués)
function ask(msg, { input = false, ok = 'Confirmer', danger = false, ph = '' } = {}) {
  return new Promise(res => {
    const w = document.createElement('div'); w.id = 'askbox'; w.style.cssText = 'position:fixed;inset:0;background:#05101fb3;z-index:70;display:grid;place-items:center;padding:12px';
    w.innerHTML = `<div class="card" style="width:min(460px,100%);margin:0"><p style="margin-top:0;white-space:pre-line">${esc(msg)}</p>${input ? `<textarea id="askin" placeholder="${esc(ph)}"></textarea>` : ''}<div class="foot"><button class="btn" id="askno">Annuler</button><button class="btn ${danger ? 'd' : 'p'}" id="askok">${esc(ok)}</button></div></div>`;
    document.body.appendChild(w);
    const done = v => { w.remove(); res(v); };
    $('#askno', w).onclick = () => done(input ? null : false);
    $('#askok', w).onclick = () => { if (input) { const v = $('#askin', w).value.trim(); if (!v) { $('#askin', w).focus(); return; } done(v); } else done(true); };
    (input ? $('#askin', w) : $('#askok', w)).focus();
  });
}
async function run(fn, okMsg) { try { const r = await fn(); if (okMsg) toast(okMsg); return r ?? true; } catch (e) { console.error(e); toast(e.message || String(e), 'e'); return false; } }

const tag = (s) => { const k = /validé|soldé|expédiée|conforme|accept|actif|évaluée|livr|terminé/i.test(s) ? 'ok' : /refus|annul|rupture|retard|ko|litige|inactif/i.test(s) ? 'ko' : /attente|cours|partiel|préparer|envoyé|brouillon|à faire/i.test(s) ? 'w' : 'i'; const t = String(s ?? ''); return `<span class="tag ${k}">${esc(t.charAt(0).toUpperCase() + t.slice(1))}</span>`; };
const opts = (list, sel, ph) => (ph != null ? `<option value="">${esc(ph)}</option>` : '') + list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(v) === String(sel ?? '') ? ' selected' : ''}>${esc(l)}</option>`; }).join('');
const artOpts = (sel, ph = 'Choisir un article…') => opts(D.articles.filter(a => a.actif !== false).sort(by('code')).map(a => [a.id, `${a.code} — ${a.designation}`]), sel, ph);
const empOpts = (sel, filt, ph = 'Emplacement…') => opts(D.emplacements.filter(e => !filt || filt(e)).sort(by('code')).map(e => [e.id, `${e.code} (${e.zone})`]), sel, ph);
const listOpts = (t, sel, ph = 'Choisir…') => opts(D[t].filter(x => x.actif !== false).sort(by('nom')).map(x => [x.id, x.nom]), sel, ph);
const personnel = () => [...D.caristes.map(c => `${c.prenom} ${c.nom} (cariste)`), ...D.manutentionnaires.map(m => `${m.prenom} ${m.nom} (${(m.fonction || 'manutentionnaire').toLowerCase()})`), ...D.users.filter(u => u.actif !== false && ['prep', 'apprenant', 'manut', 'cariste', 'exped', 'recep'].includes(u.role)).map(u => u.nom)];
function readForm(root) { const o = {}; $$('[name]', root).forEach(el => { o[el.name] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? (el.value === '' ? '' : +el.value) : el.value.trim(); }); return o; }
function field(f, v) {
  const n = esc(f.k), val = v ?? f.def ?? '';
  if (f.type === 'photo') return photoField(f.k, val);
  if (f.type === 'select') return `<label>${esc(f.l)}<select name="${n}"${f.req ? ' required' : ''}>${opts(typeof f.o === 'function' ? f.o() : f.o, val, f.ph ?? '—')}</select></label>`;
  if (f.type === 'textarea') return `<label style="grid-column:1/-1">${esc(f.l)}<textarea name="${n}" placeholder="${esc(f.ph || '')}">${esc(val)}</textarea></label>`;
  if (f.type === 'checkbox') return `<label class="chk"><input type="checkbox" name="${n}"${val ? ' checked' : ''}>${esc(f.l)}</label>`;
  return `<label>${esc(f.l)}<input name="${n}" type="${f.type || 'text'}" value="${esc(val)}"${f.req ? ' required' : ''}${f.step ? ` step="${f.step}"` : ''}${f.type === 'number' ? ` min="${f.min ?? 0}"` : ''}${f.max != null ? ` max="${f.max}"` : ''}${f.ro ? ' readonly' : ''}${f.maxlength ? ` maxlength="${f.maxlength}"` : ''} placeholder="${esc(f.ph || '')}"${f.list ? ` list="${f.list}"` : ''}></label>`;
}
function head(title, sub, btns = '') { return `<div class="head"><div><h1>${esc(title)}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${btns}</div>`; }
// Cellules à ne jamais couper : n° de document (BL-2026-0020), montants (324 000 FDJ), pourcentages
const CELL_NW = /^([A-Z]{2,4}-[A-Z0-9]{1,3}-\d{1,3}-\d{1,2}-\d{1,3}|\+?\d{2,3}(\s\d{2}){3,4}|[A-Z]{2,4}-\d{4}-\d{3,5}|[\d\s\u202f\u00a0.,−-]+\s?(FDJ|%|u\.?))$/;
function table(cols, rows, { cls = 'stack', empty = 'Aucune donnée.', click } = {}) {
  if (!rows.length) return `<div class="empty">${esc(empty)}</div>`;
  const cell = (c, r) => {
    const html = c.h ? c.h(r) : esc(c.f ? c.f(r) : r[c.k]);
    const txt = c.h ? String(html).replace(/<[^>]*>/g, '').trim() : String(html);
    const k = [c.r ? 'r' : '', /class="btn/.test(html) ? 'act' : '', CELL_NW.test(txt) ? 'nw' : ''].filter(Boolean).join(' ');
    return `<td class="${k}">${html}</td>`;
  };
  return `<div class="scroll"><table class="${cls}"><thead><tr>${cols.map(c => `<th class="${c.r ? 'r' : ''}">${esc(c.l)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${click ? ` class="click" data-row="${esc(r._id)}"` : ''}>${cols.map(c => cell(c, r)).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function tabs(list, cur) { return `<div class="tabs" role="tablist">${list.map(([k, l]) => `<button role="tab" data-tab="${k}" class="${k === cur ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`; }
function bindTabs(root, cb) { $$('[data-tab]', root).forEach(b => b.onclick = () => cb(b.dataset.tab)); }
// Image : compression pour la base (photos des réserves)
function readPhoto(input) {
  return new Promise((res, rej) => {
    const f = input.files && input.files[0]; if (!f) return res('');
    const r = new FileReader(); r.onerror = rej; r.onload = () => { const im = new Image(); im.onload = () => { const s = Math.min(1, 720 / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.7)); }; im.onerror = () => res(''); im.src = r.result; }; r.readAsDataURL(f);
  });
}

/* ---------- Référentiel générique (CRUD) ---------- */
function crud(cfg) {
  // cfg: {t, title, sub, fields, cols, prefix, detail(o)->html, canDelete(o)}
  const main = $('main'); let q = '';
  const editable = can(cfg.mod) && (!cfg.editRoles || cfg.editRoles.includes(CU.role) || CU.role === 'admin');
  const draw = () => {
    const rows = D[cfg.t].filter(o => !q || JSON.stringify(o).toLowerCase().includes(q.toLowerCase())).sort(by(cfg.sort || 'code')).map(o => ({ ...o, _id: o.id }));
    $('#crudList').innerHTML = table(cfg.cols, rows, { click: true, empty: 'Aucun enregistrement.' });
    $$('#crudList [data-row]').forEach(tr => tr.onclick = () => detail(find(cfg.t, tr.dataset.row)));
  };
  main.innerHTML = head(cfg.title, cfg.sub, (cfg.tools || []).map(([id, l, i]) => `<button class="btn" id="${id}">${ic(i)}${esc(l)}</button>`).join('') + (editable ? `<button class="btn p" id="crudNew">${ic('plus')}Ajouter</button>` : '')) +
    `<div class="card"><div class="row" style="margin-bottom:10px"><input id="crudQ" placeholder="Rechercher…" style="max-width:340px" aria-label="Rechercher"><span class="mut sm right">${D[cfg.t].length} enregistrement(s)</span></div><div id="crudList"></div></div>`;
  $('#crudQ').oninput = e => { q = e.target.value; draw(); };
  (cfg.tools || []).forEach(([id, , , fn]) => { $('#' + id).onclick = () => fn(D[cfg.t].filter(o => !q || JSON.stringify(o).toLowerCase().includes(q.toLowerCase())).sort(by(cfg.sort || 'code'))); });
  if (editable) $('#crudNew').onclick = () => form(null);
  draw();
  function detail(o) {
    openModal(cfg.name(o), (cfg.detail ? cfg.detail(o) : '') + `<div class="foot"><button class="btn" data-x="close">Fermer</button>${editable && (!cfg.canDelete || cfg.canDelete(o) === true) ? `<button class="btn d" id="crudDel">Supprimer</button>` : ''}${editable ? `<button class="btn p" id="crudEdit">${ic('edit')}Modifier</button>` : ''}</div>`, true);
    if (editable) {
      $('#crudEdit').onclick = () => form(o);
      const del = $('#crudDel'); if (del) del.onclick = async () => { if (await ask(`Supprimer définitivement « ${cfg.name(o)} » ?`, { danger: true, ok: 'Supprimer' })) { await run(async () => { await S.del(cfg.t, o.id); await log(cfg.title, 'Suppression', cfg.name(o)); }, 'Supprimé.'); closeModal(); draw(); } };
    }
  }
  function form(o) {
    const v = o || {};
    if (!o && cfg.prefix) v.code = cfg.prefix + pad(D[cfg.t].length + 1, 3);
    openModal(o ? 'Modifier — ' + cfg.name(o) : 'Nouvel enregistrement — ' + cfg.title, `<form id="crudF"><div class="f">${cfg.fields.map(f => field(f, v[f.k])).join('')}</div><div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Enregistrer</button></div></form>`, true);
    if (cfg.onForm) cfg.onForm($('#crudF'), o);
    $('#crudF').onsubmit = async e => {
      e.preventDefault(); const x = { ...(o ? clone(o) : {}), ...readForm($('#crudF')) };
      if (cfg.check) { const err = cfg.check(x, o); if (err) return toast(err, 'e'); }
      const dup = cfg.unique && D[cfg.t].find(y => y.id !== x.id && String(y[cfg.unique]).toLowerCase() === String(x[cfg.unique]).toLowerCase());
      if (dup) return toast(`Le ${cfg.unique} « ${x[cfg.unique]} » existe déjà.`, 'e');
      if (cfg.before) cfg.before(x);
      const ok = await run(async () => { await S.put(cfg.t, x); await log(cfg.title, o ? 'Modification' : 'Création', cfg.name(x)); }, 'Enregistré.');
      if (ok) { closeModal(); draw(); }
    };
  }
}

/* ---------- Graphiques SVG (sans bibliothèque) ---------- */
const PAL = ['#1d4e89', '#f28c28', '#2a9d8f', '#8e5bd1', '#d64545', '#7a8ca3', '#e9c46a', '#4f7cac'];
function lineChart(el, labels, series) {
  const draw = () => {
    const W = el.clientWidth || 600, H = 240, L = 44, R = 10, T = 10, B = 28; const max = Math.max(1, ...series.flatMap(s => s.v));
    const x = i => L + (labels.length < 2 ? 0 : i * (W - L - R) / (labels.length - 1)), y = v => T + (H - T - B) * (1 - v / max);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe">`;
    for (let k = 0; k <= 4; k++) { const v = max * k / 4, yy = y(v); s += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="currentColor" opacity=".12"/><text x="${L - 6}" y="${yy + 4}" text-anchor="end">${esc(num(Math.round(v)))}</text>`; }
    const step = Math.ceil(labels.length / Math.max(2, Math.floor((W - L) / 64)));
    labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(l)}</text>`; });
    series.forEach((se, j) => { s += `<polyline fill="none" stroke="${PAL[j]}" stroke-width="2.2" points="${se.v.map((v, i) => x(i) + ',' + y(v)).join(' ')}"/>`; se.v.forEach((v, i) => { if (v) s += `<circle cx="${x(i)}" cy="${y(v)}" r="2.6" fill="${PAL[j]}"><title>${esc(se.n + ' ' + labels[i] + ' : ' + num(v))}</title></circle>`; }); });
    el.innerHTML = s + '</svg>' + `<div class="legend">${series.map((se, j) => `<span><i style="background:${PAL[j]}"></i>${esc(se.n)}</span>`).join('')}</div>`;
  };
  draw(); const ro = new ResizeObserver(draw); ro.observe(el);
}
function barChart(el, items, fmt = num) {
  const max = Math.max(1, ...items.map(i => i.v));
  el.innerHTML = items.length ? items.map((it, j) => `<div class="hbar"><span title="${esc(it.l)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(it.l)}</span><div><i style="width:${(it.v / max * 100).toFixed(1)}%;background:${it.c || PAL[0]}"></i></div><b>${esc(fmt(it.v))}</b></div>`).join('') : '<div class="empty">Aucune donnée.</div>';
}
function pieChart(el, items) {
  const tot = sum(items, i => i.v); if (!tot) { el.innerHTML = '<div class="empty">Aucune donnée.</div>'; return; }
  let a = -Math.PI / 2, s = '<svg viewBox="0 0 200 200" style="width:min(200px,100%);display:block;margin:auto" role="img" aria-label="Diagramme circulaire">';
  items.forEach((it, j) => { const f = it.v / tot, b = a + f * Math.PI * 2; if (f >= 0.9999) s += `<circle cx="100" cy="100" r="90" fill="${it.c || PAL[j]}"/>`; else s += `<path d="M100 100L${100 + 90 * Math.cos(a)} ${100 + 90 * Math.sin(a)}A90 90 0 ${f > .5 ? 1 : 0} 1 ${100 + 90 * Math.cos(b)} ${100 + 90 * Math.sin(b)}Z" fill="${it.c || PAL[j]}"><title>${esc(it.l + ' : ' + num(it.v))}</title></path>`; a = b; });
  s += '<circle cx="100" cy="100" r="48" fill="var(--card)"/></svg>';
  el.innerHTML = s + `<div class="legend" style="justify-content:center">${items.map((it, j) => `<span><i style="background:${it.c || PAL[j]}"></i>${esc(it.l)} (${esc(num(it.v))})</span>`).join('')}</div>`;
}
