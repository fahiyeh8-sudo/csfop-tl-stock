'use strict';
/* ============ Horloge en temps réel (heure de Djibouti), durée de connexion, chronomètre ============ */
const TZ = 'Africa/Djibouti';
const HL = { t0: Date.now(), timer: null, chrono: { run: false, debut: 0, cumul: 0, tours: [] } };
const fmtH = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
const fmtJ = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, weekday: 'short', day: '2-digit', month: 'short' });
const fmtJL = new Intl.DateTimeFormat('fr-FR', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
function hmsDjib(d) { const p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false }).formatToParts(d).forEach(x => p[x.type] = +x.value); return [p.hour % 24, p.minute, p.second]; }
function duree(ms, cent) {
  const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, z = n => String(n).padStart(2, '0');
  return (h ? z(h) + ':' : '') + z(m) + ':' + z(s % 60) + (cent ? ',' + z(Math.floor(ms % 1000 / 10)) : '');
}
function dureeTxt(ms) { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ' h ' + m + ' min' : m ? m + ' min ' + (s % 60) + ' s' : (s % 60) + ' s'); }
function chronoMs() { const c = HL.chrono; return c.cumul + (c.run ? Date.now() - c.debut : 0); }
function periode(h) { return h < 5 ? 'Nuit' : h < 12 ? 'Matin' : h < 14 ? 'Midi' : h < 18 ? 'Après-midi' : 'Soir'; }
function horlogeHTML() { return `<div class="clock" id="clk" role="button" tabindex="0" title="Horloge, durée de connexion et chronomètre">${ic('clock')}<span><b id="clkT">--:--:--</b><small id="clkD"></small></span><i id="clkC" hidden></i></div>`; }
function demarrerHorloge() {
  HL.t0 = Date.now();
  const o = $('#clk'); if (o) { o.onclick = ouvrirHorloge; o.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrirHorloge(); } }; }
  clearInterval(HL.timer); tic(); HL.timer = setInterval(tic, 250);
}
let hlDernier = -1;
function tic() {
  const n = new Date(), sec = Math.floor(n / 1000);
  const c = $('#clkC'); if (c) { c.hidden = !HL.chrono.run; if (HL.chrono.run) c.textContent = duree(chronoMs()); }
  const cv = $('#hlChr'); if (cv) cv.textContent = duree(chronoMs(), true);
  if (sec === hlDernier) return; hlDernier = sec;
  const t = $('#clkT'); if (t) { t.textContent = fmtH.format(n); $('#clkD').textContent = fmtJ.format(n); }
  if ($('#hlBig')) majModal(n);
}
function majModal(n) {
  const [h, m, s] = hmsDjib(n);
  $('#hlBig').textContent = fmtH.format(n);
  $('#hlJour').textContent = fmtJL.format(n);
  $('#hlPer').textContent = periode(h);
  $('#hlSes').textContent = dureeTxt(Date.now() - HL.t0);
  const rot = (id, deg) => $(id).setAttribute('transform', `rotate(${deg} 100 100)`);
  rot('#aH', (h % 12) * 30 + m * .5); rot('#aM', m * 6 + s * .1); rot('#aS', s * 6);
}
function cadran() {
  let g = '';
  for (let i = 0; i < 60; i++) { const a = i * 6 * Math.PI / 180, l = i % 5 ? 6 : 12, r1 = 88, r2 = r1 - l; g += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + r2 * Math.sin(a)}" y2="${100 - r2 * Math.cos(a)}" stroke-width="${i % 5 ? 1 : 3}"/>`; }
  for (let i = 1; i <= 12; i++) { const a = i * 30 * Math.PI / 180; g += `<text x="${100 + 64 * Math.sin(a)}" y="${100 - 64 * Math.cos(a) + 5}">${i}</text>`; }
  return `<svg viewBox="0 0 200 200" class="cadran" role="img" aria-label="Horloge analogique"><circle cx="100" cy="100" r="96" class="fond"/><g class="grad">${g}</g>
  <line id="aH" x1="100" y1="112" x2="100" y2="58" class="ah"/><line id="aM" x1="100" y1="116" x2="100" y2="40" class="am"/><line id="aS" x1="100" y1="122" x2="100" y2="30" class="as"/><circle cx="100" cy="100" r="5" class="pt"/></svg>`;
}
function ouvrirHorloge() {
  openModal('Horloge — heure de Djibouti', `<div class="hl">
   <div class="hl1">${cadran()}<div><div class="big" id="hlBig"></div><div id="hlJour" class="jour"></div>
    <div class="hlinfo"><span class="tag" id="hlPer"></span><span class="tag">UTC+3 · Djibouti</span></div>
    <p class="mut">Connecté depuis <b id="hlSes"></b> — ${esc(CU ? CU.nom : '')}</p></div></div>
   <h3>Chronomètre</h3><p class="mut" style="margin-top:-6px">Mesurez la durée d’une réception, d’une préparation de commande ou d’un inventaire.</p>
   <div class="chr" id="hlChr">00:00,00</div>
   <div class="acts"><button class="btn p" id="hlGo"></button><button class="btn" id="hlTour">Tour</button><button class="btn" id="hlRaz">Remettre à zéro</button></div>
   <ol id="hlTours" class="tours"></ol></div>`);
  const c = HL.chrono;
  const maj = () => {
    $('#hlGo').textContent = c.run ? 'Pause' : (c.cumul ? 'Reprendre' : 'Démarrer');
    $('#hlTour').disabled = !c.run; $('#hlRaz').disabled = c.run || !c.cumul;
    $('#hlTours').innerHTML = c.tours.map((t, i) => `<li><span>Tour ${i + 1}</span><b>${duree(t - (c.tours[i - 1] || 0), true)}</b><small>total ${duree(t, true)}</small></li>`).reverse().join('');
  };
  $('#hlGo').onclick = () => { if (c.run) { c.cumul += Date.now() - c.debut; c.run = false; } else { c.debut = Date.now(); c.run = true; } maj(); tic(); };
  $('#hlTour').onclick = () => { c.tours.push(chronoMs()); maj(); };
  $('#hlRaz').onclick = () => { c.cumul = 0; c.tours = []; maj(); tic(); };
  maj(); hlDernier = -1; tic();
}
