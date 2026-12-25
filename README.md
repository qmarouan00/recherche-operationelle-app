# RO Academy — Recherche Opérationnelle (SMI-S5)

Application web de révision pour le module **Recherche Opérationnelle** (SMI-S5), en français. Elle reprend l'architecture de `java-academy` (barre latérale, panneau de cours, panneau de travail) mais remplace l'IDE par un **atelier interactif** : bloc-notes Markdown, canevas de tracé et calculateurs.

Tout le contenu (définitions, formules, méthodes, exercices et corrigés) est dérivé des supports de cours et TD fournis dans `./prof_resources` :

- `RO_01` à `RO_06` (cours),
- `TD1`, `TD2`, `TD3`, `TD4`,
- `TD1 Graphes`, `TD2 Graphes`,
- l'énoncé et le corrigé de l'**Examen normal 2025–2026**.

---

## Démarrage

Prérequis : Node.js 20+ (ou 22+) et npm.

```bash
npm install
npm run dev        # serveur de développement Vite (http://localhost:5173)
```

Autres commandes :

```bash
npm run build      # build de production dans dist/
npm run preview    # prévisualisation du build
npm run check      # validation du contenu et des calculs (scripts/validate.mjs)
```

`npm run check` vérifie la structure des 9 chapitres, la présence des 3 sections, les sources, les résultats numériques des exercices, les presets et les solveurs. Il doit afficher `Validation réussie` sans erreur.

---

## Stack technique

- **React 19** + **Vite 6**
- **Tailwind CSS 4** via `@tailwindcss/vite`
- **KaTeX** pour toutes les formules mathématiques
- **lucide-react** pour les icônes
- Polices variables `@fontsource-variable/plus-jakarta-sans` et `@fontsource-variable/jetbrains-mono`
- Aucun backend : toute la persistance se fait dans `localStorage`.

---

## Structure de l'application

### 5 piliers, 9 chapitres

| Pilier | Chapitres |
| --- | --- |
| 1. Modélisation & résolution graphique | Ch. 1 — Modélisation en PL (`RO_01`, TD1) · Ch. 2 — Résolution graphique à deux variables (`RO_02`, TD2 A) |
| 2. Forme standard & simplexe | Ch. 3 — Forme standard et solutions de base réalisables (`RO_03`, TD2 B) · Ch. 4 — Algorithme du simplexe et Grand M (`RO_04`, TD3) |
| 3. Dualité & écarts complémentaires | Ch. 5 — Dualité (`RO_05`, TD4) · Ch. 6 — Théorème des écarts complémentaires (`RO_05`, TD4) |
| 4. Programmation en nombres entiers & graphes | Ch. 7 — PLNE et Branch and Bound (`RO_06`) · Ch. 8 — Graphes : plus courts chemins et arbre couvrant (`TD Graphes`) |
| 5. Atelier examen & révisions | Ch. 9 — Examen normal 2025–2026 |

Chaque chapitre comporte exactement **trois sections** :

1. 📌 **L'Essentiel** — définitions, théorèmes et méthode ;
2. 🔍 **Détails & Théorie** — approfondissements, lectures et pièges ;
3. 📝 **Exercices Pratiques** — énoncés, indications, corrigés étape par étape et boutons d'envoi vers l'atelier.

### Disposition

- **Barre supérieure** : recherche (`/` pour focaliser), modes d'affichage `Cours` / `Atelier` / `Scindé`, bascule de thème clair/sombre, progression globale, ouverture de la barre latérale sur mobile.
- **Barre latérale** : accordéon par pilier, 9 chapitres avec cases de progression, filtres (`Tous`, `À faire`, `Terminés`, `Examen`) et résultats de recherche par mots-clés (accents ignorés). Sur mobile, elle s'ouvre en tiroir.
- **Panneau central** : lecteur de chapitre à onglets (les 3 sections), rendu Markdown enrichi avec KaTeX.
- **Panneau de travail** : onglets `Bloc-notes`, `Canevas`, `Calculateurs`. En mode `Scindé`, une poignée permet d'ajuster la largeur (souris ou flèches clavier) ; sur petit écran les panneaux s'empilent.

---

## Fonctionnalités de l'atelier

### 📝 Bloc-notes Markdown

- Modes d'affichage `Édition`, `Aperçu` et `Scindé` (édition et aperçu côte à côte).
- Barre d'outils d'insertion : gras, titre, formule en ligne `$…$`, bloc de formules `$$…$$`.
- Aperçu en direct avec le même moteur de rendu que les cours : titres, listes, tableaux, citations, blocs de code, formules KaTeX et encadrés `:::def`, `:::exam`, `:::methode`, `:::piege`, `:::eco`, `:::note`.
- Insertion d'un modèle de fiche de révision pour le chapitre courant, export au format `.md` et effacement des notes du chapitre.
- Compteur de mots et de caractères, sauvegarde automatique.

### 🎨 Canevas

Trois outils :

1. **Plan 2D** — trace le domaine réalisable d'un PL à deux variables : contraintes, droite d'iso-objectif, sommets, optimum, cas non borné / infaisable / solutions multiples. Presets du cours, des TD et de l'examen ; saisie personnalisée possible. Un bouton envoie le modèle courant au calculateur simplexe.
2. **Graphe** — édition de nœuds et d'arêtes pondérées, puis :
   - **Dijkstra** (plus court chemin depuis une source),
   - **Bellman-Ford** (gère les poids négatifs, détecte les cycles négatifs),
   - **Kruskal** (arbre couvrant de poids minimal).
3. **Croquis** — ardoise libre : stylo, ligne, rectangle, gomme (efface un trait en passant dessus), choix de la couleur et de l'épaisseur, annulation du dernier trait, effacement complet et export PNG.

Le plan 2D, le graphe et le croquis peuvent être exportés en PNG et sont conservés entre les rechargements.

### 🧮 Calculateurs rapides

- **Simplexe** :
  - saisie d'un PL (max/min, variables et contraintes `≤`, `≥`, `=`, ajout/suppression de variables et de contraintes) ;
  - passage automatique à la **forme standard** (variables d'écart, variables artificielles, Grand M) ;
  - tableaux du simplexe pas à pas avec pivot mis en évidence, ligne `−Z` (max) ou `−Z′` (min, avec `Z′ = −Z`), lecture de la solution optimale, cas non borné / infaisable / dégénéré ;
  - presets : exemple du cours, Grand M, non borné, dégénéré, TD3 exercices 1 à 4, dual du TD4, examen 2026 exercice II.
- **Dual** :
  - construction automatique du dual à partir du primal (règles max/min, sens des contraintes, variables libres) ;
  - affichage KaTeX des deux modèles ;
  - envoi du dual au simplexe lorsque sa forme est compatible (sinon message explicatif) ;
  - presets « bornes » du cours, TD4 exercices 1, 2, 3, 4.
- **Écarts complémentaires** :
  - saisie du primal et du dual (ou presets) ;
  - vérification des couples `(contrainte primal, variable duale)` et `(variable primale, contrainte duale)` ;
  - verdicts : solution optimale, non optimale, valeurs `Z` et `W`, tableau des produits `e_i · y_i` et `x_j · e_j` ;
  - presets du cours et du TD4 (dont les cas non optimaux).

Depuis les exercices, les boutons d'action chargent le bon preset dans le bon onglet de l'atelier (plan, graphe, simplexe, dual, écarts).

---

## Sources et couverture

| Support | Où il est utilisé |
| --- | --- |
| `RO_01` | Ch. 1 — modélisation |
| `RO_02` | Ch. 2 — résolution graphique (max unique, solutions multiples, non borné, infaisable) et compléments |
| `RO_03` | Ch. 3 — forme standard, variables d'écart/artificielles, solutions de base |
| `RO_04` | Ch. 4 — simplexe, Grand M, cas particuliers |
| `RO_05` | Ch. 5 et 6 — dualité, théorèmes, prix d'ombre, écarts complémentaires |
| `RO_06` | Ch. 7 — PLNE, relaxation, Branch and Bound |
| TD1, TD2 | Ch. 1, 2, 3 (modélisation, graphique, forme standard) |
| TD3 | Ch. 4 (simplexe, Grand M, dégénérescence) |
| TD4 | Ch. 5, 6 et calculateurs dual/écarts |
| TD1 Graphes, TD2 Graphes | Ch. 8 et exercice de révision du Ch. 9 (Dijkstra, Bellman-Ford, Kruskal) |
| Examen normal 2025–2026 | Ch. 9 et presets `examen-1`, `examen-2` |

### Précision sur l'examen 2026

Le PDF officiel de l'examen ne contient **que** :

- **Exercice I** — formuler un programme linéaire (chaises et tables, 3 départements, contraintes `x1 ≥ 10` et `x2 ≤ 2x1`) ;
- **Exercice II a** — résoudre par le simplexe avec tableaux obligatoires ;
- **Exercice II b** — vérifier la même solution par la méthode graphique.

Le « Problème 3 » (arbre couvrant minimal, TD2 Graphes) présent dans le chapitre 9 est **explicitement signalé comme un exercice de révision hors sujet officiel**. Le complément de résolution graphique de l'Exercice I est également présenté comme une vérification de révision, la question officielle s'arrêtant à la formulation.

### Corrections et points de vigilance retenus

Les contenus signalent ou corrigent plusieurs coquilles des supports :

- TD3 Ex4 : forme standard à 6 variables, optimum `(5 ; 5)`, `Z = 25`, `e1 = 1/4` ;
- Ch. 2 : point de solutions multiples `(4,5 ; 0)` ; coquille `(4.5,3)` de `RO_02` signalée ;
- `RO_06` : valeur `z* = 11` corrigée dans la lecture du problème ;
- `RO_05` : valeur `b3 = 8` signalée ;
- Ch. 7 : relaxation du sac à dos `9,8`, optimum entier `9` en `(1, 0, 1, 0, 1)`.

---

## Persistance locale

Tout est stocké sous le préfixe `ro-academy:v1:` dans `localStorage` :

| Clé | Contenu |
| --- | --- |
| `ui` | chapitre courant, section, mode, onglets actifs, onglet canevas, onglet calculateur, position du séparateur |
| `theme` | thème clair ou sombre |
| `progress` | chapitres cochés |
| `notes` | contenu du bloc-notes par chapitre |
| `canvas-plan` | état du canevas Plan 2D |
| `canvas-graph` | état du canevas Graphe |
| `canvas-sketch` | état du croquis |
| `simplex-input` | dernier PL saisi dans le simplexe |
| `dual-input` | dernier PL saisi dans le dual |
| `comp-input` | dernier couple primal/dual saisi dans les écarts |

Supprimer ces clés (ou vider le stockage local du site) réinitialise l'application.

---

## Arborescence

```text
./
├─ prof_resources/          # supports PDF (cours, TD, examen)
├─ scripts/
│  └─ validate.mjs          # contrôles automatiques du contenu et des solveurs
├─ src/
│  ├─ components/
│  │  ├─ calc/              # SimplexCalc, DualCalc, EcartsCalc, helpers
│  │  ├─ canvas/            # PlanEditor, GraphEditor, SketchEditor
│  │  ├─ Topbar.jsx, Sidebar.jsx, CoursePanel.jsx
│  │  ├─ NotesPanel.jsx, CanvasPanel.jsx, CalculatorsPanel.jsx
│  │  └─ Workspace.jsx
│  ├─ data/
│  │  ├─ chapters/ch1.js … ch9.js
│  │  ├─ presets.js         # presets plan / simplexe / dual / écarts
│  │  └─ index.js           # piliers, chapitres, recherche
│  ├─ lib/
│  │  ├─ lp.js              # simplexe, dual, écarts, plan 2D
│  │  ├─ graph.js           # Dijkstra, Bellman-Ford, Kruskal
│  │  ├─ markdown.js        # rendu Markdown + KaTeX + encadrés
│  │  ├─ math.js, draw.js, storage.js
│  ├─ App.jsx
│  ├─ index.css
│  └─ main.jsx
├─ index.html
├─ package.json
└─ vite.config.js
```

---

## Limites connues

- Les calculateurs simplexe et dual limitent la saisie à 8 variables et 8 contraintes ; un modèle plus grand chargé depuis un preset reste calculé et affiché avec défilement horizontal.
- Le dual généré n'est renvoyé au simplexe que lorsque toutes ses variables sont du type `y_i ≥ 0` (le solveur n'accepte que des variables positives ou nulles) ; si le dual comporte une variable `≤ 0` ou libre, un message invite à faire un changement de variable au préalable.
- L'application est volontairement **monolingue française**.
