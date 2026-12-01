# Où mettre les vidéos ?

Copie `3.mp4` dans ce dossier pour la première page. Le chemin est déjà réglé dans `../config.js` : `intro: 'videos/3.mp4'`.

Les autres chemins et les URLs (une par vidéo, et par audio) sont également éditables dans `../config.js`.
Consulte `../README.md` pour le tableau complet.

Pour utiliser un fichier local, crée au besoin `reviews/` pour les vidéos des avis clients.
N'utilise PAS une balise `<img src="3.mp4">` : la vidéo doit être chargée dans `<video>`.
