'use strict';
/* ============ Activités guidées ============
   Parcours pas à pas, du début à la fin, réalisés DANS l'application :
   - parcours apprenant (données de simulation) : découverte, circuit complet de la marchandise,
     commande urgente, inventaire tournant ;
   - parcours administrateur : rentrée (comptes, droits, paramètres), séance de simulation, sécurité des données.
   Chaque étape est vérifiée automatiquement à partir des données enregistrées (bons, mouvements, journal).
   Un panneau de guidage reste affiché pendant la navigation. Progression : stockage local + table partagée
   « activites » (suivi de la classe pour le formateur et l'administrateur). */

const ACT_RIZ = 'a_001', ACT_HUILE = 'a_002', ACT_GANTS = 'a_015', ACT_GILET = 'a_016';
const actArt = id => (D.articles || []).find(a => a.id === id) || { designation: id, prix: 0 };
const actNomF = id => ((D.fournisseurs || []).find(f => f.id === id) || {}).nom || id;
const actEmpZone = id => ((D.emplacements || []).find(e => e.id === id) || {}).zone || '';
const actEmpCode = id => ((D.emplacements || []).find(e => e.id === id) || {}).code || id;
const actNote = n => String(n).replace('.', ',');
const actFDJ = n => Number(n || 0).toLocaleString('fr-FR') + ' FDJ';

/* Champs de date utilisés pour reconnaître les enregistrements créés pendant l'activité */
const ACT_DATE = { commandesF: 'date', receptions: 'date', commandesC: 'date', preparations: 'date', expeditions: 'depart', inventaires: 'date', mouvements: 'ts', users: 'cree', missions: 'date' };
/* Enregistrements créés depuis le début de l'activité (hors ceux qui existaient déjà dans la même minute) */
function actNew(t, A) {
  const k = ACT_DATE[t] || 'date', pre = new Set((A.pre && A.pre[t]) || []);
  return (D[t] || []).filter(o => (o[k] || '') >= A.start && !pre.has(o.id));
}
const actMine = o => !o.auteur || o.auteur === CU.login || o.auteur === CU.nom;
const actEvt = (A, action) => (A.evts || []).some(e => e.action === action);
const actVu = (A, mod) => (A.visits || []).includes(mod);

/* ---------- Catalogue des activités ---------- */
const ACTIVITES = [
  /* ===== Parcours apprenant ===== */
  {
    id: 'decouverte', palier: 1, pour: 'apprenant', titre: 'Premiers pas dans le WMS', niveau: '2nde / 1re BAC PRO Logistique', duree: '20 min',
    situation: 'Vous commencez votre période de formation en milieu professionnel (PFMP) à l’entrepôt pédagogique du CSFOP-TL à Balbala. Votre tuteur vous demande de prendre en main le logiciel de gestion d’entrepôt (WMS) : retrouver un article, son prix, son fournisseur, ses emplacements et son stock.',
    objectifs: ['Se repérer dans les menus du WMS', 'Lire une fiche article (désignation, prix, fournisseur)', 'Identifier les zones de l’entrepôt', 'Consulter l’état du stock'],
    competences: ['Utiliser le système d’information de l’entrepôt', 'Prélever et exploiter des informations'],
    etapes: [
      { t: 'Ouvrir le tableau de bord', mod: 'tableau-de-bord', consigne: 'Ouvrez le <b>Tableau de bord logistique</b> (menu A. Opérations logistiques). Observez les indicateurs : stock, réceptions, expéditions, taux de service.', aide: 'Cliquez sur « Ouvrir le module » dans ce panneau, ou sur « Tableau de bord logistique » dans le menu de gauche.', check: A => actVu(A, 'tableau-de-bord') },
      { t: 'Lire la fiche du riz basmati', mod: 'articles', consigne: 'Ouvrez <b>Articles et références</b> et cherchez l’article <b>Riz basmati sac 25 kg</b>. Relevez son prix unitaire, puis répondez.', aide: 'Le prix unitaire est affiché dans la colonne « Prix » du tableau des articles.',
        quiz: () => { const p = +actArt(ACT_RIZ).prix || 4500; return { q: 'Quel est le prix unitaire du riz basmati sac 25 kg ?', c: [actFDJ(p), actFDJ(p * 2), actFDJ(Math.round(p / 2)), actFDJ(p + 1000)], ok: 0 }; }, check: A => actVu(A, 'articles') },
      { t: 'Identifier le fournisseur', mod: 'fournisseurs', consigne: 'Ouvrez <b>Fournisseurs</b>. Retrouvez le fournisseur habituel du riz basmati (indiqué sur la fiche article).', aide: 'Sur la fiche article, le fournisseur est indiqué ; vous retrouvez ses coordonnées dans le module Fournisseurs.',
        quiz: () => { const f = actNomF(actArt(ACT_RIZ).fournisseur); const autres = (D.fournisseurs || []).map(x => x.nom).filter(n => n && n !== f).slice(0, 3); return { q: 'Quel fournisseur livre le riz basmati ?', c: [f, ...autres], ok: 0 }; }, check: A => actVu(A, 'fournisseurs') },
      { t: 'Repérer les zones de l’entrepôt', mod: 'emplacements', consigne: 'Ouvrez <b>Emplacements de stockage</b>. Chaque adresse se lit <b>Zone-Allée-Travée-Niveau-Emplacement</b> : REC réception, STK stockage, PRE préparation (picking), EXP expédition.', aide: 'Exemple : STK-A-02-1-01 = zone stockage, allée A, travée 02, niveau 1, emplacement 01. Le niveau 0 est le sol.',
        quiz: () => ({ q: 'Que signifie l’adresse STK-A-02-1-01 ?', c: ['Zone stockage, allée A, travée 02, niveau 1, emplacement 01', 'Zone réception, quai A, porte 02', 'Article A, lot 02, quantité 1', 'Stock A, commande 02, ligne 1'], ok: 0 }), check: A => actVu(A, 'emplacements') },
      { t: 'Consulter le stock', mod: 'stockage', consigne: 'Ouvrez <b>Stockage des marchandises</b> et relevez la quantité totale de <b>riz basmati</b> en stock.', aide: 'Le module Stockage affiche le stock par article et par emplacement. Additionnez les quantités du riz si plusieurs emplacements apparaissent.',
        quiz: () => { const q = typeof stockPhys === 'function' ? stockPhys(ACT_RIZ) : 0; return { q: 'Combien de sacs de riz basmati y a-t-il en stock (tous emplacements) ?', c: [String(q), String(q + 10), String(Math.max(0, q - 5)), String(q * 2 + 1)], ok: 0 }; }, check: A => actVu(A, 'stockage') }
    ],
    bilan: [
      { q: 'À quoi sert un WMS (Warehouse Management System) ?', c: ['À gérer les flux et le stock de l’entrepôt en temps réel', 'À calculer les salaires du personnel', 'À conduire les chariots élévateurs'], ok: 0 },
      { q: 'Où la marchandise est-elle déposée à son arrivée ?', c: ['En zone de réception (quai)', 'Directement chez le client', 'En zone d’expédition'], ok: 0 },
      { q: 'Pourquoi chaque article possède-t-il un code unique ?', c: ['Pour l’identifier sans ambiguïté à chaque opération', 'Pour décorer l’étiquette', 'Pour fixer son prix de vente'], ok: 0 }
    ]
  },
  {
    id: 'circuit', palier: 3, pour: 'apprenant', titre: 'Le circuit complet de la marchandise', niveau: 'Terminale BAC PRO Logistique', duree: '1 h 30',
    situation: 'Le stock de riz basmati de l’entrepôt CSFOP-TL baisse. Le responsable de stock vous confie tout le circuit : commander 40 sacs au fournisseur Ethio-Djib Agro Trading, réceptionner la livraison (2 sacs arrivent déchirés), ranger la marchandise, puis traiter la commande de la Supérette Al-Nour Balbala jusqu’à son départ avec le transporteur Trans-Horn Logistique.',
    objectifs: ['Émettre un bon de commande fournisseur', 'Réceptionner, contrôler et émettre des réserves', 'Ranger la marchandise dans un emplacement de stockage', 'Saisir, préparer et expédier une commande client', 'Exploiter le tableau de bord'],
    competences: ['Réceptionner et contrôler les marchandises', 'Stocker les marchandises', 'Préparer les commandes', 'Expédier les marchandises', 'Utiliser le système d’information'],
    etapes: [
      { t: 'Émettre le bon de commande', mod: 'bons-commande', cible: '#bcNew', sim: 1,
        consigne: 'Dans <b>Bons de commande</b>, cliquez sur « Nouveau bon de commande ». Fournisseur : <b>Ethio-Djib Agro Trading</b>. Ligne : <b>Riz basmati sac 25 kg</b>, quantité <b>40</b>. Cliquez sur <b>Émettre</b> (pas « Brouillon »).',
        aide: 'Le bouton « Émettre » enregistre le bon au statut « Envoyé ». Un brouillon ne peut pas être réceptionné.',
        check: A => {
          const l = actNew('commandesF', A).filter(actMine).filter(b => b.statut !== 'Brouillon' && b.statut !== 'Annulé');
          const b = l.find(b => (b.lignes || []).some(x => x.article === ACT_RIZ)) || l[0];
          if (!b) return { ok: false, msg: 'Aucun bon de commande émis pour le moment.' };
          const bon = (b.lignes || []).some(x => x.article === ACT_RIZ);
          return { ok: true, memo: { bc: b.id, bcNum: b.num }, warn: bon ? (b.fournisseur !== 'f_F005' ? 'Le fournisseur choisi n’est pas Ethio-Djib Agro Trading.' : '') : 'Le bon ne contient pas de riz basmati.', msg: `Bon de commande <b>${esc(b.num)}</b> émis (statut ${esc(b.statut)}).` };
        } },
      { t: 'Réceptionner la livraison avec réserve', mod: 'reception', cible: '#rNew', sim: 1,
        consigne: A => `Le camion du fournisseur arrive. Dans <b>Réception des marchandises</b>, créez une réception à partir du bon <b>${esc(A.memo.bcNum || '')}</b>. Quantité livrée : <b>40</b>. <b>2 sacs sont déchirés</b> : quantité acceptée <b>38</b>, état « Endommagé », observation. Remplissez le contrôle, choisissez l’emplacement <b>REC-Q-01-0-01</b> puis <b>validez</b> la réception.`,
        aide: 'Une quantité acceptée inférieure à la quantité livrée génère automatiquement une fiche de réserve (FR). Le bon de commande passe alors « Reçu partiellement ».',
        check: A => {
          const r = (D.receptions || []).find(r => r.bc === A.memo.bc && r.statut === 'validée');
          if (!r) return { ok: false, msg: 'La réception liée à votre bon de commande n’est pas encore validée.' };
          const l = (r.lignes || []).find(x => x.article === ACT_RIZ) || (r.lignes || [])[0] || {};
          const reserve = (r.lignes || []).some(x => +x.qteAcceptee < +x.qteLivree || (x.etat && x.etat !== 'Conforme')) || (r.reservesNums || []).length;
          return { ok: true, memo: { br: r.num, recEmp: l.emplacement, recQte: +l.qteAcceptee || 0 }, warn: reserve ? '' : 'Aucune réserve émise alors que 2 sacs étaient déchirés.', msg: `Réception <b>${esc(r.num)}</b> validée${reserve ? ' avec réserve' : ''}.` };
        } },
      { t: 'Ranger la marchandise', mod: 'stockage', cible: '#sTr', sim: 1,
        consigne: A => `Les sacs attendent sur le quai ${esc(actEmpCode(A.memo.recEmp) || 'REC-Q-01-0-01')}. Dans <b>Stockage des marchandises</b>, cliquez sur « Transférer » : article riz basmati, de <b>${esc(actEmpCode(A.memo.recEmp) || 'REC-Q-01-0-01')}</b> vers un emplacement de <b>stockage</b> (par exemple C01), quantité <b>${A.memo.recQte || 38}</b>, cariste au choix.`,
        aide: 'Le transfert crée un mouvement de stock. Choisissez un emplacement de la zone « Stockage » (codes A, B ou C).',
        check: A => {
          const m = actNew('mouvements', A).find(m => m.type === 'Transfert' && m.user === CU.login);
          if (!m) return { ok: false, msg: 'Aucun transfert enregistré pour le moment.' };
          return { ok: true, memo: { vers: m.vers }, warn: actEmpZone(m.vers) === 'Stockage' ? '' : 'La marchandise n’a pas été rangée en zone de stockage.', msg: `${m.qte} ${esc(actArt(m.article).designation)} transféré(s) vers <b>${esc(actEmpCode(m.vers))}</b>.` };
        } },
      { t: 'Saisir la commande du client', mod: 'preparation', cible: '#pCmd', sim: 1,
        consigne: 'La <b>Supérette Al-Nour Balbala</b> commande <b>10 sacs de riz basmati</b> et <b>6 bidons d’huile végétale 5 L</b>. Dans <b>Préparation de commandes</b>, cliquez sur « Nouvelle commande client » et enregistrez-la.',
        aide: 'Choisissez le client dans la liste, ajoutez une ligne par article, puis enregistrez.',
        check: A => {
          const c = actNew('commandesC', A).filter(actMine).find(c => c.client === 'c_C001') || actNew('commandesC', A).filter(actMine)[0];
          if (!c) return { ok: false, msg: 'Aucune commande client enregistrée pour le moment.' };
          return { ok: true, memo: { cc: c.id, ccNum: c.num }, warn: c.client === 'c_C001' ? '' : 'Le client n’est pas la Supérette Al-Nour Balbala.', msg: `Commande <b>${esc(c.num)}</b> enregistrée.` };
        } },
      { t: 'Préparer la commande', mod: 'preparation', cible: '#pNew', sim: 1,
        consigne: A => `Lancez la préparation de la commande <b>${esc(A.memo.ccNum || '')}</b> (méthode « par commande », quai d’expédition EXP-Q-01-0-01). Saisissez les quantités prélevées puis <b>validez</b> la préparation.`,
        aide: 'Cochez la commande dans la liste, cliquez sur « Lancer la préparation », puis dans le bon de préparation saisissez chaque quantité prélevée et cliquez sur « Valider ».',
        check: A => {
          const p = (D.preparations || []).find(p => (p.commandes || []).includes(A.memo.cc) && p.statut === 'validée');
          if (!p) return { ok: false, msg: 'La préparation de votre commande n’est pas encore validée.' };
          return { ok: true, memo: { bp: p.num }, warn: p.conforme === false ? 'Préparation non conforme (écart entre demandé et prélevé).' : '', msg: `Bon de préparation <b>${esc(p.num)}</b> validé.` };
        } },
      { t: 'Expédier la marchandise', mod: 'expedition', cible: '#eGo', sim: 1,
        consigne: A => `Dans <b>Expédition des marchandises</b>, sélectionnez la commande <b>${esc(A.memo.ccNum || '')}</b>. Transporteur <b>Trans-Horn Logistique</b>, véhicule <b>DJ-4521-A</b>, chauffeur <b>Abdourahman Ali</b>. Cochez les contrôles (conformité, colis, étiquetage, arrimage, documents) et <b>validez</b> l’expédition.`,
        aide: 'Seules les commandes au statut « préparée » apparaissent. Le bon de livraison (BL) est créé à la validation.',
        check: A => {
          const x = (D.expeditions || []).find(x => (x.commandes || []).includes(A.memo.cc) && x.statut === 'validée');
          if (!x) return { ok: false, msg: 'L’expédition de votre commande n’est pas encore validée.' };
          return { ok: true, memo: { bl: x.num }, msg: `Bon de livraison <b>${esc(x.num)}</b> émis : la marchandise est partie.` };
        } },
      { t: 'Retrouver les documents', mod: 'bons-livraison', sim: 1,
        consigne: A => `Ouvrez <b>Bons de livraison</b> et retrouvez le <b>${esc(A.memo.bl || 'BL')}</b>. Observez les informations qu’il contient.`,
        aide: 'Le bon de livraison accompagne la marchandise ; le client le signe à la réception.',
        quiz: () => ({ q: 'Quel document accompagne la marchandise et est signé par le client à la livraison ?', c: ['Le bon de livraison (BL)', 'Le bon de commande fournisseur (BC)', 'La fiche d’inventaire'], ok: 0 }), check: A => actVu(A, 'bons-livraison') },
      { t: 'Analyser votre travail', mod: 'tableau-de-bord', cible: '#fOp',
        consigne: 'Ouvrez le <b>Tableau de bord logistique</b> et choisissez <b>votre nom</b> dans le filtre « Opérateur ». Le tableau affiche alors uniquement vos opérations.',
        aide: 'Le filtre « Opérateur » se trouve en haut du tableau de bord, à droite des filtres Période, Catégorie et Article.',
        check: () => location.hash === '#tableau-de-bord' && typeof DASH !== 'undefined' && DASH.op === CU.login }
    ],
    bilan: [
      { q: 'Dans quel ordre se déroule le circuit de la marchandise ?', c: ['Commande fournisseur → réception → stockage → préparation → expédition', 'Réception → commande fournisseur → expédition → stockage', 'Préparation → réception → commande fournisseur → expédition'], ok: 0 },
      { q: '2 sacs sur 40 arrivent déchirés. Que faites-vous ?', c: ['J’accepte 38 sacs et j’émets une réserve sur le document du transporteur', 'J’accepte les 40 sacs sans rien noter', 'Je refuse toute la livraison sans contrôle'], ok: 0 },
      { q: 'Pourquoi ranger la marchandise hors du quai de réception ?', c: ['Pour libérer le quai et rendre le stock disponible à son emplacement', 'Parce que le quai est réservé aux clients', 'Ce n’est pas nécessaire'], ok: 0 },
      { q: 'Que vérifie-t-on avant le départ du camion ?', c: ['Conformité, nombre de colis, étiquetage, arrimage et documents', 'Uniquement la couleur des colis', 'Le prix d’achat des articles'], ok: 0 }
    ]
  },
  {
    id: 'urgence', palier: 2, pour: 'apprenant', titre: 'Commande urgente de la Clinique Les Palmiers', niveau: '1re / Terminale BAC PRO Logistique', duree: '40 min',
    situation: 'La Clinique Les Palmiers appelle à 8 h : elle a besoin en urgence d’équipements de protection pour son personnel. Vous devez saisir la commande, la préparer en méthode unitaire (contrôle ligne par ligne) et l’expédier le jour même.',
    objectifs: ['Saisir une commande client urgente', 'Préparer en méthode unitaire', 'Expédier dans les délais'],
    competences: ['Préparer les commandes', 'Expédier les marchandises', 'Communiquer avec le client'],
    etapes: [
      { t: 'Saisir la commande', mod: 'preparation', cible: '#pCmd', sim: 1,
        consigne: 'Dans <b>Préparation de commandes</b>, créez la commande de la <b>Clinique Les Palmiers</b> : <b>20 paires de gants</b> et <b>10 gilets haute visibilité</b>. Date souhaitée : aujourd’hui.',
        aide: 'Bouton « Nouvelle commande client ». Choisissez le client C005 – Clinique Les Palmiers.',
        check: A => {
          const c = actNew('commandesC', A).filter(actMine).find(c => c.client === 'c_C005') || actNew('commandesC', A).filter(actMine)[0];
          if (!c) return { ok: false, msg: 'Aucune commande client enregistrée pour le moment.' };
          return { ok: true, memo: { cc: c.id, ccNum: c.num }, warn: c.client === 'c_C005' ? '' : 'Le client n’est pas la Clinique Les Palmiers.', msg: `Commande <b>${esc(c.num)}</b> enregistrée.` };
        } },
      { t: 'Préparer en méthode unitaire', mod: 'preparation', cible: '#pNew', sim: 1,
        consigne: A => `Lancez la préparation de <b>${esc(A.memo.ccNum || '')}</b> avec la méthode <b>unitaire</b>. Confirmez chaque prélèvement ligne par ligne puis validez.`,
        aide: 'En méthode unitaire, chaque ligne doit être cochée « prélevé » avant la validation.',
        check: A => {
          const p = (D.preparations || []).find(p => (p.commandes || []).includes(A.memo.cc) && p.statut === 'validée');
          if (!p) return { ok: false, msg: 'La préparation n’est pas encore validée.' };
          return { ok: true, memo: { bp: p.num }, warn: p.methode === 'unitaire' ? '' : 'La méthode choisie n’est pas « unitaire ».', msg: `Bon de préparation <b>${esc(p.num)}</b> validé.` };
        } },
      { t: 'Expédier le jour même', mod: 'expedition', cible: '#eGo', sim: 1,
        consigne: A => `Expédiez <b>${esc(A.memo.ccNum || '')}</b> avec <b>Djibouti Express Fret</b> (fourgon). Renseignez le véhicule et le chauffeur, cochez les contrôles et validez.`,
        aide: 'Sélectionnez la commande préparée puis cliquez sur « Expédier la sélection ».',
        check: A => {
          const x = (D.expeditions || []).find(x => (x.commandes || []).includes(A.memo.cc) && x.statut === 'validée');
          if (!x) return { ok: false, msg: 'L’expédition n’est pas encore validée.' };
          return { ok: true, memo: { bl: x.num }, warn: x.dansDelais === false ? 'Expédition hors délai.' : '', msg: `Bon de livraison <b>${esc(x.num)}</b> émis.` };
        } }
    ],
    bilan: [
      { q: 'Quel est l’intérêt de la préparation unitaire ?', c: ['Contrôler chaque ligne pour éviter les erreurs de prélèvement', 'Préparer plusieurs commandes en même temps', 'Éviter d’imprimer le bon de préparation'], ok: 0 },
      { q: 'Une commande urgente doit…', c: ['être traitée en priorité et expédiée dans le délai promis', 'attendre la fin de la semaine', 'être expédiée sans contrôle'], ok: 0 },
      { q: 'Les gants et les gilets sont des…', c: ['EPI (équipements de protection individuelle)', 'produits alimentaires', 'fournitures de bureau'], ok: 0 }
    ]
  },
  {
    id: 'inventaire', palier: 2, pour: 'apprenant', titre: 'Inventaire tournant', niveau: '1re / Terminale BAC PRO Logistique', duree: '45 min',
    situation: 'Le responsable de stock a constaté des écarts sur certains articles. Il vous demande de réaliser un inventaire tournant : compter physiquement, saisir les quantités, expliquer les écarts. La validation finale reste réservée au responsable.',
    objectifs: ['Organiser un inventaire tournant', 'Compter et saisir les quantités physiques', 'Calculer et justifier les écarts'],
    competences: ['Suivre et contrôler les stocks', 'Rendre compte d’une anomalie'],
    etapes: [
      { t: 'Créer l’inventaire', mod: 'inventaire', cible: '#iNew', sim: 1,
        consigne: 'Dans <b>Inventaire des stocks</b>, cliquez sur « Nouvel inventaire ». Type <b>tournant</b>, portée au choix (par exemple 5 articles), compteur : votre nom. Cochez « comptage à l’aveugle » si votre formateur le demande.',
        aide: 'Le comptage à l’aveugle masque la quantité théorique : on compte sans être influencé.',
        check: A => {
          const i = actNew('inventaires', A).find(i => i.auteur === CU.login);
          if (!i) return { ok: false, msg: 'Aucun inventaire créé pour le moment.' };
          return { ok: true, memo: { inv: i.id, invNum: i.num || '' }, msg: `Inventaire créé (${(i.lignes || []).length} ligne(s) à compter).` };
        } },
      { t: 'Saisir le comptage', mod: 'inventaire', cible: '#iSave', sim: 1,
        consigne: 'Saisissez la <b>quantité physique</b> de chaque ligne. Pour chaque écart, écrivez une <b>justification</b> (casse, erreur de rangement, vol…). Cliquez sur <b>Enregistrer</b>.',
        aide: 'Toutes les lignes doivent avoir une quantité physique. L’écart = quantité physique − quantité théorique.',
        check: A => {
          const i = (D.inventaires || []).find(i => i.id === A.memo.inv);
          if (!i) return { ok: false, msg: 'Inventaire introuvable.' };
          const l = i.lignes || [], vides = l.filter(x => x.physique === '' || x.physique == null).length;
          if (vides) return { ok: false, msg: `${vides} ligne(s) sans quantité physique enregistrée.` };
          const ec = l.filter(x => +x.physique !== +x.theorique), sansJ = ec.filter(x => !String(x.justif || '').trim()).length;
          return { ok: true, memo: { ecarts: ec.length }, warn: sansJ ? `${sansJ} écart(s) sans justification.` : '', msg: `Comptage enregistré : ${ec.length} écart(s).` };
        } },
      { t: 'Calculer un écart', mod: 'inventaire',
        consigne: 'Un article a un stock théorique de <b>120</b> unités. Vous en comptez <b>114</b>. Calculez l’écart.',
        aide: 'Écart = physique − théorique.',
        quiz: () => ({ q: 'Quel est l’écart d’inventaire ?', c: ['− 6 unités', '+ 6 unités', '− 114 unités', '234 unités'], ok: 0 }), check: () => true }
    ],
    bilan: [
      { q: 'Un inventaire tournant consiste à…', c: ['compter une partie des articles régulièrement tout au long de l’année', 'fermer l’entrepôt une fois par an pour tout compter', 'ne jamais compter le stock'], ok: 0 },
      { q: 'Pourquoi l’apprenant ne peut-il pas valider l’inventaire ?', c: ['La validation corrige le stock : elle est réservée au responsable', 'Parce que le logiciel est en panne', 'Parce que l’inventaire est inutile'], ok: 0 },
      { q: 'Que faire face à un écart important ?', c: ['Recompter, chercher la cause et la justifier', 'Modifier le stock sans rien dire', 'Ignorer l’écart'], ok: 0 }
    ]
  },
  /* ===== Parcours administrateur ===== */
  {
    id: 'rentree', palier: 1, pour: 'admin', titre: 'Rentrée : ouvrir les comptes de la classe', niveau: 'Administrateur', duree: '25 min',
    situation: 'C’est la rentrée au CSFOP-TL. Une nouvelle apprenante, <b>Fatouma</b>, rejoint la classe « 1re BAC PRO Logistique A ». Vous devez créer son compte, vérifier les droits d’accès des profils, contrôler les paramètres du centre et vérifier la trace de vos actions dans l’historique.',
    objectifs: ['Créer un compte utilisateur rattaché à une classe', 'Régler la matrice des droits d’accès', 'Mettre à jour les paramètres du centre', 'Contrôler l’historique des opérations'],
    competences: ['Administrer le système d’information', 'Assurer la traçabilité'],
    etapes: [
      { t: 'Créer le compte de l’apprenante', mod: 'utilisateurs', cible: '#uNew',
        consigne: 'Dans <b>Gestion des utilisateurs</b>, cliquez sur « Nouvel utilisateur ». Identifiant <b>fatouma</b>, prénom Fatouma, profil <b>Apprenant</b>, groupe <b>1re BAC PRO Logistique A</b>, mot de passe (bouton <b>Générer</b>). Enregistrez.',
        aide: 'Le champ « Groupe / classe » sert au partage des cours et aux missions par classe. Notez le mot de passe affiché pour le remettre en main propre à l’apprenante : seul l’administrateur peut le changer.',
        check: A => {
          const u = actNew('users', A).find(u => u.role === 'apprenant');
          if (!u) return { ok: false, msg: 'Aucun nouveau compte apprenant créé pour le moment.' };
          return { ok: true, memo: { login: u.login }, warn: u.groupe ? '' : 'Le compte n’est rattaché à aucun groupe / classe.', msg: `Compte <b>${esc(u.login)}</b> créé${u.groupe ? ' dans le groupe « ' + esc(u.groupe) + ' »' : ''}.` };
        } },
      { t: 'Vérifier les droits d’accès', mod: 'droits', cible: '#drSave',
        consigne: 'Ouvrez <b>Droits d’accès</b>. Vérifiez que le profil <b>Apprenant</b> a bien accès aux modules d’opérations (réception, stockage, préparation, expédition, inventaire). Ajustez si besoin puis cliquez sur <b>Enregistrer</b>.',
        aide: 'Chaque case cochée donne l’accès d’un profil (colonne) à un module (ligne).',
        check: A => actEvt(A, 'Modification des droits d’accès') || actEvt(A, "Modification des droits d'accès") },
      { t: 'Mettre à jour les paramètres', mod: 'parametres', cible: '#pf',
        consigne: 'Ouvrez <b>Paramètres</b>. Contrôlez le nom du centre, l’adresse (Balbala), le téléphone et le <b>délai d’approvisionnement</b>. Enregistrez.',
        aide: 'Ces informations apparaissent en en-tête de tous les documents imprimés (BC, BR, BL…).',
        check: A => actEvt(A, 'Modification des paramètres') },
      { t: 'Contrôler l’historique', mod: 'historique',
        consigne: 'Ouvrez <b>Historique des opérations</b>. Retrouvez les lignes « Création utilisateur » et « Modification des droits d’accès » que vous venez de produire.',
        aide: 'Chaque action est enregistrée avec la date, l’heure, l’utilisateur et le module.',
        quiz: () => ({ q: 'À quoi sert l’historique des opérations ?', c: ['À assurer la traçabilité : qui a fait quoi et quand', 'À sauvegarder les mots de passe', 'À imprimer les bons de livraison'], ok: 0 }), check: A => actVu(A, 'historique') }
    ],
    bilan: [
      { q: 'Pourquoi rattacher un apprenant à un groupe / classe ?', c: ['Pour lui attribuer les cours et missions de sa classe', 'Pour lui donner les droits administrateur', 'Ce n’est pas utile'], ok: 0 },
      { q: 'Qui peut changer le mot de passe d’un utilisateur ?', c: ['L’administrateur, dans Gestion des utilisateurs', 'L’utilisateur lui-même, depuis son compte', 'N’importe quel formateur'], ok: 0 },
      { q: 'Le principe du « moindre privilège » signifie…', c: ['donner à chaque profil seulement les accès dont il a besoin', 'donner tous les accès à tout le monde', 'supprimer tous les accès'], ok: 0 }
    ]
  },
  {
    id: 'seance', palier: 2, pour: 'admin', aussi: ['formateur'], titre: 'Préparer et suivre une séance de simulation', niveau: 'Administrateur / Formateur', duree: '30 min',
    situation: 'Demain, la classe de Terminale travaille sur la réception des marchandises. Vous préparez la séance : passage en mode simulation (pour ne jamais toucher à l’entrepôt réel), création d’une mission pour la classe, puis suivi de l’avancement des activités guidées et des résultats.',
    objectifs: ['Séparer les données réelles et les données de simulation', 'Créer et attribuer une mission', 'Suivre l’avancement de la classe'],
    competences: ['Organiser une séance pédagogique', 'Évaluer les apprenants'],
    etapes: [
      { t: 'Passer en mode simulation', cible: '#mS',
        consigne: 'En haut de l’écran, cliquez sur <b>Simulation</b>. Le bandeau orange confirme que vous travaillez sur les données pédagogiques.',
        aide: 'Les apprenants travaillent toujours en simulation. L’entrepôt réel n’est jamais modifié par les exercices.',
        check: () => MODE === 's' },
      { t: 'Créer une mission pour la classe', mod: 'pedagogie', cible: '[data-tab="creer"]', sim: 1,
        consigne: 'Ouvrez <b>Mode pédagogique</b> → onglet <b>Créer un exercice</b>. Type « Exercice de réception », choisissez le <b>fournisseur</b> et ajoutez au moins une <b>ligne d’article</b> (quantité), puis complétez le titre, les consignes et l’échéance, puis cliquez sur « Toute la classe » pour attribuer la mission. Enregistrez.',
        aide: 'La mission crée automatiquement les documents de simulation (bon de commande à réceptionner, etc.).',
        check: A => {
          const m = actNew('missions', A)[0];
          if (!m) return { ok: false, msg: 'Aucune mission créée pour le moment.' };
          return { ok: true, memo: { mis: m.num }, warn: (m.apprenants || []).length ? '' : 'La mission n’est attribuée à aucun apprenant.', msg: `Mission <b>${esc(m.num)}</b> créée pour ${(m.apprenants || []).length} apprenant(s).` };
        } },
      { t: 'Suivre les activités guidées', mod: 'activites', cible: '[data-tab="suivi"]',
        consigne: 'Ouvrez <b>Activités guidées</b> → onglet <b>Suivi de la classe</b>. Vous voyez, pour chaque apprenant, l’étape atteinte, les indices utilisés et la note.',
        aide: 'Le suivi se met à jour à chaque étape franchie par un apprenant.',
        check: A => actEvt(A, 'suivi') },
      { t: 'Consulter les résultats', mod: 'pedagogie', cible: '[data-tab="resultats"]',
        consigne: 'Revenez dans <b>Mode pédagogique</b> et ouvrez l’onglet <b>Résultats</b> pour voir les rendus et les notes des missions.',
        aide: 'Les missions rendues sont corrigées automatiquement ; vous pouvez ajuster la note et ajouter un commentaire.',
        check: () => location.hash === '#pedagogie' && typeof SUB !== 'undefined' && SUB.pedagogie === 'resultats' }
    ],
    bilan: [
      { q: 'Pourquoi faire travailler les apprenants en mode simulation ?', c: ['Pour ne jamais modifier le stock réel de l’entrepôt', 'Parce que le mode réel est plus lent', 'Pour masquer leurs erreurs au formateur'], ok: 0 },
      { q: 'Une mission attribuée à « toute la classe »…', c: ['apparaît dans « Mes missions » de chaque apprenant du groupe', 'n’est visible que par l’administrateur', 'supprime les missions précédentes'], ok: 0 }
    ]
  },
  {
    id: 'securite', palier: 3, pour: 'admin', titre: 'Sécuriser les données de l’entrepôt', niveau: 'Administrateur', duree: '15 min',
    situation: 'Fin de semaine au CSFOP-TL. Avant les congés, vous devez sauvegarder les données de l’entrepôt (réel et simulation) et conserver une copie sur l’ordinateur du centre, en cas de panne ou de suppression accidentelle.',
    objectifs: ['Réaliser une sauvegarde manuelle', 'Exporter toutes les données', 'Connaître la procédure de restauration'],
    competences: ['Sécuriser le système d’information', 'Assurer la continuité de service'],
    etapes: [
      { t: 'Faire une sauvegarde manuelle', mod: 'sauvegarde', cible: '#bNow',
        consigne: 'Ouvrez <b>Sauvegarde et restauration</b> et cliquez sur <b>Sauvegarder maintenant</b>.',
        aide: 'La sauvegarde est conservée dans l’application ; elle apparaît dans la liste des sauvegardes.',
        check: A => actEvt(A, 'Sauvegarde manuelle') },
      { t: 'Exporter toutes les données', mod: 'sauvegarde', cible: '#bExp',
        consigne: 'Cliquez sur <b>Exporter</b> (Export complet). Un fichier JSON est enregistré sur l’ordinateur : rangez-le dans un dossier sûr ou sur une clé USB.',
        aide: 'L’export contient les utilisateurs, les paramètres, l’entrepôt réel et la simulation.',
        check: A => actEvt(A, 'Export complet') },
      { t: 'Connaître la restauration', mod: 'sauvegarde',
        consigne: 'Lisez la partie <b>Restauration</b> de l’écran, puis répondez.',
        aide: 'La restauration remplace les données actuelles par celles du fichier choisi.',
        quiz: () => ({ q: 'Après une suppression accidentelle, que faites-vous ?', c: ['Je restaure la dernière sauvegarde ou le fichier d’export', 'Je recrée tout à la main', 'Je supprime le compte administrateur'], ok: 0 }), check: A => actVu(A, 'sauvegarde') }
    ],
    bilan: [
      { q: 'À quelle fréquence sauvegarder ?', c: ['Régulièrement (au moins chaque semaine) et avant toute opération importante', 'Jamais', 'Une fois tous les cinq ans'], ok: 0 },
      { q: 'Où conserver le fichier d’export ?', c: ['Dans un lieu sûr, hors de l’ordinateur principal (clé USB, serveur)', 'Sur le bureau d’un ordinateur partagé', 'Dans la corbeille'], ok: 0 }
    ]
  }
];

/* ---------- Progression ---------- */
const actKey = () => 'csfop_act_' + (CU ? CU.login : '');
function actLoad() { try { return JSON.parse(localStorage.getItem(actKey())) || { cur: null, done: {} }; } catch (e) { return { cur: null, done: {} }; } }
function actSave(s) { try { localStorage.setItem(actKey(), JSON.stringify(s)); } catch (e) { } }
const actDef = id => ACTIVITES.find(a => a.id === id);
const actPour = a => !!CU && (CU.role === 'admin' || (a.pour === 'apprenant' ? ['apprenant', 'formateur', 'resp'].includes(CU.role) : (a.aussi || []).includes(CU.role)));
const actSuiviOk = () => !!CU && ['admin', 'formateur', 'resp'].includes(CU.role);

async function actSync(s, statut) {
  if (!CU || !s) return;
  const c = s.cur, id = c ? c.id : statut && statut.id; const a = actDef(id); if (!a) return;
  const d = s.done[id] || {};
  const rec = { id: 'act_' + CU.login + '_' + id, login: CU.login, nom: CU.nom || CU.login, role: CU.role, groupe: CU.groupe || '', act: id, titre: a.titre,
    etape: c ? c.step + (c.ok ? 1 : 0) : a.etapes.length, total: a.etapes.length, indices: c ? c.hints : d.hints || 0,
    statut: c ? 'en cours' : 'terminée', note: c ? null : d.note, debut: c ? c.start : d.debut, fin: c ? '' : d.fin, maj: stamp() };
  try { await S.put('activites', rec); } catch (e) { }
}

function actStart(id) {
  const a = actDef(id); if (!a) return;
  const s = actLoad(), start = stamp(), pre = {};
  for (const t in ACT_DATE) pre[t] = (D[t] || []).filter(o => (o[ACT_DATE[t]] || '') >= start).map(o => o.id);
  s.cur = { id, step: 0, start, pre, memo: {}, hints: 0, warns: [], evts: [], visits: [], ok: false, msg: '', min: false };
  actSave(s); actSync(s); closeModal(); actPanel();
  const e = a.etapes[0]; if (e.mod && MODMAP[e.mod]) location.hash = e.mod; else render();
  toast('Activité démarrée : ' + a.titre);
}
async function actQuit() {
  if (!(await ask('Abandonner l’activité en cours ? Votre progression sera perdue.', { ok: 'Abandonner', danger: true }))) return;
  const s = actLoad(); s.cur = null; actSave(s); actPanel(); if (location.hash === '#activites') VIEWS.activites();
}

/* Traces : visites de modules et actions du journal pendant l'activité */
function actTrace(kind, v) {
  if (!CU) return; const s = actLoad(); if (!s.cur) return;
  if (kind === 'visit') { if (!s.cur.visits.includes(v)) s.cur.visits.push(v); else return; }
  else s.cur.evts.push({ action: v, ts: stamp() });
  actSave(s);
}
if (typeof log === 'function') {
  const actLog0 = log;
  log = async function (module, action, detail = '') { try { actTrace('evt', action); } catch (e) { } return actLog0(module, action, detail); };
}
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h) actTrace('visit', h); setTimeout(actTick, 60); });

/* ---------- Vérification d'une étape ---------- */
function actEval(a, c) {
  const e = a.etapes[c.step]; if (!e) return { ok: false };
  if (e.sim && MODE !== 's') return { ok: false, msg: 'Cette étape se fait en <b>mode simulation</b>.' };
  let r; try { r = e.check(c); } catch (err) { console.error(err); r = false; }
  if (r === true) r = { ok: true }; else if (!r) r = { ok: false };
  return r;
}
function actReussir(r) {
  const s = actLoad(), c = s.cur; if (!c || c.ok) return;
  Object.assign(c.memo, r.memo || {}); c.ok = true; c.min = false; c.msg = r.msg || 'Étape réussie.';
  if (r.warn) c.warns.push({ step: c.step, txt: r.warn });
  c.lastWarn = r.warn || ''; actSave(s); actSync(s); actPanel();
}
function actVerifier(manuel) {
  const s = actLoad(), c = s.cur; if (!c || c.ok) return; const a = actDef(c.id), e = a.etapes[c.step];
  if (e.quiz) {
    if (!manuel) return;
    const r0 = actEval(a, c); if (!r0.ok) return actFeedback(r0.msg || 'Ouvrez d’abord le module indiqué : « Ouvrir le module ».', 'w');
    const ch = $('#actG input[name="actq"]:checked'); if (!ch) return actFeedback('Choisissez une réponse.', 'w');
    if (+ch.value !== c.quizOk) { c.hints++; actSave(s); return actFeedback('Ce n’est pas la bonne réponse. Relisez l’écran et réessayez (compté comme un indice).', 'e'); }
    return actReussir({ ok: true, msg: 'Bonne réponse !' });
  }
  const r = actEval(a, c);
  if (r.ok) actReussir(r); else if (manuel) actFeedback((r.msg || 'L’étape n’est pas encore terminée.') + ' Suivez la consigne puis vérifiez à nouveau.', 'w');
}
function actFeedback(html, k) { const f = $('#actFb'); if (f) { f.className = 'actfb ' + (k || ''); f.innerHTML = html; } }
function actSuivant() {
  const s = actLoad(), c = s.cur; if (!c || !c.ok) return; const a = actDef(c.id);
  if (c.step + 1 >= a.etapes.length) return actBilan();
  c.step++; c.ok = false; c.msg = ''; c.lastWarn = ''; c.quizOk = null; actSave(s); actSync(s); actPanel();
  const e = a.etapes[c.step]; if (e.mod && MODMAP[e.mod] && location.hash !== '#' + e.mod) location.hash = e.mod;
}

/* ---------- Bilan final ---------- */
function actBilan() {
  const s = actLoad(), c = s.cur; if (!c) return; const a = actDef(c.id);
  openModal('Bilan — ' + a.titre, `<p>Toutes les étapes sont terminées. Répondez aux questions de bilan pour obtenir votre note.</p>
   <form id="actBf">${a.bilan.map((q, i) => `<fieldset class="actq"><legend>${i + 1}. ${esc(q.q)}</legend>${actMelange(q.c.map((t, j) => [t, j]), c.id + i).map(([t, j]) => `<label><input type="radio" name="b${i}" value="${j}" required> ${esc(t)}</label>`).join('')}</fieldset>`).join('')}
   <div class="foot"><button class="btn p">Terminer l’activité</button></div></form>`);
  $('#actBf').onsubmit = ev => {
    ev.preventDefault(); const f = ev.target;
    const bon = a.bilan.filter((q, i) => +f['b' + i].value === q.ok).length;
    const n = a.etapes.length, warns = c.warns.length;
    const pE = 12 * (n - 0.5 * warns) / n, pI = Math.min(4, 0.5 * c.hints), pQ = 8 * bon / a.bilan.length;
    const note = Math.max(0, Math.min(20, Math.round((pE - pI + pQ) * 2) / 2));
    const fin = stamp();
    s.done[c.id] = { note, hints: c.hints, warns: c.warns.map(w => w.txt), qcm: bon + ' / ' + a.bilan.length, debut: c.start, fin, memo: c.memo };
    s.cur = null; actSave(s); actSync(s, { id: a.id }); actPanel();
    log('Activités', 'Activité guidée terminée', `${a.titre} — ${actNote(note)}/20`);
    actResultat(a, s.done[a.id]);
  };
}
function actMelange(arr, graine) { let h = 0; for (const ch of String(graine)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const r = arr.slice(); for (let i = r.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1);[r[i], r[j]] = [r[j], r[i]]; } return r; }
function actResultat(a, d) {
  openModal('Résultat — ' + a.titre, `<div class="actk" style="margin-bottom:12px"><div class="kpi"><small>Note</small><b>${actNote(d.note)} / 20</b></div><div class="kpi"><small>Questions de bilan</small><b>${esc(d.qcm)}</b></div><div class="kpi"><small>Indices utilisés</small><b>${d.hints}</b></div></div>
   ${d.warns.length ? `<h3>Points à améliorer</h3><ul>${d.warns.map(w => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="tag ok">Toutes les étapes ont été réalisées conformément aux consignes.</p>'}
   <p class="mut">Terminée le ${esc(fmtD(d.fin))}. Votre formateur voit ce résultat dans le suivi de la classe.</p>
   <div class="foot"><button class="btn" data-x="close">Fermer</button><button class="btn p" id="actAgain">Recommencer</button></div>`);
  $('#actAgain').onclick = () => actStart(a.id);
  if (location.hash === '#activites') VIEWS.activites();
}

/* ---------- Panneau de guidage flottant ---------- */
function actPanel() {
  let p = $('#actG'); const s = CU ? actLoad() : null, c = s && s.cur;
  if (!c || !actDef(c.id)) { if (p) p.remove(); $$('.acthl').forEach(x => x.classList.remove('acthl')); return; }
  const a = actDef(c.id), e = a.etapes[c.step], n = a.etapes.length;
  if (!p) { p = document.createElement('aside'); p.id = 'actG'; p.setAttribute('aria-label', 'Activité guidée'); document.body.appendChild(p); }
  p.className = 'actg' + (c.min ? ' min' : '');
  if (c.ok) $$('.acthl').forEach(x => x.classList.remove('acthl'));
  if (c.min) { p.innerHTML = `<button class="actpill" id="actMax">${ic('school')}Étape ${c.step + 1} / ${n}${c.ok ? ' réussie ✓' : ' — voir la consigne'}</button>`; $('#actMax').onclick = () => { const s2 = actLoad(); s2.cur.min = false; actSave(s2); actPanel(); }; return; }
  let quiz = '';
  if (e.quiz && !c.ok) { const q = e.quiz(c), ord = actMelange(q.c.map((t, j) => [t, j]), c.id + c.step); if (c.quizOk == null || c.quizOk === undefined) { c.quizOk = q.ok; actSave(s); } quiz = `<fieldset class="actq"><legend>${esc(q.q)}</legend>${ord.map(([t, j]) => `<label><input type="radio" name="actq" value="${j}"> ${esc(t)}</label>`).join('')}</fieldset>`; }
  const cons = typeof e.consigne === 'function' ? e.consigne(c) : e.consigne;
  const simW = e.sim && MODE !== 's' ? `<div class="actfb w">Cette étape se fait sur les <b>données de simulation</b>. <button class="btn s o" id="actSim">Passer en simulation</button></div>` : '';
  p.innerHTML = `<div class="acth"><span>${ic('school')}<b>${esc(a.titre)}</b></span><span><button class="btn sm" id="actMin" title="Réduire" aria-label="Réduire le panneau">–</button> <button class="btn sm" id="actX" title="Abandonner" aria-label="Abandonner l’activité">${ic('x')}</button></span></div>
   <div class="actb"><div class="mut" style="font-size:12.5px">Étape ${c.step + 1} sur ${n}</div><div class="prog" style="margin:4px 0 10px"><i style="width:${Math.round(100 * (c.step + (c.ok ? 1 : 0)) / n)}%"></i></div>
   <h3>${c.ok ? '✓ ' : ''}${esc(e.t)}</h3><div class="actc">${cons}</div>${quiz}${simW}
   <div id="actFb" class="actfb ${c.ok ? 'ok' : ''}">${c.ok ? c.msg + (c.lastWarn ? `<br><span class="tag w">À noter</span> ${esc(c.lastWarn)}` : '') : ''}</div>
   <div class="row actbtn">${c.ok ? `<button class="btn p" id="actNext">${c.step + 1 >= n ? 'Passer au bilan' : 'Étape suivante'}</button>` :
      `${e.mod && MODMAP[e.mod] ? `<button class="btn" id="actGo">${ic('eye')}Ouvrir le module</button>` : ''}<button class="btn p" id="actChk">${ic('check')}Vérifier</button><button class="btn" id="actHint">Indice</button>`}</div></div>`;
  $('#actMin').onclick = () => { const s2 = actLoad(); s2.cur.min = true; actSave(s2); actPanel(); };
  $('#actX').onclick = actQuit;
  const go = $('#actGo'); if (go) go.onclick = () => { if (innerWidth <= 900) { const s2 = actLoad(); s2.cur.min = true; actSave(s2); actPanel(); } if (location.hash === '#' + e.mod) render(); else location.hash = e.mod; };
  const ck = $('#actChk'); if (ck) ck.onclick = () => actVerifier(true);
  const ht = $('#actHint'); if (ht) ht.onclick = () => { const s2 = actLoad(); s2.cur.hints++; actSave(s2); actSync(s2); actFeedback('<b>Indice :</b> ' + e.aide, 'i'); };
  const nx = $('#actNext'); if (nx) nx.onclick = actSuivant;
  const sm = $('#actSim'); if (sm) sm.onclick = () => setMode('s');
}
/* Vérification automatique + surbrillance de l'élément à utiliser */
function actTick() {
  if (!CU) { const p = $('#actG'); if (p) p.remove(); return; }
  const s = actLoad(), c = s.cur;
  if (!c) { if ($('#actG')) actPanel(); return; }
  if (!$('#actG')) actPanel();
  const a = actDef(c.id); if (!a) return; const e = a.etapes[c.step];
  $$('.acthl').forEach(x => { if (!e.cible || !x.matches(e.cible) || c.ok) x.classList.remove('acthl'); });
  if (!c.ok && e.cible) { const el = $(e.cible); if (el && !el.closest('#actG')) el.classList.add('acthl'); }
  if (!c.ok && !e.quiz) { const r = actEval(a, c); if (r.ok) actReussir(r); }
  if ($('#actG') && !c.min) { const sw = $('#actSim'); if ((e.sim && MODE !== 's') !== !!sw) actPanel(); }
}
setInterval(actTick, 2000);

/* ---------- Vue « Activités guidées » ---------- */
VIEWS.activites = () => {
  if (SUB.activites === 'suivi' && !actSuiviOk()) SUB.activites = 'liste';
  const cur = SUB.activites || 'liste';
  $('main').innerHTML = COURS_HEAD() + '<div id="coT">' + tabs(coursOnglets(), 'activites') + '</div>' +
    '<p class="mut" style="margin:0 0 12px">Activités pas à pas, à réaliser du début à la fin dans l’application. Chaque étape est expliquée, guidée et vérifiée automatiquement.</p>' +
    (actSuiviOk() ? '<div id="acT">' + tabs([['liste', 'Activités'], ['suivi', 'Suivi de la classe']], cur) + '</div>' : '') + '<div id="actV"></div>';
  bindTabs($('#coT'), coursAller);
  if ($('#acT')) bindTabs($('#acT'), k => { SUB.activites = k; VIEWS.activites(); });
  const b = $('#actV');
  if (cur === 'suivi') { actTrace('evt', 'suivi'); return actSuivi(b); }
  const s = actLoad();
  const carte = a => {
    const d = s.done[a.id], enC = s.cur && s.cur.id === a.id;
    const st = enC ? `<span class="tag w">En cours — étape ${s.cur.step + 1} / ${a.etapes.length}</span>` : d ? `<span class="tag ok">Terminée — ${actNote(d.note)} / 20</span>` : '<span class="tag">À faire</span>';
    return `<div class="card actcard"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><h2 style="margin:0">${esc(a.titre)}</h2>${st}</div>
     <p class="mut" style="margin:6px 0">${a.pour === 'apprenant' ? 'Apprenant · ' : /^Administrateur/.test(a.niveau) ? '' : 'Administrateur · '}${esc(a.niveau)} · ${esc(a.duree)} · ${a.etapes.length} étapes</p><p>${a.situation}</p>
     <div class="row">${enC ? `<button class="btn p" data-rep="${a.id}">Reprendre</button>` : `<button class="btn ${d ? '' : 'p'}" data-fiche="${a.id}">${d ? 'Recommencer' : 'Commencer'}</button>`}<button class="btn" data-fiche="${a.id}" data-voir="1">${ic('eye')}Fiche activité</button>${d ? `<button class="btn" data-res="${a.id}">Mon résultat</button>` : ''}</div></div>`;
  };
  const fmt = [['docx', 'Word', 'file'], ['pdf', 'PDF', 'download'], ['pptx', 'PowerPoint', 'chart']];
  const niv = ACT_NIV.map(n => {
    const L = ACTIVITES.filter(a => a.palier === n.n && actPour(a)).sort((x, y) => (x.pour === 'apprenant' ? 0 : 1) - (y.pour === 'apprenant' ? 0 : 1));
    if (!L.length) return '';
    return `<div class="actniv" style="--nc:${n.c}"><div class="actnivh"><div><span class="actnb">Niveau ${n.n}</span><h2>${esc(n.nom)}</h2><p class="mut">${esc(n.court)} — ${esc(n.txt)}</p></div>
      <div class="row actdl"><span class="mut">Fiches du niveau ${n.n} :</span>${fmt.map(([x, l, i]) => `<button class="btn" data-doc="${n.f}.${x}" title="Télécharger les fiches du niveau ${n.n} au format ${l}">${ic(i)}${l}</button>`).join('')}</div></div>
      <div class="actgrid">${L.map(carte).join('')}</div></div>`;
  }).join('');
  b.innerHTML = (MODE !== 's' && CU.role !== 'apprenant' ? `<div class="card" style="border-left:4px solid var(--or)">Les activités logistiques se font sur les <b>données de simulation</b> : l’entrepôt réel n’est jamais modifié. Le panneau de guidage vous proposera de passer en simulation au bon moment.</div>` : '') +
    `<div class="card"><b>Trois niveaux de progression.</b> <span class="mut">Niveau 1 Découverte → Niveau 2 Application → Niveau 3 Maîtrise. Chaque niveau a ses fiches à télécharger en Word, PDF et PowerPoint (situation, objectifs, étapes, questions, grille de résultat).</span>${actSuiviOk() ? `<div class="row" style="margin-top:8px"><button class="btn" data-doc="CSFOP-TL_Activites_Corrige_formateur.pdf">${ic('check')}Corrigé des 3 niveaux (formateur, PDF)</button></div>` : ''}</div>` + niv;
  $$('[data-doc]', b).forEach(x => x.onclick = () => actDoc(x.dataset.doc, x));
  $$('[data-fiche]', b).forEach(x => x.onclick = () => actFiche(x.dataset.fiche));
  $$('[data-rep]', b).forEach(x => x.onclick = () => { const s2 = actLoad(); s2.cur.min = false; actSave(s2); actPanel(); const e = actDef(s2.cur.id).etapes[s2.cur.step]; if (e.mod && MODMAP[e.mod]) location.hash = e.mod; });
  $$('[data-res]', b).forEach(x => x.onclick = () => actResultat(actDef(x.dataset.res), actLoad().done[x.dataset.res]));
};
const ACT_NIV = [
  { n: 1, nom: 'Découverte', court: 'Je me repère', txt: 'prendre en main le WMS et ouvrir les comptes', c: '#1E7A4C', f: 'CSFOP-TL_Activites_Niveau1_Decouverte' },
  { n: 2, nom: 'Application', court: 'J’applique une procédure', txt: 'commande urgente, inventaire tournant, séance de simulation', c: '#2A6FB5', f: 'CSFOP-TL_Activites_Niveau2_Application' },
  { n: 3, nom: 'Maîtrise', court: 'Je gère un processus complet', txt: 'circuit complet de la marchandise et sécurité des données', c: '#B4570C', f: 'CSFOP-TL_Activites_Niveau3_Maitrise' }
];
/* Téléchargement d'un document d'activités (dossier activites/) ; en hors ligne (file://), ouverture directe du fichier */
/* Version en ligne : les fichiers Word et PowerPoint sont stockés comme ressources de l'application */
const ACT_BLOB = {
  'CSFOP-TL_Activites_Niveau1_Decouverte.docx': '484f31d9bdd024d10a388f6bce2cbe08', 'CSFOP-TL_Activites_Niveau1_Decouverte.pptx': '8d49286cc78a2e29e24e5c61a7513344',
  'CSFOP-TL_Activites_Niveau2_Application.docx': '28fd62acdf9baaa8d5561d3b17e14e1f', 'CSFOP-TL_Activites_Niveau2_Application.pptx': '7c1c305479318ca030662d2ebc5837b4',
  'CSFOP-TL_Activites_Niveau3_Maitrise.docx': '62dd61a30b02cf0c52342f9b74d15a35', 'CSFOP-TL_Activites_Niveau3_Maitrise.pptx': '1109b145a896828f2e356fdae081d12e'
};
async function actDoc(f, btn) {
  const url = 'activites/' + f; if (btn) btn.disabled = true;
  try {
    let r = await fetch(url).catch(() => null);
    if (r && r.ok && /text\/html/.test(r.headers.get('content-type') || '')) r = null; // page d'accueil renvoyée à la place du fichier
    if ((!r || !r.ok) && ACT_BLOB[f] && location.protocol !== 'file:') r = await fetch('/_blob/' + ACT_BLOB[f]);
    if (!r || !r.ok) throw new Error(r ? r.status : 'réseau');
    await saveFile(f, await r.blob());
  }
  catch (e) { if (location.protocol === 'file:') window.open(url, '_blank'); else toast('Téléchargement impossible pour le moment.', 'e'); }
  finally { if (btn) btn.disabled = false; }
}
function actFiche(id) {
  const a = actDef(id), s = actLoad();
  openModal('Fiche activité — ' + a.titre, `<p class="mut">Niveau ${a.palier} · ${esc((ACT_NIV[a.palier - 1] || {}).nom || '')} · ${esc(a.niveau)} · durée indicative ${esc(a.duree)}</p>
   <h3>Situation professionnelle</h3><p>${a.situation}</p>
   <div class="g2"><div><h3>Objectifs</h3><ul>${a.objectifs.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div><div><h3>Compétences mobilisées</h3><ul>${a.competences.map(o => `<li>${esc(o)}</li>`).join('')}</ul></div></div>
   <h3>Déroulement</h3><ol>${a.etapes.map(e => `<li><b>${esc(e.t)}</b>${e.mod && MODMAP[e.mod] ? ` <span class="mut">— ${esc(MODMAP[e.mod].t)}</span>` : ''}</li>`).join('')}<li><b>Bilan</b> <span class="mut">— ${a.bilan.length} questions</span></li></ol>
   <p class="mut">Le panneau de guidage reste affiché pendant toute l’activité. Chaque étape est vérifiée automatiquement. Les indices sont disponibles mais comptent dans la note (0,5 point chacun, 4 points au maximum).</p>
   <div class="foot"><button class="btn" data-x="close">Fermer</button><button class="btn p" id="actGoS">${s.cur && s.cur.id !== id ? 'Démarrer (remplace l’activité en cours)' : s.cur ? 'Recommencer depuis le début' : 'Démarrer l’activité'}</button></div>`, true);
  $('#actGoS').onclick = async () => { if (s.cur && !(await ask('Une activité est déjà en cours. La remplacer ?', { ok: 'Remplacer' }))) return; actStart(id); };
}
function actSuivi(b) {
  const L = (D.activites || []).slice().sort((x, y) => String(y.maj).localeCompare(String(x.maj)));
  const grp = [...new Set([...classesListe(), ...L.map(r => r.groupe).filter(Boolean)])];
  const sel = actSuivi.g || '';
  const rows = L.filter(r => !sel || r.groupe === sel);
  const fin = rows.filter(r => r.statut === 'terminée'), moy = fin.length ? (fin.reduce((t, r) => t + (+r.note || 0), 0) / fin.length) : null;
  b.innerHTML = `<div class="actk" style="margin-bottom:12px"><div class="kpi"><small>Activités en cours</small><b>${rows.filter(r => r.statut === 'en cours').length}</b></div><div class="kpi"><small>Activités terminées</small><b>${fin.length}</b></div><div class="kpi"><small>Note moyenne</small><b>${moy == null ? '—' : (Math.round(moy * 10) / 10).toString().replace('.', ',') + ' / 20'}</b></div></div>
   <div class="card"><div class="f" style="margin:0 0 10px"><label>Groupe / classe<select id="actGrp">${opts(grp, sel, 'Tous')}</select></label></div>
   ${table([{ l: 'Apprenant', f: r => r.nom }, { l: 'Groupe', f: r => r.groupe || '—' }, { l: 'Activité', f: r => r.titre }, { l: 'Avancement', f: r => `${Math.min(r.etape, r.total)} / ${r.total}` }, { l: 'Indices', f: r => r.indices, r: 1 }, { l: 'Note', f: r => r.note == null ? '—' : actNote(r.note) + '\u00a0/\u00a020', r: 1 }, { l: 'Statut', f: r => r.statut }, { l: 'Mise à jour', f: r => fmtD(r.maj) }], rows)}</div>`;
  $('#actGrp').onchange = e => { actSuivi.g = e.target.value; actSuivi(b); };
}

/* Rétablir le panneau après connexion / rechargement */
setTimeout(actTick, 800);
