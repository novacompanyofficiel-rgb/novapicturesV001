# NOVA PICTURES — Site V10

Site statique (HTML, CSS, JavaScript, sans outil de build). Il suffit de mettre le dossier sur un hébergeur.

## Les pages

| Fichier | Rôle |
|---|---|
| `index.html` | Page d'accueil : la vidéo d'introduction, puis le bouton **Enter** vers le site |
| `site.html` | Le site principal. Il s'ouvre aussi directement (lien partagé, Google), sans passer par l'intro |
| `mentions-legales.html` | Mentions légales (nom commercial, adresse, contact) |
| `confidentialite.html` | Politique de confidentialité, reliée à la case de consentement du formulaire |
| `404.html` | Page « introuvable » |

## Tout se règle dans `config.js`

- `whatsappNumber` : numéro au format international, sans `+` ni espaces (ex. `21698626846`)
- `contactEmail` : affiché dans le footer et les pages légales
- `social` : liens Instagram, Facebook, TikTok, YouTube, en `https://…`. Un lien vide est simplement caché
- `formEndpoint` : l'adresse Google Apps Script qui reçoit les demandes de démo (Google Sheets)
- `calendlyUrl` : facultatif
- `video` : un chemin local (`videos/…`) ou un lien MP4 **direct** en `https://` pour chaque vidéo

| Vidéo | Propriété | Fichier par défaut |
|---|---|---|
| Introduction | `video.intro` | `videos/3.mp4` |
| Showreel | `video.showreel` | `videos/showreel.mp4` |
| Reels 01 à 06 | `video.reels[0…5]` | `videos/ugc-01.mp4` … `ugc-06.mp4` |
| Avis vidéo | `video.reviews.youssef`, `bechir`, `anas`, `client`, `aris` | `videos/reviews/<nom>.mp4` |
| Avis audio | `video.reviewAudio` | `videos/reviews/testimonial-audio.mp3` |

Chaque vidéo accepte **n’importe quel lien** : YouTube / Shorts, Google Drive (partage « Toute personne disposant du lien »), TikTok, Instagram, Facebook, Vimeo, ou un fichier MP4. Le site choisit automatiquement le bon lecteur (`video-links.js`).
Si une ligne est vide ou la vidéo introuvable, la vignette reste affichée.

**Avant de mettre une vidéo en ligne, compresse-la** : MP4 H.264, 1080p maximum, environ 4–5 Mb/s, avec l'option « web optimized / faststart ». Une vidéo d'une minute doit peser autour de 25–35 Mo, pas plusieurs centaines.

## Intro : ordre des 3 états (ne pas modifier)

- **0–5 s** : seulement la vidéo.
- **5–10 s** : petit compte à rebours `05 → 00`.
- **À partir de 10 s** : le compteur disparaît et le bouton **Enter** apparaît. Pas de redirection automatique.

## Mise en ligne

1. Complète `config.js` et les champs jaunes de `mentions-legales.html`.
2. Une fois le nom de domaine connu, lance une seule fois :

   ```
   node tools/set-domain.js https://www.ton-domaine.tn
   ```

   Cela complète les adresses de partage (WhatsApp, Facebook), la fiche Google, `sitemap.xml` et `robots.txt`.
3. Publie le dossier `videos/reels-web/` avec le site. Tu peux exclure `videos/portfolio/`, qui contient les originaux des Reels optimisés, ainsi que `source-application/`, `source-pricing/`, `tools/`, `.claude/`, `README.md` et les vidéos brutes inutilisées (`videos/L3ziiiz*.mp4`).
4. Fais un vrai test du formulaire « Book a demo » et vérifie qu'une ligne arrive dans Google Sheets.

## Hébergement, vitesse et sécurité

- **Apache / LiteSpeed (cPanel, Hostinger, OVH…)** : `.htaccess` active HTTPS, la compression, le cache, les en-têtes de sécurité, la page 404, et bloque les fichiers internes.
- **Netlify / Cloudflare Pages** : `_headers` applique le même cache et les mêmes en-têtes.
- **CSP (liste des sources autorisées)** : le site, Google Fonts, l'envoi des formulaires vers `script.google.com`, et les lecteurs vidéo YouTube, Vimeo, Google Drive, TikTok, Instagram et Facebook. Pour ajouter un service externe (Meta Pixel, Google Analytics, Calendly intégré, vidéos hébergées ailleurs), ajoute son domaine **aux 3 endroits** : la balise `<meta http-equiv="Content-Security-Policy">` des pages HTML, `.htaccess` et `_headers`.
- **Formulaire** : champ piège anti-robots (`website`), envoi trop rapide ignoré, un envoi par minute, longueurs limitées, et les valeurs commençant par `= + - @` sont neutralisées pour Google Sheets. Le script `tools/google-apps-script.gs` refait ce contrôle côté Google.

## Partage et référencement

- Image de partage : `assets/og-image.jpg` (1200 × 630)
- Icônes : `assets/brand/favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, déclarées dans `manifest.webmanifest`
- Les textes arabes portent `dir="rtl" lang="ar"`.

## Avis clients (section « Ton avis » en bas du site)

1. Un client remplit le formulaire (note, nom, marque, avis, accord de publication).
2. L’avis arrive dans ton Google Sheet, onglet **Avis**. Rien n’est publié automatiquement.
3. Pour le publier : copie-le dans `config.js` → `writtenReviews`. Il apparaît dans le carrousel « Avis clients » avec ses étoiles.

**À faire une fois :** colle `tools/google-apps-script.gs` dans ton Google Sheet (Extensions → Apps Script), puis redéploie (les étapes sont en haut du fichier). Il range les demandes de démo et les avis dans deux onglets séparés et rejette les robots.

## Vidéos hébergées sur Cloudflare Stream

Le site lit aussi les vidéos Cloudflare Stream via le lecteur adaptatif. Garde les vidéos déjà sur YouTube. Pour une vidéo de ton PC à diffuser sur Stream, envoie l’original dans le compte Cloudflare NOVA et récupère le lien de lecture `https://customer-…cloudflarestream.com/…/iframe`. Aucun jeton API Cloudflare ne doit être placé dans les fichiers du site.

Pour accepter ces liens dans le tableau de bord, configure la propriété de script `NOVA_STREAM_HOST` avec le nom d’hôte exact de ton compte Stream et déploie la version du tableau de bord correspondante. Les chemins `videos/…` restent disponibles et les liens vers des comptes Stream tiers sont refusés. Les originaux et les archives de déploiement restent hors de GitHub.

## Anti-fausses informations (Book a demo)

Les règles qui refusent les faux noms, emails et numéros sont dans `form-rules.js`.
La **même copie** se trouve dans le script Google (`google-apps-script.gs`, entre les marqueurs `<nova-rules>`), dans le dossier NOVA-outils.
Si tu modifies l’une, modifie l’autre de la même façon, puis redéploie le script.
