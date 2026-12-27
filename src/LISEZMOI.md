# Soirée Jeux : sources

La racine du dépôt contient l'appli compressée, prête à l'emploi. Ce dossier contient le code lisible.

Pour publier une nouvelle version :
1. modifier les fichiers de ce dossier ;
2. augmenter `BUILD` au début de `app.js` ;
3. lancer `npm install esbuild`, puis `node build.js ..` ;
4. envoyer les fichiers sur GitHub.

## Changer les noms des jeux
Modifier `noms.json` à la racine du dépôt (pas celui de ce dossier) : le nom d'origine reste à gauche, le nouveau nom va à droite, entre guillemets. Aucune autre étape. Ce dossier en garde une copie, reprise à chaque `node build.js`.
