/* ================= Photos et coordonnées des parties prenantes ================= */
// Cadre photo : la photo importée est recadrée en carré et réduite (320 px, JPEG) avant d’être enregistrée dans la fiche.
const PH_TAILLE = 320;
function photoField(k, val) {
  const n = esc(k);
  return `<div class="phf" style="grid-column:1/-1"><div class="phbox" data-phv="${n}">${val ? `<img src="${esc(val)}" alt="Photo actuelle">` : ic('camera')}</div>
    <div class="phtxt"><b>Photo</b><p class="mut sm">Importez une photo depuis l’ordinateur ou le téléphone (JPG, PNG). Elle est recadrée automatiquement.</p>
    <div class="row"><label class="btn sm phimp">${ic('camera')}Importer une photo<input type="file" accept="image/*" class="phIn" data-ph="${n}" aria-label="Importer une photo"></label><button type="button" class="btn sm" data-phdel="${n}"${val ? '' : ' hidden'}>${ic('trash')}Retirer</button></div></div>
    <input type="hidden" name="${n}" value="${esc(val || '')}"></div>`;
}
function photoReduire(file) {
  return new Promise((res, rej) => {
    if (!/^image\//.test(file.type)) return rej(new Error('Choisissez un fichier image (JPG, PNG…).'));
    if (file.size > 15e6) return rej(new Error('Image trop lourde (15 Mo maximum).'));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'); c.width = c.height = PH_TAILLE;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, PH_TAILLE, PH_TAILLE);
      g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, PH_TAILLE, PH_TAILLE); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82)); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Image illisible.')); };
    im.src = url;
  });
}
document.addEventListener('change', async e => {
  const inp = e.target.closest && e.target.closest('input.phIn'); if (!inp || !inp.files[0]) return;
  const f = inp.closest('form') || document, k = inp.dataset.ph;
  try { const d = await photoReduire(inp.files[0]);
    f.querySelector(`input[type=hidden][name="${k}"]`).value = d;
    f.querySelector(`[data-phv="${k}"]`).innerHTML = `<img src="${d}" alt="Nouvelle photo">`;
    const del = f.querySelector(`[data-phdel="${k}"]`); if (del) del.hidden = false;
    toast('Photo importée : enregistrez la fiche pour la conserver.');
  } catch (err) { toast(err.message, 'e'); }
  inp.value = '';
});
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-phdel]'); if (!b) return;
  const f = b.closest('form') || document, k = b.dataset.phdel;
  f.querySelector(`input[type=hidden][name="${k}"]`).value = ''; f.querySelector(`[data-phv="${k}"]`).innerHTML = ic('camera'); b.hidden = true;
});

// Avatar : la photo, sinon les initiales sur une couleur stable
const AV_COUL = ['#102A43', '#0B5CD1', '#1E7A4C', '#B4570C', '#6B3FA0', '#0F6E7A', '#9B2C3A'];
function avInit(nom) { return String(nom || '?').replace(/\(.*\)/, '').trim().split(/[\s-]+/).filter(Boolean).slice(0, 2).map(m => m[0]).join('').toUpperCase(); }
function avatar(o, nom, cls = '') {
  if (o && o.photo) return `<span class="av ${cls}"><img src="${esc(o.photo)}" alt=""></span>`;
  let h = 0; for (const c of String(nom)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return `<span class="av ${cls}" style="background:${AV_COUL[h % AV_COUL.length]}" aria-hidden="true" data-i="${esc(avInit(nom))}"></span>`;
}
const avNom = (o, nom) => `<span class="avn">${avatar(o, nom)}<span>${esc(nom)}</span></span>`;
// Liens d’appel, WhatsApp et courriel
function telLien(t) { const d = String(t || '').replace(/[^\d+]/g, ''); return d ? `tel:${d}` : ''; }
function waLien(t) { let d = String(t || '').replace(/\D/g, ''); if (d.length === 8) d = '253' + d; return d.length >= 8 ? `https://wa.me/${d}` : ''; }
function contactsBoutons(o) {
  const b = [];
  if (o.tel) b.push(`<a class="btn sm" href="${telLien(o.tel)}">${ic('phone')}Appeler</a>`, `<a class="btn sm" href="${waLien(o.tel)}" target="_blank" rel="noopener">${ic('chat')}WhatsApp</a>`);
  if (o.email) b.push(`<a class="btn sm" href="mailto:${esc(o.email)}">${ic('mail')}Écrire</a>`);
  return b.length ? `<div class="row ctb">${b.join('')}</div>` : '<p class="mut sm">Aucune coordonnée renseignée.</p>';
}
// En-tête de fiche : cadre photo + nom + coordonnées
function ficheTete(o, nom, sous) {
  return `<div class="ftete">${o.photo ? `<span class="phcadre"><img src="${esc(o.photo)}" alt="Photo de ${esc(nom)}"></span>` : `<span class="phcadre vide">${avatar(o, nom, 'xl')}</span>`}
    <div><h3>${esc(nom)}</h3>${sous ? `<p class="mut">${esc(sous)}</p>` : ''}
    <div class="ftc">${o.tel ? `<span>${ic('phone')}<a href="${telLien(o.tel)}">${esc(o.tel)}</a></span>` : ''}${o.tel2 ? `<span>${ic('phone')}<a href="${telLien(o.tel2)}">${esc(o.tel2)}</a></span>` : ''}${o.email ? `<span>${ic('mail')}<a href="mailto:${esc(o.email)}">${esc(o.email)}</a></span>` : ''}${o.adresse ? `<span>${ic('home')}${esc(o.adresse)}</span>` : ''}</div>
    ${contactsBoutons(o)}</div></div>`;
}

/* ================= Annuaire des parties prenantes (onglets) ================= */
const pnomA = p => `${p.prenom || ''} ${p.nom || ''}`.trim();
const ANN = [
  ['caristes', 'Caristes', 'lift'], ['manutentionnaires', 'Manutentionnaires', 'users'], ['transporteurs', 'Transporteurs', 'truck'],
  ['preparateurs', 'Préparateurs', 'clip'], ['receptionnaires', 'Réceptionnaires', 'inbox'], ['fournisseurs', 'Fournisseurs', 'factory'], ['clients', 'Clients', 'store']];
// Chaque entrée : { t: table source, o: fiche, nom, role, edit: modifiable par l’utilisateur connecté }
function annEditable(t) {
  if (t === 'users') return CU.role === 'admin';
  const R = { caristes: ['resp', 'formateur'], manutentionnaires: ['resp', 'formateur'], transporteurs: ['resp', 'formateur', 'exped'], fournisseurs: ['resp', 'formateur'], clients: ['resp', 'formateur'] };
  return CU.role === 'admin' || (can(t) && (R[t] || []).includes(CU.role));
}
function annListe(k) {
  const U = r => D.users.filter(u => u.role === r && u.actif !== false).map(u => ({ t: 'users', o: u, nom: u.nom, role: ROLES[u.role] + (u.groupe ? ' — ' + u.groupe : '') }));
  const M = f => D.manutentionnaires.filter(m => m.fonction === f).map(m => ({ t: 'manutentionnaires', o: m, nom: pnomA(m), role: (m.fonction || '') + (m.equipe ? ' — ' + m.equipe : '') }));
  switch (k) {
    case 'caristes': return D.caristes.map(c => ({ t: 'caristes', o: c, nom: pnomA(c), role: [c.autorisation, c.engin].filter(Boolean).join(' — ') }));
    case 'manutentionnaires': return D.manutentionnaires.map(m => ({ t: 'manutentionnaires', o: m, nom: pnomA(m), role: [m.fonction, m.equipe].filter(Boolean).join(' — ') }));
    case 'transporteurs': return D.transporteurs.filter(x => x.actif !== false).map(x => ({ t: 'transporteurs', o: x, nom: x.nom, role: [x.contact, chauffeurs(x.id).length ? chauffeurs(x.id).length + ' chauffeur(s)' : ''].filter(Boolean).join(' — ') || 'Transporteur' }));
    case 'preparateurs': return [...U('prep'), ...M('Préparateur de commandes')];
    case 'receptionnaires': return [...U('recep'), ...M('Réceptionnaire')];
    case 'fournisseurs': return D.fournisseurs.filter(x => x.actif !== false).map(x => ({ t: 'fournisseurs', o: x, nom: x.nom, role: x.contact ? 'Contact : ' + x.contact : 'Fournisseur' }));
    case 'clients': return D.clients.filter(x => x.actif !== false).map(x => ({ t: 'clients', o: x, nom: x.nom, role: x.contact ? 'Contact : ' + x.contact : 'Client' }));
  }
  return [];
}
VIEWS.annuaire = () => {
  const cur = ANN.some(a => a[0] === SUB.annuaire) ? SUB.annuaire : 'caristes'; let q = '';
  const main = $('main');
  main.innerHTML = head('Annuaire des parties prenantes', 'Photos et coordonnées des caristes, manutentionnaires, transporteurs, préparateurs, réceptionnaires, fournisseurs et clients. Appel, WhatsApp et courriel en un geste.')
    + `<div id="anT">${tabs(ANN.map(([k, l]) => [k, `${l} (${annListe(k).length})`]), cur)}</div>`
    + `<div class="card"><div class="row" style="margin-bottom:14px"><input id="anQ" placeholder="Rechercher un nom, un numéro…" style="max-width:360px" aria-label="Rechercher dans l’annuaire"><span class="mut sm right" id="anN"></span></div><div class="angrid" id="anL"></div></div>`;
  bindTabs($('#anT'), k => { SUB.annuaire = k; VIEWS.annuaire(); });
  const draw = () => {
    const L = annListe(cur).filter(e => !q || (e.nom + ' ' + e.role + ' ' + (e.o.tel || '') + ' ' + (e.o.email || '')).toLowerCase().includes(q)).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    $('#anN').textContent = L.length + ' fiche(s)';
    $('#anL').innerHTML = L.length ? L.map((e, i) => `<article class="ancard">
      <button type="button" class="anph" data-an="${i}" aria-label="Voir la fiche de ${esc(e.nom)}"><span aria-hidden="true">${e.o.photo ? `<img src="${esc(e.o.photo)}" alt="">` : avatar(e.o, e.nom, 'lg')}</span></button>
      <div class="anb"><b>${esc(e.nom)}</b><small class="mut">${esc(e.role || '')}</small>
        <div class="anc">${e.o.tel ? `<a href="${telLien(e.o.tel)}">${ic('phone')}${esc(e.o.tel)}</a>` : `<span class="mut">${ic('phone')}Téléphone non renseigné</span>`}${e.o.email ? `<a href="mailto:${esc(e.o.email)}">${ic('mail')}${esc(e.o.email)}</a>` : ''}</div>
        <div class="row">${e.o.tel ? `<a class="btn sm" href="${waLien(e.o.tel)}" target="_blank" rel="noopener" aria-label="WhatsApp ${esc(e.nom)}">${ic('chat')}WhatsApp</a>` : ''}${annEditable(e.t) ? `<button type="button" class="btn sm" data-ane="${i}">${ic('edit')}Photo et coordonnées</button>` : ''}</div></div></article>`).join('')
      : '<div class="empty">Aucune fiche dans cet onglet.</div>';
    $$('#anL [data-an]').forEach(b => b.onclick = () => annFiche(L[+b.dataset.an]));
    $$('#anL [data-ane]').forEach(b => b.onclick = () => annForm(L[+b.dataset.ane], draw));
  };
  $('#anQ').oninput = e => { q = e.target.value.toLowerCase().trim(); draw(); };
  draw();
};
function annFiche(e) {
  openModal(e.nom, ficheTete(e.o, e.nom, e.role) + `<div class="foot"><button class="btn" data-x="close">Fermer</button>${annEditable(e.t) ? `<button class="btn p" id="anEd">${ic('edit')}Modifier</button>` : ''}</div>`, true);
  if ($('#anEd')) $('#anEd').onclick = () => annForm(e, () => VIEWS.annuaire());
}
function annForm(e, apres) {
  const o = e.o, soc = ['transporteurs', 'fournisseurs', 'clients'].includes(e.t);
  const F = [{ k: 'photo', l: 'Photo', type: 'photo' }, { k: 'tel', l: 'Téléphone principal', ph: '+253 77 12 34 56' }, { k: 'tel2', l: 'Autre téléphone', ph: '+253 21 35 00 00' }, { k: 'email', l: 'Adresse électronique', type: 'email' }];
  if (soc) F.push({ k: 'contact', l: 'Personne de contact' }, { k: 'adresse', l: 'Adresse' });
  openModal('Photo et coordonnées — ' + e.nom, `<form id="anF"><div class="f">${F.map(f => field(f, o[f.k])).join('')}</div><div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Enregistrer</button></div></form>`, true);
  $('#anF').onsubmit = async ev => {
    ev.preventDefault(); const v = readForm($('#anF'));
    if (v.tel && !/^[+\d][\d\s.-]{5,}$/.test(v.tel)) return toast('Téléphone : chiffres, espaces et + uniquement.', 'e');
    const x = { ...clone(o), ...v };
    if (await run(async () => { await S.put(e.t, x); await log('Annuaire', 'Coordonnées mises à jour', e.nom); }, 'Coordonnées enregistrées.')) { closeModal(); apres && apres(); }
  };
}
