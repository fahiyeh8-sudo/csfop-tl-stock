/* CSFOP-TL STOCK — Cours et exercices : manuel (hors ligne), exercices corrigés et assistant IA */

/* ---------- 1. Cours manuels (Markdown) ---------- */
const COURS = [
  { id: 'reception', t: 'La réception des marchandises', m: 'reception', md: `## Objectifs
- Préparer l'arrivée d'une livraison (quai, matériel, documents).
- Réaliser les contrôles quantitatif et qualitatif.
- Émettre des réserves précises et les confirmer dans les délais.

## L'essentiel
La réception est le **premier point de contrôle** de l'entrepôt : une erreur acceptée ici se retrouve dans le stock, puis chez le client.

| Étape | Ce que fait l'agent | Document |
|---|---|---|
| 1. Préparer | Consulter les commandes attendues, libérer un quai | Bon de commande |
| 2. Accueillir | Vérifier le transporteur, les plombs, le nombre de colis | Lettre de voiture (CMR) |
| 3. Contrôle quantitatif | Compter colis puis unités, comparer BL / BC / réel | Bon de livraison fournisseur |
| 4. Contrôle qualitatif | État des emballages, DLC/DLUO, conformité du produit | Fiche de contrôle |
| 5. Réserves | Écrire des réserves **précises** sur le document du transporteur | Fiche de réserves |
| 6. Valider | Saisir la réception, étiqueter, mettre en stock | Fiche de réception |

## Les réserves
- Elles sont écrites **devant le chauffeur**, datées et signées par les deux parties.
- Elles sont **précises** : « 2 sacs de riz déchirés sur 30, contenu répandu », jamais « sous réserve de déballage ».
- Elles sont confirmées par **lettre recommandée dans les 3 jours** (hors jours fériés) au transporteur.

## Formules
- **Taux de conformité** = colis conformes ÷ colis reçus × 100
- **Écart de livraison** = quantité livrée − quantité commandée

## Exemple chiffré
Commande : 120 cartons d'huile 5 L. BL : 120. Comptés : 118, dont 3 cartons écrasés.
- Écart quantitatif : 118 − 120 = **−2 cartons** (manquants).
- Acceptés : 118 − 3 = **115 cartons**. Conformité : 115 ÷ 118 × 100 = **97,5 %**.
- Réserves : « 2 cartons manquants ; 3 cartons écrasés, bidons fuyants, refusés ».

## À retenir
- On compare toujours **trois quantités** : commandée, annoncée (BL), réellement reçue.
- Sans réserve écrite, le recours contre le transporteur est presque impossible.` },

  { id: 'stockage', t: 'Le stockage et l’adressage', m: 'stockage', md: `## Objectifs
- Lire et utiliser une adresse de stockage.
- Choisir un emplacement adapté au produit.
- Appliquer les règles de sécurité du stockage.

## L'adresse de stockage
Une adresse indique où se trouve un produit, du plus grand au plus petit :
**Zone – Allée – Travée (colonne) – Niveau – Emplacement (alvéole)**. Exemple dans CSFOP-TL STOCK : **STK-A-02-1-01** = zone stockage (STK), allée A, travée 02, niveau 1, emplacement 01.

| Élément | Codage | Exemple |
|---|---|---|
| Zone | REC réception, STK stockage, PRE préparation, EXP expédition | STK |
| Allée | une lettre | A |
| Travée | colonne du rack, sur 2 chiffres | 02 |
| Niveau | 0 = sol, 1 = premier niveau… | 1 |
| Emplacement | alvéole dans la travée, sur 2 chiffres | 01 |

## Les modes de stockage
| Mode | Principe | Avantage | Limite |
|---|---|---|---|
| Emplacement fixe | Chaque article a sa place | Facile à retrouver | Places vides quand le stock baisse |
| Emplacement libre (banalisé) | Le produit va dans une place libre | Bon taux de remplissage | Exige un système informatique fiable |
| Mixte | Picking fixe + réserve libre | Le meilleur des deux | Gestion des réapprovisionnements |

## Règles de rangement
- Les produits les plus demandés (**classe A**) près de la zone de préparation, à hauteur d'homme.
- Les charges lourdes en bas, les légères en haut.
- Respect des **charges maximales** affichées sur les racks.
- Produits dangereux, alimentaires et non alimentaires séparés.
- Gestion **FIFO** (premier entré, premier sorti) ou **FEFO** (premier périmé, premier sorti) pour les denrées.

## Formules
- **Taux d'occupation** = emplacements occupés ÷ emplacements totaux × 100
- **Capacité d'une palette** = nombre de colis par couche × nombre de couches

## Exemple chiffré
Le magasin compte 80 emplacements, dont 62 occupés : taux d'occupation = 62 ÷ 80 × 100 = **77,5 %**.
Une palette de sucre : 8 sacs par couche × 6 couches = **48 sacs**.

## À retenir
- Une adresse = un seul endroit ; un produit mal rangé est un produit perdu.
- FEFO pour tout ce qui a une date de péremption.` },

  { id: 'gestion', t: 'La gestion des stocks', m: 'articles', md: `## Objectifs
- Distinguer stock physique, réservé et disponible.
- Calculer le stock moyen, la rotation et la couverture.
- Déterminer le stock de sécurité et le point de commande.

## Les notions
- **Stock physique** : ce qui est réellement dans l'entrepôt.
- **Stock réservé** : quantité déjà promise à des commandes clients non expédiées.
- **Stock disponible** = stock physique − stock réservé.
- **Stock minimum (alerte)** : seuil en dessous duquel il faut commander.
- **Stock maximum** : niveau à ne pas dépasser (place, argent immobilisé).

## Formules
| Indicateur | Formule |
|---|---|
| Stock moyen | (stock initial + stock final) ÷ 2 |
| Taux de rotation | sorties de la période ÷ stock moyen |
| Couverture (en jours) | stock moyen ÷ consommation journalière |
| Stock de sécurité | consommation journalière × jours de sécurité |
| Point de commande | consommation journalière × délai de livraison + stock de sécurité |
| Valeur du stock | quantité × prix unitaire (FDJ) |

## Exemple chiffré
Riz basmati, sac de 25 kg à 4 500 FDJ. Stock au 1er janvier : 140 sacs ; au 31 janvier : 100 sacs. Sorties de janvier : 600 sacs (30 jours).
- Stock moyen = (140 + 100) ÷ 2 = **120 sacs**.
- Rotation = 600 ÷ 120 = **5 fois** dans le mois.
- Consommation journalière = 600 ÷ 30 = **20 sacs/jour** ; couverture = 120 ÷ 20 = **6 jours**.
- Délai fournisseur 4 jours, sécurité 2 jours : stock de sécurité = 20 × 2 = **40 sacs** ; point de commande = 20 × 4 + 40 = **120 sacs**.
- Valeur du stock final = 100 × 4 500 = **450 000 FDJ**.

## À retenir
- On vend ce qui est **disponible**, pas ce qui est physique.
- Plus la rotation est élevée, moins l'argent reste immobilisé.` },

  { id: 'abc', t: 'L’analyse ABC (Pareto)', m: 'tableau-de-bord', md: `## Objectifs
- Classer les articles selon leur importance.
- Adapter l'emplacement et la fréquence de contrôle à chaque classe.

## Le principe (loi 20/80)
Environ **20 % des articles** font **80 % de l'activité** (valeur des sorties ou nombre de lignes).

| Classe | % des articles | % de la valeur | Gestion |
|---|---|---|---|
| A | ≈ 20 % | ≈ 80 % | Suivi serré, inventaire fréquent, emplacement proche |
| B | ≈ 30 % | ≈ 15 % | Suivi normal |
| C | ≈ 50 % | ≈ 5 % | Suivi simplifié, emplacements éloignés |

## Méthode
1. Calculer pour chaque article la **valeur des sorties** = quantité sortie × prix unitaire.
2. Classer les articles par valeur **décroissante**.
3. Calculer le **pourcentage cumulé** de la valeur.
4. Couper : jusqu'à 80 % = A ; de 80 à 95 % = B ; au-delà = C.

## Exemple chiffré
| Article | Valeur des sorties (FDJ) | % | % cumulé | Classe |
|---|---|---|---|---|
| Riz 25 kg | 540 000 | 54 % | 54 % | A |
| Huile 5 L | 250 000 | 25 % | 79 % | A |
| Sucre 50 kg | 110 000 | 11 % | 90 % | B |
| Farine 50 kg | 60 000 | 6 % | 96 % | C |
| Lait en poudre | 40 000 | 4 % | 100 % | C |
| **Total** | **1 000 000** | 100 % | | |

## À retenir
- L'ABC se fait sur la **valeur** (ou les lignes), jamais sur la seule quantité.
- Les articles A sont placés au plus près de la zone d'expédition.` },

  { id: 'preparation', t: 'La préparation de commandes', m: 'preparation', md: `## Objectifs
- Choisir une méthode de préparation adaptée.
- Lire un bon de préparation et prélever sans erreur.
- Calculer la productivité et le taux d'erreur.

## Les méthodes
| Méthode | Principe | Quand l'utiliser |
|---|---|---|
| Commande par commande | Le préparateur fait une commande complète | Peu de commandes, grosses commandes |
| Préparation groupée (batch) | Plusieurs commandes en une tournée, tri ensuite | Nombreuses petites commandes |
| Par zone | Chaque préparateur reste dans sa zone | Grand entrepôt |
| Homme vers produit / produit vers homme | Le préparateur se déplace, ou le produit vient à lui | Selon l'équipement |

## Les étapes
1. Recevoir le **bon de préparation** (liste de prélèvement triée par adresse).
2. Prélever dans l'ordre des adresses pour limiter les déplacements.
3. Contrôler (quantité, référence, état), puis colisage et étiquetage.
4. Déposer en zone d'expédition et valider dans l'application.

## Formules
- **Productivité** = lignes préparées ÷ heures travaillées (lignes/heure)
- **Taux d'erreur** = lignes erronées ÷ lignes préparées × 100
- **Taux de service** = commandes livrées complètes et à l'heure ÷ commandes totales × 100

## Exemple chiffré
Un préparateur prépare 216 lignes en 8 heures, avec 3 lignes erronées.
- Productivité = 216 ÷ 8 = **27 lignes/heure**.
- Taux d'erreur = 3 ÷ 216 × 100 = **1,39 %**.

## À retenir
- Le bon de préparation est trié par **adresse**, pas par ordre de la commande client.
- Une erreur de préparation coûte bien plus cher qu'une minute de contrôle.` },

  { id: 'expedition', t: 'L’expédition et le transport', m: 'expedition', md: `## Objectifs
- Contrôler une commande avant départ.
- Établir les documents d'expédition.
- Choisir un véhicule et calculer un chargement.

## Les documents
| Document | Rôle |
|---|---|
| Bon de livraison (BL) | Liste ce qui est livré au client ; signé à la réception |
| Lettre de voiture / CMR | Contrat de transport entre expéditeur et transporteur |
| Liste de colisage | Détail des colis, poids et dimensions |
| Facture | Document commercial (prix en FDJ) |

## Contrôles avant départ
- Nombre de colis = BL ; étiquettes lisibles ; adresse correcte.
- Poids total ≤ **charge utile** du véhicule ; volume ≤ volume utile.
- Calage et arrimage de la marchandise ; documents remis au chauffeur.

## Formules
- **Poids total** = Σ (nombre de colis × poids d'un colis)
- **Volume d'un colis** = longueur × largeur × hauteur (en m³)
- **Taux de remplissage** = poids (ou volume) chargé ÷ capacité × 100
- **Coût du transport par colis** = coût total ÷ nombre de colis

## Exemple chiffré
Expédition vers le Port de Djibouti : 60 sacs de riz de 25 kg et 40 cartons d'huile de 20 kg. Camion : charge utile 3,5 t.
- Poids = 60 × 25 + 40 × 20 = 1 500 + 800 = **2 300 kg**.
- Taux de remplissage en poids = 2 300 ÷ 3 500 × 100 = **65,7 %**.
- Coût de la course 18 000 FDJ : 18 000 ÷ 100 colis = **180 FDJ par colis**.

## À retenir
- On ne dépasse jamais la charge utile : danger et infraction.
- Le BL signé par le client est la preuve de la livraison.` },

  { id: 'inventaire', t: 'L’inventaire', m: 'inventaire', md: `## Objectifs
- Organiser un comptage fiable.
- Calculer et analyser les écarts.
- Mesurer la fiabilité du stock.

## Les types d'inventaire
| Type | Principe |
|---|---|
| Inventaire annuel (complet) | Tout le stock est compté à une date, activité arrêtée |
| Inventaire tournant | Une partie des articles est comptée chaque semaine (A plus souvent) |
| Inventaire permanent | Le stock théorique est tenu à jour par l'informatique à chaque mouvement |

## Méthode de comptage
- Deux équipes comptent **à l'aveugle** (sans connaître le stock théorique).
- En cas de différence entre les deux comptages, on **recompte**.
- On analyse la cause des écarts **avant** de régulariser.

## Formules
- **Écart** = stock compté (réel) − stock théorique
- **Valeur de l'écart** = écart × prix unitaire
- **Taux de fiabilité** = références sans écart ÷ références comptées × 100

## Exemple chiffré
50 références comptées, 46 sans écart. Pour le sucre : théorique 85 sacs, compté 82 sacs, 6 200 FDJ le sac.
- Écart sucre = 82 − 85 = **−3 sacs** ; valeur = −3 × 6 200 = **−18 600 FDJ**.
- Fiabilité = 46 ÷ 50 × 100 = **92 %**.

## À retenir
- Un écart négatif = démarque (casse, vol, erreur de saisie ou de préparation).
- La régularisation se fait après validation du responsable.` },

  { id: 'securite', t: 'Sécurité, PRAP et engins', m: 'caristes', md: `## Objectifs
- Identifier les risques de l'entrepôt.
- Appliquer les gestes et postures (PRAP).
- Connaître les règles d'utilisation des engins de manutention.

## Les principaux risques
| Risque | Exemple | Prévention |
|---|---|---|
| Chute de plain-pied | Film plastique au sol | Allées dégagées, rangement |
| Chute d'objets | Colis mal gerbé en hauteur | Respect des charges, filets, casque |
| Collision engin / piéton | Chariot en marche arrière | Allées séparées, avertisseur, gilet |
| Troubles musculo-squelettiques | Port de sacs de 50 kg | PRAP, aides à la manutention |
| Chaleur | Travail sous tôle à Djibouti | Hydratation, pauses, horaires adaptés |

## PRAP : les principes de base
- Rapprocher la charge du corps, **dos droit**, jambes fléchies.
- Assurer une prise solide, pieds écartés, éviter les torsions.
- Utiliser une aide mécanique dès que possible (transpalette, diable).

## Les engins
- Le chariot élévateur exige une **formation** et une **autorisation de conduite** délivrée par l'employeur (en France, le CACES en est la référence).
- Vérification de l'engin avant chaque prise de poste.
- Fourches baissées pendant les déplacements ; jamais de passager.

## À retenir
- Les EPI : chaussures de sécurité, gilet haute visibilité, gants, casque selon la zone.
- Tout incident ou presque-accident se signale au responsable.` },

  { id: 'kpi', t: 'Les indicateurs de performance (KPI)', m: 'tableau-de-bord', md: `## Objectifs
- Calculer et interpréter les indicateurs clés de l'entrepôt.
- Proposer une action corrective quand un indicateur se dégrade.

## Les indicateurs
| Indicateur | Formule | Objectif courant |
|---|---|---|
| Taux de service | commandes complètes et à l'heure ÷ commandes × 100 | ≥ 95 % |
| Taux d'erreur de préparation | lignes erronées ÷ lignes × 100 | ≤ 1 % |
| Productivité | lignes ÷ heures | selon l'activité |
| Taux de rupture | références en rupture ÷ références × 100 | ≤ 2 % |
| Fiabilité des stocks | références sans écart ÷ références comptées × 100 | ≥ 98 % |
| Taux d'occupation | emplacements occupés ÷ emplacements × 100 | 80 à 90 % |
| Délai de réception | heure de rangement − heure d'arrivée | le plus court possible |

## Exemple chiffré
En une semaine : 250 commandes, dont 238 livrées complètes et à l'heure.
- Taux de service = 238 ÷ 250 × 100 = **95,2 %** : objectif atteint.
- 4 références en rupture sur 120 : taux de rupture = 4 ÷ 120 × 100 = **3,3 %** : au-dessus de l'objectif, il faut revoir les points de commande.

## À retenir
- Un indicateur n'a de sens que comparé à un **objectif** et suivi dans le temps.
- Chaque dérive doit conduire à une **action** (cause, mesure, responsable, délai).` }
];

/* ---------- 2. Exercices corrigés (auto-correction) ---------- */
// q: énoncé ; t: 'num' (r = résultat, tol = tolérance, u = unité) ou 'qcm' (c = choix, r = index juste) ; corr = corrigé détaillé
const EXOS = [
  { c: 'reception', t: 'Livraison de farine', enonce: 'Le bon de commande prévoit 80 sacs de farine de 50 kg. Le bon de livraison annonce 80 sacs. Vous comptez 77 sacs, dont 2 sacs percés.', q: [
    { q: 'Écart quantitatif (reçu − commandé), en sacs :', t: 'num', r: -3, u: 'sacs', corr: '77 − 80 = −3 sacs manquants.' },
    { q: 'Nombre de sacs acceptés :', t: 'num', r: 75, u: 'sacs', corr: '77 reçus − 2 percés refusés = 75 sacs acceptés.' },
    { q: 'Taux de conformité (sacs conformes ÷ sacs reçus × 100), en % :', t: 'num', r: 97.4, tol: 0.1, u: '%', corr: '75 ÷ 77 × 100 = 97,4 %.' },
    { q: 'Quelle réserve est correcte ?', t: 'qcm', c: ['Sous réserve de déballage', 'Livraison non conforme', '3 sacs manquants ; 2 sacs percés, farine répandue, refusés', 'Colis abîmés'], r: 2, corr: 'Une réserve doit être précise : nombre, nature du dommage, décision. Les formules vagues n’ont aucune valeur.' }] },
  { c: 'reception', t: 'Délais et documents', enonce: 'Questions de connaissances sur la réception.', q: [
    { q: 'Dans quel délai les réserves sont-elles confirmées au transporteur ?', t: 'qcm', c: ['24 heures', '3 jours (hors jours fériés)', '8 jours', '1 mois'], r: 1, corr: 'Confirmation par lettre recommandée dans les 3 jours, hors jours fériés.' },
    { q: 'Sur quel document le transporteur signe-t-il les réserves ?', t: 'qcm', c: ['La facture', 'Le bon de commande', 'La lettre de voiture / le bon de livraison', 'La fiche de stock'], r: 2, corr: 'Les réserves sont portées sur le document de transport (lettre de voiture / BL) signé par le chauffeur.' }] },
  { c: 'stockage', t: 'Adressage et occupation', enonce: 'L’entrepôt compte 4 allées de 10 travées sur 3 niveaux. 96 emplacements sont occupés.', q: [
    { q: 'Nombre total d’emplacements :', t: 'num', r: 120, u: 'emplacements', corr: '4 × 10 × 3 = 120 emplacements.' },
    { q: 'Taux d’occupation, en % :', t: 'num', r: 80, u: '%', corr: '96 ÷ 120 × 100 = 80 %.' },
    { q: 'Dans l’adresse STK-B-07-2-03, que signifie « 2 » ?', t: 'qcm', c: ['La zone', 'L’allée', 'La travée', 'Le niveau'], r: 3, corr: 'Zone stockage, allée B, travée 07, niveau 2, emplacement 03.' },
    { q: 'Pour du lait en poudre avec date de péremption, on applique :', t: 'qcm', c: ['LIFO', 'FIFO', 'FEFO', 'Aucune règle'], r: 2, corr: 'FEFO : premier périmé, premier sorti.' }] },
  { c: 'gestion', t: 'Huile 5 L : rotation et point de commande', enonce: 'Carton d’huile 5 L à 7 800 FDJ. Stock initial : 90 cartons, stock final : 70 cartons. Sorties du mois (30 jours) : 480 cartons. Délai de livraison : 5 jours ; sécurité : 3 jours.', q: [
    { q: 'Stock moyen :', t: 'num', r: 80, u: 'cartons', corr: '(90 + 70) ÷ 2 = 80 cartons.' },
    { q: 'Taux de rotation du mois :', t: 'num', r: 6, u: 'fois', corr: '480 ÷ 80 = 6 fois.' },
    { q: 'Consommation journalière :', t: 'num', r: 16, u: 'cartons/jour', corr: '480 ÷ 30 = 16 cartons par jour.' },
    { q: 'Stock de sécurité :', t: 'num', r: 48, u: 'cartons', corr: '16 × 3 = 48 cartons.' },
    { q: 'Point de commande :', t: 'num', r: 128, u: 'cartons', corr: '16 × 5 + 48 = 80 + 48 = 128 cartons.' },
    { q: 'Valeur du stock final, en FDJ :', t: 'num', r: 546000, u: 'FDJ', corr: '70 × 7 800 = 546 000 FDJ.' }] },
  { c: 'gestion', t: 'Stock disponible', enonce: 'Stock physique de sucre : 140 sacs. Commandes clients non encore expédiées : 55 sacs. Un client demande 100 sacs.', q: [
    { q: 'Stock disponible :', t: 'num', r: 85, u: 'sacs', corr: '140 − 55 = 85 sacs disponibles.' },
    { q: 'Peut-on servir entièrement le client ?', t: 'qcm', c: ['Oui, il y a 140 sacs', 'Non, seuls 85 sacs sont disponibles', 'Oui, en annulant une autre commande', 'On ne peut pas savoir'], r: 1, corr: 'On vend le disponible : 85 sacs. Il faut proposer une livraison partielle ou un délai.' }] },
  { c: 'abc', t: 'Classement ABC', enonce: 'Valeur des sorties annuelles (FDJ) : Riz 1 200 000 ; Huile 500 000 ; Sucre 150 000 ; Farine 100 000 ; Lait 50 000. Total 2 000 000.', q: [
    { q: 'Part du riz dans la valeur totale, en % :', t: 'num', r: 60, u: '%', corr: '1 200 000 ÷ 2 000 000 × 100 = 60 %.' },
    { q: 'Pourcentage cumulé riz + huile, en % :', t: 'num', r: 85, u: '%', corr: '60 % + 25 % = 85 %.' },
    { q: 'Avec la coupure A ≤ 80 %, l’huile (cumul 85 %) est en classe :', t: 'qcm', c: ['A', 'B', 'C'], r: 1, corr: 'Le cumul dépasse 80 % : l’huile est en B (règle stricte). Certains formateurs la laissent en A car elle franchit le seuil : justifiez toujours votre règle.' },
    { q: 'Où placer les articles de classe A ?', t: 'qcm', c: ['Au dernier niveau des racks', 'Près de la zone de préparation, à hauteur d’homme', 'Dans la zone de quarantaine', 'Peu importe'], r: 1, corr: 'Les articles A sont les plus mouvementés : on réduit les déplacements et la pénibilité.' }] },
  { c: 'preparation', t: 'Productivité d’une équipe', enonce: 'Trois préparateurs travaillent 7 heures chacun. Ils préparent 630 lignes, dont 9 erronées.', q: [
    { q: 'Heures travaillées au total :', t: 'num', r: 21, u: 'h', corr: '3 × 7 = 21 heures.' },
    { q: 'Productivité, en lignes par heure :', t: 'num', r: 30, u: 'lignes/h', corr: '630 ÷ 21 = 30 lignes par heure.' },
    { q: 'Taux d’erreur, en % :', t: 'num', r: 1.43, tol: 0.02, u: '%', corr: '9 ÷ 630 × 100 = 1,43 %.' },
    { q: 'Pour 60 petites commandes de 2 lignes, la méthode la plus efficace est :', t: 'qcm', c: ['Commande par commande', 'Préparation groupée (batch)', 'Inventaire tournant', 'Cross-docking'], r: 1, corr: 'Le batch regroupe les petites commandes dans une même tournée et réduit les déplacements.' }] },
  { c: 'expedition', t: 'Chargement d’un camion', enonce: 'À expédier : 50 sacs de sucre de 50 kg et 30 cartons d’huile de 20 kg. Camion : charge utile 3 t. Coût de la course : 24 000 FDJ.', q: [
    { q: 'Poids total, en kg :', t: 'num', r: 3100, u: 'kg', corr: '50 × 50 + 30 × 20 = 2 500 + 600 = 3 100 kg.' },
    { q: 'Le chargement est-il possible ?', t: 'qcm', c: ['Oui', 'Non, il dépasse la charge utile de 100 kg', 'Oui en roulant doucement', 'Non, il manque 1 000 kg'], r: 1, corr: '3 100 kg > 3 000 kg : surcharge de 100 kg. Il faut fractionner ou prendre un véhicule plus grand.' },
    { q: 'Coût du transport par colis, en FDJ :', t: 'num', r: 300, u: 'FDJ', corr: '24 000 ÷ 80 colis = 300 FDJ par colis.' },
    { q: 'Quel document prouve que le client a bien reçu la marchandise ?', t: 'qcm', c: ['La facture', 'Le bon de livraison signé par le client', 'Le bon de préparation', 'La fiche de stock'], r: 1, corr: 'Le BL signé (et éventuellement annoté de réserves) est la preuve de livraison.' }] },
  { c: 'inventaire', t: 'Écarts d’inventaire', enonce: 'Riz : théorique 210 sacs, compté 204 sacs, 4 500 FDJ le sac. Sur 60 références comptées, 54 n’ont aucun écart.', q: [
    { q: 'Écart sur le riz, en sacs :', t: 'num', r: -6, u: 'sacs', corr: '204 − 210 = −6 sacs.' },
    { q: 'Valeur de l’écart, en FDJ :', t: 'num', r: -27000, u: 'FDJ', corr: '−6 × 4 500 = −27 000 FDJ.' },
    { q: 'Taux de fiabilité, en % :', t: 'num', r: 90, u: '%', corr: '54 ÷ 60 × 100 = 90 %.' },
    { q: 'Pourquoi compter « à l’aveugle » ?', t: 'qcm', c: ['Pour aller plus vite', 'Pour ne pas être influencé par le stock théorique', 'Parce que l’éclairage est faible', 'Ce n’est pas recommandé'], r: 1, corr: 'Le compteur qui connaît le chiffre attendu a tendance à « trouver » ce chiffre.' }] },
  { c: 'securite', t: 'Prévention des risques', enonce: 'Questions de prévention en entrepôt.', q: [
    { q: 'Pendant un déplacement en chariot élévateur, les fourches sont :', t: 'qcm', c: ['En hauteur pour mieux voir', 'Baissées, à environ 15 cm du sol', 'Inclinées vers l’avant', 'Peu importe'], r: 1, corr: 'Fourches basses et mât incliné en arrière : la charge est stable et la visibilité meilleure.' },
    { q: 'Pour soulever un sac de 25 kg :', t: 'qcm', c: ['Dos rond, jambes tendues', 'Dos droit, jambes fléchies, charge près du corps', 'Bras tendus devant soi', 'En tournant le buste'], r: 1, corr: 'Principes PRAP : dos droit, jambes fléchies, charge contre le corps, pas de torsion.' },
    { q: 'Un collègue a failli être heurté par un chariot, sans blessure. On :', t: 'qcm', c: ['Ne dit rien', 'Signale le presque-accident au responsable', 'Attend qu’un accident arrive', 'Le note dans son carnet personnel'], r: 1, corr: 'Les presque-accidents se signalent : ils révèlent un danger à corriger.' }] },
  { c: 'kpi', t: 'Tableau de bord hebdomadaire', enonce: 'Semaine 12 : 320 commandes, dont 296 complètes et à l’heure. 2 400 lignes préparées en 96 heures, 18 lignes erronées. 5 références en rupture sur 125.', q: [
    { q: 'Taux de service, en % :', t: 'num', r: 92.5, tol: 0.05, u: '%', corr: '296 ÷ 320 × 100 = 92,5 %.' },
    { q: 'Productivité, en lignes par heure :', t: 'num', r: 25, u: 'lignes/h', corr: '2 400 ÷ 96 = 25 lignes par heure.' },
    { q: 'Taux d’erreur, en % :', t: 'num', r: 0.75, tol: 0.01, u: '%', corr: '18 ÷ 2 400 × 100 = 0,75 %.' },
    { q: 'Taux de rupture, en % :', t: 'num', r: 4, u: '%', corr: '5 ÷ 125 × 100 = 4 %.' },
    { q: 'Quel indicateur demande une action en priorité (objectifs : service ≥ 95 %, erreur ≤ 1 %, rupture ≤ 2 %) ?', t: 'qcm', c: ['Le taux d’erreur', 'La productivité', 'Le taux de service et le taux de rupture', 'Aucun'], r: 2, corr: 'Service 92,5 % < 95 % et rupture 4 % > 2 % : les deux sont liés. Il faut revoir les points de commande.' }] },
  { c: 'reception', t: 'Délai de réception', enonce: 'Un camion arrive au quai à 8 h 10. Le déchargement, les contrôles et le rangement sont terminés à 9 h 35.', q: [
    { q: 'Délai de réception, en minutes :', t: 'num', r: 85, u: 'min', corr: 'De 8 h 10 à 9 h 35 : 50 min + 35 min = 85 minutes.' },
    { q: 'Pour le contrôle quantitatif, on compare :', t: 'qcm', c: ['Le BL et la facture', 'La quantité commandée (BC), la quantité annoncée (BL) et la quantité réellement reçue', 'Le stock théorique et le stock compté', 'Le poids du camion et sa charge utile'], r: 1, corr: 'Trois quantités : commandée, annoncée par le fournisseur, réellement reçue.' }] },
  { c: 'stockage', t: 'Palettisation', enonce: 'Cartons de 40 × 30 × 25 cm (L × l × h) sur une palette de 120 × 80 cm. Hauteur maximale palette comprise : 1,50 m ; la palette mesure 15 cm de haut.', q: [
    { q: 'Nombre de cartons par couche (meilleure orientation : 30 cm sur la longueur de 120) :', t: 'num', r: 8, u: 'cartons', corr: '120 ÷ 30 = 4 et 80 ÷ 40 = 2, soit 4 × 2 = 8 cartons (l’autre sens ne donne que 3 × 2 = 6).' },
    { q: 'Nombre de couches :', t: 'num', r: 5, u: 'couches', corr: '(150 − 15) ÷ 25 = 5,4 : on garde 5 couches entières.' },
    { q: 'Nombre de cartons par palette :', t: 'num', r: 40, u: 'cartons', corr: '8 × 5 = 40 cartons.' },
    { q: 'Nombre de palettes pour 200 cartons :', t: 'num', r: 5, u: 'palettes', corr: '200 ÷ 40 = 5 palettes.' }] },
  { c: 'stockage', t: 'Choisir un emplacement', enonce: 'Questions sur les modes de stockage.', q: [
    { q: 'Le riz est l’article le plus vendu. On le range :', t: 'qcm', c: ['Au dernier niveau, au fond de l’allée', 'Près de la zone de préparation, au niveau 0 ou 1', 'En zone de quarantaine', 'Avec les produits d’entretien'], r: 1, corr: 'Article à forte rotation : au plus près de la préparation et à hauteur d’homme.' },
    { q: 'Le principal risque de l’emplacement libre (banalisé) est :', t: 'qcm', c: ['Il gaspille de la place', 'On ne retrouve plus un produit si l’adresse n’est pas saisie correctement', 'Il interdit le FIFO', 'Il est réservé aux produits dangereux'], r: 1, corr: 'En emplacement libre, seule l’adresse enregistrée permet de retrouver le produit.' },
    { q: 'Les produits d’entretien (javel) et les denrées alimentaires :', t: 'qcm', c: ['Peuvent être sur la même palette', 'Sont stockés dans des zones séparées', 'Sont rangés ensemble s’ils sont emballés', 'Sont rangés par ordre alphabétique'], r: 1, corr: 'Séparation obligatoire pour éviter toute contamination.' }] },
  { c: 'gestion', t: 'Quantité à commander', enonce: 'Riz 25 kg à 4 500 FDJ. Stock maximum : 300 sacs. Le stock disponible vient d’atteindre le point de commande : 120 sacs. On commande pour remonter au stock maximum.', q: [
    { q: 'Quantité à commander :', t: 'num', r: 180, u: 'sacs', corr: '300 − 120 = 180 sacs.' },
    { q: 'Valeur de la commande, en FDJ :', t: 'num', r: 810000, u: 'FDJ', corr: '180 × 4 500 = 810 000 FDJ.' },
    { q: 'Le stock passe sous le stock minimum. Que fait le responsable ?', t: 'qcm', c: ['Il attend l’inventaire', 'Il lance une commande fournisseur, en urgence si besoin', 'Il bloque toutes les expéditions', 'Il augmente le prix de vente'], r: 1, corr: 'Le stock minimum est un seuil d’alerte : il faut réapprovisionner sans attendre.' }] },
  { c: 'abc', t: 'Cumul et classes', enonce: 'Valeur des sorties (FDJ), déjà classée : Riz 450 000 ; Huile 300 000 ; Sucre 150 000 ; Farine 60 000 ; Lait 40 000.', q: [
    { q: 'Valeur totale des sorties, en FDJ :', t: 'num', r: 1000000, u: 'FDJ', corr: '450 000 + 300 000 + 150 000 + 60 000 + 40 000 = 1 000 000 FDJ.' },
    { q: 'Pourcentage cumulé riz + huile, en % :', t: 'num', r: 75, u: '%', corr: '(450 000 + 300 000) ÷ 1 000 000 × 100 = 75 %.' },
    { q: 'Pourcentage cumulé après le sucre, en % :', t: 'num', r: 90, u: '%', corr: '75 % + 15 % = 90 %.' },
    { q: 'Avec les coupures 80 % et 95 %, le sucre est en classe :', t: 'qcm', c: ['A', 'B', 'C'], r: 1, corr: 'Cumul de 90 %, entre 80 % et 95 % : classe B.' }] },
  { c: 'abc', t: 'Utiliser l’ABC', enonce: 'L’entrepôt gère 40 références. Les 8 premières représentent 79 % de la valeur des sorties.', q: [
    { q: 'Part des références en classe A, en % :', t: 'num', r: 20, u: '%', corr: '8 ÷ 40 × 100 = 20 % des références.' },
    { q: 'En inventaire tournant, les articles A sont comptés :', t: 'qcm', c: ['Une fois par an seulement', 'Plus souvent que les B et les C', 'Jamais', 'Moins souvent que les C'], r: 1, corr: 'Les articles A pèsent le plus : on les contrôle le plus souvent (par exemple chaque mois).' }] },
  { c: 'preparation', t: 'Temps de préparation', enonce: 'Une commande compte 12 lignes. Temps fixe (prise du bon, filmage, dépôt) : 6 minutes. Temps par ligne : 1,5 minute.', q: [
    { q: 'Temps de préparation de la commande, en minutes :', t: 'num', r: 24, u: 'min', corr: '6 + 12 × 1,5 = 6 + 18 = 24 minutes.' },
    { q: 'Nombre de commandes de ce type préparées en une heure :', t: 'num', r: 2.5, tol: 0.01, u: 'commandes', corr: '60 ÷ 24 = 2,5 commandes par heure.' },
    { q: 'Le bon de préparation est trié :', t: 'qcm', c: ['Par ordre alphabétique des articles', 'Dans l’ordre des adresses du parcours', 'Par prix décroissant', 'Dans l’ordre de saisie de la commande'], r: 1, corr: 'Tri par adresse : le préparateur fait un seul parcours, sans retour en arrière.' }] },
  { c: 'preparation', t: 'Taux de service', enonce: 'Sur un mois, 180 commandes ont été expédiées ; 171 ont été livrées complètes et à l’heure.', q: [
    { q: 'Taux de service, en % :', t: 'num', r: 95, u: '%', corr: '171 ÷ 180 × 100 = 95 %.' },
    { q: 'Nombre de commandes non conformes (incomplètes ou en retard) :', t: 'num', r: 9, u: 'commandes', corr: '180 − 171 = 9 commandes.' },
    { q: 'L’objectif est de 95 % ou plus. Il est :', t: 'qcm', c: ['Atteint', 'Non atteint'], r: 0, corr: '95 % = objectif : il est atteint, de justesse.' }] },
  { c: 'expedition', t: 'Volume chargé', enonce: '50 cartons de 60 × 40 × 50 cm sont chargés dans un camion dont le volume utile est de 18 m³.', q: [
    { q: 'Volume d’un carton, en m³ :', t: 'num', r: 0.12, tol: 0.001, u: 'm³', corr: '0,6 × 0,4 × 0,5 = 0,12 m³.' },
    { q: 'Volume total, en m³ :', t: 'num', r: 6, u: 'm³', corr: '50 × 0,12 = 6 m³.' },
    { q: 'Taux de remplissage en volume, en % :', t: 'num', r: 33.3, tol: 0.1, u: '%', corr: '6 ÷ 18 × 100 = 33,3 %.' },
    { q: 'Quel document est le contrat de transport ?', t: 'qcm', c: ['La facture', 'La lettre de voiture (CMR)', 'Le bon de préparation', 'La fiche de stock'], r: 1, corr: 'La lettre de voiture (CMR à l’international) est le contrat entre l’expéditeur et le transporteur.' }] },
  { c: 'expedition', t: 'Coût d’une livraison', enonce: 'Livraison au Port de Djibouti : 35 km aller. Le transporteur facture 120 FDJ par kilomètre parcouru, aller et retour. 40 colis sont livrés.', q: [
    { q: 'Distance facturée, en km :', t: 'num', r: 70, u: 'km', corr: '35 × 2 = 70 km.' },
    { q: 'Coût de la livraison, en FDJ :', t: 'num', r: 8400, u: 'FDJ', corr: '70 × 120 = 8 400 FDJ.' },
    { q: 'Coût par colis, en FDJ :', t: 'num', r: 210, u: 'FDJ', corr: '8 400 ÷ 40 = 210 FDJ par colis.' },
    { q: 'Au chargement, on place :', t: 'qcm', c: ['Les colis lourds en haut', 'Les colis lourds en bas et répartis sur les essieux', 'Les colis au hasard', 'Les colis fragiles en dessous'], r: 1, corr: 'Charges lourdes en bas et bien réparties : stabilité du véhicule et protection des colis.' }] },
  { c: 'inventaire', t: 'Valoriser les écarts', enonce: 'Résultats de comptage : huile −4 cartons (7 800 FDJ) ; sucre +2 sacs (6 200 FDJ) ; farine −1 sac (5 100 FDJ).', q: [
    { q: 'Valeur de l’écart sur l’huile, en FDJ :', t: 'num', r: -31200, u: 'FDJ', corr: '−4 × 7 800 = −31 200 FDJ.' },
    { q: 'Valeur de l’écart sur le sucre, en FDJ :', t: 'num', r: 12400, u: 'FDJ', corr: '+2 × 6 200 = +12 400 FDJ.' },
    { q: 'Écart net valorisé, en FDJ :', t: 'num', r: -23900, u: 'FDJ', corr: '−31 200 + 12 400 − 5 100 = −23 900 FDJ.' },
    { q: 'Un écart positif (plus de stock que prévu) vient souvent :', t: 'qcm', c: ['D’un vol', 'D’une erreur de saisie : réception sous-saisie ou sortie enregistrée mais non prélevée', 'De la casse', 'De la chaleur'], r: 1, corr: 'Un surplus vient presque toujours d’une erreur de saisie, à rechercher avant de régulariser.' }] },
  { c: 'inventaire', t: 'Les types d’inventaire', enonce: 'Questions de connaissances.', q: [
    { q: 'Compter chaque semaine une partie des articles, sans arrêter l’activité, c’est :', t: 'qcm', c: ['L’inventaire annuel', 'L’inventaire tournant', 'Le cross-docking', 'La réception'], r: 1, corr: 'L’inventaire tournant répartit les comptages sur l’année.' },
    { q: 'Le stock théorique tenu à jour à chaque mouvement par l’application, c’est :', t: 'qcm', c: ['L’inventaire permanent', 'L’inventaire physique', 'Le stock de sécurité', 'Le stock maximum'], r: 0, corr: 'L’inventaire permanent est la tenue du stock en continu ; le comptage physique sert à le vérifier.' },
    { q: 'Qui valide la régularisation des écarts ?', t: 'qcm', c: ['Le cariste', 'Le chauffeur', 'Le responsable de stock', 'Le client'], r: 2, corr: 'La régularisation modifie le stock et sa valeur : elle est validée par le responsable.' }] },
  { c: 'securite', t: 'Charge d’un emplacement', enonce: 'Un emplacement de rack supporte 1 000 kg au maximum. On veut y poser une palette de 40 sacs de riz de 25 kg ; la palette vide pèse 25 kg.', q: [
    { q: 'Poids total de la palette chargée, en kg :', t: 'num', r: 1025, u: 'kg', corr: '40 × 25 + 25 = 1 025 kg.' },
    { q: 'Peut-on la poser dans cet emplacement ?', t: 'qcm', c: ['Oui, 25 kg de plus ce n’est rien', 'Non, la charge maximale est dépassée', 'Oui, au niveau le plus haut', 'Oui, si on la filme bien'], r: 1, corr: '1 025 kg > 1 000 kg : interdit. La charge affichée ne se dépasse jamais.' },
    { q: 'Nombre maximum de sacs sur cette palette pour respecter la charge :', t: 'num', r: 39, u: 'sacs', corr: '(1 000 − 25) ÷ 25 = 39 sacs.' }] },
  { c: 'securite', t: 'Travailler à la chaleur', enonce: 'Juillet à Balbala : il fait 43 °C sous la tôle de l’entrepôt.', q: [
    { q: 'La bonne mesure de prévention est :', t: 'qcm', c: ['Travailler plus vite pour finir tôt', 'Boire régulièrement, faire des pauses à l’ombre, décaler les tâches lourdes aux heures fraîches', 'Retirer les chaussures de sécurité', 'Supprimer les pauses'], r: 1, corr: 'Hydratation, pauses et organisation des horaires limitent le coup de chaleur.' },
    { q: 'Un collègue a des vertiges et ne transpire plus. On :', t: 'qcm', c: ['Lui dit de continuer', 'Le met à l’ombre, prévient les secours et le responsable', 'Lui donne un café', 'Attend la fin de la journée'], r: 1, corr: 'Signes de coup de chaleur : urgence, mise à l’ombre, alerte des secours.' }] },
  { c: 'kpi', t: 'Occupation et fiabilité', enonce: 'L’entrepôt compte 150 emplacements, dont 126 occupés. À l’inventaire tournant, 77 références sur 80 sont sans écart.', q: [
    { q: 'Taux d’occupation, en % :', t: 'num', r: 84, u: '%', corr: '126 ÷ 150 × 100 = 84 %.' },
    { q: 'Taux de fiabilité, en % :', t: 'num', r: 96.25, tol: 0.05, u: '%', corr: '77 ÷ 80 × 100 = 96,25 %.' },
    { q: 'L’objectif de fiabilité est de 98 %. Quelle action proposer ?', t: 'qcm', c: ['Aucune', 'Analyser la cause des 3 écarts et renforcer les contrôles à la réception et à la préparation', 'Supprimer l’inventaire', 'Augmenter le stock'], r: 1, corr: 'On cherche la cause des écarts (saisie, préparation, casse) et on corrige le processus.' }] },
  { c: 'kpi', t: 'Taux de rupture', enonce: 'Sur 150 références actives, 6 sont en rupture de stock. L’objectif est un taux de rupture de 2 % au maximum.', q: [
    { q: 'Taux de rupture, en % :', t: 'num', r: 4, u: '%', corr: '6 ÷ 150 × 100 = 4 %.' },
    { q: 'Nombre maximum de références en rupture pour respecter l’objectif :', t: 'num', r: 3, u: 'références', corr: '150 × 2 % = 3 références.' },
    { q: 'La cause la plus probable des ruptures est :', t: 'qcm', c: ['Un taux d’occupation trop élevé', 'Des points de commande trop bas ou des commandes passées trop tard', 'Trop d’inventaires', 'Un camion trop petit'], r: 1, corr: 'Si on commande trop tard, le stock s’épuise avant la livraison : on revoit consommation, délai et stock de sécurité.' }] }
];

/* ---------- Progression locale de l'utilisateur ---------- */
const coursCle = () => 'csfop:cours:' + (CU ? CU.id : 'anon');
const coursProg = () => { try { return JSON.parse(localStorage.getItem(coursCle())) || {}; } catch (e) { return {}; } };
const coursSave = p => { try { localStorage.setItem(coursCle(), JSON.stringify(p)); } catch (e) { } };
const coursBib = () => coursProg().bib || [];
const numFR = n => String(n).replace('.', ',');

/* ---------- Vue ---------- */
const COURS_HEAD = () => head('Cours et exercices', 'Manuel de logistique (BAC PRO) disponible même sans internet, exercices corrigés automatiquement, activités guidées pas à pas dans l’application et assistant IA qui rédige cours, exercices et sujets sur mesure.');
const coursOnglets = () => [['cours', 'Cours'], ['exos', 'Exercices corrigés'], ['activites', 'Activités guidées'], ['classe', `Documents de la classe (${coursClasse().length})`], ['ia', 'Assistant IA'], ['bib', `Ma bibliothèque (${coursBib().length})`], ...(coursGere() ? [['gerer', 'Ajouter / supprimer']] : [])];
// Clic sur un onglet de « Cours et exercices », depuis la page des cours ou celle des activités
function coursAller(k) {
  if (k === 'activites') { if (location.hash === '#activites') VIEWS.activites(); else location.hash = 'activites'; return; }
  SUB.cours = k; SUB.coursSel = null;
  if (location.hash === '#cours') VIEWS.cours(); else location.hash = 'cours';
}
VIEWS.cours = () => {
  if (SUB.cours === 'gerer' && !coursGere()) SUB.cours = 'cours';
  if (SUB.cours === 'activites') SUB.cours = 'cours';
  const cur = SUB.cours || 'cours';
  $('main').innerHTML = COURS_HEAD() + tabs(coursOnglets(), cur) + '<div id="coB"></div>';
  bindTabs($('main'), coursAller);
  const b = $('#coB');
  if (cur === 'cours') coursManuel(b); else if (cur === 'exos') coursExos(b); else if (cur === 'ia') coursIA(b); else if (cur === 'classe') coursClasseVue(b); else if (cur === 'gerer') coursGerer(b); else coursBiblio(b);
};

function coursManuel(b) {
  const COURS = coursListe(), EXOS = exosListe();
  const sel = SUB.coursSel && COURS.find(c => c.id === SUB.coursSel);
  const p = coursProg();
  if (!sel) {
    b.innerHTML = `<div class="cogrid">${COURS.map((c, i) => { const ex = EXOS.filter(e => e.c === c.id); const fait = ex.filter(e => p[e.t] != null).length;
      return `<button class="card cocard" data-c="${c.id}"><span class="con">${i + 1}</span><b>${esc(c.t)}</b>${c.kind ? '<small class="mut">Ajouté par ' + esc(c.auteur || '') + '</small>' : ''}<small>${ex.length} exercice${ex.length > 1 ? 's' : ''} · ${fait}/${ex.length} fait${fait > 1 ? 's' : ''}</small></button>`; }).join('')}</div>`;
    $$('[data-c]', b).forEach(x => x.onclick = () => { SUB.coursSel = x.dataset.c; coursManuel(b); window.scrollTo(0, 0); });
    return;
  }
  const i = COURS.indexOf(sel), nbEx = EXOS.filter(e => e.c === sel.id).length;
  b.innerHTML = `<div class="card"><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn s" id="coBack">‹ Tous les cours</button><span class="right"></span>
    <button class="btn s" id="coPdf">${ic('download')}PDF</button>${MODMAP[sel.m] && canSee(sel.m) ? `<button class="btn s" id="coGo">${ic(MODMAP[sel.m].ic)}Pratiquer : ${esc(MODMAP[sel.m].t)}</button>` : ''}<button class="btn p" id="coEx">${ic('check')}Exercices (${nbEx})</button></div>
    <div class="md"><h3>Cours ${i + 1} — ${esc(sel.t)}</h3>${mdHTML(sel.md)}</div>
    <div class="row" style="margin-top:14px;gap:8px">${i > 0 ? `<button class="btn s" id="coPrev">‹ ${esc(COURS[i - 1].t)}</button>` : ''}<span class="right"></span>${i < COURS.length - 1 ? `<button class="btn s" id="coNext">${esc(COURS[i + 1].t)} ›</button>` : ''}</div></div>`;
  const go = id => { SUB.coursSel = id; coursManuel(b); window.scrollTo(0, 0); };
  $('#coBack').onclick = () => go(null);
  $('#coPdf').onclick = () => savePDFmd('Cours ' + (i + 1) + ' - ' + sel.t, sel.md, 'COURS - BAC PRO LOGISTIQUE');
  $('#coEx').onclick = () => { SUB.cours = 'exos'; SUB.coursFiltre = sel.id; VIEWS.cours(); };
  if ($('#coGo')) $('#coGo').onclick = () => { location.hash = sel.m; };
  if ($('#coPrev')) $('#coPrev').onclick = () => go(COURS[i - 1].id);
  if ($('#coNext')) $('#coNext').onclick = () => go(COURS[i + 1].id);
}

function canSee(id) { try { return typeof rightsFor === 'function' ? rightsFor(id).includes(CU.role) : MODMAP[id].roles.includes(CU.role); } catch (e) { return false; } }

const coursNorm = s => parseFloat(String(s).replace(/\s/g, '').replace(/ /g, '').replace(',', '.'));
function coursExos(b) {
  const COURS = coursListe(), EXOS = exosListe();
  const f = COURS.some(c => c.id === SUB.coursFiltre) ? SUB.coursFiltre : '';
  const p = coursProg();
  const ord = id => COURS.findIndex(c => c.id === id);
  const liste = EXOS.filter(e => !f || e.c === f).sort((a, b) => ord(a.c) - ord(b.c));
  const total = EXOS.length, faits = EXOS.filter(e => p[e.t] != null).length;
  const moy = faits ? Math.round(EXOS.filter(e => p[e.t] != null).reduce((s, e) => s + p[e.t], 0) / faits * 20) / 20 : null;
  b.innerHTML = `<div class="card"><div class="row" style="gap:10px;flex-wrap:wrap"><label style="margin:0">Cours <select id="coF">${opts(COURS.map(c => [c.id, c.t]), f, 'Tous les cours')}</select></label><span class="right mut">${faits}/${total} exercices faits${moy != null ? ` · moyenne <b>${numFR(moy)}/20</b>` : ''}</span>${faits ? `<button class="btn s" id="coRaz">Effacer ma progression</button>` : ''}</div>
    <p class="mut" style="margin-bottom:0">Écrivez les nombres sans unité (virgule ou point acceptés). Cliquez sur <b>Corriger</b> pour obtenir votre note, puis ouvrez le corrigé détaillé.</p></div>
    ${liste.map(e => { const k = EXOS.indexOf(e); return `<form class="card coexo" data-k="${k}"><div class="row" style="gap:8px"><h3 style="margin:0">${esc(e.t)}</h3><span class="tag">${esc((COURS.find(c => c.id === e.c) || {}).t || '')}</span><span class="right cosc">${p[e.t] != null ? `Dernière note : <b>${numFR(p[e.t])}/20</b>` : ''}</span></div>
      <p>${esc(e.enonce)}</p><ol class="coq">${e.q.map((q, j) => `<li data-j="${j}"><div>${esc(q.q)}</div>${q.t === 'num' ? `<div class="row" style="gap:6px"><input name="q${j}" inputmode="decimal" autocomplete="off" aria-label="Réponse ${j + 1}" style="max-width:180px"><span class="mut">${esc(q.u || '')}</span></div>` : `<div class="coch">${q.c.map((c, n) => `<label><input type="radio" name="q${j}" value="${n}"> ${esc(c)}</label>`).join('')}</div>`}<div class="cocorr" hidden></div></li>`).join('')}</ol>
      <div class="foot" style="gap:8px">${SAMPLE ? `<button type="button" class="btn s" data-ia="${k}">${ic('school')}Aide de l'IA</button>` : ''}<button class="btn p">Corriger</button></div><div class="coiaout"></div></form>`; }).join('')}`;
  $('#coF').onchange = e => { SUB.coursFiltre = e.target.value; coursExos(b); };
  if ($('#coRaz')) $('#coRaz').onclick = async () => { if (!await ask('Effacer vos notes d’exercices sur cet appareil ?', { ok: 'Effacer', danger: 1 })) return; const q = coursProg(); EXOS.forEach(e => delete q[e.t]); coursSave(q); coursExos(b); };
  $$('form.coexo', b).forEach(fm => {
    const e = EXOS[+fm.dataset.k];
    fm.onsubmit = ev => {
      ev.preventDefault(); let ok = 0;
      e.q.forEach((q, j) => {
        const li = $(`li[data-j="${j}"]`, fm), box = $('.cocorr', li); let bon = false, rep;
        if (q.t === 'num') { rep = coursNorm(fm[`q${j}`].value); const tol = q.tol != null ? q.tol : Number.isInteger(q.r) ? 0.001 : 0.01; bon = !isNaN(rep) && Math.abs(rep - q.r) <= tol; }
        else { const r = $(`input[name="q${j}"]:checked`, fm); rep = r ? +r.value : null; bon = rep === q.r; $$('.coch label', li).forEach((l, n) => { l.classList.toggle('ok', n === q.r); l.classList.toggle('ko', n === rep && !bon); }); }
        if (bon) ok++; li.classList.toggle('bon', bon); li.classList.toggle('faux', !bon);
        box.hidden = false; box.innerHTML = `<b>${bon ? '✔ Juste' : '✘ À revoir'}</b>${q.t === 'num' ? ` — réponse attendue : <b>${esc(numFR(q.r.toLocaleString('fr-FR')))}</b> ${esc(q.u || '')}` : ''}<details${bon ? '' : ' open'}><summary>Corrigé</summary>${esc(q.corr)}</details>`;
      });
      const note = Math.round(ok / e.q.length * 20 * 4) / 4; const pr = coursProg(); pr[e.t] = note; coursSave(pr);
      $('.cosc', fm).innerHTML = `Note : <b>${numFR(note)}/20</b> (${ok}/${e.q.length})`;
      toast(`${e.t} : ${numFR(note)}/20`, note >= 10 ? '' : 'w');
      if (typeof log === 'function') try { log('Cours', 'Exercice corrigé', `${e.t} — ${note}/20`); } catch (x) { }
    };
    const iaB = $('[data-ia]', fm);
    if (iaB) iaB.onclick = async () => {
      const out = $('.coiaout', fm), reps = e.q.map((q, j) => { const v = q.t === 'num' ? fm[`q${j}`].value : ($(`input[name="q${j}"]:checked`, fm) ? q.c[+$(`input[name="q${j}"]:checked`, fm).value] : ''); return `${j + 1}. ${q.q} → réponse de l'apprenant : ${v || '(pas de réponse)'}`; }).join('\n');
      out.innerHTML = `<div class="md coia"><p class="mut">L'assistant prépare une aide…</p></div>`; iaB.disabled = true;
      const prompt = `Tu es formateur en BAC PRO Logistique au CSFOP-TL (Djibouti, monnaie FDJ). Un apprenant travaille l'exercice suivant et demande de l'aide.
Exercice : ${e.t}. Énoncé : ${e.enonce}
Questions et réponses de l'apprenant :
${reps}
Solutions (réservées à toi, NE LES DONNE PAS directement) : ${e.q.map((q, j) => `${j + 1}) ${q.t === 'num' ? q.r : q.c[q.r]} — ${q.corr}`).join(' ; ')}
Consignes : en français simple, 120 mots maximum, Markdown sans titre ni emoji. Pour chaque réponse fausse ou vide, donne un indice (la formule ou la méthode à appliquer, l'erreur probable) sans donner le résultat. Félicite brièvement les réponses justes.`;
      try { const r = await SAMPLE(prompt, { modelTier: 'default', cache: false, onText: ({ text }) => { const el = $('.coia', out); if (el) el.innerHTML = mdHTML(text); } }); $('.coia', out).innerHTML = mdHTML(r.text); }
      catch (err) { iaErreur(err); out.innerHTML = ''; }
      iaB.disabled = false;
    };
  });
}

/* ---------- 3. Assistant IA ---------- */
const CO_TYPES = {
  cours: 'Cours complet', fiche: 'Fiche de révision (1 page)', exercice: 'Exercices avec corrigé détaillé',
  qcm: 'QCM de 10 questions avec corrigé', cas: 'Étude de cas professionnelle avec corrigé', sujet: 'Sujet type BAC PRO avec barème et corrigé', seance: 'Fiche de séance pour le formateur (déroulé minuté)', expl: 'Explication simple d’une notion'
};
function coursIA(b) {
  if (!SAMPLE) { b.innerHTML = `<div class="card"><h3 style="margin-top:0">Assistant IA indisponible</h3><p>L'assistant IA a besoin d'une connexion internet et de l'application ouverte dans Claude. Les onglets <b>Cours</b> et <b>Exercices corrigés</b> restent utilisables sans internet.</p></div>`; return; }
  const form = CU.role === 'apprenant' ? ['expl', 'fiche', 'exercice', 'qcm', 'cas'] : Object.keys(CO_TYPES);
  b.innerHTML = `<div class="card"><p class="mut" style="margin-top:0">Décrivez ce que vous voulez : l'assistant rédige le document dans l'esprit du référentiel BAC PRO Logistique, adapté au contexte de Djibouti. Relisez toujours le résultat avant de l'utiliser.</p>
   <form id="coIAf"><div class="f"><label>Je veux<select name="type">${opts(form.map(k => [k, CO_TYPES[k]]), CU.role === 'apprenant' ? 'expl' : 'cours', null)}</select></label>
   <label>Thème<select name="theme">${opts([...coursListe().map(c => [c.t, c.t]), ['Le flux complet : réception, stockage, préparation, expédition', 'Flux complet de l’entrepôt'], ['Le transport international et le port de Djibouti', 'Transport international / port de Djibouti'], ['Les incoterms', 'Les incoterms'], ['L’emballage, la palettisation et l’étiquetage', 'Emballage et palettisation'], ['La qualité et la démarche d’amélioration continue', 'Qualité et amélioration continue'], ['Le développement durable en logistique', 'Logistique durable']], COURS[0].t, null)}</select></label>
   <label>Niveau<select name="niv">${opts(['CAP Opérateur logistique', '2nde BAC PRO Logistique', '1re BAC PRO Logistique', 'Terminale BAC PRO Logistique', 'Formation adulte (agent logistique)'], 'Terminale BAC PRO Logistique', null)}</select></label>
   <label>Durée<select name="duree">${opts(['30 minutes', '1 heure', '2 heures', '3 heures', '4 heures'], '1 heure', null)}</select></label></div>
   <label>Précisions (facultatif)<textarea name="plus" placeholder="Ex. : insister sur le calcul du point de commande ; 3 exercices de difficulté croissante ; ou bien : je ne comprends pas la différence entre stock physique et disponible…"></textarea></label>
   <label class="chk"><input type="checkbox" name="data" checked> Utiliser les articles, prix et emplacements de l'entrepôt ${MODE === 's' ? 'de simulation' : 'réel'}</label>
   <div class="foot"><button class="btn p" id="coGo">${ic('school')}Rédiger</button></div></form></div><div id="coOut"></div>`;
  const f = $('#coIAf'); let ctl = null;
  f.onsubmit = async ev => {
    ev.preventDefault(); const v = readForm(f); if (ctl) ctl.abort(); ctl = new AbortController();
    const out = $('#coOut'); out.innerHTML = `<div class="card"><div class="row"><h2 style="margin:0">Rédaction en cours…</h2><button class="btn s right" id="coStop">Arrêter</button></div><div class="md" id="coTxt"><p class="mut">L'assistant réfléchit…</p></div></div>`;
    $('#coStop').onclick = () => ctl.abort(); $('#coGo').disabled = true;
    const corr = ['exercice', 'qcm', 'cas', 'sujet'].includes(v.type);
    const prompt = `Tu es formateur et concepteur de sujets du baccalauréat professionnel Logistique au CSFOP-TL (Balbala, Djibouti). Monnaie : franc Djibouti (FDJ).
Rédige en français : ${CO_TYPES[v.type]}.
Thème : ${v.theme}. Public : ${v.niv}. Durée prévue : ${v.duree}.
${v.plus ? 'Demande précise : ' + v.plus + '\n' : ''}${CU.role === 'apprenant' ? 'Le lecteur est un apprenant : phrases courtes, vocabulaire expliqué, exemples concrets.\n' : ''}
Règles :
- Contenu exact et conforme aux pratiques professionnelles de l'entrepôt ; formules écrites en toutes lettres, calculs posés et justes.
- Exemples situés à Djibouti (port, zones franches, clients et fournisseurs locaux), montants en FDJ.
- Format Markdown strict : commence par une ligne "# titre", puis des titres ##, listes et tableaux Markdown. Pas d'emoji, pas de code, pas de texte avant le titre.
${v.type === 'cours' ? '- Structure : Objectifs ; Situation d\'accroche ; Notions essentielles ; Formules ; Exemple chiffré ; Application (2 ou 3 questions) ; À retenir.\n' : ''}${v.type === 'seance' ? '- Structure : Objectifs ; Prérequis ; Matériel ; Déroulé minuté (tableau Phase | Durée | Activité formateur | Activité apprenants) ; Évaluation ; Prolongement dans l\'application CSFOP-TL STOCK.\n' : ''}${v.type === 'sujet' ? '- Structure : Situation professionnelle ; Documents ressources (tableaux) ; Travail à faire (questions numérotées avec points, total 20) ; Barème.\n' : ''}${corr ? '- Après l\'énoncé, écris une ligne contenant exactement ===CORRIGÉ=== puis le corrigé détaillé.\n' : ''}${v.data ? '\nDonnées réelles de l\'entrepôt à utiliser dans les exemples et exercices :\n' + contexteEntrepot() : ''}`;
    let txt = '';
    try {
      const r = await SAMPLE(prompt, { modelTier: ['sujet', 'cas', 'cours', 'seance'].includes(v.type) ? 'complex' : 'default', signal: ctl.signal, cache: false, onText: ({ text }) => { txt = text; const el = $('#coTxt'); if (el) el.innerHTML = mdHTML(text.replace(/^.*===CORRIG[ÉE]===.*$/m, '\n---\n')); } });
      txt = r.text || txt; if (r.truncated) toast('Réponse tronquée : choisissez une durée plus courte.', 'w');
    } catch (err) { if (err && err.name === 'AbortError') toast('Rédaction arrêtée.', 'w'); else iaErreur(err); txt = (err && err.text) || txt; }
    $('#coGo').disabled = false; if (!txt.trim()) { out.innerHTML = ''; return; }
    coursAfficher(out, { id: 'd' + Date.now(), type: v.type, theme: v.theme, niv: v.niv, txt, ts: new Date().toISOString() }, false);
  };
}

function coursAfficher(out, doc, dejaSauve, partage) {
  const prof = CU.role !== 'apprenant';
  let [enonce, corrige = ''] = doc.txt.split(/^.*===CORRIG[ÉE]===.*$/m);
  if (partage && !prof && !doc.corrige) { corrige = ''; doc = { ...doc, txt: enonce }; }
  const titre = ((enonce.match(/^#\s+(.+)/m) || [])[1] || CO_TYPES[doc.type]).replace(/\*/g, '').trim();
  out.innerHTML = `<div class="card"><div class="row" style="gap:8px;flex-wrap:wrap"><h2 style="margin:0">${esc(titre)}</h2><span class="right"></span>
    <button class="btn s" id="coCp">${ic('copy')}Copier</button><button class="btn s" id="coP1">${ic('download')}PDF</button>${corrige.trim() ? `<button class="btn s" id="coP2">${ic('download')}Corrigé (PDF)</button>` : ''}${dejaSauve ? '' : `<button class="btn ${prof && !partage ? 's' : 'p'}" id="coSv">${ic('plus')}Enregistrer</button>`}${prof && !partage ? `<button class="btn p" id="coSh">${ic('users')}Partager avec la classe</button>` : ''}</div>
    <p class="mut" style="margin:4px 0 0">${esc(CO_TYPES[doc.type] || '')} · ${esc(doc.niv || '')}${partage ? ` · partagé par ${esc(doc.auteur || '')} le ${fmtD((doc.ts || '').slice(0, 10))}${doc.groupe ? ' · groupe ' + esc(doc.groupe) : ''}${prof && corrige.trim() ? (doc.corrige ? ' · corrigé visible par les apprenants' : ' · corrigé réservé au formateur') : ''}` : ''}</p>
    <div class="md">${mdHTML(enonce.replace(/^#\s+.+\n?/m, ''))}</div>${corrige.trim() ? `<details style="margin-top:14px"><summary><b>Voir le corrigé</b></summary><div class="md">${mdHTML(corrige)}</div></details>` : ''}</div>`;
  const sous = (CO_TYPES[doc.type] || '').toUpperCase();
  $('#coCp', out).onclick = async () => { try { await navigator.clipboard.writeText(doc.txt.replace(/^.*===CORRIG[ÉE]===.*$/m, '\n---\nCORRIGÉ\n')); toast('Texte copié.'); } catch (e) { toast('Copie impossible dans ce navigateur.', 'w'); } };
  $('#coP1', out).onclick = () => savePDFmd(titre, enonce.trim().replace(/^#\s+.+\n?/m, ''), sous + ' - ' + (doc.niv || ''));
  if ($('#coP2', out)) $('#coP2', out).onclick = () => savePDFmd('Corrigé - ' + titre, corrige.trim(), 'CORRIGÉ');
  if ($('#coSv', out)) $('#coSv', out).onclick = () => {
    const p = coursProg(); p.bib = [{ ...doc, titre }, ...(p.bib || [])].slice(0, 40); coursSave(p);
    $('#coSv', out).remove(); toast('Enregistré dans « Ma bibliothèque ».');
    const t = $('.tabs [data-tab="bib"]'); if (t) t.textContent = `Ma bibliothèque (${p.bib.length})`;
  };
  if ($('#coSh', out)) $('#coSh', out).onclick = () => coursPartager({ ...doc, titre }, !!corrige.trim());
}

function coursBiblio(b) {
  const L = coursBib();
  if (!L.length) { b.innerHTML = `<div class="card"><p style="margin:0">Aucun document enregistré. Générez un cours, une fiche ou des exercices dans l'onglet <b>Assistant IA</b>, puis cliquez sur <b>Enregistrer</b>. Les documents sont conservés sur cet appareil et restent lisibles sans internet.</p></div>`; return; }
  b.innerHTML = `<div class="card">${table([{ l: 'Titre', k: 'titre' }, { l: 'Type', f: d => CO_TYPES[d.type] || '' }, { l: 'Niveau', k: 'niv' }, { l: 'Date', f: d => fmtD((d.ts || '').slice(0, 10)) }, { l: '', h: d => `<button class="btn d sm" data-sup="${esc(d.id)}">${ic('trash')}Supprimer</button>` }], L.map(d => ({ ...d, _id: d.id })), { click: 1 })}</div><div id="coOut"></div>`;
  $$('[data-row]', b).forEach(tr => tr.onclick = ev => { if (ev.target.closest('[data-sup]')) return; const d = L.find(x => x.id === tr.dataset.row); if (d) { coursAfficher($('#coOut'), d, true); $('#coOut').scrollIntoView({ behavior: 'smooth' }); } });
  $$('[data-sup]', b).forEach(x => x.onclick = async ev => { ev.stopPropagation(); if (!await ask('Supprimer ce document de votre bibliothèque ?', { ok: 'Supprimer', danger: 1 })) return; const p = coursProg(); p.bib = (p.bib || []).filter(d => d.id !== x.dataset.sup); coursSave(p); VIEWS.cours(); });
}

/* ---------- 4. Documents partagés avec la classe (table globale « cours ») ---------- */
const coursClasse = () => (D.cours || []).filter(d => !d.kind).filter(d => CU.role !== 'apprenant' || !d.groupe || d.groupe === CU.groupe).sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
function coursPartager(doc, aCorrige) {
  const groupes = [...new Set(D.users.filter(u => u.role === 'apprenant' && u.groupe).map(u => u.groupe))].sort();
  const voir = !['sujet', 'cas'].includes(doc.type);
  openModal('Partager avec la classe', `<form id="coShF"><p style="margin-top:0">« <b>${esc(doc.titre)}</b> » sera visible dans l'onglet <b>Documents de la classe</b> des apprenants.</p>
    <label>Destinataires<select name="groupe">${opts([['', 'Tous les apprenants'], ...groupes.map(g => [g, 'Groupe ' + g])], '', null)}</select></label>
    ${aCorrige ? `<label class="chk"><input type="checkbox" name="corrige"${voir ? ' checked' : ''}> Montrer le corrigé aux apprenants</label><p class="mut" style="margin:4px 0 0">Décochez pour un sujet d'évaluation : le corrigé restera visible seulement par les formateurs.</p>` : ''}
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">${ic('users')}Partager</button></div></form>`);
  $('#coShF').onsubmit = async ev => {
    ev.preventDefault(); const v = readForm($('#coShF'));
    const o = { id: uid(), titre: doc.titre, type: doc.type, theme: doc.theme || '', niv: doc.niv || '', txt: doc.txt, corrige: !!v.corrige, groupe: v.groupe || '', auteur: CU.nom || CU.login, auteurId: CU.id, ts: new Date().toISOString() };
    if (await run(async () => { await S.put('cours', o); await log('Cours', 'Document partagé', `${o.titre} — ${o.groupe ? 'groupe ' + o.groupe : 'tous les apprenants'}`); }, 'Document partagé avec la classe.')) {
      closeModal(); const t = $('.tabs [data-tab="classe"]'); if (t) t.textContent = `Documents de la classe (${coursClasse().length})`;
    }
  };
}
function coursClasseVue(b) {
  const L = coursClasse(), prof = CU.role !== 'apprenant';
  const peutRetirer = d => CU.role === 'admin' || d.auteurId === CU.id;
  if (!L.length) { b.innerHTML = `<div class="card"><p style="margin:0">${prof ? "Aucun document partagé. Rédigez un cours, une fiche ou des exercices dans l'onglet <b>Assistant IA</b>, puis cliquez sur <b>Partager avec la classe</b>." : "Votre formateur n'a encore partagé aucun document."}</p></div>`; return; }
  b.innerHTML = `<div class="card"><p class="mut" style="margin-top:0">${prof ? 'Documents visibles par les apprenants. Cliquez sur une ligne pour l’ouvrir.' : 'Documents partagés par vos formateurs. Cliquez sur une ligne pour l’ouvrir.'}</p>${table([{ l: 'Titre', k: 'titre' }, { l: 'Type', f: d => CO_TYPES[d.type] || '' }, { l: 'Niveau', k: 'niv' }, ...(prof ? [{ l: 'Pour', f: d => d.groupe ? 'Groupe ' + d.groupe : 'Tous' }] : []), { l: 'Par', k: 'auteur' }, { l: 'Date', f: d => fmtD((d.ts || '').slice(0, 10)) }, ...(prof ? [{ l: '', h: d => peutRetirer(d) ? `<button class="btn d sm" data-ret="${esc(d.id)}">${ic('trash')}Retirer</button>` : '' }] : [])], L.map(d => ({ ...d, _id: d.id })), { click: 1 })}</div><div id="coOut"></div>`;
  $$('[data-row]', b).forEach(tr => tr.onclick = ev => { if (ev.target.closest('[data-ret]')) return; const d = L.find(x => x.id === tr.dataset.row); if (d) { coursAfficher($('#coOut'), d, false, true); $('#coOut').scrollIntoView({ behavior: 'smooth' }); } });
  $$('[data-ret]', b).forEach(x => x.onclick = async ev => {
    ev.stopPropagation(); const d = L.find(y => y.id === x.dataset.ret);
    if (!d || !await ask(`Retirer « ${d.titre} » des documents de la classe ?`, { ok: 'Retirer', danger: 1 })) return;
    if (await run(async () => { await S.del('cours', d.id); await log('Cours', 'Document retiré', d.titre); }, 'Document retiré.')) VIEWS.cours();
  });
}

/* ---------- 5. Ajouter / supprimer du contenu (formateurs) ----------
   Stocké dans la table globale « cours » avec un champ kind :
   'cours' (cours ajouté), 'exo' (exercice ajouté), 'masque' (cours ou exercice intégré retiré du manuel). */
const coursGere = () => !!CU && ['admin', 'formateur', 'resp'].includes(CU.role);
const coursPerso = k => (D.cours || []).filter(d => d.kind === k).sort((a, b) => String(a.ts || '').localeCompare(String(b.ts || '')));
const coursMasques = () => new Set(coursPerso('masque').map(d => d.cible));
const coursListe = () => { const m = coursMasques(); return [...COURS.filter(c => !m.has('cours:' + c.id)), ...coursPerso('cours')]; };
const exosTous = () => { const m = coursMasques(); return [...EXOS.filter(e => !m.has('exo:' + e.t)), ...coursPerso('exo')]; };
const exosListe = () => { const ids = new Set(coursListe().map(c => c.id)); return exosTous().filter(e => ids.has(e.c)); };
const coursHash = s => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return (h >>> 0).toString(36); };
const coursMqId = cible => 'mq_' + coursHash(cible);
const coursAuteur = d => CU.role === 'admin' || d.auteurId === CU.id;

function coursGerer(b) {
  const m = coursMasques(), tousC = [...COURS, ...coursPerso('cours')];
  const nomC = id => (tousC.find(c => c.id === id) || {}).t || '(cours supprimé)';
  const f = SUB.coursGF || '';
  const LC = tousC.map(c => ({ ...c, _id: c.id, perso: !!c.kind, masque: !c.kind && m.has('cours:' + c.id) }));
  const LE = [...EXOS.map(e => ({ ...e, _id: 'i:' + e.t, masque: m.has('exo:' + e.t) })), ...coursPerso('exo').map(e => ({ ...e, _id: e.id, perso: true }))].filter(e => !f || e.c === f);
  const nbEx = id => exosTous().filter(e => e.c === id).length;
  const etat = d => d.masque ? '<span class="tag w">Retiré</span>' : '<span class="tag ok">Visible</span>';
  const orig = d => d.perso ? 'Ajouté par ' + esc(d.auteur || '') : 'Manuel intégré';
  const act = (d, typ) => d.perso ? (coursAuteur(d) ? `<button class="btn s sm" data-ed="${typ}:${esc(d.id)}">${ic('edit')}Modifier</button> <button class="btn d sm" data-del="${typ}:${esc(d.id)}">${ic('trash')}Supprimer</button>` : '')
    : d.masque ? `<button class="btn s sm" data-rt="${typ}:${esc(typ === 'c' ? d.id : d.t)}">${ic('refresh')}Rétablir</button>` : `<button class="btn d sm" data-mq="${typ}:${esc(typ === 'c' ? d.id : d.t)}">${ic('trash')}Retirer</button>`;
  b.innerHTML = `<div class="card"><p class="mut" style="margin-top:0">Ajoutez vos propres cours et exercices : ils apparaissent pour tous les utilisateurs dans les onglets <b>Cours</b> et <b>Exercices corrigés</b>. Les cours intégrés ne sont jamais effacés : <b>Retirer</b> les cache, <b>Rétablir</b> les remet.</p>
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn p" id="coAddC">${ic('plus')}Ajouter un cours</button><button class="btn p" id="coAddE">${ic('plus')}Ajouter un exercice</button><button class="btn s" id="coImp">${ic('download')}Importer depuis mon ordinateur</button></div></div>
    <div class="card"><h3 style="margin-top:0">Cours (${LC.filter(c => !c.masque).length} visibles sur ${LC.length})</h3>${table([{ l: 'Titre', k: 't' }, { l: 'Origine', h: orig }, { l: 'Exercices', f: d => nbEx(d.id) }, { l: 'État', h: etat }, { l: '', h: d => act(d, 'c') }], LC)}</div>
    <div class="card"><div class="row" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">Exercices</h3><label class="right" style="margin:0">Cours <select id="coGF">${opts(tousC.map(c => [c.id, c.t]), f, 'Tous les cours')}</select></label></div>${table([{ l: 'Titre', k: 't' }, { l: 'Cours', f: d => nomC(d.c) }, { l: 'Questions', f: d => d.q.length }, { l: 'Origine', h: orig }, { l: 'État', h: etat }, { l: '', h: d => act(d, 'e') }], LE)}</div>`;
  $('#coGF').onchange = e => { SUB.coursGF = e.target.value; coursGerer(b); };
  $('#coAddC').onclick = () => coursFormC();
  $('#coAddE').onclick = () => coursFormE(null, f);
  $('#coImp').onclick = () => impOuvrir();
  const parId = v => { const [t, ...r] = v.split(':'); return [t, r.join(':')]; };
  $$('[data-ed]', b).forEach(x => x.onclick = () => { const [t, id] = parId(x.dataset.ed); const d = (D.cours || []).find(y => y.id === id); if (d) t === 'c' ? coursFormC(d) : coursFormE(d); });
  $$('[data-del]', b).forEach(x => x.onclick = async () => {
    const [t, id] = parId(x.dataset.del); const d = (D.cours || []).find(y => y.id === id); if (!d) return;
    const lies = t === 'c' ? coursPerso('exo').filter(e => e.c === d.id) : [];
    if (!await ask(`Supprimer définitivement ${t === 'c' ? 'le cours' : "l'exercice"} « ${d.t} »${lies.length ? ` et ses ${lies.length} exercice(s) ajouté(s)` : ''} ?`, { ok: 'Supprimer', danger: 1 })) return;
    if (await run(async () => { for (const e of lies) await S.del('cours', e.id); await S.del('cours', d.id); await log('Cours', t === 'c' ? 'Cours supprimé' : 'Exercice supprimé', d.t); }, t === 'c' ? 'Cours supprimé.' : 'Exercice supprimé.')) VIEWS.cours();
  });
  $$('[data-mq]', b).forEach(x => x.onclick = async () => {
    const [t, k] = parId(x.dataset.mq); const cible = (t === 'c' ? 'cours:' : 'exo:') + k, nom = t === 'c' ? nomC(k) : k;
    if (!await ask(`Retirer « ${nom} » du manuel ? ${t === 'c' ? 'Le cours et ses exercices ne seront plus visibles. ' : ''}Vous pourrez le rétablir à tout moment.`, { ok: 'Retirer', danger: 1 })) return;
    if (await run(async () => { await S.put('cours', { id: coursMqId(cible), kind: 'masque', cible, auteur: CU.nom || CU.login, auteurId: CU.id, ts: new Date().toISOString() }); await log('Cours', 'Contenu retiré du manuel', nom); }, 'Retiré du manuel.')) VIEWS.cours();
  });
  $$('[data-rt]', b).forEach(x => x.onclick = async () => {
    const [t, k] = parId(x.dataset.rt); const cible = (t === 'c' ? 'cours:' : 'exo:') + k;
    const ids = coursPerso('masque').filter(d => d.cible === cible).map(d => d.id);
    if (await run(async () => { for (const id of ids) await S.del('cours', id); await log('Cours', 'Contenu rétabli', t === 'c' ? nomC(k) : k); }, 'Rétabli dans le manuel.')) VIEWS.cours();
  });
}

function coursFormC(d, pre) {
  const mods = Object.values(MODMAP).filter(x => x.id !== 'cours').map(x => [x.id, x.t]);
  const bib = coursBib();
  openModal(d ? 'Modifier le cours' : 'Ajouter un cours', `<form id="coFC">
    ${d ? '' : impZone('coFF')}
    ${!d && bib.length ? `<label>Partir d'un document de ma bibliothèque (facultatif)<select id="coFB">${opts(bib.map(x => [x.id, x.titre]), '', '— Rédiger moi-même —')}</select></label>` : ''}
    <label>Titre du cours<input name="t" required maxlength="120" value="${esc(d ? d.t : pre ? pre.t : '')}"></label>
    <label>Module de l'application lié (facultatif)<select name="m">${opts(mods, d ? d.m : '', 'Aucun')}</select></label>
    <label>Contenu<textarea name="md" rows="14" required placeholder="## Objectifs&#10;- …&#10;&#10;## L'essentiel&#10;Texte du cours…">${esc(d ? d.md : pre ? pre.md : '')}</textarea></label>
    <p class="mut" style="margin:4px 0 0">Mise en forme : <b>## Titre</b> pour une partie, <b>- </b> pour une liste, <b>**gras**</b>, tableaux avec <b>| a | b |</b>.</p>
    <details id="coPv" style="margin-top:8px"><summary>Aperçu</summary><div class="md"></div></details>
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">${ic('check')}Enregistrer</button></div></form>`, 1);
  const fm = $('#coFC'), pv = () => { $('#coPv .md').innerHTML = mdHTML(fm.md.value); };
  $('#coPv').ontoggle = pv; if (pre) { $('#coPv').open = true; pv(); }
  if (!d) impBrancher('coFF', async f => { const r = await impLireFichier(f); fm.t.value = r.titre; fm.md.value = r.md; $('#coPv').open = true; pv(); toast('Fichier lu : relisez le cours puis enregistrez.'); });
  fm.md.oninput = () => { if ($('#coPv').open) pv(); };
  if ($('#coFB')) $('#coFB').onchange = e => { const x = bib.find(y => y.id === e.target.value); if (!x) return;
    fm.t.value = x.titre || ''; fm.md.value = x.txt.replace(/^#\s+.+\n?/m, '').replace(/^.*===CORRIG[ÉE]===.*$/m, '\n---\n## Corrigé\n').trim(); pv(); };
  fm.onsubmit = async ev => {
    ev.preventDefault(); const v = readForm(fm);
    if (!v.t || !v.md) return toast('Titre et contenu obligatoires.', 'w');
    if ([...COURS, ...coursPerso('cours')].some(c => c.t.toLowerCase() === v.t.toLowerCase() && (!d || c.id !== d.id))) return toast('Un cours porte déjà ce titre.', 'w');
    const o = d ? { ...d, t: v.t, m: v.m || '', md: v.md, maj: new Date().toISOString() } : { id: 'pc' + uid(), kind: 'cours', t: v.t, m: v.m || '', md: v.md, auteur: CU.nom || CU.login, auteurId: CU.id, ts: new Date().toISOString() };
    if (await run(async () => { await S.put('cours', o); await log('Cours', d ? 'Cours modifié' : 'Cours ajouté', o.t); }, d ? 'Cours modifié.' : 'Cours ajouté au manuel.')) { closeModal(); VIEWS.cours(); }
  };
}

function coursFormE(d, cDef) {
  const C = coursListe();
  if (!C.length) return toast('Ajoutez ou rétablissez d’abord un cours.', 'w');
  const qBloc = (q = { t: 'num' }) => `<fieldset class="card coqed" style="margin:10px 0;padding:10px">
    <div class="row" style="gap:8px"><b class="coqn"></b><select class="qt" style="max-width:230px">${opts([['num', 'Calcul (réponse en nombre)'], ['qcm', 'QCM (choix multiple)']], q.t, null)}</select><button type="button" class="btn d sm right qx">${ic('trash')}Retirer</button></div>
    <label>Question<input class="qq" required value="${esc(q.q || '')}"></label>
    <div class="qnum f"${q.t === 'num' ? '' : ' style="display:none"'}><label>Réponse juste<input class="qr" inputmode="decimal" value="${q.t === 'num' && q.r != null ? esc(numFR(q.r)) : ''}"></label><label>Unité<input class="qu" value="${esc(q.u || '')}" placeholder="FDJ, %, cartons…"></label><label>Tolérance (facultatif)<input class="qtol" inputmode="decimal" value="${q.tol != null ? esc(numFR(q.tol)) : ''}" placeholder="ex. 0,1"></label></div>
    <div class="qqcm"${q.t === 'qcm' ? '' : ' style="display:none"'}><label>Choix proposés (un par ligne)<textarea class="qc" rows="4">${esc(q.t === 'qcm' ? q.c.join('\n') : '')}</textarea></label><label>Numéro du bon choix<input class="qok" type="number" min="1" value="${q.t === 'qcm' ? q.r + 1 : 1}" style="max-width:120px"></label></div>
    <label>Corrigé détaillé<textarea class="qcorr" rows="2" required>${esc(q.corr || '')}</textarea></label></fieldset>`;
  openModal(d ? "Modifier l'exercice" : 'Ajouter un exercice', `<form id="coFE">
    <div class="f"><label>Cours<select name="c">${opts(C.map(c => [c.id, c.t]), d ? d.c : (cDef && C.some(c => c.id === cDef) ? cDef : C[0].id), null)}</select></label><label>Titre de l'exercice<input name="t" required maxlength="120" value="${esc(d ? d.t : '')}"></label></div>
    <label>Énoncé (situation, données)<textarea name="enonce" rows="3" required>${esc(d ? d.enonce : '')}</textarea></label>
    <div id="coQs">${(d ? d.q : [{ t: 'num' }]).map(qBloc).join('')}</div>
    <button type="button" class="btn s" id="coQa">${ic('plus')}Ajouter une question</button>
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">${ic('check')}Enregistrer</button></div></form>`, 1);
  const fm = $('#coFE'), box = $('#coQs');
  const lier = () => { $$('.coqed', box).forEach((fs, i) => {
    $('.coqn', fs).textContent = 'Question ' + (i + 1);
    $('.qt', fs).onchange = e => { $('.qnum', fs).style.display = e.target.value === 'num' ? '' : 'none'; $('.qqcm', fs).style.display = e.target.value === 'qcm' ? '' : 'none'; };
    $('.qx', fs).onclick = () => { if ($$('.coqed', box).length < 2) return toast('Il faut au moins une question.', 'w'); fs.remove(); lier(); };
  }); };
  lier();
  $('#coQa').onclick = () => { box.insertAdjacentHTML('beforeend', qBloc()); lier(); $$('.coqed', box).pop().scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  fm.onsubmit = async ev => {
    ev.preventDefault(); const v = readForm(fm); const qs = [];
    for (const [i, fs] of $$('.coqed', box).entries()) {
      const t = $('.qt', fs).value, q = { q: $('.qq', fs).value.trim(), t, corr: $('.qcorr', fs).value.trim() }, n = 'Question ' + (i + 1) + ' : ';
      if (!q.q || !q.corr) return toast(n + 'texte et corrigé obligatoires.', 'w');
      if (t === 'num') {
        q.r = coursNorm($('.qr', fs).value); if (isNaN(q.r)) return toast(n + 'la réponse juste doit être un nombre.', 'w');
        q.u = $('.qu', fs).value.trim(); const tol = $('.qtol', fs).value.trim();
        if (tol) { q.tol = Math.abs(coursNorm(tol)); if (isNaN(q.tol)) return toast(n + 'tolérance invalide.', 'w'); }
      } else {
        q.c = $('.qc', fs).value.split('\n').map(x => x.trim()).filter(Boolean); q.r = (+$('.qok', fs).value || 0) - 1;
        if (q.c.length < 2) return toast(n + 'indiquez au moins 2 choix.', 'w');
        if (q.r < 0 || q.r >= q.c.length) return toast(n + `le bon choix doit être entre 1 et ${q.c.length}.`, 'w');
      }
      qs.push(q);
    }
    if ([...EXOS, ...coursPerso('exo')].some(e => e.t.toLowerCase() === v.t.toLowerCase() && (!d || e.id !== d.id))) return toast('Un exercice porte déjà ce titre : choisissez-en un autre.', 'w');
    const o = d ? { ...d, c: v.c, t: v.t, enonce: v.enonce, q: qs, maj: new Date().toISOString() } : { id: 'pe' + uid(), kind: 'exo', c: v.c, t: v.t, enonce: v.enonce, q: qs, auteur: CU.nom || CU.login, auteurId: CU.id, ts: new Date().toISOString() };
    if (await run(async () => { await S.put('cours', o); await log('Cours', d ? 'Exercice modifié' : 'Exercice ajouté', o.t); }, d ? 'Exercice modifié.' : 'Exercice ajouté.')) { closeModal(); VIEWS.cours(); }
  };
}
