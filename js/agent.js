'use strict';
/* ============ Agent IA de suivi : observe chaque opération, la commente, guide et répond ============ */
const AG = { ev: [], chat: [], unread: 0, open: false, tab: 'suivi', alertKeys: null, busy: false, file: [], auto: true, cle: '' };
const AG_IGNORE = ['Connexion', 'Système'];
/* Étape suivante conseillée selon l'opération réalisée (règles locales, sans IA) */
const AG_SUITE = [
  [/Réception/, /Validation/, 'Rangez les marchandises reçues (module Stockage) et vérifiez l’étiquetage des emplacements.'],
  [/Réception/, /Enregistrement/, 'La réception est en attente : validez-la pour mettre le stock à jour.'],
  [/Réception/, /Refus/, 'Notez les réserves sur le bon du transporteur et informez le fournisseur.'],
  [/Préparation/, /Création commande/, 'Lancez la liste de préparation de cette commande.'],
  [/Préparation/, /Liste/, 'Prélevez les articles dans l’ordre des emplacements, puis validez la préparation.'],
  [/Préparation/, /Validation/, 'Passez à l’expédition : contrôle des colis, transporteur et bon de livraison.'],
  [/Expédition/, /./, 'Vérifiez les alertes de stock des articles expédiés et classez le bon de livraison signé.'],
  [/Inventaire/, /Lancement/, 'Saisissez les quantités comptées emplacement par emplacement.'],
  [/Inventaire/, /Validation/, 'Analysez les écarts et leur valeur, puis cherchez leurs causes.'],
  [/Stockage/, /Transfert/, 'Contrôlez que l’emplacement d’arrivée est bien étiqueté et accessible.'],
  [/Documents/, /Annulation/, 'Vérifiez que le stock et les documents liés sont cohérents après l’annulation.']
];
const agCle = () => 'agent_' + (CU ? CU.login : '') + '_' + MODE;
function agSave() { try { sessionStorage.setItem('csfop_' + agCle(), JSON.stringify({ ev: AG.ev.slice(-60), chat: AG.chat.slice(-20), auto: AG.auto })); } catch (e) { } }
function agLoad() { AG.ev = []; AG.chat = []; AG.auto = true; try { const o = JSON.parse(sessionStorage.getItem('csfop_' + agCle()) || 'null'); if (o) { AG.ev = o.ev || []; AG.chat = o.chat || []; AG.auto = o.auto !== false; } } catch (e) { } }
const agHeure = ts => new Date(ts).toLocaleTimeString('fr-FR', { timeZone: 'Africa/Djibouti', hour: '2-digit', minute: '2-digit' });
const agPage = () => { const r = location.hash.slice(1) || 'accueil'; return (MODMAP[r] || MODMAP.accueil || { t: r }).t; };
const agKeys = () => new Set(alertes().map(a => a.t + ' · ' + a.m));

/* Interception du journal : chaque opération enregistrée passe par l'agent */
const _logAgent = log;
log = async function (module, action, detail = '') {
  const r = await _logAgent(module, action, detail);
  try { agOperation(module, action, detail); } catch (e) { console.error(e); }
  return r;
};

function agOperation(module, action, detail) {
  if (!CU || AG_IGNORE.includes(module)) return;
  const now = Date.now(), prev = AG.ev.filter(e => e.k === 'op').pop();
  const e = { k: 'op', ts: now, module, action: String(action).trim(), detail: String(detail || '').slice(0, 300), page: agPage(), notes: [] };
  if (prev) e.ecart = now - prev.ts;
  if (HL.chrono.run || HL.chrono.cumul) e.chrono = duree(chronoMs());
  const k = agKeys(), avant = AG.alertKeys || k;
  [...k].filter(x => !avant.has(x)).forEach(x => e.notes.push({ c: 'w', t: 'Nouvelle alerte : ' + x }));
  [...avant].filter(x => !k.has(x)).forEach(x => e.notes.push({ c: 'ok', t: 'Alerte résolue : ' + x }));
  AG.alertKeys = k;
  const s = AG_SUITE.find(([m, a]) => m.test(module) && a.test(e.action)); if (s) e.notes.push({ c: 'i', t: 'Étape suivante : ' + s[2] });
  AG.ev.push(e); if (!AG.open || AG.tab !== 'suivi') AG.unread++;
  agSave(); agMaj();
  if (AG.auto && SAMPLE) { AG.file.push(e); agCommenter(); }
}

/* Commentaire IA court après chaque opération (une demande à la fois) */
async function agCommenter() {
  if (AG.busy || !AG.file.length) return;
  const e = AG.file.pop(); AG.file = []; AG.busy = true; e.ia = '…'; agMaj();
  const prompt = `Tu es l'agent de suivi des opérations de CSFOP-TL STOCK, logiciel d'entrepôt pédagogique du CSFOP-TL (Djibouti, BAC PRO Logistique).
Utilisateur : ${CU.nom}, profil ${ROLES[CU.role]}. Données : ${MODE === 's' ? 'simulation pédagogique' : 'entrepôt réel'}.
Opération qui vient d'être faite : ${e.module} — ${e.action}${e.detail ? ' (' + e.detail + ')' : ''}${e.chrono ? `. Chronomètre : ${e.chrono}` : ''}${e.ecart ? `. Délai depuis l'opération précédente : ${dureeTxt(e.ecart)}` : ''}.
Constats automatiques : ${e.notes.map(n => n.t).join(' ; ') || 'aucun'}.
Opérations précédentes de la séance : ${agResume(8)}
Alertes en cours : ${alertes().slice(0, 8).map(a => a.t + ' ' + a.m).join(' ; ') || 'aucune'}.
En français, sans emoji, sans titre, 2 phrases maximum (45 mots) : valide ou corrige l'opération du point de vue des bonnes pratiques logistiques et dis ce qu'il faut surveiller. ${CU.role === 'apprenant' ? 'Tutoie l’apprenant et pose-lui une courte question de réflexion.' : ''}`;
  try { const r = await SAMPLE(prompt, { modelTier: 'default', onText: ({ text }) => { e.ia = text; agMaj(); } }); e.ia = (r.text || e.ia || '').trim(); }
  catch (er) { e.ia = ''; if (er && er.code === 'rate_limited') { AG.auto = false; e.notes.push({ c: 'w', t: 'Commentaires IA suspendus : trop de demandes. Réactivez-les plus tard.' }); } }
  AG.busy = false; agSave(); agMaj(); if (AG.file.length) agCommenter();
}
function agResume(n) { return AG.ev.filter(e => e.k === 'op').slice(-n).map(e => `[${agHeure(e.ts)}] ${e.module} — ${e.action}${e.detail ? ' (' + e.detail.slice(0, 80) + ')' : ''}`).join(' ; ') || 'aucune'; }

/* Questions libres à l'agent */
async function agDemander(q) {
  q = String(q || '').trim(); if (!q || AG.busy) return;
  if (!SAMPLE) { toast("L'assistant IA n'est pas disponible dans cette vue : le suivi des opérations fonctionne, mais pas les réponses de l'IA.", 'w'); return; }
  AG.chat.push({ r: 'u', t: q }); const rep = { r: 'a', t: '' }; AG.chat.push(rep); AG.busy = true; agMaj();
  const hist = AG.chat.slice(-9, -2).map(m => (m.r === 'u' ? 'Utilisateur : ' : 'Agent : ') + m.t).join('\n');
  const prompt = `Tu es l'agent IA de suivi des opérations de CSFOP-TL STOCK (entrepôt pédagogique du CSFOP-TL, Balbala, Djibouti ; formation BAC PRO Logistique). Tu suis en direct ce que fait l'utilisateur et tu l'aides à travailler juste.
Utilisateur : ${CU.nom}, profil ${ROLES[CU.role]}. Données : ${MODE === 's' ? 'simulation pédagogique' : 'entrepôt réel'}. Page ouverte : ${agPage()}. Heure de Djibouti : ${fmtH.format(new Date())}, ${fmtJL.format(new Date())}. Connecté depuis ${dureeTxt(Date.now() - HL.t0)}.${HL.chrono.cumul || HL.chrono.run ? ' Chronomètre : ' + duree(chronoMs()) + (HL.chrono.tours.length ? `, tours : ${HL.chrono.tours.map((t, i) => duree(t - (HL.chrono.tours[i - 1] || 0))).join(', ')}` : '') + '.' : ''}
Opérations de la séance (de la plus ancienne à la plus récente) :
${AG.ev.filter(e => e.k === 'op').slice(-25).map(e => `- ${agHeure(e.ts)} ${e.module} — ${e.action}${e.detail ? ' (' + e.detail.slice(0, 120) + ')' : ''}${e.notes.length ? ' | constats : ' + e.notes.map(n => n.t).join(' ; ') : ''}`).join('\n') || 'aucune pour le moment'}
Alertes en cours : ${alertes().map(a => a.t + ' : ' + a.m).join(' ; ') || 'aucune'}.
${contexteEntrepot()}
${hist ? 'Échanges précédents :\n' + hist + '\n' : ''}Question : ${q}
Réponds en français, en Markdown simple, sans emoji, 180 mots maximum. Appuie-toi sur les opérations et les chiffres ci-dessus, cite les numéros de documents et les codes articles. Si une donnée manque, dis-le.${CU.role === 'apprenant' ? ' L’utilisateur est un apprenant : guide-le par étapes sans faire le travail à sa place.' : ''}`;
  try { const r = await SAMPLE(prompt, { modelTier: 'default', onText: ({ text }) => { rep.t = text; agMaj(); } }); rep.t = r.text || rep.t; }
  catch (e) { iaErreur(e); rep.t = rep.t || '_Pas de réponse obtenue._'; }
  AG.busy = false; agSave(); agMaj();
}

/* ---------- Interface ---------- */
const AG_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 17h5M2 13v3M22 13v3"/></svg>';
function agentInit() {
  agLoad(); AG.alertKeys = agKeys(); AG.unread = 0; AG.open = false;
  const f = document.createElement('button'); f.id = 'agFab'; f.className = 'agfab'; f.title = 'Agent IA de suivi des opérations'; f.setAttribute('aria-label', 'Agent IA : ouvrir le suivi des opérations');
  f.innerHTML = `${AG_ICON}<span>Agent IA</span><i id="agN" hidden></i>`; f.onclick = () => agOuvrir(!AG.open);
  const p = document.createElement('section'); p.id = 'agPanel'; p.className = 'agpanel'; p.setAttribute('aria-label', 'Agent IA de suivi'); p.hidden = true;
  p.innerHTML = `<header><div class="agt">${AG_ICON}<div><b>Agent IA de suivi</b><small id="agEtat"></small></div></div><button class="btn s" id="agX" aria-label="Fermer">${ic('x')}</button></header>
   <nav class="agtabs"><button data-t="suivi">Suivi des opérations</button><button data-t="chat">Discuter</button></nav>
   <div class="agbody" id="agBody" tabindex="0" role="log" aria-label="Fil de l’agent IA"></div><footer id="agFoot"></footer>`;
  $('#root').append(f, p);
  $('#agX').onclick = () => agOuvrir(false);
  $$('#agPanel .agtabs button').forEach(b => b.onclick = () => { AG.tab = b.dataset.t; if (AG.tab === 'suivi') AG.unread = 0; agMaj(true); });
  agMaj(true);
}
function agOuvrir(on) { AG.open = on; if (on && AG.tab === 'suivi') AG.unread = 0; $('#agPanel').hidden = !on; $('#agFab').classList.toggle('on', on); agMaj(true); if (on && AG.tab === 'chat') setTimeout(() => $('#agQ') && $('#agQ').focus(), 50); }
let agTabRendu = '';
function agMaj(force) {
  const n = $('#agN'); if (!n) return;
  n.hidden = !AG.unread; n.textContent = ''; n.dataset.n = AG.unread; const fb = $('#agFab'); if (fb) fb.setAttribute('aria-label', 'Agent IA : ouvrir le suivi des opérations' + (AG.unread ? ` (${AG.unread} nouvelle${AG.unread > 1 ? 's' : ''})` : ''));
  if (!AG.open) return;
  $('#agEtat').textContent = (SAMPLE ? (AG.busy ? 'Analyse en cours…' : 'Actif — page : ' + agPage()) : 'Suivi local (IA indisponible dans cette vue)');
  $$('#agPanel .agtabs button').forEach(b => b.classList.toggle('on', b.dataset.t === AG.tab));
  const body = $('#agBody'), bas = body.scrollHeight - body.scrollTop - body.clientHeight < 40;
  if (AG.tab === 'suivi') {
    const ops = AG.ev.filter(e => e.k === 'op');
    body.innerHTML = ops.length ? ops.map(e => `<article class="agev"><div class="agh"><b>${esc(e.module)}</b><span>${agHeure(e.ts)}</span></div><div>${esc(e.action)}${e.detail ? ` <small class="mut">${esc(e.detail.slice(0, 140))}</small>` : ''}</div>
      ${e.ecart || e.chrono ? `<div class="agmeta">${e.ecart ? '⏱ ' + dureeTxt(e.ecart) + ' après l’opération précédente' : ''}${e.chrono ? (e.ecart ? ' · ' : '') + 'chronomètre ' + e.chrono : ''}</div>` : ''}
      ${e.notes.map(x => `<div class="agnote ${x.c}">${esc(x.t)}</div>`).join('')}
      ${e.ia ? `<div class="agia">${AG_ICON}<div>${e.ia === '…' ? '<span class="mut">L’agent analyse l’opération…</span>' : mdHTML(e.ia)}</div></div>` : ''}</article>`).join('')
      : `<div class="agvide">${AG_ICON}<p><b>L’agent suit vos opérations.</b></p><p class="mut">Chaque réception, rangement, préparation, expédition ou inventaire que vous enregistrez apparaîtra ici, avec les alertes qu’il déclenche, l’étape suivante conseillée${SAMPLE ? ' et un commentaire de l’IA' : ''}.</p></div>`;
    $('#agFoot').innerHTML = `<label class="agauto"><input type="checkbox" id="agAuto" ${AG.auto ? 'checked' : ''} ${SAMPLE ? '' : 'disabled'}> Commentaire IA après chaque opération</label><button class="btn s" id="agBilan">Bilan de la séance</button>`;
    $('#agAuto').onchange = e => { AG.auto = e.target.checked; agSave(); };
    $('#agBilan').onclick = () => { AG.tab = 'chat'; agMaj(true); agDemander('Fais le bilan de ma séance : opérations réalisées, durées, points forts, erreurs ou oublis éventuels, et ce qu’il reste à faire.'); };
  } else {
    body.innerHTML = (AG.chat.length ? AG.chat.map(m => `<div class="agm ${m.r}">${m.r === 'u' ? esc(m.t) : (m.t ? mdHTML(m.t) : '<span class="mut">L’agent réfléchit…</span>')}</div>`).join('')
      : `<div class="agvide">${AG_ICON}<p><b>Posez une question à l’agent.</b></p><p class="mut">Il connaît vos opérations de la séance, les alertes, le stock et la page ouverte.</p></div>`)
      + `<div class="agsug">${['Quelle est la prochaine étape ?', 'Ai-je fait des erreurs ?', 'Que dois-je surveiller aujourd’hui ?', 'Explique-moi cette page'].map(s => `<button class="btn s" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
    $$('#agBody [data-q]').forEach(b => b.onclick = () => agDemander(b.dataset.q));
    if (force || !$('#agQ')) {
      $('#agFoot').innerHTML = `<form id="agF" class="agf"><input id="agQ" placeholder="${SAMPLE ? 'Votre question à l’agent…' : 'IA indisponible dans cette vue'}" autocomplete="off" ${SAMPLE ? '' : 'disabled'}><button class="btn p" ${SAMPLE ? '' : 'disabled'}>Envoyer</button></form>`;
      $('#agF').onsubmit = e => { e.preventDefault(); const v = $('#agQ').value; $('#agQ').value = ''; agDemander(v); };
    }
  }
  if (force || bas) body.scrollTop = body.scrollHeight;
}
window.addEventListener('hashchange', () => agMaj());
