export default {
  id: 'ch2',
  number: 2,
  pillarId: 'p1',
  title: 'Résolution graphique d’un PL à deux variables',
  subtitle: 'Domaine réalisable, sommets et droite d’iso-objectif',
  duration: '40 min',
  source: 'RO_02 · TD2 (partie A)',
  description:
    'Représenter les contraintes dans le plan, identifier le domaine réalisable et ses sommets, puis trouver l’optimum en déplaçant la droite d’iso-objectif.',
  noteTemplate: String.raw`# Fiche de synthèse — Méthode graphique

## 1. Construction du domaine réalisable
- Tracer chaque droite $a x_1 + b x_2 = c$ à partir de ses deux points d’intersection avec les axes.
- Choisir un point test (souvent $(0,0)$) pour déterminer le demi-plan.
- Ajouter les contraintes de positivité $x_1 \ge 0$, $x_2 \ge 0$ (premier quadrant).
- Le domaine réalisable est l’intersection de tous les demi-plans.

## 2. Droite d’iso-objectif
$$c_1 x_1 + c_2 x_2 = k \quad \text{de pente} \quad -\frac{c_1}{c_2}.$$
On la déplace parallèlement vers les valeurs croissantes de $Z$ (max) ou décroissantes (min).

## 3. Théorème fondamental
Si le domaine réalisable est non vide et borné, l’optimum est atteint en au moins un **sommet** (point extrême).

## 4. Les 4 cas
1. **Optimum unique** : un seul sommet optimal.
2. **Infinité de solutions optimales** : la droite d’iso-objectif est parallèle à une face optimale.
3. **Solution non bornée** : le domaine est non borné dans la direction d’amélioration de $Z$.
4. **Problème infaisable** : le domaine réalisable est vide.

## 5. Mon exercice type
- Fonction objectif : ...
- Sommets et valeurs de $Z$ : ...
- Conclusion : ...
`,
  essentiel: String.raw`## Principe de la méthode graphique

Un programme linéaire à **deux variables** ($x_1, x_2$) se résout dans le plan. Chaque contrainte linéaire définit un **demi-plan** ; l’ensemble des points qui vérifient toutes les contraintes est le **domaine réalisable** (ou région admissible). La fonction objectif, elle, est représentée par une famille de **droites parallèles** appelées droites d’iso-objectif.

:::def Domaine réalisable
Le domaine réalisable d’un PL est l’ensemble des points $(x_1,x_2)$ qui satisfont simultanément toutes les contraintes, y compris $x_1 \ge 0$ et $x_2 \ge 0$. C’est un polygone (éventuellement non borné, vide ou réduit à un point).
:::

:::methode Résolution graphique en 4 étapes
1. **Tracer les frontières** : remplacer chaque inégalité par une égalité. Pour une droite $ax_1 + bx_2 = c$, calculer les intersections avec les axes : $(c/a, 0)$ et $(0, c/b)$ (si $a,b \ne 0$).
2. **Déterminer chaque demi-plan** : tester un point simple, en général l’origine $(0,0)$. Si l’inégalité est vraie en ce point, on garde le demi-plan contenant l’origine.
3. **Hachurer le domaine réalisable** : c’est l’intersection de tous les demi-plans retenus, dans le quadrant $x_1 \ge 0, x_2 \ge 0$.
4. **Optimiser** : calculer $Z$ en chaque sommet du domaine, puis choisir le plus grand (max) ou le plus petit (min) — ou utiliser la droite d’iso-objectif.
:::

## Droite d’iso-objectif et pente

Pour une fonction objectif $Z = c_1x_1 + c_2x_2$, l’ensemble des points où $Z = k$ est la droite :

$$c_1x_1 + c_2x_2 = k \quad \Longleftrightarrow \quad x_2 = -\frac{c_1}{c_2}x_1 + \frac{k}{c_2}.$$

Sa pente vaut donc $s = -c_1/c_2$. Toutes les droites d’iso-objectif sont parallèles ; seule l’ordonnée à l’origine change avec $k$.

| Situation | Interprétation graphique |
| --- | --- |
| $c_2 > 0$, on maximise $Z$ | On déplace la droite vers le **haut** (ordonnée à l’origine $k/c_2$ croissante) |
| $c_2 > 0$, on minimise $Z$ | On déplace la droite vers le **bas** |
| $c_2 = 0$ | Droites verticales $x_1 = k/c_1$ |
| Pente de l’iso-objectif = pente d’une contrainte active | Cette contrainte est **parallèle** à la droite d’iso-objectif : cas d’optimum multiples |

:::exam À retenir pour l’examen
Si le domaine réalisable est **non vide et borné**, l’optimum est toujours atteint en un **sommet**. Il suffit donc de calculer $Z$ en chaque sommet et de comparer. Si le domaine est non borné, il faut en plus examiner le comportement de $Z$ à l’infini.
:::

## Les quatre cas possibles

| Cas | Domaine réalisable | Comportement de $Z$ | Conclusion |
| --- | --- | --- | --- |
| 1. Optimum unique | Non vide (borné ou non) | Un seul sommet optimal | Solution unique $(x_1^*,x_2^*)$ |
| 2. Infinité de solutions optimales | Non vide (borné ou non) | Iso-objectif parallèle à une arête optimale | Tout un segment de points optimaux |
| 3. Solution non bornée | Non vide, non borné | $Z$ peut croître (max) ou décroître (min) sans limite | Pas de valeur optimale finie |
| 4. Problème infaisable | Vide | — | Aucune solution réalisable |
`,
  details: String.raw`## Exemple 1 — Maximum unique (cours RO_02)

Résoudre graphiquement :

$$\max Z = 3x_1 + 2x_2$$
$$2x_1 + x_2 \le 9$$
$$x_1 + 2x_2 \le 9$$
$$x_1, x_2 \ge 0.$$

### Étape 1 — Droites frontières

| Contrainte | Droite | Points d’intersection avec les axes |
| --- | --- | --- |
| $2x_1 + x_2 \le 9$ | $2x_1 + x_2 = 9$ | $(0,9)$ et $(4{,}5,0)$ |
| $x_1 + 2x_2 \le 9$ | $x_1 + 2x_2 = 9$ | $(0,4{,}5)$ et $(9,0)$ |

### Étape 2 — Demi-plans

Testons $(0,0)$ dans $2x_1 + x_2 \le 9$ : $0 \le 9$ est vrai, donc on garde le demi-plan contenant l’origine (sous la droite). De même, $0 \le 9$ pour la seconde contrainte.

### Étape 3 — Sommets du domaine réalisable

Les sommets sont les intersections des frontières :

- $O = (0,0)$ (origine) ;
- $A = (4{,}5, 0)$ : intersection de $2x_1 + x_2 = 9$ avec $x_2 = 0$ ;
- $B = (0, 4{,}5)$ : intersection de $x_1 + 2x_2 = 9$ avec $x_1 = 0$ ;
- $C$ : intersection des deux droites. En résolvant $2x_1 + x_2 = 9$ et $x_1 + 2x_2 = 9$ on obtient $x_1 = 3$, $x_2 = 3$, donc $C = (3,3)$.

### Étape 4 — Valeurs de $Z$

| Sommet | $Z = 3x_1 + 2x_2$ |
| --- | --- |
| $(0,0)$ | $0$ |
| $(4{,}5,0)$ | $3 \times 4{,}5 = 13{,}5$ |
| $(3,3)$ | $3 \times 3 + 2 \times 3 = 15$ |
| $(0,4{,}5)$ | $2 \times 4{,}5 = 9$ |

Le maximum est $Z_{\max} = 15$, atteint au sommet $C(3,3)$. **Solution optimale unique : $x_1^* = 3$, $x_2^* = 3$.**

### Lecture par la pente

La pente de l’iso-objectif est $-c_1/c_2 = -3/2 = -1{,}5$. Celle de la contrainte $2x_1+x_2=9$ est $-2$ ; celle de $x_1+2x_2=9$ est $-1/2$. Comme $-2 < -1{,}5 < -1/2$, la droite d’iso-objectif n’est parallèle à aucune des deux contraintes : le sommet $C$ est le seul point optimal.

## Exemple 2 — Infinité de solutions optimales (cours RO_02)

Reprenons les mêmes contraintes mais changeons l’objectif :

$$\max Z = 4x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 9,\quad x_1 + 2x_2 \le 9,\quad x_1,x_2 \ge 0.$$

La pente de l’iso-objectif vaut $-4/2 = -2$, exactement la pente de la contrainte $2x_1 + x_2 \le 9$. Calculons $Z$ aux sommets :

| Sommet | $Z = 4x_1 + 2x_2$ |
| --- | --- |
| $(0,0)$ | $0$ |
| $(4{,}5,0)$ | $18$ |
| $(3,3)$ | $18$ |
| $(0,4{,}5)$ | $9$ |

Les deux sommets $A(4{,}5,0)$ et $C(3,3)$ donnent le même maximum $Z_{\max} = 18$. Par linéarité, **tout le segment** $[AC]$ est optimal :

$$x_1^* = 3 + 1{,}5\lambda,\quad x_2^* = 3 - 3\lambda,\quad \lambda \in [0,1],\quad Z_{\max} = 18.$$

:::note Erreur de transcription dans les diapositives
La diapositive du cours désigne le second sommet optimal par $(4{,}5,3)$, ce qui n’est pas sur l’axe des abscisses. Le graphique et le calcul donnent bien $(4{,}5,0)$, point d’intersection de $2x_1+x_2=9$ avec $x_2=0$. Le segment optimal est donc $[(3,3)\,;\,(4{,}5,0)]$.
:::

## Exemple 3 — Solution non bornée (cours RO_02)

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \ge 9,\quad x_1 + 2x_2 \ge 9,\quad x_1,x_2 \ge 0.$$

Les contraintes imposent d’être **au-dessus** des deux droites. Le domaine réalisable est non borné vers le haut et la droite. En augmentant $x_1$ ou $x_2$, $Z = 3x_1+2x_2$ peut devenir aussi grand que l’on veut : **il n’existe pas de maximum fini**. Le problème est non borné.

## Exemple 4 — Problème infaisable (cours RO_02)

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 4,\quad x_1 + 2x_2 \ge 9,\quad x_1,x_2 \ge 0.$$

Sous $2x_1 + x_2 \le 4$ avec $x_1,x_2 \ge 0$, la quantité $x_1 + 2x_2$ est maximale au point $(0,4)$ et vaut $8$. Elle ne peut donc jamais atteindre $9$. Les deux demi-plans sont disjoints dans le quadrant positif : **le domaine réalisable est vide**, le problème est infaisable.

## Vérification par les sommets : méthode systématique

| Étape | Calcul |
| --- | --- |
| 1. Écrire chaque contrainte sous forme de droite | $a_ix_1 + b_ix_2 = c_i$ |
| 2. Trouver toutes les intersections deux à deux | résoudre les systèmes $2 \times 2$ |
| 3. Ne garder que les points réalisables | tester dans **toutes** les inégalités |
| 4. Évaluer $Z$ en chaque sommet | tableau de valeurs |
| 5. Conclure | max ou min selon le sens |

:::piege Pièges classiques
- **Oublier les axes** : $(0,0)$ et les intersections avec $x_1=0$ ou $x_2=0$ sont souvent des sommets.
- **Se tromper de sens** en testant $(0,0)$ quand la droite passe par l’origine : tester alors un autre point, par exemple $(1,0)$.
- **Conclure « non borné » trop vite** : un domaine non borné peut très bien avoir un optimum fini (si $Z$ décroît dans la direction infinie).
- **Confondre pente et coefficient** : la pente de $ax_1 + bx_2 = c$ est $-a/b$ (et non $-b/a$).
:::

## Lien avec le simplexe

Les sommets du domaine réalisable sont exactement les **solutions de base réalisables** du système mis sous forme standard (chapitre 3). La méthode du simplexe parcourt ces sommets de manière algébrique, sans dessin, ce qui permet de traiter des problèmes à plus de deux variables.
`,
  exercices: [
    {
      id: 'ch2-ex1',
      title: 'Maximum avec coefficients négatifs (TD2 · A.1)',
      source: 'TD2 · Partie A, exercice 1',
      tags: ['Graphique', 'Maximum'],
      difficulty: 'Moyen',
      canvas: { tab: 'plan', preset: 'td2-a1' },
      statement: String.raw`Résoudre graphiquement le programme linéaire suivant :

$$\max Z = -2x_1 - x_2$$
$$-3x_1 - x_2 \le -3$$
$$-4x_1 - 3x_2 \le -6$$
$$-x_1 - 2x_2 \le -3$$
$$x_1, x_2 \ge 0.$$`,
      solution: [
        {
          title: 'Mettre les contraintes sous forme lisible',
          body: String.raw`En multipliant chaque inégalité par $-1$ (le sens change) :

$$3x_1 + x_2 \ge 3, \qquad 4x_1 + 3x_2 \ge 6, \qquad x_1 + 2x_2 \ge 3.$$

Les droites frontières sont $3x_1+x_2=3$, $4x_1+3x_2=6$ et $x_1+2x_2=3$. Le domaine réalisable est la région **au-dessus** de ces trois droites, dans le premier quadrant.`,
        },
        {
          title: 'Déterminer les sommets',
          body: String.raw`Les intersections avec les axes donnent les sommets candidats :

- $(3,0)$ : intersection de $4x_1+3x_2=6$ ? Non, vérifions : en $x_2=0$, $3x_1 \ge 3 \Rightarrow x_1 \ge 1$, $4x_1 \ge 6 \Rightarrow x_1 \ge 1{,}5$, $x_1 \ge 3$. C’est donc $(3,0)$ qui borne la région sur l’axe des abscisses.
- $(0,3)$ : de même, sur l’axe des ordonnées, il faut $x_2 \ge 3$.
- Intersection des trois droites : $3x_1+x_2=3$ et $x_1+2x_2=3$ donnent $x_1=0{,}6$, $x_2=1{,}2$. On vérifie $4(0{,}6)+3(1{,}2)=2{,}4+3{,}6=6$ : les trois droites sont concourantes en $(0{,}6\,;\,1{,}2)$.

Le domaine est le triangle non borné de sommets $A(3,0)$, $B(0,3)$ et $C(0{,}6\,;\,1{,}2)$.`,
        },
        {
          title: 'Évaluer $Z$ en chaque sommet',
          body: String.raw`| Sommet | $Z = -2x_1 - x_2$ |
| --- | --- |
| $(3,0)$ | $-6$ |
| $(0,3)$ | $-3$ |
| $(0{,}6\,;\,1{,}2)$ | $-2(0{,}6) - 1{,}2 = -1{,}2 - 1{,}2 = -2{,}4$ |

Le domaine est non borné, mais en s’éloignant vers le haut et la droite, $x_1$ et $x_2$ augmentent et $Z = -2x_1-x_2$ devient de plus en plus **négatif** : il ne peut pas dépasser la valeur trouvée au sommet.`,
        },
        {
          title: 'Conclusion',
          body: String.raw`Le maximum est $Z_{\max} = -2{,}4$, atteint au point $(x_1^*, x_2^*) = (0{,}6\,;\,1{,}2)$.

:::piege
Les coefficients négatifs ne signifient pas « problème non borné ». Ici, c’est la **direction** de la droite d’iso-objectif par rapport au domaine qui compte : le maximum est fini et unique.
:::`,
        },
      ],
      answer: String.raw`$Z_{\max} = -2{,}4$ en $(x_1^*, x_2^*) = (0{,}6\,;\,1{,}2)$.`,
    },
    {
      id: 'ch2-ex2',
      title: 'Minimum avec les mêmes contraintes (TD2 · A.2)',
      source: 'TD2 · Partie A, exercice 2',
      tags: ['Graphique', 'Minimum', 'Non borné'],
      difficulty: 'Facile',
      canvas: { tab: 'plan', preset: 'td2-a1' },
      statement: String.raw`Soit le programme linéaire :

$$\min Z = -2x_1 - x_2$$
$$-3x_1 - x_2 \le -3$$
$$-4x_1 - 3x_2 \le -6$$
$$-x_1 - 2x_2 \le -3$$
$$x_1, x_2 \ge 0.$$

Pourquoi n’existe-t-il pas de minimum fini ?`,
      solution: [
        {
          title: 'Domaine réalisable identique à A.1',
          body: String.raw`C’est le même domaine que dans l’exercice A.1 : la région non bornée de sommets $(3,0)$, $(0,3)$ et $(0{,}6\,;\,1{,}2)$.`,
        },
        {
          title: 'Direction de diminution',
          body: String.raw`Pour **minimiser** $Z = -2x_1 - x_2$, on cherche à rendre $Z$ le plus petit possible, c’est-à-dire le plus négatif possible. Or, en augmentant $x_1$ et $x_2$, on diminue $Z$. Par exemple, le point $(10,10)$ est réalisable (les membres de gauche des inégalités multipliées par $-1$ sont positifs) et donne $Z = -30$. Le point $(100,100)$ donne $Z = -300$.`,
        },
        {
          title: 'Conclusion',
          body: String.raw`$Z$ tend vers $-\infty$ quand on s’éloigne dans la direction du cône non borné. Il n’existe donc **aucun minimum fini** : le problème est non borné (solution non bornée).

:::exam
Un même domaine peut donner un **maximum fini** (A.1) et un **minimum non atteint** (A.2) : c’est le sens de l’optimisation qui décide.
:::`,
        },
      ],
      answer: String.raw`Solution non bornée : $Z \to -\infty$ le long des directions réalisables non bornées ; pas de minimum fini.`,
    },
    {
      id: 'ch2-ex3',
      title: 'Minimum sur un domaine non borné (TD2 · A.3)',
      source: 'TD2 · Partie A, exercice 3',
      tags: ['Graphique', 'Minimum'],
      difficulty: 'Moyen',
      canvas: { tab: 'plan', preset: 'td2-a3' },
      statement: String.raw`Résoudre graphiquement :

$$\min Z = 3x_1 + 2x_2$$
$$5x_1 + x_2 \ge 10$$
$$x_1 + x_2 \ge 6$$
$$x_1 + 4x_2 \ge 12$$
$$x_1, x_2 \ge 0.$$`,
      solution: [
        {
          title: 'Tracer les droites frontières',
          body: String.raw`| Contrainte | Droite | Points utiles |
| --- | --- | --- |
| $5x_1 + x_2 \ge 10$ | $5x_1+x_2=10$ | $(0,10)$, $(2,0)$ |
| $x_1 + x_2 \ge 6$ | $x_1+x_2=6$ | $(0,6)$, $(6,0)$ |
| $x_1 + 4x_2 \ge 12$ | $x_1+4x_2=12$ | $(0,3)$, $(12,0)$ |

Le domaine réalisable est l’intersection des demi-plans **au-dessus** de ces droites (tester $(0,0)$ : $0 \ge 10$ est faux, donc on exclut le demi-plan contenant l’origine).`,
        },
        {
          title: 'Déterminer les sommets réalisables',
          body: String.raw`Candidats (intersections de deux frontières ou avec les axes) :

- $(0,10)$ : sur l’axe des ordonnées, seule la contrainte $5x_1+x_2 \ge 10$ est saturée ; les autres sont vérifiées ($10 \ge 6$, $40 \ge 12$). **Réalisable.**
- $(12,0)$ : sur l’axe des abscisses, seule $x_1+4x_2 \ge 12$ est saturée ; $5(12) \ge 10$, $12 \ge 6$. **Réalisable.**
- $(1,5)$ : intersection de $5x_1+x_2=10$ et $x_1+x_2=6$ (par soustraction : $4x_1=4$, $x_1=1$, $x_2=5$). On vérifie $1+4(5)=21 \ge 12$. **Réalisable.**
- $(4,2)$ : intersection de $x_1+x_2=6$ et $x_1+4x_2=12$ (soustraction : $3x_2=6$, $x_2=2$, $x_1=4$). On vérifie $5(4)+2=22 \ge 10$. **Réalisable.**
- L’intersection de $5x_1+x_2=10$ et $x_1+4x_2=12$ donne $x_1 = 28/19 \approx 1{,}47$, $x_2 \approx 2{,}63$ ; alors $x_1+x_2 \approx 4{,}1 < 6$ : **non réalisable**.

Le domaine est non borné vers le haut et la droite, avec le polygone de sommets $(0,10)$, $(1,5)$, $(4,2)$, $(12,0)$ et deux rayons infinis.`,
        },
        {
          title: 'Évaluer $Z$',
          body: String.raw`| Sommet | $Z = 3x_1 + 2x_2$ |
| --- | --- |
| $(0,10)$ | $20$ |
| $(1,5)$ | $3 + 10 = 13$ |
| $(4,2)$ | $12 + 4 = 16$ |
| $(12,0)$ | $36$ |

En s’éloignant à l’infini dans le domaine, $x_1$ et $x_2$ augmentent et $Z = 3x_1+2x_2$ augmente : le minimum ne peut pas venir de l’infini.`,
        },
        {
          title: 'Conclusion',
          body: String.raw`Le minimum est $Z_{\min} = 13$, atteint au sommet $(x_1^*, x_2^*) = (1\,;\,5)$.

:::note
La pente de l’iso-objectif est $-3/2$, différente des pentes $-5$, $-1$ et $-1/4$ des trois contraintes : l’optimum est unique.
:::`,
        },
      ],
      answer: String.raw`$Z_{\min} = 13$ en $(x_1^*, x_2^*) = (1\,;\,5)$.`,
    },
    {
      id: 'ch2-ex4',
      title: 'Détecter un problème infaisable (TD2 · A.4)',
      source: 'TD2 · Partie A, exercice 4',
      tags: ['Graphique', 'Infaisable'],
      difficulty: 'Facile',
      canvas: { tab: 'plan', preset: 'td2-a4' },
      statement: String.raw`Résoudre graphiquement :

$$\max Z = 3x_1 + 2x_2$$
$$-2x_1 + 3x_2 \le 9$$
$$3x_1 + 2x_2 \le -20$$
$$x_1, x_2 \ge 0.$$`,
      solution: [
        {
          title: 'Analyser la seconde contrainte',
          body: String.raw`Comme $x_1 \ge 0$ et $x_2 \ge 0$, on a nécessairement :

$$3x_1 + 2x_2 \ge 0.$$

La contrainte $3x_1 + 2x_2 \le -20$ exige au contraire que cette même quantité soit négative et inférieure ou égale à $-20$. C’est **impossible**.`,
        },
        {
          title: 'Interprétation graphique',
          body: String.raw`La droite $3x_1 + 2x_2 = -20$ a pour intersections $(-20/3, 0)$ et $(0, -10)$ : elle est entièrement située en dehors du premier quadrant. Le demi-plan $3x_1 + 2x_2 \le -20$ ne contient aucun point du quadrant $x_1 \ge 0$, $x_2 \ge 0$.`,
        },
        {
          title: 'Conclusion',
          body: String.raw`Le domaine réalisable est vide : le problème est **infaisable**. Aucune valeur de $Z$ ne peut être calculée.

:::note Différence entre l’énoncé TD2 et le corrigé
L’énoncé original (Td2.pdf) porte $3x_1 - 2x_2 \le -20$, tandis que TD2 Correction.pdf imprime $3x_1 + 2x_2 \le -20$. Dans les deux cas le problème est **infaisable** dans le quadrant $x_1, x_2 \ge 0$ : avec $3x_1 - 2x_2 \le -20$, on obtient $x_2 \ge 1{,}5x_1 + 10$ alors que $-2x_1 + 3x_2 \le 9$ impose $x_2 \le \frac{2}{3}x_1 + 3$, d’où $\frac{5}{6}x_1 \le -7$ ($x_1 \le -8{,}4$), ce qui est incompatible avec $x_1 \ge 0$.
:::

:::piege
Même si la première contrainte $-2x_1 + 3x_2 \le 9$ possède des points réalisables dans le quadrant positif, **toutes** les contraintes doivent être satisfaites simultanément.
:::`,
        },
      ],
      answer: String.raw`Problème infaisable : domaine réalisable vide (contradiction $3x_1+2x_2 \ge 0$ et $3x_1+2x_2 \le -20$).`,
    },
  ],
};
