# LABO TALEB — Visite virtuelle 3D professionnelle (prototype)

Prototype web interactif basé sur le plan photographié fourni. Il utilise Three.js chargé depuis jsDelivr (connexion Internet nécessaire au premier chargement).

## Tester rapidement
- Décompresser le ZIP.
- Ouvrir un terminal dans le dossier.
- Lancer `python -m http.server 8000`
- Ouvrir `http://localhost:8000`

Ou utiliser VS Code + extension Live Server. Ne pas ouvrir `index.html` directement en `file://` : les modules ES doivent être servis par HTTP.

## Fonctionnalités
- Vue 3D orbitale (rotation, zoom, panoramique).
- Mode déplacement première personne (cliquer dans la scène, ZQSD/flèches, souris, Échap).
- Vue en plan.
- Visite guidée automatique des espaces.
- Navigation par pièces et informations contextuelles.
- Plein écran et affichage du plan original.
- Textures de sol, matériaux, éclairage, mobilier, menuiseries et végétation stylisés.
- Interface responsive.

## Publication GitHub Pages
1. Créer un dépôt public `labo-taleb-visite-3d`.
2. Téléverser tout le contenu du dossier à la racine (`index.html`, `style.css`, `app.js`, `assets/`).
3. GitHub → Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Partager l'URL Pages fournie par GitHub.

## Important : précision
Ceci est une reconstruction de présentation depuis une capture d'écran, pas une conversion BIM. Les dimensions sont approchées depuis une cote de 6,30 m ; les cloisons, portes, fenêtres, surfaces et mobiliers non cotés sont interprétés. Le fichier Revit (.rvt) permettra ensuite une reconstruction fidèle (murs, ouvertures, niveaux, matériaux et mobilier) et une meilleure navigation avec collisions.
