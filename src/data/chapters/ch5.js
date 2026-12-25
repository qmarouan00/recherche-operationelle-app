export default {
  id: 'ch5',
  number: 5,
  pillarId: 'p3',
  title: 'Dualité en programmation linéaire',
  subtitle: 'Le dual, les théorèmes de dualité et les prix d’ombre',
  duration: '55 min',
  source: 'RO_05 · TD4',
  description:
    'Construire le programme dual d’un PL général, comprendre la dualité faible et forte, et interpréter les variables duales comme des prix d’ombre des ressources.',
  noteTemplate: String.raw`# Fiche de synthèse — Dualité

## 1. Primal ↔ Dual (cas canonique)
| Primal MAX | Dual MIN |
| --- | --- |
| $\max c^T x$ | $\min b^T y$ |
| $Ax \le b$ | $A^T y \ge c$ |
| $x \ge 0$ | $y \ge 0$ |

## 2. Règles générales (primal MIN → lire à droite ; primal MAX → lire à gauche)
| Primal (MIN) | Dual (MAX) |
| --- | --- |
| contrainte $\ge$ | $y_i \ge 0$ |
| contrainte $\le$ | $y_i \le 0$ |
| contrainte $=$ | $y_i$ libre |
| $x_j \ge 0$ | contrainte $\le$ |
| $x_j \le 0$ | contrainte $\ge$ |
| $x_j$ libre | contrainte $=$ |

## 3. Théorèmes
- **Dualité faible** : pour tout $x$ réalisable (P) et tout $y$ réalisable (D), $c^T x \le b^T y$ (MAX primal / MIN dual).
- **Dualité forte** : si (P) et (D) ont des solutions réalisables, alors ils ont tous deux une solution optimale et $z^* = w^*$.
- Si l'un est non borné, l'autre est infaisable.

## 4. Interprétation économique
$y_i$ = prix d’ombre (prix implicite) de la ressource $i$ : augmentation maximale de la valeur optimale par unité supplémentaire de la ressource $i$.

## 5. Mon exercice type
- Primal : ...
- Dual : ...
- Résolution / conclusion : ...
`,
  essentiel: String.raw`## L’idée de départ : encadrer l’objectif

Reprenons le problème du cours :

$$\max Z = 6x_1 + 5x_2 \quad \text{s.c.} \quad x_1 + x_2 \le 5,\quad 3x_1 + 2x_2 \le 12,\quad x_1, x_2 \ge 0.$$

Sans le résoudre, on peut fabriquer des **bornes supérieures** de $Z$ en combinant les contraintes avec des coefficients positifs. Par exemple :

- $3 \times (3x_1 + 2x_2 \le 12)$ donne $9x_1 + 6x_2 \le 36$, donc $Z = 6x_1 + 5x_2 \le 9x_1 + 6x_2 \le 36$ ;
- $6 \times (x_1 + x_2 \le 5)$ donne $6x_1 + 6x_2 \le 30$, donc $Z \le 30$ ;
- $1 \times (x_1 + x_2 \le 5) + 2 \times (3x_1 + 2x_2 \le 12)$ donne $7x_1 + 5x_2 \le 29$, donc $Z = 6x_1 + 5x_2 \le 7x_1 + 5x_2 \le 29$.

La meilleure borne est la plus petite possible. Si on note $y_1, y_2 \ge 0$ les multiplicateurs des deux contraintes, la somme donne :

$$(y_1 + 3y_2)x_1 + (y_1 + 2y_2)x_2 \le 5y_1 + 12y_2.$$

Pour que le membre de gauche domine $6x_1 + 5x_2$ pour toutes valeurs positives de $x_1$ et $x_2$, il suffit que :

$$y_1 + 3y_2 \ge 6 \qquad \text{et} \qquad y_1 + 2y_2 \ge 5.$$

On obtient alors un **nouveau programme linéaire**, appelé **dual** du problème de départ (le **primal**) :

:::def Programme dual
Le dual du primal de maximisation ci-dessus est le programme de minimisation :

$$\min w = 5y_1 + 12y_2$$
$$y_1 + 3y_2 \ge 6$$
$$y_1 + 2y_2 \ge 5$$
$$y_1, y_2 \ge 0.$$
:::

Toute valeur réalisable de $w$ est une borne supérieure de $Z$ : c’est la **dualité faible**.

## Tableau de correspondance primal / dual (cas canonique)

| Primal (maximisation) | Dual (minimisation) |
| --- | --- |
| $\max Z = c_1x_1 + \dots + c_nx_n$ | $\min w = b_1y_1 + \dots + b_my_m$ |
| $m$ contraintes $a_{i1}x_1 + \dots + a_{in}x_n \le b_i$ | $m$ variables $y_1, \dots, y_m \ge 0$ |
| $n$ variables $x_j \ge 0$ | $n$ contraintes $a_{1j}y_1 + \dots + a_{mj}y_m \ge c_j$ |
| Les coefficients de $Z$ deviennent les membres de droite du dual | Les membres de droite du primal deviennent les coefficients de $w$ |
| La matrice $A$ devient $A^T$ | Le sens $\le$ devient $\ge$, max devient min |

On retient le principe mnémotechnique :

- le dual a **autant de variables** que le primal a de **contraintes** ;
- le dual a **autant de contraintes** que le primal a de **variables** ;
- les rôles s’échangent : coefficients objectif ↔ seconds membres, lignes ↔ colonnes.

## Règles générales de construction du dual

Lorsque le primal n’est pas sous forme canonique, on utilise les règles du cours :

| Primal en MINIMISATION | Dual en MAXIMISATION |
| --- | --- |
| Fonction objectif $\min$ | Fonction objectif $\max$ |
| Second membre des contraintes | Coefficients de la fonction objectif |
| Matrice $A$ | Matrice $A^T$ |
| Contrainte $i$ de type $\ge$ | Variable $y_i \ge 0$ |
| Contrainte $i$ de type $\le$ | Variable $y_i \le 0$ |
| Contrainte $i$ de type $=$ | Variable $y_i$ sans restriction de signe |
| Variable $x_j \ge 0$ | Contrainte $j$ de type $\le$ |
| Variable $x_j \le 0$ | Contrainte $j$ de type $\ge$ |
| Variable $x_j$ sans restriction de signe | Contrainte $j$ de type $=$ |

:::exam Règle de lecture
On lit le tableau **de gauche à droite** lorsque le primal est en **minimisation**, et **de droite à gauche** lorsque le primal est en **maximisation**. Autrement dit, pour un primal MAX : contrainte $\le \leftrightarrow y_i \ge 0$, contrainte $\ge \leftrightarrow y_i \le 0$, contrainte $= \leftrightarrow y_i$ libre ; variable $x_j \ge 0 \leftrightarrow$ contrainte $\ge$, variable $x_j \le 0 \leftrightarrow$ contrainte $\le$, variable libre $\leftrightarrow$ contrainte $=$.
:::

## Les théorèmes de dualité

:::def Dualité faible
Si $x$ est une solution réalisable du primal (max) et $y$ une solution réalisable du dual (min), alors :

$$c^T x \le b^T y.$$

Toute valeur du dual est une borne supérieure de toute valeur du primal.
:::

:::def Dualité forte
Si le primal et le dual ont tous deux des solutions réalisables, alors ils ont tous deux une solution optimale et les valeurs optimales sont égales :

$$Z^* = w^*.$$
:::

Conséquences :

- Si le primal est **non borné** (maximum infini), alors le dual est **infaisable**.
- Si le dual est **non borné** (minimum infini vers le bas), alors le primal est **infaisable**.
- Si l’un est infaisable, l’autre peut être infaisable ou non borné ; les deux peuvent être infaisables.
- Le théorème des **écarts complémentaires** (chapitre 6) relie les solutions optimales du primal et du dual.
`,
  details: String.raw`## Construction détaillée du dual (exemple du cours)

Primal :

$$\max Z = 6x_1 + 5x_2 \quad \text{s.c.} \quad x_1 + x_2 \le 5,\quad 3x_1 + 2x_2 \le 12,\quad x_1, x_2 \ge 0.$$

### Étape 1 — Associer une variable duale à chaque contrainte

À la contrainte $x_1 + x_2 \le 5$ on associe $y_1 \ge 0$ ; à $3x_1 + 2x_2 \le 12$ on associe $y_2 \ge 0$.

### Étape 2 — Reporter les colonnes du primal

- Colonne de $x_1$ : coefficients $1$ et $3$ → contrainte $y_1 + 3y_2 \ge 6$ (car $c_1 = 6$).
- Colonne de $x_2$ : coefficients $1$ et $2$ → contrainte $y_1 + 2y_2 \ge 5$ (car $c_2 = 5$).

### Étape 3 — Objectif dual et signes

Les seconds membres $5$ et $12$ deviennent les coefficients de l’objectif de minimisation : $w = 5y_1 + 12y_2$. Les variables duales sont non négatives car les contraintes primales sont de type $\le$ dans un problème de maximisation.

D’où :

$$\min w = 5y_1 + 12y_2 \quad \text{s.c.} \quad y_1 + 3y_2 \ge 6,\quad y_1 + 2y_2 \ge 5,\quad y_1, y_2 \ge 0.$$

## Exemple général avec contraintes mixtes (cours RO_05)

Soit le primal :

$$\max Z = 6x_1 + x_2 + 3x_3$$
$$8x_1 + x_2 \le 10$$
$$x_2 + x_3 = 4$$
$$6x_1 - 2x_2 + 4x_3 \ge 2$$
$$x_1 \ge 0,\quad x_2 \text{ libre},\quad x_3 \le 0.$$

Construisons le dual en lisant les règles pour un primal MAX :

| Élément du primal | Conséquence sur le dual |
| --- | --- |
| Objectif MAX avec $c = (6,1,3)$ | Objectif MIN avec les seconds membres $b = (10,4,2)$ : $\min w = 10y_1 + 4y_2 + 2y_3$ |
| Contrainte 1 : $\le$ | $y_1 \ge 0$ |
| Contrainte 2 : $=$ | $y_2$ libre |
| Contrainte 3 : $\ge$ | $y_3 \le 0$ |
| $x_1 \ge 0$ | Contrainte 1 du dual : $8y_1 + 6y_3 \ge 6$ |
| $x_2$ libre | Contrainte 2 du dual : $y_1 + y_2 - 2y_3 = 1$ |
| $x_3 \le 0$ | Contrainte 3 du dual : $y_2 + 4y_3 \le 3$ |

D’où le dual :

$$\min w = 10y_1 + 4y_2 + 2y_3$$
$$8y_1 + 6y_3 \ge 6$$
$$y_1 + y_2 - 2y_3 = 1$$
$$y_2 + 4y_3 \le 3$$
$$y_1 \ge 0,\quad y_2 \text{ libre},\quad y_3 \le 0.$$

:::piege Pièges classiques
- **Ne pas inverser le sens** : pour un primal MAX, une contrainte $\le$ donne $y_i \ge 0$ (et non $y_i \le 0$).
- **Ne pas oublier les variables libres** : une variable duale $y_i$ libre (sans restriction de signe) correspond à une contrainte d’égalité dans le **primal**, et une variable primale $x_j$ libre correspond à une contrainte d’égalité dans le **dual**.
- **Le dual d’un primal MIN est un MAX** (et réciproquement).
- Les coefficients de l’objectif dual sont les **seconds membres** du primal, pas ses coefficients objectif.
:::

## Interprétation économique : le problème de l’acheteur

Une entreprise agricole dispose de trois ressources : $340$ hectares de terre, $2\,400$ heures de travail et $560$ heures de machine. Elle peut cultiver trois fruits $A$, $B$, $C$ :

| Ressource | Fruit $A$ | Fruit $B$ | Fruit $C$ | Disponibilité |
| --- | --- | --- | --- | --- |
| Terre (ha) | 1 | 1 | 1 | 340 |
| Travail (h) | 2 | 3 | 1 | 2 400 |
| Machine (h) | 1 | 2 | 3 | 560 |
| Profit par hectare | 1 100 | 1 400 | 1 500 | — |

Le programme du producteur est :

$$\max z = 1\,100x_A + 1\,400x_B + 1\,500x_C$$
$$x_A + x_B + x_C \le 340$$
$$2x_A + 3x_B + x_C \le 2\,400$$
$$x_A + 2x_B + 3x_C \le 560$$
$$x_A, x_B, x_C \ge 0.$$

Un acheteur souhaite racheter les ressources de l’entreprise. Il propose un prix unitaire :

- $y_1$ pour un hectare de terre ;
- $y_2$ pour une heure de travail ;
- $y_3$ pour une heure de machine.

Il cherche à **minimiser** le coût total de son offre :

$$\min w = 340y_1 + 2\,400y_2 + 560y_3.$$

Pour que l’entreprise accepte, l’offre doit lui rapporter au moins autant que ce qu’elle gagnerait en cultivant elle-même chaque fruit :

- fruit $A$ : $y_1 + 2y_2 + y_3 \ge 1\,100$ ;
- fruit $B$ : $y_1 + 3y_2 + 2y_3 \ge 1\,400$ ;
- fruit $C$ : $y_1 + y_2 + 3y_3 \ge 1\,500$ ;

avec $y_1, y_2, y_3 \ge 0$. On reconnaît exactement le **dual** du programme du producteur. À l’équilibre, l’accord se fait au prix optimal et les deux objectifs sont égaux : $z^* = w^*$.

:::eco Prix d’ombre (valorisation marginale des ressources)
Les variables duales optimales $y_i^*$ s’interprètent comme les **prix d’ombre** (ou prix implicites) des ressources : $y_i^*$ mesure l’augmentation marginale de la valeur optimale $Z^*$ lorsque le second membre $b_i$ de la contrainte $i$ augmente d’une unité. Une ressource dont la contrainte est saturée à l’optimum a en général un prix d’ombre strictement positif ; une ressource en surplus a un prix d’ombre nul.
:::

## Théorèmes de dualité — formulation précise

| Théorème | Hypothèses | Conclusion |
| --- | --- | --- |
| Dualité faible | $x$ réalisable pour (P), $y$ réalisable pour (D) | $c^T x \le b^T y$ |
| Dualité forte | (P) et (D) ont des solutions réalisables | Les deux ont un optimum fini et $Z^* = w^*$ |
| Non-bornitude | (P) a un objectif non borné | (D) n’a aucune solution réalisable |
| Cas dégénérés | (P) infaisable | (D) infaisable ou non borné |

**Conséquence pratique :** pour résoudre un primal difficile, on peut résoudre son dual (par exemple s’il a moins de contraintes) puis remonter à la solution du primal par les écarts complémentaires (chapitre 6).

## Du primal au dual : méthode en 4 étapes

:::methode Construire le dual
1. **Identifier le sens** du primal : MAX ou MIN.
2. **Créer une variable duale $y_i$** par contrainte primale, avec le signe donné par le tableau des règles générales.
3. **Créer une contrainte duale par variable primale $x_j$** : les coefficients sont la colonne $j$ de $A$, le second membre est $c_j$, le sens dépend du signe de $x_j$.
4. **Écrire l’objectif dual** : coefficients = seconds membres $b_i$, sens opposé à celui du primal.
:::
`,
  exercices: [
    {
      id: 'ch5-ex1',
      title: 'Dual d’un problème d’armement (TD4 · Exercice 1)',
      source: 'TD4 · Exercice 1',
      tags: ['Dual', 'Modélisation'],
      difficulty: 'Moyen',
      canvas: { tab: 'calculs', preset: 'td4-ex1-p1', sub: 'dual' },
      statement: String.raw`Un pays désire accroître son potentiel d’armement. Des marchands lui proposent trois lots d’armes différents ; il veut déterminer les fractions $x_1, x_2, x_3$ de chaque lot à acheter pour satisfaire ses besoins au moindre coût (en millions de dollars).

| Ressource / Besoin | Lot 1 | Lot 2 | Lot 3 | Besoin minimal |
| --- | --- | --- | --- | --- |
| Fusils | 500 | 300 | 800 | 100 000 |
| Grenades | 1 000 | 2 000 | 1 500 | 200 000 |
| Chars | 10 | 20 | 15 | 100 |
| Mitrailleuses | 100 | 80 | 150 | 400 |
| Bazookas | 80 | 120 | 200 | 400 |
| Coût d’achat (M USD) | 10 | 12 | 15 | — |

Les variables $x_1, x_2, x_3$ représentent les fractions de chaque lot achetées et sont non négatives.

1. Formuler le programme primal $(P_1)$.
2. Un fabricant produisant ces armes à la demande veut fixer ses prix de vente unitaires $y_1, \dots, y_5$ afin de concurrencer les marchands de lots tout en maximisant son revenu. Formuler son programme $(P_2)$, puis indiquer la nature de $(P_2)$ par rapport à $(P_1)$.`,
      solution: [
        {
          title: 'Primal (P1)',
          body: String.raw`On minimise le coût total d’achat :

$$\min z = 10x_1 + 12x_2 + 15x_3.$$

Chaque besoin minimal doit être couvert (contraintes $\ge$) :

$$500x_1 + 300x_2 + 800x_3 \ge 100\,000 \quad (\text{fusils})$$
$$1\,000x_1 + 2\,000x_2 + 1\,500x_3 \ge 200\,000 \quad (\text{grenades})$$
$$10x_1 + 20x_2 + 15x_3 \ge 100 \quad (\text{chars})$$
$$100x_1 + 80x_2 + 150x_3 \ge 400 \quad (\text{mitrailleuses})$$
$$80x_1 + 120x_2 + 200x_3 \ge 400 \quad (\text{bazookas})$$
$$x_1, x_2, x_3 \ge 0.$$`,
        },
        {
          title: 'Construction du dual (P2)',
          body: String.raw`Le primal est un MIN avec des contraintes $\ge$ et des variables $\ge 0$. Donc le dual est un MAX avec :

- une variable $y_i \ge 0$ par contrainte primale ($5$ variables) ;
- une contrainte $\le$ par variable primale ($3$ contraintes) ;
- les seconds membres du primal deviennent les coefficients de l’objectif ;
- les coûts du primal deviennent les seconds membres.

Objectif dual :

$$\max w = 100\,000y_1 + 200\,000y_2 + 100y_3 + 400y_4 + 400y_5.$$

Contraintes duales (colonnes du primal) :

$$500y_1 + 1\,000y_2 + 10y_3 + 100y_4 + 80y_5 \le 10$$
$$300y_1 + 2\,000y_2 + 20y_3 + 80y_4 + 120y_5 \le 12$$
$$800y_1 + 1\,500y_2 + 15y_3 + 150y_4 + 200y_5 \le 15$$
$$y_1, y_2, y_3, y_4, y_5 \ge 0.$$`,
        },
        {
          title: 'Interprétation économique',
          body: String.raw`$y_1, y_2, y_3, y_4, y_5$ sont les **prix de vente unitaires** fixés par le fabricant pour chaque type d’arme (fusil, grenade, char, mitrailleuse, bazooka) : $(P_2)$ est le programme du **fabricant** qui maximise son chiffre d’affaires total sur les besoins du pays, tout en restant compétitif face au prix de chacun des trois lots proposés par les marchands.

:::exam
$P_2$ est exactement le **dual** de $P_1$ : les dimensions sont transposées ($5$ variables duales pour $5$ contraintes primales, $3$ contraintes duales pour $3$ variables primales).
:::`,
        },
      ],
      answer: String.raw`$P_1$ : $\min 10x_1+12x_2+15x_3$ sous les $5$ contraintes $\ge$ ci-dessus et $x_i\ge 0$. $P_2$ : $\max 100000y_1+200000y_2+100y_3+400y_4+400y_5$ sous les $3$ contraintes $\le$ obtenues par transposition, $y_i\ge 0$.`,
    },
    {
      id: 'ch5-ex2',
      title: 'Dual, simplexe sur le dual et retour au primal (TD4 · Exercice 4)',
      source: 'TD4 · Exercice 4',
      tags: ['Dual', 'Simplexe', 'Écarts complémentaires'],
      difficulty: 'Difficile',
      canvas: { tab: 'calculs', preset: 'td4-ex4-dual' },
      statement: String.raw`On considère le programme linéaire :

$$\min z = x_1 + x_2$$
$$2x_1 + x_2 \ge 12$$
$$5x_1 + 8x_2 \ge 74$$
$$x_1 + 6x_2 \ge 24$$
$$x_1, x_2 \ge 0.$$

1. Écrire le programme dual correspondant.
2. Résoudre le dual par la méthode du simplexe.
3. En déduire la solution optimale du primal et les valeurs des variables d’écart.`,
      solution: [
        {
          title: 'Programme dual',
          body: String.raw`Le primal est un MIN avec $3$ contraintes $\ge$ et $2$ variables $\ge 0$. Le dual est donc un MAX avec $3$ variables $y_1, y_2, y_3 \ge 0$ et $2$ contraintes $\le$ :

$$\max w = 12y_1 + 74y_2 + 24y_3$$
$$2y_1 + 5y_2 + y_3 \le 1$$
$$y_1 + 8y_2 + 6y_3 \le 1$$
$$y_1, y_2, y_3 \ge 0.$$`,
        },
        {
          title: 'Simplexe appliqué au dual — forme standard et tableau initial',
          body: String.raw`On ajoute $e_1, e_2 \ge 0$ :

$$\max w = 12y_1 + 74y_2 + 24y_3 + 0e_1 + 0e_2$$
$$2y_1 + 5y_2 + y_3 + e_1 = 1$$
$$y_1 + 8y_2 + 6y_3 + e_2 = 1.$$

| Base | $y_1$ | $y_2$ | $y_3$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $2$ | $5$ | $1$ | $1$ | $0$ | $1$ |
| $e_2$ | $1$ | $8$ | $6$ | $0$ | $1$ | $1$ |
| $-w$ | $12$ | $74$ | $24$ | $0$ | $0$ | $0$ |`,
        },
        {
          title: 'Itération 1 — y2 entre, e2 sort',
          body: String.raw`Coefficient le plus positif : $74$ dans la colonne $y_2$. Rapports : $1/5 = 0{,}2$ pour $e_1$ et $1/8 = 0{,}125$ pour $e_2$. Le plus petit est $1/8$ : $e_2$ sort, pivot $= 8$.

| Base | $y_1$ | $y_2$ | $y_3$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $11/8$ | $0$ | $-11/4$ | $1$ | $-5/8$ | $3/8$ |
| $y_2$ | $1/8$ | $1$ | $3/4$ | $0$ | $1/8$ | $1/8$ |
| $-w$ | $11/4$ | $0$ | $-63/2$ | $0$ | $-37/4$ | $-37/4$ |`,
        },
        {
          title: 'Itération 2 — y1 entre, e1 sort',
          body: String.raw`Seul coefficient positif : $11/4$ dans la colonne $y_1$. Rapports : $(3/8)/(11/8) = 3/11$ pour $e_1$ ; $(1/8)/(1/8) = 1$ pour $y_2$. $e_1$ sort, pivot $= 11/8$.

| Base | $y_1$ | $y_2$ | $y_3$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $y_1$ | $1$ | $0$ | $-2$ | $8/11$ | $-5/11$ | $3/11$ |
| $y_2$ | $0$ | $1$ | $1$ | $-1/11$ | $2/11$ | $1/11$ |
| $-w$ | $0$ | $0$ | $-26$ | $-2$ | $-8$ | $-10$ |

Tous les coefficients de $-w$ sont négatifs ou nuls : l’optimum du dual est atteint. On lit :

$$y_1 = 3/11,\quad y_2 = 1/11,\quad y_3 = 0,\quad e_1 = e_2 = 0,\quad w^* = 10.$$`,
        },
        {
          title: 'Retour au primal par les écarts complémentaires',
          body: String.raw`Les écarts complémentaires imposent $x_i \cdot e_i = 0$ et $y_i \cdot s_i = 0$.

- $e_1 = e_2 = 0 \Rightarrow$ aucune information d’annulation sur $x_1, x_2$ (ils peuvent être positifs).
- $y_1 = 3/11 > 0 \Rightarrow s_1 = 0$ : la contrainte 1 du primal est saturée : $2x_1 + x_2 = 12$.
- $y_2 = 1/11 > 0 \Rightarrow s_2 = 0$ : la contrainte 2 est saturée : $5x_1 + 8x_2 = 74$.
- $y_3 = 0 \Rightarrow s_3 \ge 0$ : la contrainte 3 n’est pas nécessairement saturée.

On résout le système des deux premières équations :

$$2x_1 + x_2 = 12 \quad (1)$$
$$5x_1 + 8x_2 = 74 \quad (2)$$

De $(1)$, $x_2 = 12 - 2x_1$. En reportant dans $(2)$ : $5x_1 + 8(12 - 2x_1) = 74$, donc $5x_1 + 96 - 16x_1 = 74$, d’où $-11x_1 = -22$ et $x_1 = 2$. Alors $x_2 = 12 - 4 = 8$.

On calcule l’écart de la troisième contrainte : $s_3 = x_1 + 6x_2 - 24 = 2 + 48 - 24 = 26 \ge 0$.

**Solution optimale du primal :** $x_1^* = 2$, $x_2^* = 8$, $s_1 = s_2 = 0$, $s_3 = 26$, $Z^* = x_1 + x_2 = 10 = w^*$. La dualité forte est vérifiée.`,
        },
      ],
      answer: String.raw`Dual : $\max w = 12y_1+74y_2+24y_3$ sous $2y_1+5y_2+y_3\le 1$, $y_1+8y_2+6y_3\le 1$, $y\ge 0$. Optimum dual : $y^* = (3/11\,;\,1/11\,;\,0)$, $w^* = 10$. Primal : $x^* = (2\,;\,8)$, $s = (0,0,26)$, $Z^* = 10$.`,
    },
    {
      id: 'ch5-ex3',
      title: 'Dual d’un problème avec contraintes ≥ et variable x1 ≥ 3 (RO_05)',
      source: 'RO_05 · Exercice de dualité',
      tags: ['Dual', 'Écarts complémentaires'],
      difficulty: 'Moyen',
      statement: String.raw`On considère le programme linéaire :

$$\min z = 2x_1 + 3x_2$$
$$5x_1 + 10x_2 \ge 90$$
$$4x_1 + 3x_2 \ge 48$$
$$x_1 \ge 3$$
$$x_1, x_2 \ge 0.$$

1. Écrire le dual.
2. Sachant que la solution optimale du dual est $y_1 = 6/25$, $y_2 = 1/5$, $y_3 = 0$, avec $w^* = 31{,}2$, retrouver la solution optimale du primal par les écarts complémentaires.`,
      solution: [
        {
          title: 'Écriture du dual',
          body: String.raw`Le primal est un MIN avec trois contraintes $\ge$ et deux variables $\ge 0$. Le dual est un MAX avec trois variables $y_1, y_2, y_3 \ge 0$ et deux contraintes $\le$ :

$$\max w = 90y_1 + 48y_2 + 3y_3$$
$$5y_1 + 4y_2 + y_3 \le 2$$
$$10y_1 + 3y_2 \le 3$$
$$y_1, y_2, y_3 \ge 0.$$

La troisième contrainte primale $x_1 \ge 3$ a pour second membre $3$, qui devient le coefficient de $y_3$ dans l’objectif dual ; ses coefficients $(1,0)$ deviennent la colonne de $y_3$ dans les contraintes duales.`,
        },
        {
          title: 'Vérifier la solution duale donnée',
          body: String.raw`$y_1 = 6/25 = 0{,}24$, $y_2 = 1/5 = 0{,}2$, $y_3 = 0$ :

- $5(6/25) + 4(1/5) + 0 = 30/25 + 20/25 = 50/25 = 2$ (saturée) ;
- $10(6/25) + 3(1/5) = 60/25 + 3/5 = 2{,}4 + 0{,}6 = 3$ (saturée) ;
- $w = 90(6/25) + 48(1/5) + 0 = 540/25 + 48/5 = 21{,}6 + 9{,}6 = 31{,}2$.

Les deux contraintes duales sont saturées et $y_1, y_2 > 0$, $y_3 = 0$.`,
        },
        {
          title: 'Appliquer les écarts complémentaires',
          body: String.raw`$y_1 > 0 \Rightarrow s_1 = 0$ et $y_2 > 0 \Rightarrow s_2 = 0$ ; $y_3 = 0 \Rightarrow s_3 \ge 0$. Côté dual, comme les deux contraintes sont saturées, $e_1 = e_2 = 0$ et ne donnent aucune annulation sur $x_1, x_2$. Donc $x_1, x_2$ peuvent être strictement positifs et les deux premières contraintes primales sont saturées :

$$5x_1 + 10x_2 = 90 \quad (1)$$
$$4x_1 + 3x_2 = 48 \quad (2)$$

De $(1)$ : $x_1 + 2x_2 = 18$, d’où $x_1 = 18 - 2x_2$. En reportant dans $(2)$ : $4(18 - 2x_2) + 3x_2 = 48$, donc $72 - 8x_2 + 3x_2 = 48$, d’où $-5x_2 = -24$ et $x_2 = 24/5 = 4{,}8$. Alors $x_1 = 18 - 2(24/5) = 18 - 48/5 = (90 - 48)/5 = 42/5 = 8{,}4$.

On vérifie la troisième contrainte : $s_3 = x_1 - 3 = 42/5 - 3 = 27/5 \ge 0$.

**Solution optimale :** $x_1^* = 42/5$, $x_2^* = 24/5$, $s_1 = s_2 = 0$, $s_3 = 27/5$, et $Z^* = 2(42/5) + 3(24/5) = (84 + 72)/5 = 156/5 = 31{,}2 = w^*$.`,
        },
      ],
      answer: String.raw`Dual : $\max w=90y_1+48y_2+3y_3$ sous $5y_1+4y_2+y_3\le 2$, $10y_1+3y_2\le 3$, $y\ge 0$. Primal : $x_1^*=42/5$, $x_2^*=24/5$, $s_3=27/5$, $Z^*=156/5=31{,}2$.`,
    },
  ],
};
