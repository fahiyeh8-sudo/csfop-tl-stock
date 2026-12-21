# Déploiement de CSFOP-TL STOCK sur Vercel

L’application est un **site statique** : pas de serveur, pas de compilation et pas de base de données à installer chez l’hébergeur.

## Fichiers prévus pour la mise en ligne
| Fichier | Rôle |
|---|---|
| `render.yaml` | Configuration Render (facultative, non utilisée) : site statique, en-têtes de sécurité, cache, variable `SITE_URL` |
| `vercel.json` | Configuration Vercel (hébergement actuel) : en-têtes de sécurité, cache |
| `securite-entetes.json` | Source unique des en-têtes de sécurité (à recopier dans les deux fichiers ci-dessus en cas de modification) |
| `404.html` | Page d’erreur, servie automatiquement par Vercel |
| `robots.txt`, `sitemap.xml` | Référencement (adresse actuelle : https://csfop-tl-entrepot.vercel.app) |
| `.env.example` | Modèle de variables d’environnement (aucun secret actuellement) |

## Hébergement actuel : Vercel (en place)
1. Le code est sur le dépôt GitHub `fahiyeh8-sudo/csfop-tl-stock` (branche `main`).
2. Chaque envoi sur `main` publie automatiquement le site sur Vercel.
3. Adresse publique gratuite : **https://csfop-tl-entrepot.vercel.app**. Le HTTPS est automatique et gratuit.
4. En cas de nouveau domaine, remplacer `https://csfop-tl-entrepot.vercel.app` dans :
   - `index.html`, `confidentialite.html` et `cgu.html` (balises `canonical` et `og:`) ;
   - `robots.txt` et `sitemap.xml` ;
   - `render.yaml` (`SITE_URL`).
5. Vérifier les en-têtes sur https://securityheaders.com et l’aperçu de partage sur https://developers.facebook.com/tools/debug/

## Render (facultatif, non utilisé)
Render n’est pas nécessaire : Vercel suffit. Le fichier `render.yaml` reste prêt si vous voulez un jour un second hébergement ; la mise en place se fait alors depuis votre compte Render (**New → Blueprint**, puis le dépôt).

## Compatibilité front-end, back-end et base de données
- **Front-end** : HTML, CSS et JavaScript natifs, compatibles avec tous les navigateurs récents (Chrome, Edge, Firefox, Safari iOS et macOS, Samsung Internet).
- **Back-end** : aucun aujourd’hui. Sur Vercel, chaque navigateur conserve ses propres données. C’est adapté à la démonstration et à la formation, pas à une base commune du centre.
- **Base commune du centre** : elle existe aujourd’hui uniquement dans la version claude.ai. Pour une base commune sur Vercel :
  1. créer un projet Supabase et exécuter `schema.sql` ;
  2. remplacer `DbBE` (`js/core.js`) par le client Supabase et activer Supabase Auth et les règles RLS ;
  3. enregistrer `SUPABASE_URL` et la clé publique dans les variables d’environnement de l’hébergeur. La clé `service_role` reste côté serveur uniquement.
