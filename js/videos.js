'use strict';
/* ============ Vidéos pédagogiques : 10 capsules du circuit logistique ============ */
const VIDEOS = [
  ['Capsule_A_qui-commence-quel-document', 'A', 'Administrateur : qui commence, quel document\u00a0?', '4:56', 'L’administrateur prépare (paramètres, comptes, droits), puis chaque partie prenante et son document.'],
  ['Capsule_B_le-responsable-de-stock', 'B', 'Métier : le responsable de stock', '2:03', 'Alertes, analyse ABC, bon de commande, validation de l’inventaire.'],
  ['Capsule_C_l-agent-de-reception', 'C', 'Métier : l’agent de réception', '1:59', 'Reçoit le BC ; produit BR, fiche de contrôle et fiche de réserves.'],
  ['Capsule_D_le-cariste-et-le-manutentionnaire', 'D', 'Métier : le cariste et le manutentionnaire', '1:57', 'Sécurité, adressage, transfert, comptage d’inventaire.'],
  ['Capsule_E_le-preparateur', 'E', 'Métier : le préparateur', '1:35', 'Reçoit la commande client ; utilise le bon de préparation ; réserve le stock.'],
  ['Capsule_F_l-agent-d-expedition', 'F', 'Métier : l’agent d’expédition', '2:02', 'Contrôle, transporteur, bon de livraison ; tableau « je reçois, je produis, je transmets ».'],
  ['Capsule_0_le-circuit-logistique', 0, 'Le circuit logistique', '1:40', 'Les 6 étapes du circuit et le document de chaque étape.'],
  ['Capsule_1_demarrer-la-journee', 1, 'Démarrer la journée', '1:22', 'Connexion, profils, horloge et alertes.'],
  ['Capsule_2_piloter-et-commander', 2, 'Piloter et commander', '1:52', 'Stock physique, réservé, disponible ; bon de commande.'],
  ['Capsule_3_receptionner', 3, 'Réceptionner', '1:52', 'Contrôles, quantité acceptée, réserves, reliquat.'],
  ['Capsule_4_stocker', 4, 'Stocker', '1:36', 'Adressage, emplacements, transfert, sécurité.'],
  ['Capsule_5_preparer', 5, 'Préparer', '1:46', 'Bon de préparation, picking, réservation, productivité.'],
  ['Capsule_6_expedier', 6, 'Expédier', '1:29', 'Contrôle avant départ, transporteur, bon de livraison.'],
  ['Capsule_7_inventorier', 7, 'Inventorier', '1:43', 'Comptage à l’aveugle, écarts, taux de fiabilité.'],
  ['Capsule_8_apprendre-avec-l-application', 8, 'Apprendre avec l’application', '1:34', 'Missions en simulation, agent IA, évaluation.'],
  ['Capsule_9_synthese', 9, 'Synthèse', '0:49', 'Chaque étape : acteur, document, effet sur le stock.'],
  ['Formation_Jour_1', 'J1', 'Formation de formateurs, jour 1 : pratiquer le circuit complet', '11:33', 'Guide vidéo des 6 séquences du jour 1, montré geste par geste dans l’application.'],
  ['Formation_Jour_2', 'J2', 'Formation de formateurs, jour 2 : piloter et former', '10:02', 'Tableau de bord, comptes, missions, évaluation, cours et micro-enseignement, geste par geste.']
];
const VID_DIR = 'video/web/';
let vidCourante = 0, vidLancer = false;

VIEWS.videos = () => {
  $('main').innerHTML = head('Vidéos pédagogiques', 'Série de 16 capsules (≈ 30 min). Capsule A et capsules B à F : chaque métier, ses documents. Capsules 0 à 9 : le parcours complet qui suit un sac de riz basmati, de la commande à l’inventaire. Voix off et sous-titres en français. Chaque capsule se termine par une pause réflexion et un « À retenir ». Vidéos J1 et J2 : le guide complet de la formation de formateurs.') +
    `<div class="vidwrap"><div class="card vidplay"><video id="vidV" controls playsinline preload="metadata" poster="${VID_DIR}poster.jpg"></video>
      <div class="vidinfo"><div><b id="vidT"></b><p id="vidD"></p></div><div class="vidbtns"><button class="btn s" id="vidPrev">‹ Précédente</button><button class="btn s" id="vidNext">Suivante ›</button><button class="btn s" id="vidDl">${ic('download')} Télécharger</button></div></div></div>
      <div class="card vidlist">${VIDEOS.map(([f, n, t, d, r], i) => `<button class="viditem" data-i="${i}"><span class="vidn">${n}</span><span><b>${esc(t)}</b><small>${esc(r)}</small></span><span class="vidd">${d}</span></button>`).join('')}</div></div>
      <div class="card"><h3>Conseils pour le formateur</h3><ul><li>Lancez une capsule, puis arrêtez la vidéo sur l’écran <b>PAUSE RÉFLEXION</b> pour faire débattre le groupe.</li><li>Faites calculer les chiffres (262 sacs, 251 acceptés, 27 lignes/heure, écart −2) <b>avant</b> qu’ils ne s’affichent.</li><li>Après chaque capsule, faites réaliser l’opération dans le <b>mode simulation</b>.</li><li>Le script pédagogique complet (QCM, corrigés, grille d’évaluation) accompagne la série.</li></ul></div>`;
  const v = $('#vidV');
  const charger = (i, jouer) => {
    vidCourante = (i + VIDEOS.length) % VIDEOS.length;
    const [f, n, t, d, r] = VIDEOS[vidCourante];
    v.innerHTML = `<source src="${VID_DIR}${f}.mp4" type="video/mp4"><track kind="subtitles" srclang="fr" label="Français" src="${VID_DIR}${f}.vtt">`;
    v.dataset.blob = ''; v.load();
    $('#vidT').textContent = /^J/.test(n) ? t : `Capsule ${n} — ${t}`; $('#vidD').textContent = `${r} Durée : ${d}.`;
    $$('.viditem').forEach(b => b.classList.toggle('on', +b.dataset.i === vidCourante));
    if (jouer) v.play().catch(() => { });
  };
  // Si le serveur ne permet pas la lecture en continu, on charge le fichier entier puis on le lit.
  v.addEventListener('error', async () => {
    if (v.dataset.blob) return; v.dataset.blob = '1';
    try { const r = await fetch(`${VID_DIR}${VIDEOS[vidCourante][0]}.mp4`); if (!r.ok) throw new Error(r.status); v.src = URL.createObjectURL(await r.blob()); }
    catch (e) { toast('Lecture de la vidéo impossible pour le moment.', 'e'); }
  }, true);
  v.addEventListener('ended', () => { if (vidCourante < VIDEOS.length - 1) charger(vidCourante + 1, true); });
  $$('.viditem').forEach(b => b.onclick = () => charger(+b.dataset.i, true));
  $('#vidPrev').onclick = () => charger(vidCourante - 1, true);
  $('#vidNext').onclick = () => charger(vidCourante + 1, true);
  $('#vidDl').onclick = async () => {
    const b = $('#vidDl'), f = VIDEOS[vidCourante][0]; b.disabled = true;
    try { const r = await fetch(`${VID_DIR}${f}.mp4`); if (!r.ok) throw new Error(r.status); await saveFile(`CSFOP-TL_STOCK_${f}.mp4`, await r.blob()); }
    catch (e) { toast('Téléchargement impossible pour le moment.', 'e'); } finally { b.disabled = false; }
  };
  charger(vidCourante, vidLancer); vidLancer = false;
};
function ouvrirVideo(f) { const i = VIDEOS.findIndex(v => v[0] === f); if (i < 0) return; vidCourante = i; vidLancer = true; location.hash = 'videos'; }
