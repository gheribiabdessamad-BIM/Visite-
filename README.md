# Visite virtuelle – Appartement F4 (83,65 m²)

Visite 3D dans le navigateur, construite à partir du plan de l'appartement (Three.js, sans serveur ni installation).

## Structure
- `index.html` : page et interface
- `style.css` : style (thème sombre)
- `app.js` : scène 3D, contrôles, jour/nuit, portes, visite guidée
- `assets/three.min.js` : bibliothèque Three.js r128 (incluse, aucun CDN)
- `assets/plan.js` : votre plan (sol 3D, minimap et panneau Plan)

## Fonctions
Marche ZQSD/WASD · regard à la souris (clic) ou aux flèches · Jour/Nuit (Espace) · panneau Plan avec repère de position · saut entre pièces · portes qui s'ouvrent et se ferment (Entrée) · visite guidée avec Pause/Terminer · rejouer l'entrée · réglages : qualité, exposition, grand angle, caméra stable, résolution adaptative, images/seconde, plein écran · H masque les commandes · joystick tactile sur mobile.

## Publier sur GitHub Pages
1. Créez un dépôt public, par exemple `visite-f4`.
2. Envoyez tout le contenu de ce dossier à la racine (Add file → Upload files), en gardant le dossier `assets/`.
3. Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
4. Le site est en ligne sous `https://VOTRE-PSEUDO.github.io/visite-f4/`.

## Modifier le plan
En haut de `app.js` : `WALLS` (murs), `WINDOWS` (fenêtres), `DOORDEFS` (portes), `ROOMS` (pièces), `TOUR` (visite guidée). Les valeurs sont en pixels de l'image du plan, à l'échelle de 80 px = 1 m. Pour un autre plan, remplacez `assets/plan.js` et relevez les murs avec la même méthode.
