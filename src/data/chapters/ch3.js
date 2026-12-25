export default {
  id: 'ch3',
  number: 3,
  pillarId: 'p2',
  title: 'Forme standard et solutions de base réalisables',
  subtitle: 'Mettre un PL sous forme standard et comprendre les sommets algébriques',
  duration: '50 min',
  source: 'RO_03 · TD2 (partie B)',
  description:
    'Transformer tout programme linéaire en forme standard (max, égalités, variables non négatives), puis identifier les bases, les solutions de base réalisables et leur lien avec les sommets.',
  noteTemplate: String.raw`# Fiche de synthèse — Forme standard et SBR

## 1. Les 3 conditions de la forme standard
1. Fonction objectif à **maximiser** : $\max Z = c^T x$.
2. Toutes les contraintes sont des **égalités** : $Ax = b$, avec $b \ge 0$.
3. Toutes les variables sont **non négatives** : $x \ge 0$.

## 2. Règles de transformation
| Situation | Transformation |
| --- | --- |
| $\min Z$ | $\max Z' = -Z$ |
| Contrainte $\le$ | Ajouter une variable d'écart $e_i \ge 0$ |
| Contrainte $\ge$ | Retrancher une variable d'écart $e_i \ge 0$ (puis variable artificielle pour le simplexe) |
| Second membre négatif | Multiplier la contrainte par $-1$ (inverser le sens) |
| $x_i \le 0$ | Poser $x_i = -x_i'$ avec $x_i' \ge 0$ |
| $x_i$ libre | Poser $x_i = x_i^+ - x_i^-$ avec $x_i^+, x_i^- \ge 0$ |

## 3. Base et solution de base réalisable
- Base $B$ : $m$ colonnes de $A$ linéairement indépendantes ($\det B \ne 0$).
- Variables hors base $x_N = 0$ ; variables de base $x_B = B^{-1}b$.
- SBR : $x_B \ge 0$.
- Nombre maximal de bases : $\binom{n}{m}$.
- Une SBR correspond à un **sommet** (point extrême) du domaine réalisable.

## 4. Mon exercice type
- Forme standard : ...
- Tableau des bases : ...
- Meilleure SBR : ...
`,
  essentiel: String.raw`## Pourquoi une forme standard ?

La méthode du simplexe ne sait résoudre que des problèmes d’un type très précis. La **forme standard** est le format commun dans lequel on transforme tout programme linéaire avant de l’attaquer.

:::def Forme standard
Un programme linéaire est sous **forme standard** si :

1. la fonction objectif est une **maximisation** : $\max Z = c_1x_1 + \dots + c_nx_n$ ;
2. toutes les contraintes sont des **égalités** : $a_{i1}x_1 + \dots + a_{in}x_n = b_i$, avec $b_i \ge 0$ ;
3. toutes les variables sont **non négatives** : $x_j \ge 0$.
:::

Sous forme matricielle :

$$\max Z = c^T x \quad \text{s.c.} \quad Ax = b,\quad x \ge 0,\quad b \ge 0,$$

où $A$ est une matrice $m \times n$, $b \in \mathbb{R}^m$ et $c \in \mathbb{R}^n$.

## Règles de transformation

| Cas rencontré | Règle | Exemple |
| --- | --- | --- |
| Objectif $\min Z$ | Poser $Z' = -Z$ et maximiser $Z'$ | $\min Z = x_1 - 3x_2 \Rightarrow \max Z' = -x_1 + 3x_2$ |
| Contrainte $\le$ | Ajouter une variable d’écart $e_i \ge 0$ au membre de gauche | $2x_1 + x_2 \le 9 \Rightarrow 2x_1 + x_2 + e_1 = 9$ |
| Contrainte $\ge$ | Retrancher une variable d’écart $e_i \ge 0$ | $x_1 + 2x_2 \ge 9 \Rightarrow x_1 + 2x_2 - e_2 = 9$ |
| Second membre $b_i < 0$ | Multiplier toute la contrainte par $-1$ et inverser le sens | $-x_1 + x_2 \ge -8 \Rightarrow x_1 - x_2 \le 8$ |
| Variable $x_i \le 0$ | Poser $x_i = -x_i'$ avec $x_i' \ge 0$ | $x_2 \le 0 \Rightarrow x_2 = -x_2'$ |
| Variable $x_i$ libre (non signée) | Poser $x_i = x_i^+ - x_i^-$ avec $x_i^+, x_i^- \ge 0$ | $x_1 = x_1^+ - x_1^-$ |
| Contrainte $=$ | Aucune variable d’écart ; on ajoutera une variable artificielle pour le simplexe | $x_1 + x_2 = 10$ |

:::exam À retenir pour l’examen
Les variables d’écart ajoutées pour les contraintes $\le$ forment naturellement la **base initiale** du simplexe : chaque ligne contient un seul $1$ dans sa colonne d’écart. C’est pour cela qu’un problème « tout $\le$ » est immédiatement soluble par simplexe, sans variable artificielle.
:::

:::piege Piège classique
Une variable d’écart pour $\ge$ a un coefficient **$-1$** : elle ne peut pas servir de variable de base (sa valeur serait négative). On introduit alors une variable **artificielle** $V_i$ avec le coefficient $+1$ (méthode du Grand M, chapitre 4). Pour une contrainte $=$, on ajoute directement une variable artificielle.
:::

## Base, solution de base et SBR

On considère $Ax = b$ avec $A$ de taille $m \times n$ et $m \le n$.

:::def Base et solution de base
Une **base** $B$ est un ensemble de $m$ colonnes de $A$ linéairement indépendantes (la sous-matrice $m \times m$ correspondante est inversible). Les variables associées sont les **variables de base** $x_B$ ; les $n-m$ autres sont les **variables hors base** $x_N$.

En fixant $x_N = 0$, le système devient $Bx_B = b$, d’où l’unique **solution de base** :

$$x_B = B^{-1}b, \qquad x_N = 0.$$

Si de plus $x_B \ge 0$, la solution est une **solution de base réalisable (SBR)**.
:::

Le nombre de bases candidates est au plus :

$$\binom{n}{m} = \frac{n!}{m!\,(n-m)!}.$$

Toutes ne sont pas réalisables : certaines donnent des composantes négatives.

## Lien avec la géométrie

:::def Point extrême (sommet)
Un point $x$ du domaine réalisable est un **point extrême** s’il ne peut pas s’écrire comme combinaison convexe stricte de deux autres points réalisables distincts. Géométriquement, c’est un **sommet** du polyèdre.
:::

Le théorème fondamental de la programmation linéaire affirme l’équivalence :

$$\text{SBR} \iff \text{sommet (point extrême) du domaine réalisable}.$$

| Notion algébrique | Notion géométrique |
| --- | --- |
| Solution de base réalisable | Sommet du polyèdre |
| Variables hors base à zéro | Contraintes actives en ce sommet |
| Deux bases adjacentes | Deux sommets reliés par une arête |
| Solution de base dégénérée (une variable de base nulle) | Plus de contraintes actives que nécessaire au sommet |

:::exam Théorème fondamental
Si le domaine réalisable est non vide et borné, l’optimum d’un PL est atteint en au moins un **sommet**, donc en au moins une **SBR**. Le simplexe n’a donc besoin d’examiner que les SBR, et non tous les points du domaine.
:::
`,
  details: String.raw`## Exemple complet — Énumération des bases (cours RO_03)

Soit le programme linéaire :

$$\max Z = 6x_1 + 8x_2$$
$$x_1 + 2x_2 \le 6$$
$$2x_1 + x_2 \le 6$$
$$x_1, x_2 \ge 0.$$

### 1. Forme standard

On ajoute les variables d’écart $x_3 = e_1 \ge 0$ et $x_4 = e_2 \ge 0$ :

$$\max Z = 6x_1 + 8x_2 + 0x_3 + 0x_4$$
$$x_1 + 2x_2 + x_3 = 6$$
$$2x_1 + x_2 + x_4 = 6$$
$$x_1, x_2, x_3, x_4 \ge 0.$$

Matriciellement :

$$A = \begin{pmatrix} 1 & 2 & 1 & 0 \\ 2 & 1 & 0 & 1 \end{pmatrix}, \quad b = \begin{pmatrix} 6 \\ 6 \end{pmatrix}, \quad c = \begin{pmatrix} 6 \\ 8 \\ 0 \\ 0 \end{pmatrix}.$$

Ici $m = 2$ contraintes et $n = 4$ variables. Le nombre de bases candidates est :

$$\binom{4}{2} = \frac{4!}{2!\,2!} = 6.$$

### 2. Tableau des 6 bases

Pour chaque paire de colonnes, on résout le système $2 \times 2$ en annulant les deux autres variables.

| Base $\{x_i,x_j\}$ | Système résolu | $(x_1,x_2,x_3,x_4)$ | Réalisable ? |
| --- | --- | --- | --- |
| $\{x_1,x_2\}$ | $x_1+2x_2=6$, $2x_1+x_2=6$ | $(2,2,0,0)$ | Oui |
| $\{x_1,x_3\}$ | $x_2=x_4=0 \Rightarrow x_1+ x_3=6,\ 2x_1=6 \Rightarrow x_1=3,\ x_3=3$ | $(3,0,3,0)$ | Oui |
| $\{x_1,x_4\}$ | $x_2=x_3=0 \Rightarrow x_1=6,\ 2x_1+x_4=6 \Rightarrow x_4=-6$ | $(6,0,0,-6)$ | **Non** ($x_4=-6<0$) |
| $\{x_2,x_3\}$ | $x_1=x_4=0 \Rightarrow x_2=6$ puis $2x_2+x_3=6 \Rightarrow x_3=-6$ | $(0,6,-6,0)$ | **Non** |
| $\{x_2,x_4\}$ | $x_1=x_3=0 \Rightarrow x_2=3$ | $(0,3,0,3)$ | Oui |
| $\{x_3,x_4\}$ | $x_1=x_2=0 \Rightarrow x_3=6, x_4=6$ | $(0,0,6,6)$ | Oui |

### 3. Interprétation géométrique

Les quatre SBR correspondent exactement aux quatre sommets du quadrilatère réalisable :

| SBR | Sommet $(x_1,x_2)$ | $Z = 6x_1 + 8x_2$ |
| --- | --- | --- |
| $(0,0,6,6)$ | $(0,0)$ | $0$ |
| $(3,0,3,0)$ | $(3,0)$ | $18$ |
| $(0,3,0,3)$ | $(0,3)$ | $24$ |
| $(2,2,0,0)$ | $(2,2)$ | $28$ |

La meilleure SBR est donc $(x_1,x_2,x_3,x_4) = (2,2,0,0)$ avec $Z_{\max} = 28$, c’est-à-dire le sommet $(x_1,x_2) = (2,2)$.

### 4. Vérification par le graphique

Les droites frontières $x_1+2x_2=6$ et $2x_1+x_2=6$ se coupent en $(2,2)$. Leurs intersections avec les axes donnent $(6,0)$ et $(0,3)$ pour la première ($x_1+2x_2=6$), et $(3,0)$ et $(0,6)$ pour la seconde ($2x_1+x_2=6$) ; avec $x_1 = 0$ et $x_2 = 0$, les sommets réalisables sont $(0,0)$, $(3,0)$ (intersection de $2x_1+x_2=6$ avec $x_2=0$), $(0,3)$ (intersection de $x_1+2x_2=6$ avec $x_1=0$) et $(2,2)$.

## Adjacence et dégénérescence

:::def Solutions de base adjacentes
Deux SBR sont **adjacentes** si l’on passe de l’une à l’autre en échangeant une seule variable de base contre une seule variable hors base. Géométriquement, les sommets correspondants sont reliés par une arête du domaine réalisable. Le simplexe se déplace ainsi de sommet en sommet adjacent.
:::

:::def Solution dégénérée
Une SBR est **dégénérée** si au moins une variable de base est nulle. Géométriquement, plus de contraintes que nécessaire passent par le sommet. La dégénérescence peut provoquer des itérations où $Z$ ne varie pas (cyclage possible en théorie).
:::

## Méthode pratique de mise sous forme standard

| Étape | Action | Vérification |
| --- | --- | --- |
| 1 | Transformer $\min Z$ en $\max Z' = -Z$ | Les coefficients de l’objectif changent de signe |
| 2 | Rendre tous les seconds membres positifs ou nuls | Multiplier la ligne par $-1$ et retourner l’inégalité |
| 3 | Remplacer $\le$ par $+e_i$ et $\ge$ par $-e_i$ | $e_i \ge 0$ |
| 4 | Traiter les variables non positives ou libres | $x_i \le 0 \to x_i = -x_i'$ ; libre $\to x_i^+ - x_i^-$ |
| 5 | Écrire le modèle final | Toutes les contraintes sont des égalités, toutes les variables $\ge 0$ |

:::piege Pièges classiques
- Oublier de **changer le sens** de l’inégalité quand on multiplie par $-1$ : $x_1 - x_2 \ge -8$ devient $-x_1 + x_2 \le 8$. Appliquer la même opération à tous les termes, y compris au second membre.
- Pour une variable libre, il faut **deux** variables non négatives ($x_i^+$ et $x_i^-$) ; pour une variable négative, **une seule** suffit ($x_i = -x_i'$).
- Une variable d’écart de type $\ge$ ne peut pas être basique : ne pas l’oublier dans le tableau du simplexe.
:::
`,
  exercices: [
    {
      id: 'ch3-ex1',
      title: 'Forme standard d’un problème « tout ≤ » (TD2 · B.1)',
      source: 'TD2 · Partie B, exercice 1',
      tags: ['Forme standard'],
      difficulty: 'Facile',
      statement: String.raw`Mettre sous forme standard le programme linéaire :

$$\max Z = 3x_1 + 5x_2 + 4x_3$$
$$2x_1 + 3x_2 \le 8$$
$$2x_2 + 5x_3 \le 10$$
$$3x_1 + 2x_2 + 4x_3 \le 15$$
$$x_1, x_2, x_3 \ge 0.$$`,
      solution: [
        {
          title: 'Vérifier les conditions',
          body: String.raw`L’objectif est déjà une maximisation, toutes les variables sont non négatives, les seconds membres sont positifs. Il reste à transformer les trois inégalités $\le$ en égalités.`,
        },
        {
          title: 'Ajouter une variable d’écart par contrainte',
          body: String.raw`On introduit $e_1, e_2, e_3 \ge 0$ :

$$2x_1 + 3x_2 + e_1 = 8$$
$$2x_2 + 5x_3 + e_2 = 10$$
$$3x_1 + 2x_2 + 4x_3 + e_3 = 15.$$`,
        },
        {
          title: 'Modèle standard complet',
          body: String.raw`$$\max Z = 3x_1 + 5x_2 + 4x_3 + 0e_1 + 0e_2 + 0e_3$$
$$2x_1 + 3x_2 + e_1 = 8$$
$$2x_2 + 5x_3 + e_2 = 10$$
$$3x_1 + 2x_2 + 4x_3 + e_3 = 15$$
$$x_1, x_2, x_3, e_1, e_2, e_3 \ge 0.$$

La base initiale naturelle est $\{e_1, e_2, e_3\}$ avec $e_1 = 8$, $e_2 = 10$, $e_3 = 15$ et $(x_1,x_2,x_3) = (0,0,0)$.`,
        },
      ],
      answer: String.raw`Ajouter $e_1,e_2,e_3 \ge 0$ : $2x_1+3x_2+e_1=8$, $2x_2+5x_3+e_2=10$, $3x_1+2x_2+4x_3+e_3=15$, avec $x_1,x_2,x_3,e_1,e_2,e_3 \ge 0$.`,
    },
    {
      id: 'ch3-ex2',
      title: 'Forme standard avec contraintes ≥ (TD2 · B.2)',
      source: 'TD2 · Partie B, exercice 2',
      tags: ['Forme standard', 'Variables artificielles'],
      difficulty: 'Facile',
      statement: String.raw`Mettre sous forme standard :

$$\min Z = x_1 + x_2$$
$$2x_1 + 4x_2 \ge 4$$
$$x_1 + 7x_2 \ge 7$$
$$x_1, x_2 \ge 0.$$`,
      solution: [
        {
          title: 'Transformer le minimum en maximum',
          body: String.raw`On pose $Z' = -Z$, donc maximiser $Z'$ équivaut à minimiser $Z$ :

$$\max Z' = -x_1 - x_2.$$`,
        },
        {
          title: 'Transformer les contraintes ≥',
          body: String.raw`Une contrainte $\ge$ devient une égalité en **retranchant** une variable d’écart non négative, puis on ajoute une variable artificielle $V_i \ge 0$ pour disposer d’une base initiale :

$$2x_1 + 4x_2 - e_1 + V_1 = 4$$
$$x_1 + 7x_2 - e_2 + V_2 = 7.$$`,
        },
        {
          title: 'Modèle standard',
          body: String.raw`$$\max Z' = -x_1 - x_2 + 0e_1 + 0e_2 - MV_1 - MV_2$$
$$2x_1 + 4x_2 - e_1 + V_1 = 4$$
$$x_1 + 7x_2 - e_2 + V_2 = 7$$
$$x_1, x_2, e_1, e_2, V_1, V_2 \ge 0.$$

Le terme $-MV_1 - MV_2$ n’apparaît que pour la méthode du Grand M (chapitre 4) : dans la seule forme standard algébrique, on peut se contenter d’écrire les variables artificielles avec un coefficient objectif nul avant de les pénaliser.`,
        },
      ],
      answer: String.raw`$\max Z' = -x_1-x_2$ sous $2x_1+4x_2-e_1+V_1=4$, $x_1+7x_2-e_2+V_2=7$, toutes variables $\ge 0$.`,
    },
    {
      id: 'ch3-ex3',
      title: 'Variable libre et contraintes = (TD2 · B.3)',
      source: 'TD2 · Partie B, exercice 3',
      tags: ['Forme standard', 'Variable libre'],
      difficulty: 'Moyen',
      statement: String.raw`Mettre sous forme standard :

$$\max Z = 3x_1 + 2x_2 + x_3$$
$$2x_1 + 5x_2 + x_3 = 12$$
$$3x_1 + 4x_2 = 11$$
$$x_2, x_3 \ge 0,\quad x_1 \text{ non signée}.$$`,
      solution: [
        {
          title: 'Décomposer la variable libre',
          body: String.raw`$x_1$ n’est pas astreinte à être positive : on pose

$$x_1 = x_1^+ - x_1^-, \qquad x_1^+ \ge 0,\quad x_1^- \ge 0.$$`,
        },
        {
          title: 'Remplacer dans l’objectif et les contraintes',
          body: String.raw`Objectif :

$$\max Z = 3x_1^+ - 3x_1^- + 2x_2 + x_3.$$

Les contraintes sont déjà des égalités, avec des seconds membres positifs ; on remplace $x_1$ :

$$2x_1^+ - 2x_1^- + 5x_2 + x_3 = 12$$
$$3x_1^+ - 3x_1^- + 4x_2 = 11.$$`,
        },
        {
          title: 'Ajouter les variables artificielles',
          body: String.raw`Pour obtenir une base initiale, on ajoute $V_1, V_2 \ge 0$ dans les deux égalités :

$$2x_1^+ - 2x_1^- + 5x_2 + x_3 + V_1 = 12$$
$$3x_1^+ - 3x_1^- + 4x_2 + V_2 = 11.$$`,
        },
        {
          title: 'Modèle standard complet',
          body: String.raw`$$\max Z = 3x_1^+ - 3x_1^- + 2x_2 + x_3 + 0V_1 + 0V_2$$
$$2x_1^+ - 2x_1^- + 5x_2 + x_3 + V_1 = 12$$
$$3x_1^+ - 3x_1^- + 4x_2 + V_2 = 11$$
$$x_1^+, x_1^-, x_2, x_3, V_1, V_2 \ge 0.$$

:::note
Dans le corrigé, les variables artificielles sont notées $V_1, V_2$ et n’apparaissent pas dans l’objectif avant l’application de la pénalité $-M$.
:::`,
        },
      ],
      answer: String.raw`Poser $x_1=x_1^+-x_1^-$ : $\max Z=3x_1^+-3x_1^-+2x_2+x_3$ sous $2x_1^+-2x_1^-+5x_2+x_3+V_1=12$, $3x_1^+-3x_1^-+4x_2+V_2=11$, toutes variables $\ge 0$.`,
    },
    {
      id: 'ch3-ex4',
      title: 'Second membre négatif, variable non positive et libre (TD2 · B.4)',
      source: 'TD2 · Partie B, exercice 4',
      tags: ['Forme standard', 'Signes'],
      difficulty: 'Difficile',
      statement: String.raw`Mettre sous forme standard :

$$\max Z = 3x_1 + 2x_2 + 4x_3$$
$$x_1 + 2x_2 - x_3 \ge 6$$
$$x_1 - x_2 \ge -8$$
$$2x_1 + x_2 + x_3 = 9$$
$$x_1 \ge 0,\quad x_2 \le 0,\quad x_3 \text{ non signée}.$$`,
      solution: [
        {
          title: 'Traiter les variables',
          body: String.raw`- $x_1 \ge 0$ : rien à faire.
- $x_2 \le 0$ : on pose $x_2 = -x_2'$ avec $x_2' \ge 0$.
- $x_3$ libre : on pose $x_3 = x_3^+ - x_3^-$ avec $x_3^+, x_3^- \ge 0$.

L’objectif devient :

$$\max Z = 3x_1 - 2x_2' + 4x_3^+ - 4x_3^-.$$`,
        },
        {
          title: 'Traiter la deuxième contrainte (second membre négatif)',
          body: String.raw`$$x_1 - x_2 \ge -8.$$

On multiplie par $-1$ en changeant le sens :

$$-x_1 + x_2 \le 8.$$

Puis on remplace $x_2 = -x_2'$ et on ajoute la variable d’écart $e_2 \ge 0$ :

$$-x_1 - x_2' + e_2 = 8.$$`,
        },
        {
          title: 'Traiter les deux autres contraintes',
          body: String.raw`**Première contrainte** $x_1 + 2x_2 - x_3 \ge 6$ : on remplace $x_2 = -x_2'$ et $x_3 = x_3^+ - x_3^-$, on retranche $e_1$ et on ajoute $V_1$ :

$$x_1 - 2x_2' - x_3^+ + x_3^- - e_1 + V_1 = 6.$$

**Troisième contrainte** $2x_1 + x_2 + x_3 = 9$ : on remplace et on ajoute $V_2$ :

$$2x_1 - x_2' + x_3^+ - x_3^- + V_2 = 9.$$`,
        },
        {
          title: 'Modèle standard complet',
          body: String.raw`$$\max Z = 3x_1 - 2x_2' + 4x_3^+ - 4x_3^-$$
$$x_1 - 2x_2' - x_3^+ + x_3^- - e_1 + V_1 = 6$$
$$-x_1 - x_2' + e_2 = 8$$
$$2x_1 - x_2' + x_3^+ - x_3^- + V_2 = 9$$
$$x_1, x_2', x_3^+, x_3^-, e_1, e_2, V_1, V_2 \ge 0.$$

:::piege
Ne pas oublier que $x_2 = -x_2'$ change le signe de $x_2$ dans **toutes** les contraintes et dans l’objectif : $+2x_2$ devient $-2x_2'$ et $-x_2$ devient $+x_2'$.
:::`,
        },
      ],
      answer: String.raw`Poser $x_2=-x_2'$ et $x_3=x_3^+-x_3^-$ : $\max Z=3x_1-2x_2'+4x_3^+-4x_3^-$ sous $x_1-2x_2'-x_3^++x_3^--e_1+V_1=6$, $-x_1-x_2'+e_2=8$, $2x_1-x_2'+x_3^+-x_3^-+V_2=9$, toutes variables $\ge 0$.`,
    },
  ],
};
