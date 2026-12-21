'use strict';
/* ============ Données de démonstration (fictives) ============ */
const DEMO_PWD = 'csfop2026';
const DEMO_USERS = [
  ['admin', 'Administrateur', 'Administrateur CSFOP-TL', 'admin'], ['resp', 'Hassan', 'Hassan Omar Robleh', 'resp'], ['reception', 'Amina', 'Amina Ali Farah', 'recep'],
  ['preparateur', 'Ibrahim', 'Ibrahim Moussa Waberi', 'prep'], ['expedition', 'Fatouma', 'Fatouma Djama Aden', 'exped'], ['cariste', 'Moussa', 'Moussa Ahmed Guelleh', 'cariste'],
  ['manut', 'Saïd', 'Saïd Elmi Bouh', 'manut'], ['formateur', 'Abdourahman', 'Abdourahman Houssein Ali', 'formateur'],
  ['apprenant1', 'Nasra', 'Nasra Ismaël Dirieh', 'apprenant', '1re BAC PRO Logistique A'], ['apprenant2', 'Omar', 'Omar Daoud Kamil', 'apprenant', '1re BAC PRO Logistique A'], ['apprenant3', 'Hodan', 'Hodan Youssouf Mohamed', 'apprenant', 'Tle BAC PRO Logistique']
];
/* Apprenants de démonstration des classes CAP, CFP et TIOD (non affichés sur l'écran de connexion) */
const DEMO_CLASSES_USERS = [
  ['mag1a', 'Hibo', 'Hibo Abdillahi Omar', 'apprenant', '1re année CAP Magasinier'], ['mag1b', 'Daher', 'Daher Hassan Ali', 'apprenant', '1re année CAP Magasinier'],
  ['mag2a', 'Kadra', 'Kadra Mohamed Farah', 'apprenant', '2e année CAP Magasinier'], ['mag2b', 'Abdi', 'Abdi Moussa Robleh', 'apprenant', '2e année CAP Magasinier'],
  ['cro1a', 'Ayan', 'Ayan Houmed Ahmed', 'apprenant', '1re année CAP CRO'], ['cro1b', 'Liban', 'Liban Osman Djama', 'apprenant', '1re année CAP CRO'],
  ['cro2a', 'Roda', 'Roda Ismaël Aden', 'apprenant', '2e année CAP CRO'], ['cro2b', 'Yacin', 'Yacin Elmi Guedi', 'apprenant', '2e année CAP CRO'],
  ['cfp1', 'Mahamoud', 'Mahamoud Ali Bouh', 'apprenant', 'CFP Cariste'], ['cfp2', 'Asma', 'Asma Daoud Waïs', 'apprenant', 'CFP Cariste'],
  ['tiod2a', 'Samira', 'Samira Ahmed Hersi', 'apprenant', '2nde TIOD'], ['tiod2b', 'Bilal', 'Bilal Omar Dabar', 'apprenant', '2nde TIOD'],
  ['tiod1a', 'Nimo', 'Nimo Hassan Egueh', 'apprenant', '1re TIOD'], ['tiod1b', 'Idriss', 'Idriss Mohamed Bouh', 'apprenant', '1re TIOD'],
  ['tiodta', 'Fardoussa', 'Fardoussa Ali Kamil', 'apprenant', 'Tle TIOD'], ['tiodtb', 'Zakaria', 'Zakaria Abdi Ismaël', 'apprenant', 'Tle TIOD']
];
async function seedClasseUsers(deja = []) {
  const out = [];
  for (const [i, [login, prenom, nom, role, groupe]] of DEMO_CLASSES_USERS.entries()) if (!deja.includes(login)) out.push(await makeUser({ id: 'u_' + login, login, prenom, nom, role, groupe, tel: '+253 77 ' + (60 + i) + ' ' + String(20 + 3 * i).padStart(2, '0') + ' ' + String(40 + 2 * i).padStart(2, '0') }, DEMO_PWD));
  return out;
}
/* Démonstration déjà installée dans ce navigateur : ajouter les apprenants des nouvelles classes s'ils manquent */
async function completerDemoClasses() {
  if (!PUBLIC_DEMO || !D.users.some(u => u.id === 'u_apprenant1')) return;
  const L = await seedClasseUsers(D.users.map(u => u.login));
  for (const u of L) await S.put('users', u);
}
async function seedUsers() {
  const out = [];
  for (const [i, [login, prenom, nom, role, groupe]] of DEMO_USERS.entries()) out.push(await makeUser({ id: 'u_' + login, login, prenom, nom, role, groupe: groupe || '', tel: '+253 77 ' + (80 + i) + ' ' + String(13 + 7 * i).padStart(2, '0') + ' ' + String(21 + 5 * i).padStart(2, '0') }, DEMO_PWD));
  out.push(...await seedClasseUsers(out.map(u => u.login)));
  return out;
}
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ean(n) { const d = String(n).padStart(12, '0').slice(0, 12); let s = 0; [...d].forEach((c, i) => s += (+c) * (i % 2 ? 3 : 1)); return d + ((10 - s % 10) % 10); }

async function seedDemo(m, onProg) {
  const prevMode = MODE, prevCU = CU, R = rng(m === 'r' ? 2026 : 777);
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[Math.floor(R() * a.length)];
  MODE = m; T_MODE.forEach(t => D[t] = []); S.batch = [];
  const U = {}; DEMO_USERS.forEach(([login, prenom, nom, role]) => U[login] = { id: 'u_' + login, login, prenom, nom, role });
  CU = U.admin;
  const base = today();
  const at = (d, h, mi) => { const [y, mo, da] = addDays(base, d).split('-').map(Number); CLOCK = new Date(y, mo - 1, da, h, mi ?? ri(0, 55)).getTime(); };
  try {
    at(-46, 8);
    await S.put('config', { ...DEFAULT_CONFIG });
    // Emplacements
    const E = {};
    const mk = async (cle, zone, type, cap, description = '') => { const e = { zone, type, capacite: cap, description, ...adrParts(cle, { type }) }; e.zone = zone; e.code = adresse(e); e.id = 'e_' + e.code.replace(/[^A-Z0-9]/gi, ''); E[cle] = e.id; await S.put('emplacements', e); };
    await mk('QR-01', 'Réception', 'Quai', 400, 'Quai de déchargement n°1'); await mk('QR-02', 'Réception', 'Quai', 400, 'Quai de déchargement n°2');
    for (const a of ['A', 'B']) for (let i = 1; i <= 6; i++) await mk(`${a}${pad(i)}`, 'Stockage', 'Rack à palettes', 300, `Rack allée ${a}, travée ${Math.ceil(i / 2)}, niveau ${(i - 1) % 2 + 1}`);
    for (let i = 1; i <= 4; i++) await mk(`C${pad(i)}`, 'Stockage', 'Stockage au sol', 500, `Stockage de masse au sol, allée C, case ${i}`);
    for (let i = 1; i <= 4; i++) await mk(`P${pad(i)}`, 'Préparation', 'Étagère', 150, `Picking, étagère P, niveau ${Math.ceil(i / 2)}`);
    await mk('QE-01', 'Expédition', 'Quai', 400, "Quai d'expédition n°1"); await mk('QE-02', 'Expédition', 'Quai', 400, "Quai d'expédition n°2");
    // Fournisseurs, clients, transporteurs (entreprises fictives)
    const F = [['F001', 'Comptoir Commercial de la Corne', 'Rue de Rome, Djibouti-ville', '+253 21 35 41 10', 'commandes@ccc-corne.dj', 'M. Ahmed Ibrahim'], ['F002', 'Bab-el-Mandeb Import SARL', 'Zone franche, Djibouti', '+253 21 32 08 77', 'ventes@bem-import.dj', 'Mme Roukia Hassan'], ['F003', 'Tadjourah Fournitures Bureau', 'Avenue 13, Djibouti-ville', '+253 21 35 66 02', 'contact@tfb.dj', 'M. Idriss Farah'], ['F004', 'Red Sea Équipements Industriels', 'PK12, route d’Arta', '+253 21 34 90 15', 'pro@rsei.dj', 'M. Kadar Ali'], ['F005', 'Ethio-Djib Agro Trading', 'Boulevard de la République', '+253 21 33 12 48', 'agro@edat.dj', 'Mme Saada Omar']];
    for (const [code, nom, adresse, tel, email, contact] of F) await S.put('fournisseurs', { id: 'f_' + code, code, nom, adresse, tel, email, contact });
    const C = [['C001', 'Supérette Al-Nour Balbala', 'Balbala, Cité Hodan', '+253 77 81 22 14', 'M. Mahdi Abdi'], ['C002', 'Restaurant Le Golfe', 'Plateau du Serpent, Djibouti', '+253 77 60 45 90', 'Mme Fozia Ali'], ['C003', 'BTP Horizon Djibouti', 'Zone industrielle, PK10', '+253 21 34 55 70', 'M. Yacin Hassan'], ['C004', 'Atelier Mécanique du PK12', 'PK12, Balbala', '+253 77 15 30 61', 'M. Robleh Daher'], ['C005', 'Clinique Les Palmiers (magasin)', 'Quartier 7, Djibouti', '+253 21 35 77 19', 'Mme Halima Said'], ['C006', 'Magasin pédagogique CSFOP-TL', 'Balbala', '+253 21 00 00 01', 'Service intendance']];
    for (const [code, nom, adresse, tel, contact] of C) await S.put('clients', { id: 'c_' + code, code, nom, adresse, tel, contact });
    const T = [['T001', 'Trans-Horn Logistique', '+253 21 34 11 80', 'DJ-4521-A — Porteur 19 t\nDJ-7810-B — Semi-remorque 38 t', 'Abdourahman Ali\nIdriss Youssouf'], ['T002', 'Djibouti Express Fret', '+253 77 40 18 63', 'DJ-2207-C — Fourgon 3,5 t\nDJ-3391-C — Porteur 12 t', 'Mohamed Omar\nAhmed Daher'], ['T003', 'Ali-Sabieh Transports', '+253 77 29 54 31', 'DJ-5602-D — Porteur 19 t', 'Hodan Ibrahim\nDjama Waïss']];
    for (const [code, nom, tel, vehicules, chauffeurs] of T) await S.put('transporteurs', { id: 't_' + code, code, nom, tel, vehicules, chauffeurs, adresse: 'Djibouti' });
    const CAR = [['CAR-01', 'Ahmed Guelleh', 'Moussa', 'CACES R489 cat. 3', 'Chariot frontal'], ['CAR-02', 'Robleh', 'Kadra', 'CACES R489 cat. 1B', 'Gerbeur'], ['CAR-03', 'Elmi', 'Saïd', 'CACES R489 cat. 5', 'Chariot à mât rétractable']];
    for (const [code, nom, prenom, autorisation, engin] of CAR) await S.put('caristes', { id: 'k_' + code, code, nom, prenom, autorisation, engin, tel: '+253 77 ' + (40 + +code.slice(-2)) + ' ' + (12 + 7 * +code.slice(-2)) + ' ' + (30 + 3 * +code.slice(-2)), validite: addDays(base, ri(200, 900)) });
    const MAN = [['MAN-01', 'Waberi', 'Ibrahim', 'Préparateur de commandes', 'Équipe du matin'], ['MAN-02', 'Hassan', 'Deka', 'Magasinier', 'Équipe du matin'], ['MAN-03', 'Bouh', 'Saïd', 'Emballeur', "Équipe de l'après-midi"], ['MAN-04', 'Abdi', 'Zahra', 'Réceptionnaire', 'Équipe de journée']];
    for (const [code, nom, prenom, fonction, equipe] of MAN) await S.put('manutentionnaires', { id: 'm_' + code, code, nom, prenom, fonction, equipe, tel: '+253 77 ' + (60 + +code.slice(-2)) + ' ' + (20 + 9 * +code.slice(-2)) + ' ' + (11 + 4 * +code.slice(-2)) });
    const caristes = CAR.map(c => `${c[2]} ${c[1]}`), preps = ['Ibrahim Waberi (préparateur de commandes)', 'Deka Hassan (magasinier)', 'Saïd Bouh (emballeur)'];
    // Articles
    const A = [['Riz basmati sac 25 kg', 'Alimentaire', 'sac', 4500, 40, 300, 'F005', 'C01'], ['Huile végétale bidon 5 L', 'Alimentaire', 'bidon', 3200, 30, 240, 'F005', 'A01'], ['Sucre en poudre sac 50 kg', 'Alimentaire', 'sac', 9800, 20, 160, 'F005', 'C02'], ['Farine de blé sac 50 kg', 'Alimentaire', 'sac', 7600, 20, 160, 'F005', 'C03'],
      ['Eau minérale pack 6 x 1,5 L', 'Boissons', 'pack', 900, 60, 400, 'F001', 'A02'], ['Jus de mangue carton 12 x 1 L', 'Boissons', 'carton', 5400, 15, 120, 'F001', 'A03'], ['Savon de Marseille carton 48 pièces', 'Hygiène', 'carton', 6200, 10, 80, 'F002', 'A04'], ['Gel hydroalcoolique 500 ml carton 12', 'Hygiène', 'carton', 4800, 10, 80, 'F002', 'A05'],
      ['Ramette papier A4 80 g', 'Fournitures de bureau', 'ramette', 850, 50, 300, 'F003', 'B01'], ['Classeur à levier dos 80 mm', 'Fournitures de bureau', 'pièce', 450, 30, 200, 'F003', 'B02'], ['Filtre à huile moteur poids lourd', 'Pièces détachées', 'pièce', 3500, 12, 80, 'F004', 'B03'], ['Batterie 12 V 100 Ah', 'Pièces détachées', 'pièce', 28000, 4, 30, 'F004', 'B04'],
      ['Câble électrique 2,5 mm² rouleau 100 m', 'Matériel électrique', 'rouleau', 12500, 5, 40, 'F004', 'B05'], ['Film étirable palette 500 mm', 'Emballages', 'rouleau', 2400, 20, 150, 'F002', 'B06'], ['Gants de manutention', 'EPI', 'paire', 600, 40, 300, 'F002', 'A06'], ['Gilet haute visibilité', 'EPI', 'pièce', 900, 20, 150, 'F002', 'A06'],
      ['Casque de sécurité', 'EPI', 'pièce', 1800, 10, 80, 'F004', 'C04'], ['Palette bois Europe 1200 x 800', 'Emballages', 'pièce', 3000, 20, 200, 'F002', 'C04']];
    const AR = [];
    for (let i = 0; i < A.length; i++) { const [designation, categorie, unite, prix, stockMin, stockMax, f, e] = A[i]; const a = { id: 'a_' + pad(i + 1, 3), code: 'ART-' + pad(i + 1, 3), designation, categorie, unite, prix, stockMin, stockMax, fournisseur: 'f_' + f, emplacement: E[e], codeBarre: ean(6290000000 + (i + 1) * 17), actif: true }; AR.push(a); await S.put('articles', a); }
    // Stock initial
    for (const a of AR) {
      if (a.code === 'ART-012') continue; // rupture
      const q = a.code === 'ART-006' ? 14 : Math.round(a.stockMax * (0.45 + R() * 0.25));
      const qp = ['Stockage'].includes(emp(a.emplacement).zone) && a.stockMax >= 150 ? Math.round(q * 0.2) : 0;
      await addStock(a.id, a.emplacement, q - qp, { support: supportId() }); await mvt({ type: 'Entrée (stock initial)', article: a.id, vers: a.emplacement, qte: q - qp, ref: 'Reprise de stock', motif: 'Ouverture de l’entrepôt' });
      if (qp) { const pe = E['P' + pad(1 + (AR.indexOf(a) % 4))]; await addStock(a.id, pe, qp); await mvt({ type: 'Entrée (stock initial)', article: a.id, vers: pe, qte: qp, ref: 'Reprise de stock', motif: 'Ouverture de l’entrepôt' }); }
    }
    await log('Système', 'Initialisation des données de démonstration', m === 'r' ? 'Entrepôt réel' : 'Simulation');
    // Historique : 40 jours d'activité
    const fournisseurArts = f => AR.filter(a => a.fournisseur === f);
    const clientsIds = C.map(c => 'c_' + c[0]), tIds = T.map(t => 't_' + t[0]);
    const orderFlow = async d => {
      CU = U.resp; at(d, 10);
      const cand = AR.filter(a => stockDispo(a.id) >= 10).sort(() => R() - 0.5).slice(0, ri(2, 4));
      if (!cand.length) return;
      const lignes = cand.map(a => ({ article: a.id, qte: Math.max(1, Math.min(ri(2, 12), Math.floor(stockDispo(a.id) / 3))) }));
      const cmd = { id: uid(), num: nextNum('CC', 'commandesC'), date: stamp(), dateSouhaitee: addDays(base, d + 2), client: pick(clientsIds), statut: 'à préparer', lignes, auteur: CU.login };
      await S.put('commandesC', cmd); await log('Préparation', 'Création commande ' + cmd.num, nom('clients', cmd.client));
      CU = pick([U.preparateur, U.manut]); at(d + 1, 8);
      const p = { id: uid(), date: stamp(), methode: pick(['commande', 'commande', 'unitaire']), preparateur: pick(preps), quai: E['QE-0' + ri(1, 2)], commandes: [cmd.id], lignes: genererListe([cmd]), statut: 'en cours', auteur: CU.login };
      const err = R() < 0.15;
      p.lignes.forEach((l, i) => { l.qtePrelevee = err && i === 0 ? Math.max(0, l.qteDemandee - 1) : l.qteDemandee; l.ok = true; if (err && i === 0) l.anomalie = 'Quantité manquante'; if (l.anomalie === 'Rupture') l.qtePrelevee = Math.min(l.qteDemandee, stockAt(l.article, l.emplacement)); });
      try { await validerPreparation(p); } catch (e) { return; }
      const late = R() < 0.12; if (d + (late ? 3 : 1) > -1) return;
      CU = U.expedition; at(d + (late ? 3 : 1), ri(13, 16));
      const tr = pick(tIds);
      const x = { id: uid(), commandes: [cmd.id], depart: stamp(), statut: 'en cours', quai: p.quai, agent: CU.nom, auteur: CU.login, transporteur: tr, immat: pick(vehicules(tr)).split(' — ')[0], chauffeur: pick(chauffeurs(tr)), nbColis: ri(2, 12), nbPalettes: ri(0, 2), poids: ri(40, 600), controle: { conf: true, colis: true, etiq: true, arrim: true, docs: true }, anomalies: '' };
      try { await validerExpedition(x); } catch (e) { }
    };
    let pendingBC = [];
    for (let d = -40; d <= -1; d++) {
      // commandes fournisseurs
      if ((d + 40) % 6 === 0) {
        CU = U.resp; at(d, 9);
        const f = 'f_' + F[((d + 40) / 6) % F.length][0]; const arts = fournisseurArts(f).slice(0, ri(2, 4));
        const bc = { id: uid(), num: nextNum('BC', 'commandesF'), date: stamp(), dateLivraison: addDays(base, d + 3), statut: 'Envoyé', fournisseur: f, paiement: '30 jours fin de mois', auteur: CU.login, auteurNom: CU.nom, lignes: arts.map(a => ({ article: a.id, qte: Math.round(a.stockMax * 0.3 / 5) * 5 || 5, prix: a.prix })) };
        await S.put('commandesF', bc); await log('Documents', 'Émission ' + bc.num, nom('fournisseurs', f)); pendingBC.push([d + 3, bc]);
      }
      // réceptions
      for (const [dd, bc] of pendingBC.filter(p => p[0] === d)) {
        CU = U.reception; at(d, 8);
        const anomalie = R() < 0.35;
        const tr = pick(tIds); const t = find('transporteurs', tr);
        const rec = { id: uid(), date: stamp(), statut: 'en attente', bc: bc.id, fournisseur: bc.fournisseur, transporteur: tr, immat: vehicules(tr)[0].split(' — ')[0], chauffeur: chauffeurs(tr)[0], cariste: pick(caristes), agent: CU.nom, auteur: CU.login,
          controle: { quantite: true, qualite: !anomalie, emballage: !anomalie, etiquetage: true, documents: true, conformite: !anomalie, obs: anomalie ? 'Anomalie constatée au déchargement' : 'RAS' }, reserves: anomalie ? 'Colis endommagés constatés en présence du chauffeur.' : '',
          lignes: bc.lignes.map((l, i) => { const dam = anomalie && i === 0 ? ri(1, 3) : 0; const miss = anomalie && i === 1 ? ri(1, 4) : 0; return { article: l.article, qteCmd: l.qte, qteLivree: l.qte - miss, qteAcceptee: l.qte - miss - dam, etat: dam ? 'Endommagé' : 'Conforme', emplacement: art(l.article).emplacement, obs: dam ? dam + ' unité(s) abîmée(s)' : miss ? 'Manquant à la livraison' : '' }; }) };
        await validerReception(rec);
        if (anomalie) { const b2 = find('commandesF', bc.id); if (b2 && b2.statut !== 'Soldé') await S.put('commandesF', { ...clone(b2), statut: 'Soldé', obs: 'Reliquat annulé : avoir demandé au fournisseur.' }); const r = D.reserves.filter(x => x.refId === rec.id); for (const x of r) await S.put('reserves', { ...clone(x), decision: pick(['Avoir demandé', 'Retour fournisseur', 'Acceptée en l’état']), decisionObs: 'Traité avec le fournisseur', decisionPar: U.resp.nom }); }
      }
      pendingBC = pendingBC.filter(p => p[0] > d);
      // commandes clients -> préparation -> expédition
      if ((d + 40) % 2 === 0) await orderFlow(d);
      // réapprovisionnement de la zone de préparation
      if ((d + 40) % 9 === 4) { CU = U.cariste; at(d, 15); for (const a of AR.slice(0, 18)) { const pz = D.stocks.find(s => s.article === a.id && emp(s.emplacement).zone === 'Préparation'); const st = D.stocks.find(s => s.article === a.id && emp(s.emplacement).zone === 'Stockage'); if (pz && st && pz.qte < 15 && st.qte > 20) { await transferer(a.id, st.emplacement, pz.emplacement, Math.min(20, st.qte), pick(caristes), 'Réapprovisionnement zone de préparation'); await log('Stockage', 'Transfert', `${a.code} → ${emp(pz.emplacement).code}`); } } }
      // inventaire tournant validé
      if (d === -8) {
        CU = U.resp; at(d, 7);
        const ids = AR.slice(0, 6).map(a => a.id); const st = D.stocks.filter(s => ids.includes(s.article));
        const inv = { id: uid(), num: nextNum('INV', 'inventaires'), date: stamp(), type: 'Inventaire tournant', portee: ids.map(id => art(id).code).join(', '), compteur: 'Moussa Ahmed Guelleh, Deka Hassan', statut: 'en cours', auteur: CU.login, lignes: st.map(s => ({ article: s.article, emplacement: s.emplacement, theorique: s.qte, physique: s.qte, justif: '', comment: '' })) };
        if (inv.lignes[1]) { inv.lignes[1].physique = inv.lignes[1].theorique - 2; inv.lignes[1].justif = 'Casse / détérioration'; inv.lignes[1].comment = '2 bidons percés retrouvés'; }
        if (inv.lignes[4]) { inv.lignes[4].physique = inv.lignes[4].theorique + 1; inv.lignes[4].justif = 'Erreur de saisie'; }
        at(d, 11); await validerInventaire(inv);
      }
    }
    // Situation du jour : alertes et travail en cours
    CU = U.resp; at(-3, 9);
    const bcA = { id: uid(), num: nextNum('BC', 'commandesF'), date: stamp(), dateLivraison: base, statut: 'Envoyé', fournisseur: 'f_F004', paiement: '30 jours fin de mois', auteur: CU.login, auteurNom: CU.nom, lignes: [{ article: 'a_012', qte: 10, prix: 28000 }, { article: 'a_011', qte: 30, prix: 3500 }, { article: 'a_013', qte: 8, prix: 12500 }] };
    await S.put('commandesF', bcA);
    at(-1, 9);
    const bcB = { id: uid(), num: nextNum('BC', 'commandesF'), date: stamp(), dateLivraison: addDays(base, 3), statut: 'Envoyé', fournisseur: 'f_F001', paiement: 'Comptant', auteur: CU.login, auteurNom: CU.nom, lignes: [{ article: 'a_005', qte: 120, prix: 900 }, { article: 'a_006', qte: 40, prix: 5400 }] };
    await S.put('commandesF', bcB); await log('Documents', 'Émission ' + bcB.num, 'Comptoir Commercial de la Corne');
    at(-2, 11);
    await S.put('commandesC', { id: uid(), num: nextNum('CC', 'commandesC'), date: stamp(), dateSouhaitee: addDays(base, 1), client: 'c_C003', statut: 'à préparer', auteur: 'resp', lignes: [{ article: 'a_015', qte: 40 }, { article: 'a_016', qte: 25 }, { article: 'a_017', qte: 15 }] });
    at(0, 8);
    await S.put('commandesC', { id: uid(), num: nextNum('CC', 'commandesC'), date: stamp(), dateSouhaitee: addDays(base, 2), client: 'c_C001', statut: 'à préparer', auteur: 'resp', lignes: [{ article: 'a_001', qte: 10 }, { article: 'a_002', qte: 12 }, { article: 'a_005', qte: 30 }, { article: 'a_006', qte: 6 }] });
    const c3 = { id: uid(), num: nextNum('CC', 'commandesC'), date: stamp(), dateSouhaitee: addDays(base, 1), client: 'c_C004', statut: 'à préparer', auteur: 'resp', lignes: [{ article: 'a_011', qte: 6 }, { article: 'a_014', qte: 4 }] };
    await S.put('commandesC', c3);
    CU = U.preparateur; at(0, 8, 40);
    const p3 = { id: uid(), date: stamp(), methode: 'commande', preparateur: preps[0], quai: E['QE-01'], commandes: [c3.id], lignes: genererListe([c3]), statut: 'en cours', auteur: CU.login };
    p3.lignes.forEach(l => { l.qtePrelevee = l.qteDemandee; l.ok = true; }); await validerPreparation(p3);
  } finally { CLOCK = null; MODE = prevMode; CU = prevCU; }
  const n = S.batch.length; await S.flush(d => onProg && onProg(d, n));
}
