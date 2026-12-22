'use strict';
/* ============ Formation de formateurs (2 matinées, 08:00–12:00) : programme, missions et fascicule ============ */
const FDF = {
  titre: 'Former des formateurs à CSFOP-TL STOCK',
  sous: 'Fascicule de mise en pratique — formation de 2 jours (2 matinées de 08:00 à 12:00, 8 heures)',
  duree: '2 jours · 8 heures (08:00–12:00 chaque matin)',
  dureeLong: '2 matinées de 4 heures (08:00–12:00), 8 heures en présentiel ; 80 % de manipulation dans l’application.',
  public: 'Formateurs et enseignants de logistique (BAC PRO, CAP, formation continue) qui utiliseront l’application avec leurs apprenants.',
  prerequis: 'Connaître le circuit logistique d’un entrepôt (réception, stockage, préparation, expédition, inventaire) ; savoir utiliser un navigateur internet.',
  materiel: 'Une salle avec un ordinateur par stagiaire (ou un pour deux), un vidéoprojecteur, une connexion internet ou la version hors ligne de l’application, le présent fascicule.',
  objectifs: [
    'Utiliser tous les modules opérationnels de l’application sur le circuit complet, de la commande fournisseur à l’inventaire.',
    'Expliquer à des apprenants le rôle de chaque acteur de l’entrepôt et les documents qu’il utilise.',
    'Concevoir, attribuer et évaluer des missions dans le mode pédagogique.',
    'Utiliser les cours, exercices, activités guidées et vidéos pour préparer une séance.',
    'Animer une courte séance de formation en s’appuyant sur l’application.'
  ],
  comps: ['Utiliser les modules opérationnels', 'Expliquer le circuit et les documents', 'Concevoir et attribuer une mission', 'Évaluer et suivre les apprenants', 'Animer une séance avec l’application'],
  evalueAu: ['Jour 1', 'Jour 1', 'Jour 2', 'Jour 2', 'Jour 2 (micro-enseignement)'],
  jours: [
    { n: 1, titre: 'Pratiquer le circuit logistique complet', theme: 'De la commande fournisseur à l’inventaire', heures: '08:00–12:00 · 4 heures',
      objectifs: ['Se connecter, naviguer et distinguer les profils et les deux modes de travail (entrepôt réel, simulation).', 'Lire et créer les ressources de base : articles et adresses de stockage.', 'Réaliser tout le circuit dans l’application : commande fournisseur, réception avec réserves, rangement, préparation, expédition et inventaire.'],
      planning: [['08:00', '15 min', 'Accueil, objectifs, auto-positionnement (annexe C)'], ['08:15', '30 min', 'Séquence 1.1 — Connexion, profils et navigation'], ['08:45', '30 min', 'Séquence 1.2 — Ressources et adresses de stockage'], ['09:15', '45 min', 'Séquence 1.3 — Commande fournisseur et réception'], ['10:00', '15 min', 'Pause'], ['10:15', '30 min', 'Séquence 1.4 — Stockage et transferts'], ['10:45', '45 min', 'Séquence 1.5 — Commande client, préparation et expédition'], ['11:30', '20 min', 'Séquence 1.6 — Inventaire'], ['11:50', '10 min', 'Bilan du jour 1 et carnet de bord'], ['12:00', '—', 'Fin de la matinée']],
      seqs: [
        { id: '1.1', t: 'Connexion, profils et navigation', duree: '30 min', but: 'Se repérer dans l’application et comprendre qu’un profil ne voit que les modules de son métier.',
          etapes: ['Ouvrez l’application et connectez-vous avec le compte **admin** (bouton de démonstration ou identifiant et mot de passe).', 'Repérez les zones de l’écran : menu à gauche, barre du haut (Entrepôt réel / Simulation, horloge, alertes 🔔, profil), zone de travail.', 'Cliquez sur **Simulation** : la bande de couleur rappelle que vous travaillez sur des données d’exercice. Restez en **Simulation** pour toute la formation.', 'Déconnectez-vous puis reconnectez-vous avec les comptes **reception**, **preparateur** et **apprenant1** (mot de passe de démonstration : csfop2026). Regardez sans rien valider : les comptes métiers travaillent toujours dans l’entrepôt réel, seuls l’administrateur, le responsable et le formateur peuvent choisir la simulation.', 'Pour chaque compte, notez dans le carnet de bord les menus visibles et ceux qui ont disparu. Revenez ensuite sur le compte **admin**, en **Simulation**.'],
          verif: ['Je sais passer d’un compte à l’autre.', 'Je sais expliquer la différence entre entrepôt réel et simulation.', 'Je peux citer les modules d’un agent de réception.'],
          conseil: 'Avec des apprenants, faites toujours travailler en **Simulation** : leurs erreurs ne touchent pas l’entrepôt réel.' },
        { id: '1.2', t: 'Ressources et adresses de stockage', duree: '30 min', but: 'Comprendre les fiches de base que toutes les opérations réutilisent.',
          etapes: ['Compte **admin** : ouvrez **Articles et références** et lisez le code, la désignation, l’unité, le stock minimum et maximum d’un article.', 'Ouvrez **Emplacements de stockage**. Lisez l’adresse **STK-A-02-1-01** : zone stockage, allée A, travée 02, niveau 1, emplacement 01.', 'Cliquez sur **+ Ajouter** et créez l’emplacement zone Stockage, allée D, travée 01, niveau 0, emplacement 01 : vérifiez que l’adresse **STK-D-01-0-01** se compose seule.', 'Cliquez sur **Étiquettes** et observez la planche PDF des étiquettes d’emplacement.'],
          verif: ['Je sais lire et écrire une adresse Zone-Allée-Travée-Niveau-Emplacement.', 'J’ai créé un emplacement.'],
          conseil: 'Demandez aux apprenants de lire trois adresses à voix haute avant de ranger : c’est l’erreur de rangement la plus fréquente.' },
        { id: '1.3', t: 'Commande fournisseur et réception', duree: '45 min', but: 'Déclencher le circuit amont, puis réceptionner une livraison avec anomalie.',
          etapes: ['Compte **admin**, en Simulation : dans **Bons de commande**, cliquez sur **+ Nouveau bon de commande** ; choisissez un fournisseur et deux articles avec leurs quantités.', 'Cliquez sur **Émettre (envoyer au fournisseur)** : le bon de commande s’affiche. Repérez le numéro BC, la date, les parties, le total en FDJ. Notez le numéro.', 'Toujours sur le compte **admin** en Simulation, jouez maintenant l’agent de réception : dans **Réception des marchandises**, onglet **À réceptionner**, cliquez sur **Réceptionner** en face de votre bon.', 'Saisissez une quantité livrée inférieure à la commande sur un article (état **Manquant**) ; sur l’autre, acceptez 2 unités de moins que le livré (état **Endommagé**). Pour chaque ligne, choisissez la **Destination** **REC-Q-01-0-01** (quai de réception) : le rangement se fera à la séquence 1.4.', 'Cochez les points du contrôle, rédigez le champ **Réserves** (manquant, avarie) puis cliquez sur **Valider la réception**.', 'Lisez le bon de réception, puis retrouvez la fiche de contrôle et les fiches de réserves dans le menu **C. Documents**.'],
          verif: ['Mon bon de commande est enregistré et je retrouve son PDF.', 'La quantité acceptée = livrée − endommagée.', 'Une réserve a été émise et numérotée.'],
          conseil: 'Faites relier chaque document à son émetteur : le responsable de stock commande, le fournisseur livre, l’agent de réception contrôle et signe les réserves.' },
        { id: '1.4', t: 'Stockage et transferts', duree: '30 min', but: 'Ranger la marchandise du quai vers son adresse et suivre les mouvements.',
          etapes: ['Ouvrez **Stockage des marchandises**, onglet **Plan de l’entrepôt** : la marchandise reçue est sur le quai REC-Q-01-0-01.', 'Cliquez sur **+ Nouveau transfert** : article reçu, de REC-Q-01-0-01 vers son adresse habituelle (par exemple STK-C-01-0-01), cariste, quantité.', 'Validez puis contrôlez le plan : le quai s’est vidé, l’emplacement s’est rempli.', 'Ouvrez l’onglet **Historique des mouvements** et retrouvez votre transfert (date, cariste, de, vers, quantité).'],
          verif: ['Le stock total de l’article n’a pas changé : seul l’emplacement a changé.', 'Je sais retrouver qui a déplacé quoi et quand.'],
          conseil: 'Montrez le chronomètre de l’opération en haut de l’écran : il permet de parler de productivité… sans oublier la sécurité.' },
        { id: '1.5', t: 'Commande client, préparation et expédition', duree: '45 min', but: 'Transformer une commande client en colis expédié avec les bons documents.',
          etapes: ['Compte **admin** : dans **Préparation de commandes**, cliquez sur **+ Nouvelle commande client** (client, date souhaitée, 3 lignes).', 'Restez en Simulation et jouez le préparateur : cochez la commande, cliquez sur **Préparer la sélection** (méthode « par commande », quai EXP-Q-01-0-01) puis sur **Générer la liste de préparation** : les lignes sont triées par adresse.', 'Saisissez les quantités prélevées ; sur une ligne, prélevez une unité de moins et signalez l’anomalie. Cliquez sur **Contrôler et valider** et ouvrez le bon de préparation (PDF).', 'Jouez l’agent d’expédition : dans **Expédition des marchandises**, cochez la commande préparée puis cliquez sur **Expédier la sélection**.', 'Cochez le contrôle avant départ, saisissez les colis, le transporteur, le véhicule et le chauffeur, puis cliquez sur **Confirmer l’expédition**. Lisez le **bon de livraison** : repérez les zones de signature.'],
          verif: ['L’anomalie apparaît dans le bon de préparation.', 'La commande passe au statut « expédiée » et le quai d’expédition s’est vidé.'],
          conseil: 'Faites jouer la scène : un apprenant est le chauffeur, un autre l’agent d’expédition ; le BL se signe avant le départ du camion.' },
        { id: '1.6', t: 'Inventaire', duree: '20 min', but: 'Compter, comparer au stock théorique, justifier et régulariser un écart.',
          etapes: ['Compte **admin** : **Inventaire des stocks** → **+ Nouvel inventaire** (type **Inventaire par emplacement**).', 'Cliquez sur **Générer la feuille de comptage** ; le bouton **Feuille / rapport** donne le document des compteurs.', 'Saisissez le stock physique compté en inventant un écart sur une ligne, justifiez-le (casse, erreur de rangement…) puis cliquez sur **Valider et régulariser**.'],
          verif: ['L’écart est chiffré en quantité et en valeur (FDJ).', 'Un mouvement de régularisation apparaît dans l’historique.'],
          conseil: 'Ne montrez jamais le stock théorique aux compteurs : c’est la règle du comptage « à l’aveugle ».' }
      ],
      rendu: ['Les numéros du bon de commande, de la réception, du bon de livraison et de l’inventaire réalisés.', 'Le carnet de bord du jour : menus de 3 profils, 3 adresses lues et expliquées, la réserve rédigée.'] },
    { n: 2, titre: 'Piloter et utiliser l’application pour former', theme: 'Préparer, animer et évaluer', heures: '08:00–12:00 · 4 heures',
      objectifs: ['Lire les indicateurs et retrouver la chaîne documentaire d’une marchandise.', 'Préparer l’environnement (simulation, comptes, sauvegarde), concevoir et attribuer des missions, puis les évaluer.', 'Utiliser les cours, activités guidées et vidéos, et animer une séance courte avec l’application.'],
      planning: [['08:00', '10 min', 'Rappel du jour 1 (questions-réponses)'], ['08:10', '30 min', 'Séquence 2.1 — Pilotage et traçabilité'], ['08:40', '20 min', 'Séquence 2.2 — Préparer la simulation, les comptes et la sauvegarde'], ['09:00', '40 min', 'Séquence 2.3 — Concevoir et attribuer une mission'], ['09:40', '15 min', 'Pause'], ['09:55', '35 min', 'Séquence 2.4 — Réaliser, rendre et évaluer'], ['10:30', '20 min', 'Séquence 2.5 — Cours, activités guidées et vidéos'], ['10:50', '45 min', 'Séquence 2.6 — Micro-enseignement'], ['11:35', '15 min', 'QCM final dans l’application'], ['11:50', '10 min', 'Bilan, auto-positionnement de fin, évaluation de la formation'], ['12:00', '—', 'Fin de la formation']],
      seqs: [
        { id: '2.1', t: 'Pilotage et traçabilité', duree: '30 min', but: 'Lire les indicateurs, suivre l’activité et retrouver n’importe quel document.',
          etapes: ['Compte **admin** : ouvrez le **Tableau de bord logistique** (valeur du stock, ruptures, articles sous le minimum, classement ABC) et traitez une alerte 🔔.', 'Dans **Gestion des utilisateurs**, ouvrez les onglets **Opérations chronométrées** et **Temps moyens** : choisissez la période, puis retrouvez la durée de votre préparation d’hier.', 'Ouvrez l’**Historique des documents** : filtrez par type (BC, BR, BP, BL…) et reconstituez la chaîne d’une marchandise : BC → réception → transfert → préparation → BL.', 'Exportez l’état des stocks (**Articles → Excel**).'],
          verif: ['Je sais expliquer la classe A, B, C.', 'Je sais reconstituer le parcours d’une marchandise à partir de ses documents.'],
          conseil: 'La traçabilité est une compétence d’examen : faites reconstituer la chaîne documentaire à partir d’un seul numéro.' },
        { id: '2.2', t: 'Préparer la simulation, les comptes et la sauvegarde', duree: '20 min', but: 'Disposer d’un environnement d’exercice propre et des comptes de la classe.',
          etapes: ['Compte **admin** : dans **Sauvegarde et restauration**, cliquez sur **Télécharger la sauvegarde**, puis repérez **Recharger la démo (simulation)** pour repartir d’un entrepôt d’exercice neuf.', 'Dans **Gestion des utilisateurs**, cliquez sur **+ Nouvel utilisateur** : créez un apprenant (profil Apprenant, classe de votre choix).', 'Cliquez sur **Générer** pour créer le mot de passe, notez-le puis enregistrez : seul l’administrateur peut le changer ensuite.', 'Repérez le bouton **Télécharger la version hors ligne** : il permet de travailler sans internet.'],
          verif: ['J’ai créé un compte apprenant avec une classe.', 'Je sais faire une sauvegarde avant une séance d’examen.'],
          conseil: 'Créez les comptes avant la séance et imprimez les identifiants : on gagne vingt minutes au démarrage.' },
        { id: '2.3', t: 'Concevoir et attribuer une mission', duree: '40 min', but: 'Créer des exercices qui fabriquent eux-mêmes leurs données et leurs pièges.',
          etapes: ['**Mode pédagogique** → onglet **Créer un exercice**.', 'Exercice de réception : choisissez un fournisseur, deux articles ; faites livrer 18 au lieu de 20 et déclarez 2 unités endommagées. Attribuez-le à votre compte apprenant (ou à **Toute la classe**).', 'Exercice d’inventaire : choisissez un emplacement et faussez le stock théorique d’un article (anomalie cachée).', 'Ouvrez l’onglet **Missions** et la fiche de chaque mission : relisez les consignes et le corrigé visible par le formateur seul.'],
          verif: ['Chaque exercice a créé automatiquement son bon de commande ou son anomalie.', 'Je sais expliquer ce que la vérification automatique contrôlera.'],
          conseil: 'Écrivez vos consignes au futur de l’apprenant (« Vous réceptionnez… ») et annoncez toujours le critère de réussite.' },
        { id: '2.4', t: 'Réaliser, rendre et évaluer', duree: '35 min', but: 'Vivre la mission côté apprenant puis l’évaluer côté formateur.',
          etapes: ['Connectez-vous avec votre compte apprenant : **Mode pédagogique** → **Mes missions**.', 'Réalisez l’exercice de réception (bouton **Aller au module**), puis cliquez sur **Rendre la mission** : lisez le score de vérification automatique.', 'Reconnectez-vous en formateur : ouvrez la mission et cliquez sur **Évaluer** ; positionnez chaque compétence (acquis, en cours, non acquis), donnez une note sur 20 et une appréciation.', 'Ouvrez l’onglet **Résultats** : moyenne par apprenant et par compétence.'],
          verif: ['L’apprenant voit son évaluation dans ses missions.', 'Je sais distinguer le score automatique de la note du formateur.'],
          conseil: 'La vérification automatique est une aide : votre appréciation reste la note de référence, surtout pour les réserves rédigées.' },
        { id: '2.5', t: 'Cours, activités guidées et vidéos', duree: '20 min', but: 'Repérer les ressources prêtes à l’emploi et en partager une.',
          etapes: ['Ouvrez **Cours et exercices** : lisez une leçon. Dans l’onglet **Ajouter / supprimer**, cliquez sur **Importer depuis mon ordinateur** (Word ou PDF), relisez puis **Enregistrer** : le cours rejoint la liste, visible par les apprenants.', 'Onglet **Activités guidées** : démarrez une activité du niveau 1 et observez le panneau de guidage et la vérification automatique.', 'Ouvrez **Vidéos pédagogiques** et regardez une capsule.'],
          verif: ['J’ai ajouté une ressource pour la classe.', 'Je sais choisir entre cours, activité guidée et mission selon l’objectif.'],
          conseil: 'Ordre conseillé avec une classe : vidéo (5 min) → activité guidée (découverte) → mission évaluée (application).' },
        { id: '2.6', t: 'Micro-enseignement', duree: '45 min', but: 'Animer une séquence de 8 minutes avec l’application devant ses pairs.',
          etapes: ['Formez des groupes de 3 et tirez au sort un thème : réception avec réserve, lecture d’adresses et rangement, préparation, expédition et BL, inventaire tournant, tableau de bord ABC.', 'Préparez en 10 minutes : objectif, déroulé, manipulation à faire faire, critère de réussite.', 'Chacun anime 8 minutes : les deux autres jouent les apprenants sur leurs comptes et remplissent la grille d’observation (annexe B).', 'Débriefing de 3 minutes après chaque passage.'],
          verif: ['Mon objectif était observable et vérifiable dans l’application.', 'J’ai fait manipuler les apprenants plus que je n’ai parlé.'],
          conseil: 'Règle des 3 temps : je montre (2 min), ils font (5 min), on vérifie ensemble (1 min).' }
      ],
      rendu: ['La mission conçue (titre, type, consignes, critères de réussite).', 'L’évaluation complète d’un rendu apprenant (grille de compétences, note, appréciation).', 'La fiche de préparation du micro-enseignement.', 'Le QCM final dans l’application.'] }
  ],
  qcm: [
    { q: 'Que signifie l’adresse STK-B-03-2-01 ?', choix: ['Zone stockage, allée B, travée 03, niveau 2, emplacement 01', 'Stock B, commande 03, ligne 2', 'Quai B, camion 03, porte 2', 'Article B, lot 03, carton 2'], bonne: 0, explication: 'Zone-Allée-Travée-Niveau-Emplacement.' },
    { q: 'Pourquoi faire travailler les apprenants en mode Simulation ?', choix: ['Pour aller plus vite', 'Pour que leurs opérations ne modifient pas l’entrepôt réel', 'Parce que le mode réel est payant', 'Pour cacher les menus'], bonne: 1, explication: 'La simulation a ses propres données d’exercice.' },
    { q: 'Quel document est émis par le responsable de stock pour déclencher un approvisionnement ?', choix: ['Le bon de livraison', 'La fiche de réserves', 'Le bon de commande', 'Le bon de préparation'], bonne: 2, explication: 'Le bon de commande (BC) part vers le fournisseur.' },
    { q: 'À la réception, 20 unités livrées dont 2 endommagées. Quantité acceptée ?', choix: ['20', '22', '2', '18'], bonne: 3, explication: 'Acceptée = livrée − endommagée = 18.' },
    { q: 'Un transfert du quai de réception vers un rack :', choix: ['Augmente le stock total', 'Change l’emplacement sans changer le stock total', 'Diminue le stock total', 'Crée un bon de commande'], bonne: 1, explication: 'Un transfert déplace la marchandise.' },
    { q: 'Pourquoi la liste de préparation est-elle triée par adresse ?', choix: ['Pour l’ordre alphabétique', 'Pour réduire les déplacements du préparateur', 'Pour classer par prix', 'Pour suivre l’ordre de la commande'], bonne: 1, explication: 'Le parcours suit les adresses.' },
    { q: 'Quel document accompagne la marchandise chez le client et se fait signer à la livraison ?', choix: ['Le bon de livraison', 'La feuille de comptage', 'Le bon de commande', 'La fiche de contrôle'], bonne: 0, explication: 'Le BL est signé par le chauffeur puis par le client.' },
    { q: 'Lors d’un inventaire, le compteur :', choix: ['Recopie le stock théorique', 'Compte sans connaître le stock théorique', 'Ne compte que les articles en rupture', 'Supprime les écarts'], bonne: 1, explication: 'Comptage à l’aveugle, puis comparaison.' },
    { q: 'Dans la classification ABC, les articles A sont :', choix: ['Les moins chers', 'Ceux qui pèsent le plus de valeur ou de sorties', 'Ceux qui sont en rupture', 'Les nouveaux articles'], bonne: 1, explication: 'Environ 20 % des articles pour 80 % de la valeur.' },
    { q: 'Qui peut changer le mot de passe d’un utilisateur ?', choix: ['N’importe quel formateur', 'L’apprenant lui-même seulement', 'L’administrateur', 'Le cariste'], bonne: 2, explication: 'La gestion des mots de passe est réservée à l’administrateur.' },
    { q: 'Un exercice de réception créé par le formateur :', choix: ['Crée automatiquement un bon de commande pour chaque apprenant', 'Doit être saisi à la main par l’apprenant', 'Modifie l’entrepôt réel', 'Ne peut pas contenir d’avarie'], bonne: 0, explication: 'L’exercice fabrique ses propres données de simulation.' },
    { q: 'Le score de vérification automatique d’une mission :', choix: ['Remplace la note du formateur', 'Aide le formateur, qui garde la note de référence', 'N’est visible que par l’administrateur', 'Est toujours de 100 %'], bonne: 1, explication: 'Le formateur évalue avec la grille de compétences.' },
    { q: 'Pour découvrir un module, la ressource la plus adaptée est :', choix: ['Une mission notée', 'Une activité guidée pas à pas', 'Le journal', 'La sauvegarde'], bonne: 1, explication: 'Activité guidée pour découvrir, mission pour évaluer.' },
    { q: 'Avant une évaluation certificative, il faut d’abord :', choix: ['Supprimer les comptes', 'Faire une sauvegarde puis recharger la démo de simulation', 'Passer en entrepôt réel', 'Désactiver les alertes'], bonne: 1, explication: 'On protège les données et on part d’une situation identique.' },
    { q: 'Sans connexion internet, on peut :', choix: ['Ne rien faire', 'Utiliser la version hors ligne téléchargée', 'Seulement lire les PDF', 'Uniquement consulter les vidéos'], bonne: 1, explication: 'La version hors ligne fonctionne sur le poste, puis se synchronise.' }
  ],
  grille: [['Préparation', 'Objectif annoncé et observable ; mission ou activité prête ; comptes en simulation.'], ['Maîtrise de l’outil', 'Manipulations justes et fluides ; vocabulaire exact (BC, BR, BL, adresse…).'], ['Activité des apprenants', 'Les apprenants manipulent plus de la moitié du temps ; consignes claires.'], ['Lien avec le métier', 'Rôle de l’acteur et du document expliqués ; règles de sécurité rappelées.'], ['Vérification', 'Critère de réussite contrôlé dans l’application ; erreurs exploitées.'], ['Gestion du temps', 'Les 8 minutes respectées ; synthèse finale.']]
};

const FDF_PDF = 'formation/CSFOP-TL_Formation_de_formateurs_2_jours.pdf', FDF_DOCX = 'formation/CSFOP-TL_Formation_de_formateurs_2_jours.docx';
MTYPES.formation = 'Formation de formateurs';
COMPS.formation = FDF.comps;

// Consignes (Markdown) d'une journée, affichées dans la mission et téléchargeables en PDF
function fdfMarkdown(j) {
  const L = [`# Jour ${j.n} — ${j.titre}`, `**Horaires :** ${j.heures}. **Thème :** ${j.theme}. Travaillez en **Simulation**. Comptes de démonstration : mot de passe csfop2026.`, '', '## Objectifs de la journée', ...j.objectifs.map(o => '- ' + o), '', '## Planning', '| Heure | Durée | Contenu |', '|---|---|---|', ...j.planning.map(p => `| ${p[0]} | ${p[1]} | ${p[2]} |`), ''];
  for (const s of j.seqs) {
    L.push(`## Séquence ${s.id} — ${s.t} (${s.duree})`, `**But :** ${s.but}`, '', '**Mise en pratique**', ...s.etapes.map((e, i) => `- **${i + 1}.** ${e}`), '', '**Je vérifie**', ...s.verif.map(v => '- ☐ ' + v), '', `*Conseil d’animation : ${s.conseil.replace(/\*\*/g, '')}*`, '');
  }
  if (j.atelier) L.push(`## ${j.atelier.t}`, ...j.atelier.etapes.map((e, i) => `- **${i + 1}.** ${e}`), '');
  L.push('## À rendre en fin de journée', ...j.rendu.map(r => '- ' + r), '', 'Cliquez sur **Rendre la mission** quand tout est fait : votre formateur évaluera les compétences de la formation.');
  return L.join('\n');
}

// Onglet du mode pédagogique
function fdfVue(b) {
  const deja = D.missions.filter(m => m.prog === 'fdf' && m.statut !== 'archivée');
  b.innerHTML = `<div class="card"><div class="row"><div style="flex:1;min-width:260px"><h2>${esc(FDF.titre)}</h2><p class="mut">${esc(FDF.sous)}. Public : ${esc(FDF.public)}</p></div>
    <div class="row"><a class="btn" href="${FDF_PDF}" download>${ic('download')}Fascicule (PDF)</a><button class="btn" id="fdfDocx">${ic('download')}Fascicule (Word)</button>${can('pedagogie') && CU.role !== 'apprenant' ? `<button class="btn p" id="fdfGo">${ic('plus')}Enregistrer les missions</button>` : ''}</div></div>
    <h3 style="margin-top:10px">Objectifs de la formation</h3><ul>${FDF.objectifs.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    ${deja.length ? `<div class="alert i"><div>${deja.length} mission(s) de cette formation déjà enregistrée(s) : ${deja.map(m => esc(m.num)).join(', ')}. Voir l’onglet Missions.</div></div>` : ''}</div>
    <div class="fdfg">${FDF.jours.map(j => `<div class="card"><span class="tag">Jour ${j.n} · ${esc(j.heures)}</span><h3 style="margin:8px 0 4px">${esc(j.titre)}</h3><p class="mut sm">${esc(j.theme)}</p>
      <table class="fdft"><tbody>${j.planning.map(p => `<tr><td>${esc(p[0])}</td><td>${esc(p[2])}</td></tr>`).join('')}</tbody></table>
      <button class="btn s" data-fdfj="${j.n}">${ic('download')}Consignes du jour (PDF)</button> <button class="btn s p" data-fdfv="${j.n}">${ic('play')}Guide vidéo du jour</button></div>`).join('')}
      <div class="card"><span class="tag">Jour ${FDF.jours.length} · fin</span><h3 style="margin:8px 0 4px">QCM final</h3><p class="mut sm">${FDF.qcm.length} questions, correction automatique, note sur 20.</p><ul class="sm">${FDF.comps.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></div>`;
  $$('[data-fdfj]', b).forEach(x => x.onclick = () => { const j = FDF.jours[+x.dataset.fdfj - 1]; savePDFmd(`Jour ${j.n} — ${j.titre}`, fdfMarkdown(j).replace(/^#\s+.+\n?/, ''), FDF.titre); });
  $$('[data-fdfv]', b).forEach(x => x.onclick = () => ouvrirVideo('Formation_Jour_' + x.dataset.fdfv));
  const wd = $('#fdfDocx', b); if (wd) wd.onclick = () => fdfDocx(wd);
  const go = $('#fdfGo'); if (go) go.onclick = fdfAttribuer;
}

/* Word : fichier local (hors ligne) sinon ressource stockée de la version en ligne */
const FDF_DOCX_BLOB = 'c825e0d2a72492d348d4d7be7434c197';
async function fdfDocx(btn) {
  btn.disabled = true;
  try {
    let r = await fetch(FDF_DOCX).catch(() => null);
    if (r && r.ok && /text\/html/.test(r.headers.get('content-type') || '')) r = null;
    if ((!r || !r.ok) && location.protocol !== 'file:') r = await fetch('/_blob/' + FDF_DOCX_BLOB);
    if (!r || !r.ok) throw new Error(r ? r.status : 'réseau');
    await saveFile(FDF_DOCX.split('/').pop(), await r.blob());
  } catch (e) { if (location.protocol === 'file:') window.open(FDF_DOCX, '_blank'); else toast('Téléchargement impossible pour le moment.', 'e'); }
  finally { btn.disabled = false; }
}
function fdfAttribuer() {
  const aps = apprenants();
  openModal('Enregistrer la formation de formateurs', `<form id="fdfF"><p>Trois missions vont être créées : <b>Jour 1</b>, <b>Jour 2</b> et le <b>QCM final</b> (chaque jour de 08:00 à 12:00). Chaque stagiaire doit avoir un compte au profil Apprenant.</p>
    <div class="f"><label>Premier jour de la formation<input type="date" name="debut" value="${today()}" required></label></div>
    <div class="row" style="margin:10px 0">${classesBoutons('data-g', 'Toute la classe')}</div>
    <div class="f">${aps.map(u => `<label class="chk"><input type="checkbox" name="ap_${esc(u.login)}">${esc(u.nom)} <span class="mut sm">${esc(u.groupe || '')}</span></label>`).join('') || '<p class="mut">Aucun compte apprenant : créez-en dans Gestion des utilisateurs.</p>'}</div>
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Créer les 3 missions</button></div></form>`, true);
  const g = $('#fdfF'); $$('[data-g]', g).forEach(x => x.onclick = () => cocherClasse(x.dataset.g, g));
  g.onsubmit = async ev => {
    ev.preventDefault(); const x = readForm(g); const sel = aps.filter(u => x['ap_' + u.login]).map(u => u.login);
    if (!sel.length) return toast('Choisissez au moins un stagiaire.', 'e');
    const ok = await run(async () => { const M = await fdfCreer(sel, x.debut); await log('Mode pédagogique', 'Formation de formateurs', `${M.map(m => m.num).join(', ')} — ${sel.length} stagiaire(s)`); }, 'Formation enregistrée : 3 missions créées.');
    if (ok) { closeModal(); SUB.pedagogie = 'missions'; pedaFormateur(); }
  };
}

async function fdfCreer(sel, debut) {
  const M = [], base = D.missions.length;
  FDF.jours.forEach((j, i) => M.push({ type: 'formation', titre: `Formation de formateurs — Jour ${j.n} : ${j.titre}`, consignes: fdfMarkdown(j), md: true, echeance: addDays(debut, i), jour: j.n }));
  M.push({ type: 'qcm', titre: 'Formation de formateurs — QCM final', consignes: `QCM de ${FDF.qcm.length} questions sur l’utilisation de l’application et l’animation de séances. Une seule bonne réponse par question. La note est calculée automatiquement au rendu.`, echeance: addDays(debut, FDF.jours.length - 1), jour: FDF.jours.length, data: { qcm: clone(FDF.qcm) } });
  const out = [];
  for (const [k, m] of M.entries()) { const o = { id: uid(), num: 'MIS-' + pad(base + k + 1, 3), apprenants: sel, statut: 'active', date: stamp(), creePar: CU.nom, prog: 'fdf', data: {}, ...m }; await S.put('missions', o); out.push(o); }
  return out;
}
