# Déploiement de CSFOP-TL STOCK sur Render

L’application est un **site statique** : pas de serveur, pas de compilation et pas de base de données à installer chez Render.

## Fichiers prévus pour la mise en ligne
| Fichier | Rôle |
|---|---|
| `render.yaml` | Configuration Render : site statique, en-têtes de sécurité, cache, variable `SITE_URL` |
| `vercel.json` | Même configuration pour Vercel (hébergement actuel) |
| `securite-entetes.json` | Source unique des en-têtes de sécurité (à recopier dans les deux fichiers ci-dessus en cas de modification) |
| `404.html` | Page d’erreur, servie automatiquement par Render et par Vercel |
| `robots.txt`, `sitemap.xml` | Référencement (domaine à adapter) |
| `.env.example` | Modèle de variables d’environnement (aucun secret actuellement) |

## Étapes (à faire par vous, après validation)
1. Pousser le projet sur le dépôt GitHub `fahiyeh8-sudo/csfop-tl-stock` (branche `main`). Le dépôt doit contenir `render.yaml` à la racine.
2. Sur https://dashboard.render.com, choisir **New → Blueprint**, puis le dépôt. Render lit `render.yaml` et crée le service statique `csfop-tl-stock`.
3. Render attribue une adresse `https://csfop-tl-stock.onrender.com`. Le HTTPS et la redirection http → https sont **automatiques et gratuits**.
4. **Domaine personnalisé** (facultatif) :
   1. dans Render, ouvrir **Settings → Custom Domains** et ajouter `www.csfop-tl-entrepot.com` ;
   2. chez le registraire du domaine, créer l’enregistrement DNS indiqué par Render (CNAME `www` vers `csfop-tl-stock.onrender.com`) ;
   3. Render émet alors le certificat HTTPS.
5. Si le domaine final est différent, remplacer `https://www.csfop-tl-entrepot.com` dans :
   - `index.html`, `confidentialite.html` et `cgu.html` (balises `canonical` et `og:`) ;
   - `robots.txt` et `sitemap.xml` ;
   - `render.yaml` (`SITE_URL`).
6. Vérifier les en-têtes sur https://securityheaders.com et l’aperçu de partage sur https://developers.facebook.com/tools/debug/

## Compatibilité front-end, back-end et base de données
- **Front-end** : HTML, CSS et JavaScript natifs, compatibles avec tous les navigateurs récents (Chrome, Edge, Firefox, Safari iOS et macOS, Samsung Internet).
- **Back-end** : aucun aujourd’hui. Sur Render et sur Vercel, chaque navigateur conserve ses propres données. C’est adapté à la démonstration et à la formation, pas à une base commune du centre.
- **Base commune du centre** : elle existe aujourd’hui uniquement dans la version claude.ai. Pour une base commune sur Render :
  1. créer un projet Supabase et exécuter `schema.sql` ;
  2. remplacer `DbBE` (`js/core.js`) par le client Supabase et activer Supabase Auth et les règles RLS ;
  3. enregistrer `SUPABASE_URL` et la clé publique dans les variables d’environnement de l’hébergeur. La clé `service_role` reste côté serveur uniquement.
