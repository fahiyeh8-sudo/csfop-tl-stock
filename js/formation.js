'use strict';
/* ============ Formation de formateurs (3 jours) : programme, missions et fascicule ============ */
const FDF = {
  titre: 'Former des formateurs à CSFOP-TL STOCK',
  sous: 'Fascicule de mise en pratique — formation de 3 jours (21 heures)',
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
  jours: [
    { n: 1, titre: 'Prendre en main l’application et le circuit amont', theme: 'De la commande fournisseur au rangement',
      objectifs: ['Se connecter, naviguer et distinguer les profils et les deux modes de travail (entrepôt réel, simulation).', 'Gérer les ressources : articles, emplacements et leur adresse, partenaires et personnel.', 'Passer une commande fournisseur, réceptionner, contrôler, émettre des réserves et ranger.'],
      planning: [['08:00', '30 min', 'Accueil, présentation des objectifs, auto-positionnement (annexe C)'], ['08:30', '1 h', 'Séquence 1.1 — Connexion, profils et navigation'], ['09:30', '15 min', 'Pause'], ['09:45', '1 h 15', 'Séquence 1.2 — Ressources et adresses de stockage'], ['11:00', '1 h', 'Séquence 1.3 — La commande fournisseur'], ['12:00', '1 h 30', 'Déjeuner'], ['13:30', '1 h 30', 'Séquence 1.4 — Réception, contrôle et réserves'], ['15:00', '1 h', 'Séquence 1.5 — Stockage et transferts'], ['16:00', '30 min', 'Bilan du jour 1 et carnet de bord']],
      seqs: [
        { id: '1.1', t: 'Connexion, profils et navigation', duree: '1 h', but: 'Se repérer dans l’application et comprendre qu’un profil ne voit que les modules de son métier.',
          etapes: ['Ouvrez l’application et connectez-vous avec le compte **admin** (bouton de démonstration ou identifiant et mot de passe).', 'Repérez les zones de l’écran : menu à gauche, barre du haut (Entrepôt réel / Simulation, horloge, alertes 🔔, profil), zone de travail, bouton **Agent IA**.', 'Cliquez sur **Simulation** : la bande de couleur rappelle que vous travaillez sur des données d’exercice. Revenez sur **Entrepôt réel**.', 'Déconnectez-vous puis reconnectez-vous avec les comptes **reception**, **preparateur** et **apprenant1** (mot de passe de démonstration : csfop2026).', 'Pour chaque compte, notez dans le carnet de bord les menus visibles et ceux qui ont disparu.', 'Ouvrez l’application sur un téléphone (même adresse) : le menu se replie dans le bouton ☰.'],
          verif: ['Je sais passer d’un compte à l’autre.', 'Je sais expliquer la différence entre entrepôt réel et simulation.', 'Je peux citer les modules d’un agent de réception.'],
          conseil: 'Avec des apprenants, faites toujours travailler en **Simulation** : leurs erreurs ne touchent pas l’entrepôt réel.' },
        { id: '1.2', t: 'Ressources et adresses de stockage', duree: '1 h 15', but: 'Comprendre et créer les fiches de base que toutes les opérations réutilisent.',
          etapes: ['Ouvrez **Articles et références** : lisez le code, la désignation, l’unité, le stock minimum et maximum d’un article.', 'Ouvrez **Emplacements de stockage**. Lisez l’adresse **STK-A-02-1-01** : zone stockage, allée A, travée 02, niveau 1, emplacement 01.', 'Cliquez sur **+ Ajouter** et créez l’emplacement zone Stockage, allée D, travée 01, niveau 0, emplacement 01 : vérifiez que l’adresse **STK-D-01-0-01** se compose seule.', 'Créez un article de votre choix (catégorie, unité, prix en FDJ, stock mini et maxi, emplacement habituel).', 'Ouvrez **Caristes**, modifiez une fiche et importez une photo (bouton **Importer une photo**), puis ouvrez la fiche : testez les boutons Appeler et WhatsApp.', 'Cliquez sur **Étiquettes** dans Emplacements et observez la planche PDF.'],
          verif: ['Je sais lire et écrire une adresse Zone-Allée-Travée-Niveau-Emplacement.', 'J’ai créé un emplacement et un article.', 'Je sais où se trouvent les coordonnées d’un partenaire.'],
          conseil: 'Demandez aux apprenants de lire trois adresses à voix haute avant de ranger : c’est l’erreur de rangement la plus fréquente.' },
        { id: '1.3', t: 'La commande fournisseur', duree: '1 h', but: 'Déclencher le circuit amont et produire le premier document.',
          etapes: ['Passez en **Simulation**.', 'Dans **Bons de commande**, cliquez sur **+ Nouveau bon de commande**.', 'Choisissez un fournisseur, ajoutez deux articles (dont un sous son stock minimum, repéré dans le tableau de bord) et les quantités.', 'Enregistrez puis ouvrez le PDF du bon de commande : repérez le numéro BC, la date, les parties, le total en FDJ, les cadres de signature.', 'Notez le numéro du bon : il servira à la réception.'],
          verif: ['Mon bon de commande apparaît avec le statut « Envoyé ».', 'Je sais retrouver son PDF dans l’Historique des documents.'],
          conseil: 'Faites relier chaque document à son émetteur : le responsable de stock commande, le fournisseur livre, l’agent de réception contrôle.' },
        { id: '1.4', t: 'Réception, contrôle et réserves', duree: '1 h 30', but: 'Réceptionner une livraison avec anomalie et produire les documents de réception.',
          etapes: ['Connectez-vous avec le compte **reception** (toujours en Simulation).', 'Dans **Réception des marchandises**, onglet **À réceptionner**, repérez votre bon de commande et cliquez sur **Réceptionner** (ou **+ Nouvelle réception** puis choisissez le bon).', 'Saisissez une quantité livrée inférieure à la quantité commandée sur un article (manquant) et déclarez 2 unités endommagées sur l’autre.', 'Remplissez la fiche de contrôle (état des colis, conformité, températures si besoin).', 'Émettez une réserve motivée (manquant, avarie) puis validez la réception.', 'Ouvrez les PDF : fiche de réception, fiche de contrôle, fiche de réserves.'],
          verif: ['La quantité acceptée = livrée − endommagée.', 'Une réserve a été émise et numérotée.', 'Le stock de l’article a augmenté sur le quai de réception (REC-Q-…).'],
          conseil: 'Une réserve doit être précise, datée et signée : faites rédiger la réserve avant de cliquer, puis comparez avec celle de l’application.' },
        { id: '1.5', t: 'Stockage et transferts', duree: '1 h', but: 'Ranger la marchandise du quai vers son adresse et suivre les mouvements.',
          etapes: ['Ouvrez **Stockage des marchandises**, onglet **Plan de l’entrepôt** : la marchandise reçue est sur le quai REC-Q-01-0-01.', 'Cliquez sur **+ Nouveau transfert** : article reçu, de REC-Q-01-0-01 vers son adresse habituelle (par exemple STK-C-01-0-01), cariste, quantité.', 'Validez puis contrôlez le plan : le quai s’est vidé, l’emplacement s’est rempli.', 'Ouvrez l’onglet **Historique des mouvements** et retrouvez votre transfert (date, cariste, de, vers, quantité).'],
          verif: ['Le stock total de l’article n’a pas changé : seul l’emplacement a changé.', 'Je sais retrouver qui a déplacé quoi et quand.'],
          conseil: 'Montrez que le chronomètre de l’opération s’affiche en haut de l’écran : il servira au jour 2 pour parler de productivité.' }
      ],
      rendu: ['Le numéro du bon de commande et de la réception réalisés.', 'Le carnet de bord du jour : menus de 3 profils, 3 adresses lues et expliquées, la réserve rédigée.'] },
    { n: 2, titre: 'Maîtriser le circuit aval et le pilotage', theme: 'De la commande client à l’inventaire',
      objectifs: ['Enregistrer une commande client, la préparer et l’expédier avec les bons documents.', 'Conduire un inventaire, analyser et justifier les écarts.', 'Piloter l’activité : tableau de bord, alertes, chronométrage, documents et agent IA.'],
      planning: [['08:00', '15 min', 'Rappel du jour 1 (questions-réponses)'], ['08:15', '1 h 30', 'Séquence 2.1 — Commande client et préparation'], ['09:45', '15 min', 'Pause'], ['10:00', '1 h', 'Séquence 2.2 — Expédition'], ['11:00', '1 h', 'Séquence 2.3 — Inventaire'], ['12:00', '1 h 30', 'Déjeuner'], ['13:30', '1 h', 'Séquence 2.4 — Pilotage de l’activité'], ['14:30', '45 min', 'Séquence 2.5 — Documents et traçabilité'], ['15:15', '1 h', 'Atelier fil rouge en binôme : le circuit complet'], ['16:15', '15 min', 'Bilan du jour 2']],
      seqs: [
        { id: '2.1', t: 'Commande client et préparation', duree: '1 h 30', but: 'Transformer une commande client en liste de prélèvement et la préparer sans erreur.',
          etapes: ['En Simulation, compte **admin** : dans **Préparation de commandes**, cliquez sur **+ Nouvelle commande client** (client, date souhaitée, 3 lignes).', 'Connectez-vous avec le compte **preparateur** et cliquez sur **Lancer une préparation** : méthode « par commande », quai d’expédition EXP-Q-01-0-01.', 'Cliquez sur **Générer la liste de préparation** : observez que les lignes sont triées par adresse (parcours le plus court).', 'Saisissez les quantités prélevées ; sur une ligne, prélevez une unité de moins et signalez l’anomalie.', 'Cliquez sur **Contrôler et valider**, puis ouvrez le bon de préparation (PDF).'],
          verif: ['Le stock disponible a baissé, le stock réservé est revenu à zéro.', 'L’anomalie apparaît dans le bon de préparation.'],
          conseil: 'Comparez les méthodes « par commande » et « par lots » : demandez aux apprenants laquelle fait gagner du temps et pourquoi.' },
        { id: '2.2', t: 'Expédition', duree: '1 h', but: 'Expédier la commande préparée et établir le bon de livraison.',
          etapes: ['Connectez-vous avec le compte **expedition**.', 'Dans **Expédition des marchandises**, cochez la préparation validée puis cliquez sur **Expédier la sélection**.', 'Choisissez le transporteur, le véhicule et le chauffeur, contrôlez le nombre de colis.', 'Validez et ouvrez le **bon de livraison** : repérez les zones de signature du chauffeur et du client.'],
          verif: ['La commande passe au statut « expédiée ».', 'Le quai EXP-Q-01-0-01 s’est vidé.'],
          conseil: 'Faites jouer la scène : un apprenant est le chauffeur, un autre l’agent d’expédition ; le BL se signe avant le départ du camion.' },
        { id: '2.3', t: 'Inventaire', duree: '1 h', but: 'Compter, comparer au stock théorique, justifier et régulariser les écarts.',
          etapes: ['Compte **admin**, Simulation : **Inventaire des stocks** → **+ Nouvel inventaire** (inventaire tournant, zone ou emplacement au choix).', 'Cliquez sur **Générer la feuille de comptage** (PDF) : c’est le document des compteurs.', 'Saisissez le stock physique compté ; inventez un écart sur une ligne.', 'Justifiez l’écart (casse, erreur de rangement, vol…) puis validez : le stock est régularisé.', 'Ouvrez le rapport d’inventaire.'],
          verif: ['L’écart est chiffré en quantité et en valeur (FDJ).', 'Un mouvement de régularisation apparaît dans l’historique.'],
          conseil: 'Ne montrez jamais le stock théorique aux compteurs : c’est la règle du comptage « à l’aveugle ».' },
        { id: '2.4', t: 'Pilotage de l’activité', duree: '1 h', but: 'Lire les indicateurs et suivre l’activité des utilisateurs.',
          etapes: ['Ouvrez le **Tableau de bord logistique** : valeur du stock, ruptures, articles sous le minimum, classement ABC.', 'Ouvrez les alertes 🔔 et traitez-en une (par exemple une commande non préparée).', 'Dans **Gestion des utilisateurs**, ouvrez les onglets **Point actif des utilisateurs**, **Opérations chronométrées** et **Temps moyens** ; ouvrez le point d’un utilisateur et téléchargez le **Point d’activité (PDF)**.', 'Ouvrez l’**Agent IA** : lisez le suivi automatique des opérations que vous venez de faire.'],
          verif: ['Je sais expliquer la classe A, B, C.', 'Je sais retrouver la durée de ma préparation de ce matin.'],
          conseil: 'Le chronométrage est un excellent support pour parler de productivité… et de sécurité : aller vite ne doit jamais faire oublier les règles.' },
        { id: '2.5', t: 'Documents et traçabilité', duree: '45 min', but: 'Retrouver n’importe quel document et exporter les données.',
          etapes: ['Ouvrez l’**Historique des documents** : filtrez par type (BC, BR, FC, BP, BL…).', 'Retrouvez la chaîne complète d’une même marchandise : BC → réception → transfert → préparation → BL.', 'Exportez l’état des stocks (**Articles → Excel**) et le stock par emplacement (**Stockage → Excel**).', 'Ouvrez l’**Historique des opérations** (administrateur) : qui a fait quoi, quand.'],
          verif: ['Je sais reconstituer le parcours d’une marchandise à partir de ses documents.'],
          conseil: 'La traçabilité est une compétence d’examen : faites reconstituer la chaîne documentaire à partir d’un seul numéro.' }
      ],
      atelier: { t: 'Atelier fil rouge en binôme', etapes: ['Stagiaire A (compte admin) : commande fournisseur de 3 articles.', 'Stagiaire B (compte reception) : réception avec une avarie et une réserve.', 'Stagiaire A (compte cariste ou admin) : rangement aux adresses.', 'Stagiaire B (compte admin puis preparateur) : commande client et préparation.', 'Stagiaire A (compte expedition) : expédition et BL.', 'Ensemble : relevez le temps de chaque opération dans le chronomètre et commentez.'] },
      rendu: ['Les numéros de la commande client, de la préparation, du BL et de l’inventaire.', 'La chaîne documentaire complète d’un article (tableau à 5 colonnes : document, numéro, émetteur, date, quantité).', 'Le temps de chaque opération de l’atelier fil rouge.'] },
    { n: 3, titre: 'Utiliser l’application pour former', theme: 'Préparer, animer et évaluer',
      objectifs: ['Préparer l’environnement : simulation, comptes apprenants, mots de passe.', 'Concevoir et attribuer des missions, puis les évaluer avec la grille de compétences.', 'Utiliser les cours, exercices, activités guidées et vidéos ; animer une séance courte.'],
      planning: [['08:00', '45 min', 'Séquence 3.1 — Préparer la simulation et les comptes'], ['08:45', '1 h 15', 'Séquence 3.2 — Concevoir et attribuer une mission'], ['10:00', '15 min', 'Pause'], ['10:15', '1 h', 'Séquence 3.3 — Réaliser, rendre et évaluer'], ['11:15', '45 min', 'Séquence 3.4 — Cours, activités guidées et vidéos'], ['12:00', '1 h 30', 'Déjeuner'], ['13:30', '1 h 45', 'Séquence 3.5 — Micro-enseignement'], ['15:15', '30 min', 'Séquence 3.6 — Administrer : sauvegarde et hors ligne'], ['15:45', '20 min', 'QCM final dans l’application'], ['16:05', '25 min', 'Bilan, auto-positionnement de fin, évaluation de la formation']],
      seqs: [
        { id: '3.1', t: 'Préparer la simulation et les comptes', duree: '45 min', but: 'Disposer d’un environnement d’exercice propre et des comptes de la classe.',
          etapes: ['Compte **admin** : passez en **Simulation**. Dans **Sauvegarde et restauration**, repérez **Recharger la démo (simulation)** (repartir d’un entrepôt d’exercice neuf) et **Copier l’entrepôt réel vers la simulation**.', 'Dans **Gestion des utilisateurs**, cliquez sur **+ Nouvel utilisateur** : créez un apprenant (profil Apprenant, classe « Formation formateurs »).', 'Cliquez sur **Générer un mot de passe**, notez-le, enregistrez ; l’apprenant devra le changer à la première connexion.', 'Testez **Changer le mot de passe** d’un compte existant (seul l’administrateur peut le faire).'],
          verif: ['J’ai créé au moins un compte apprenant avec une classe.', 'Je sais rendre un mot de passe à un apprenant qui l’a oublié.'],
          conseil: 'Créez les comptes avant la séance et imprimez les identifiants : on gagne vingt minutes au démarrage.' },
        { id: '3.2', t: 'Concevoir et attribuer une mission', duree: '1 h 15', but: 'Créer des exercices qui fabriquent eux-mêmes leurs données et leurs pièges.',
          etapes: ['**Mode pédagogique** → onglet **Créer un exercice**.', 'Exercice de réception : choisissez un fournisseur, deux articles ; faites livrer 18 au lieu de 20 et déclarez 2 unités endommagées. Attribuez-le à votre compte apprenant.', 'Exercice de préparation : commande client simulée de 3 lignes.', 'Exercice d’inventaire : choisissez un emplacement et faussez le stock théorique d’un article (anomalie cachée).', 'Ouvrez l’onglet **Missions** et la fiche de chaque mission : relisez les consignes et le corrigé visible par le formateur seul.'],
          verif: ['Chaque exercice a créé automatiquement son bon de commande, sa commande client ou son anomalie.', 'Je sais expliquer ce que la vérification automatique contrôlera.'],
          conseil: 'Écrivez vos consignes au futur de l’apprenant (« Vous réceptionnez… ») et annoncez toujours le critère de réussite.' },
        { id: '3.3', t: 'Réaliser, rendre et évaluer', duree: '1 h', but: 'Vivre la mission côté apprenant puis l’évaluer côté formateur.',
          etapes: ['Connectez-vous avec votre compte apprenant : **Mode pédagogique** → **Mes missions**.', 'Réalisez l’exercice de réception (bouton **Aller au module**), puis cliquez sur **Rendre la mission** : lisez le score de vérification automatique.', 'Reconnectez-vous en formateur : ouvrez la mission, cliquez sur **Évaluer**.', 'Lisez le détail des points de contrôle, positionnez chaque compétence (acquis, en cours, non acquis), donnez une note sur 20 et une appréciation.', 'Ouvrez l’onglet **Résultats** : moyenne par apprenant et par compétence.'],
          verif: ['L’apprenant voit son évaluation dans ses missions.', 'Je sais distinguer le score automatique de la note du formateur.'],
          conseil: 'La vérification automatique est une aide : votre appréciation reste la note de référence, surtout pour les réserves rédigées.' },
        { id: '3.4', t: 'Cours, activités guidées et vidéos', duree: '45 min', but: 'Repérer les ressources prêtes à l’emploi et en ajouter.',
          etapes: ['Ouvrez **Cours et exercices** : lisez une leçon, faites un exercice corrigé.', 'Cliquez sur **Ajouter un cours** ou **Importer depuis mon ordinateur** (Word, PDF, PowerPoint) puis **Partager avec la classe**.', 'Onglet **Activités guidées** : démarrez une activité du niveau 1, observez le panneau de guidage et la vérification automatique ; consultez le **Suivi de la classe**.', 'Ouvrez **Vidéos pédagogiques** : regardez une capsule, puis l’onglet **Agent IA** du studio : créez le script d’une vidéo de 2 minutes sur le sujet de votre choix.'],
          verif: ['J’ai partagé une ressource avec la classe.', 'Je sais choisir entre cours, activité guidée et mission selon l’objectif.'],
          conseil: 'Ordre conseillé avec une classe : vidéo (5 min) → activité guidée (découverte) → mission évaluée (application).' },
        { id: '3.5', t: 'Micro-enseignement', duree: '1 h 45', but: 'Animer une séquence de 15 minutes avec l’application devant ses pairs.',
          etapes: ['Tirez au sort un thème : réception avec réserve, lecture d’adresses et rangement, préparation par lots, expédition et BL, inventaire tournant, tableau de bord ABC.', 'Préparez en 20 minutes : objectif, déroulé, mission ou activité à lancer, critère de réussite.', 'Animez 15 minutes : les autres stagiaires jouent les apprenants sur leurs comptes.', 'Les observateurs remplissent la grille d’observation (annexe B) ; débriefing de 5 minutes par passage.'],
          verif: ['Mon objectif était observable et vérifiable dans l’application.', 'J’ai fait manipuler les apprenants plus que je n’ai parlé.'],
          conseil: 'Règle des 3 temps : je montre (3 min), ils font (10 min), on vérifie ensemble (2 min).' },
        { id: '3.6', t: 'Administrer : sauvegarde et hors ligne', duree: '30 min', but: 'Protéger les données et travailler sans internet.',
          etapes: ['Compte **admin** : module **Sauvegarde et restauration** → **Télécharger la sauvegarde** ; repérez la restauration et les sauvegardes automatiques.', 'Repérez les voyants de connexion (en ligne, hors ligne, local).', 'Cliquez sur **Télécharger la version hors ligne** et installez-la sur un poste (ouvrir index.html).', 'Échangez des données entre deux postes avec **Exporter pour synchronisation** et **Fusionner**.'],
          verif: ['Je sais faire une sauvegarde avant une séance d’examen.', 'Je sais faire fonctionner l’application sans internet.'],
          conseil: 'Avant chaque évaluation certificative : sauvegarde, puis Recharger la démo pour partir d’un entrepôt identique pour tous.' }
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
  grille: [['Préparation', 'Objectif annoncé et observable ; mission ou activité prête ; comptes en simulation.'], ['Maîtrise de l’outil', 'Manipulations justes et fluides ; vocabulaire exact (BC, BR, BL, adresse…).'], ['Activité des apprenants', 'Les apprenants manipulent plus de la moitié du temps ; consignes claires.'], ['Lien avec le métier', 'Rôle de l’acteur et du document expliqués ; règles de sécurité rappelées.'], ['Vérification', 'Critère de réussite contrôlé dans l’application ; erreurs exploitées.'], ['Gestion du temps', 'Les 15 minutes respectées ; synthèse finale.']]
};

const FDF_PDF = 'formation/CSFOP-TL_Formation_de_formateurs_3_jours.pdf', FDF_DOCX = 'formation/CSFOP-TL_Formation_de_formateurs_3_jours.docx';
MTYPES.formation = 'Formation de formateurs';
COMPS.formation = FDF.comps;

// Consignes (Markdown) d'une journée, affichées dans la mission et téléchargeables en PDF
function fdfMarkdown(j) {
  const L = [`# Jour ${j.n} — ${j.titre}`, `**Thème :** ${j.theme}. Travaillez en **Simulation**. Comptes de démonstration : mot de passe csfop2026.`, '', '## Objectifs de la journée', ...j.objectifs.map(o => '- ' + o), '', '## Planning', '| Heure | Durée | Contenu |', '|---|---|---|', ...j.planning.map(p => `| ${p[0]} | ${p[1]} | ${p[2]} |`), ''];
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
    <div class="fdfg">${FDF.jours.map(j => `<div class="card"><span class="tag">Jour ${j.n}</span><h3 style="margin:8px 0 4px">${esc(j.titre)}</h3><p class="mut sm">${esc(j.theme)}</p>
      <table class="fdft"><tbody>${j.planning.map(p => `<tr><td>${esc(p[0])}</td><td>${esc(p[2])}</td></tr>`).join('')}</tbody></table>
      <button class="btn s" data-fdfj="${j.n}">${ic('download')}Consignes du jour (PDF)</button></div>`).join('')}
      <div class="card"><span class="tag">Jour 3 · fin</span><h3 style="margin:8px 0 4px">QCM final</h3><p class="mut sm">${FDF.qcm.length} questions, correction automatique, note sur 20.</p><ul class="sm">${FDF.comps.map(c => `<li>${esc(c)}</li>`).join('')}</ul></div></div>`;
  $$('[data-fdfj]', b).forEach(x => x.onclick = () => { const j = FDF.jours[+x.dataset.fdfj - 1]; savePDFmd(`Jour ${j.n} — ${j.titre}`, fdfMarkdown(j).replace(/^#\s+.+\n?/, ''), FDF.titre); });
  const wd = $('#fdfDocx', b); if (wd) wd.onclick = () => fdfDocx(wd);
  const go = $('#fdfGo'); if (go) go.onclick = fdfAttribuer;
}

/* Word : fichier local (hors ligne) sinon ressource stockée de la version en ligne */
const FDF_DOCX_BLOB = 'e3023db6f52a2adf6cd19f97e11337c0';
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
  const aps = apprenants(); const groupes = [...new Set(aps.map(u => u.groupe).filter(Boolean))];
  openModal('Enregistrer la formation de formateurs', `<form id="fdfF"><p>Quatre missions vont être créées : <b>Jour 1</b>, <b>Jour 2</b>, <b>Jour 3</b> et le <b>QCM final</b>. Chaque stagiaire doit avoir un compte au profil Apprenant.</p>
    <div class="f"><label>Premier jour de la formation<input type="date" name="debut" value="${today()}" required></label></div>
    <div class="row" style="margin:10px 0">${groupes.map(g => `<button type="button" class="btn s" data-g="${esc(g)}">Classe « ${esc(g)} »</button>`).join('')}</div>
    <div class="f">${aps.map(u => `<label class="chk"><input type="checkbox" name="ap_${esc(u.login)}">${esc(u.nom)} <span class="mut sm">${esc(u.groupe || '')}</span></label>`).join('') || '<p class="mut">Aucun compte apprenant : créez-en dans Gestion des utilisateurs.</p>'}</div>
    <div class="foot"><button type="button" class="btn" data-x="close">Annuler</button><button class="btn p">Créer les 4 missions</button></div></form>`, true);
  const g = $('#fdfF'); $$('[data-g]', g).forEach(x => x.onclick = () => aps.filter(u => u.groupe === x.dataset.g).forEach(u => g['ap_' + u.login].checked = true));
  g.onsubmit = async ev => {
    ev.preventDefault(); const x = readForm(g); const sel = aps.filter(u => x['ap_' + u.login]).map(u => u.login);
    if (!sel.length) return toast('Choisissez au moins un stagiaire.', 'e');
    const ok = await run(async () => { const M = await fdfCreer(sel, x.debut); await log('Mode pédagogique', 'Formation de formateurs', `${M.map(m => m.num).join(', ')} — ${sel.length} stagiaire(s)`); }, 'Formation enregistrée : 4 missions créées.');
    if (ok) { closeModal(); SUB.pedagogie = 'missions'; pedaFormateur(); }
  };
}

async function fdfCreer(sel, debut) {
  const M = [], base = D.missions.length;
  FDF.jours.forEach((j, i) => M.push({ type: 'formation', titre: `Formation de formateurs — Jour ${j.n} : ${j.titre}`, consignes: fdfMarkdown(j), md: true, echeance: addDays(debut, i), jour: j.n }));
  M.push({ type: 'qcm', titre: 'Formation de formateurs — QCM final', consignes: `QCM de ${FDF.qcm.length} questions sur l’utilisation de l’application et l’animation de séances. Une seule bonne réponse par question. La note est calculée automatiquement au rendu.`, echeance: addDays(debut, 2), jour: 3, data: { qcm: clone(FDF.qcm) } });
  const out = [];
  for (const [k, m] of M.entries()) { const o = { id: uid(), num: 'MIS-' + pad(base + k + 1, 3), apprenants: sel, statut: 'active', date: stamp(), creePar: CU.nom, prog: 'fdf', data: {}, ...m }; await S.put('missions', o); out.push(o); }
  return out;
}
