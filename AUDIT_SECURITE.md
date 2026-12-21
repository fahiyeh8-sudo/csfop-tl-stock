# Audit technique et de sécurité — CSFOP-TL STOCK

*21 décembre 2026 — audit et améliorations réalisés localement, **rien n’a été déployé ni publié**.*

## 1. Architecture constatée

| Élément | Constat |
|---|---|
| Type d’application | Application web **100 % statique** : `index.html` + 28 scripts JavaScript (`js/`), bibliothèques locales (`lib/` : jsPDF, pdf.js, polices). Aucun serveur, aucun framework, aucune étape de compilation. |
| Données | Couche `S` (`js/core.js`) avec trois moteurs : base partagée de l’artefact claude.ai (`window.claude.use('db')`), cache local synchronisé, ou **stockage local du navigateur** (`localStorage`). |
| Version Vercel / Render | Sans base partagée : **chaque navigateur a ses propres données** (démonstration). Il n’y a pas de base commune au centre sur ces hébergements. |
| Authentification | Côté navigateur : comparaison d’une empreinte SHA-256 salée (300 itérations) stockée avec le compte. |
| Assistant IA | Via `window.claude` (disponible uniquement dans claude.ai) : **aucune clé API** dans le code. |
| Hébergements actuels | claude.ai (artefact public), Vercel (`csfop-tl-stock-app`, déploiement automatique depuis GitHub `main`), Lovable (copie, non synchronisée). |

## 2. Résultats de l’audit

### Clés API et secrets
- **Aucune clé API, clé secrète, jeton ou mot de passe en clair** dans le code (recherche sur `apiKey`, `secret`, `token`, `sk-`, `AIza`…).
- Le mot de passe de démonstration `csfop2026` est public **par conception** (comptes fictifs). Le mot de passe administrateur réel n’apparaît pas dans le code.
- Ajouté : `.env.example` (modèle sans valeur), `.gitignore` (exclut `.env`), variable `SITE_URL` déclarée dans `render.yaml`. Les futures clés (base serveur, IA) devront être saisies dans le tableau de bord de l’hébergeur, jamais dans le code.

### Vulnérabilités et limites (par gravité)

| Gravité | Problème | Statut |
|---|---|---|
| **Élevée** (structurelle) | L’authentification est faite dans le navigateur : quiconque obtient l’accès en écriture aux données peut lire les empreintes de mots de passe ou modifier des comptes. Les protections ajoutées côté navigateur (blocage, anti-spam) peuvent être contournées par un attaquant technique. | **Nécessite votre décision** : passer à un back-end (Supabase Auth + règles RLS, schéma déjà prêt dans `schema.sql`). |
| Moyenne | Empreinte de mot de passe à 300 itérations SHA-256 (faible face à une attaque hors ligne ; la norme actuelle est PBKDF2 ≥ 100 000 itérations ou Argon2). | **Non modifié** : la migration réécrirait les comptes existants à la connexion, donc des données de production. À faire avec votre accord. |
| Moyenne | Comptes de démonstration (`csfop2026`) actifs si l’option n’est pas désactivée dans Paramètres. | À vérifier avant usage réel (Paramètres → comptes de démonstration). |
| Moyenne | Aucun en-tête de sécurité HTTP sur Vercel, hormis `nosniff`. | **Corrigé** (voir 3). |
| Moyenne | Tentatives de connexion illimitées (force brute). | **Corrigé** côté navigateur. |
| Faible | Formulaire public « mot de passe oublié » sans protection anti-robot. | **Corrigé**. |
| Faible | Script et gestionnaire d’événement *inline* empêchant une politique de sécurité stricte. | **Corrigé** (déplacés dans `js/securite.js`). |
| Faible | Contrastes insuffisants en mode sombre (liens bleus, boutons rouges). | **Corrigé** (WCAG AA). |
| Faible | Pas de favicon dédié, d’aperçu de partage, de sitemap, de robots.txt, de page 404, de pages légales. | **Corrigé**. |
| Info | Les données de la version web restent dans le navigateur, non chiffrées : sur un poste partagé, se déconnecter et éviter d’enregistrer des données sensibles. | Documenté dans la politique de confidentialité. |

## 3. Modifications effectuées

### Sécurité
- **`js/securite.js`** (nouveau) :
  - redirection automatique `http://` → `https://`, sauf sur un poste local ou en réseau local ;
  - **blocage des connexions** après 5 échecs pour un identifiant : 5 min, puis 10, 20 min… jusqu’à 2 h 40 ; au-delà de 20 échecs sur l’appareil, tous les comptes sont bloqués ;
  - **anti-spam** : champ piège invisible, délai minimal de 2 s, quota de 3 demandes par 15 min sur « mot de passe oublié ».
- **En-têtes HTTP de sécurité**, définis dans `securite-entetes.json` et appliqués dans `vercel.json` et `render.yaml` :
  - `Content-Security-Policy` stricte : scripts uniquement depuis le site, aucun script *inline*, aucune intégration dans un autre site, aucun objet externe ;
  - `Strict-Transport-Security` (HTTPS forcé un an), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` ;
  - `Referrer-Policy`, `Permissions-Policy` (caméra et micro réservés au studio vidéo ; géolocalisation et paiement interdits), `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`.
- `main.js` : bouton « Réessayer » et lien d’évitement sans JavaScript *inline* (`javascript:` et `onclick` supprimés).

### Conformité et cookies
- **`confidentialite.html`** : responsable, données, finalités, stockage, durées, destinataires, IA, sécurité, mineurs, cookies, droits.
- **`cgu.html`** : 12 articles, droit djiboutien.
- **`js/consent.js`** :
  - bandeau « Tout accepter / Tout refuser / Personnaliser » et fenêtre de préférences par catégorie ;
  - choix conservé 6 mois ;
  - lien « Gérer les cookies » sur l’écran de connexion, dans le menu et sur toutes les pages ;
  - API `CSFOP_CONSENT.accepte('audience')` à utiliser avant d’ajouter un éventuel outil de statistiques.
- Liens « Confidentialité · Conditions d’utilisation · Gérer les cookies » ajoutés à l’écran de connexion et en bas du menu.

### Identité visuelle et référencement
- `img/favicon.svg` : rayonnage d’entrepôt bleu marine et orange, lisible en 16 px.
- `favicon.ico` (16/32/48), `img/favicon-32.png`, `img/apple-touch-icon.png`, `img/icon-192.png`, `img/icon-512.png` (logo officiel).
- `img/og-image.jpg` : aperçu 1200 × 630, 66 Ko, pour WhatsApp, Facebook, LinkedIn et X.
- `manifest.webmanifest` : installation sur l’écran d’accueil Android et iPhone.
- `robots.txt`, `sitemap.xml`, balise canonique, balises `description`, Open Graph, Twitter et `theme-color`, données structurées schema.org.
- Titre de page optimisé : « CSFOP-TL STOCK — Gestion d’entrepôt et formation logistique | CSFOP-TL Djibouti ».

### Performance et expérience
- `404.html` : page personnalisée « Emplacement introuvable », aux couleurs du centre.
- Préchargement de la police principale ; mise en cache d’une semaine de `lib/` et `img/` ; `index.html`, `js/` et `css/` toujours revalidés, pour que les mises à jour arrivent immédiatement.
- Contraste mode sombre corrigé (`index.html`, variables `--acc-t`, `--red-t`).
- Message `<noscript>` si JavaScript est désactivé.
- Paquet hors ligne : nouveaux fichiers ajoutés (`js/horsligne.js`, `video/outils/build_hors_ligne.py`).

## 4. Tests réalisés (serveur local envoyant exactement les en-têtes de production)

| Test | Résultat |
|---|---|
| Parcours complet : 4 appareils (PC, iPhone 13, Android Pixel 7, iPad) × 9 profils × tous les menus autorisés, sous la politique de sécurité stricte | **0 anomalie** : aucune erreur JavaScript, aucune violation de sécurité, aucun débordement d’écran, aucun écran vide |
| Droits d’accès | Chaque profil ne voit que ses menus (contrôle `can()` sur chaque route) |
| Fonctions sensibles : génération PDF (jsPDF), lecture PDF (pdf.js + worker), connexion, blocage après 5 échecs, autre compte toujours accessible, anti-spam (envoi trop rapide, robot, envoi humain), cookies (accepter, refuser, personnaliser, rouvrir), 404, pages légales, fichiers SEO | **27 / 27 réussis** |
| Accessibilité axe-core (WCAG 2 A et AA), modes clair et sombre, 10 écrans + 3 pages | **0 violation** (après correction des contrastes du mode sombre) |
| Liens et fichiers référencés (144) | Aucun lien cassé |
| Performance (sans compression ni cache) | PC : prête en 0,3 s. Mobile 4G simulé : écran de connexion prêt en 1,1 s ; connexion → tableau de bord en 0,1 s ; 1,3 Mo, environ 0,4 Mo une fois compressé par l’hébergeur |

Tests non réalisables ici : appareils physiques Android ou iPhone (une émulation a été utilisée), Lighthouse en ligne, test réel des en-têtes sur Vercel ou Render, qui suppose un déploiement.

## 5. Points qui nécessitent votre intervention

1. **Autoriser la publication** des modifications (artefact claude.ai, dépôt GitHub → Vercel, et Render si vous le souhaitez). Rien n’a été publié.
2. **Domaine** : les adresses canoniques, le sitemap et l’aperçu de partage utilisent `https://www.csfop-tl-entrepot.com`.
   - Confirmez que vous possédez ce domaine, ou indiquez celui à utiliser.
   - Tant que le domaine ne pointe pas vers le site, l’image d’aperçu ne s’affichera pas sur les réseaux sociaux.
3. **Adresse de contact** `contact@csfop-tl.dj` dans les pages légales (valeur par défaut des Paramètres) : à confirmer ou à remplacer.
4. **Relecture juridique** des pages Confidentialité et CGU par le centre : elles sont rédigées de bonne foi et ne constituent pas un avis juridique.
5. **Sécurité forte des comptes** (back-end serveur, empreintes PBKDF2) : décision et accord nécessaires, car cela touche les comptes et les données existants.
6. **Higgsfield** : le connecteur disponible dans cette session est en lecture seule et ne peut pas générer d’images. L’image d’aperçu et les icônes ont donc été créées localement. Pour des visuels générés par Higgsfield, ajoutez le connecteur complet : https://higgsfield.ai/mcp?tab=claude
7. **Render** : la configuration est prête (`render.yaml`, voir `DEPLOIEMENT.md`). La création du service se fait depuis votre compte Render.
8. **Lovable** : copie non synchronisée et crédits épuisés.
