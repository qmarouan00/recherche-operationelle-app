export default {
  id: 'ch6',
  number: 6,
  pillarId: 'p3',
  title: 'Théorème des écarts complémentaires',
  subtitle: 'Relier les solutions optimales du primal et du dual',
  duration: '45 min',
  source: 'RO_05 · TD4 (exercices 2 et 3)',
  description:
    'Énoncer et appliquer les conditions d’écarts complémentaires pour vérifier qu’un couple primal-dual est optimal ou pour reconstruire la solution primale à partir de la solution duale.',
  noteTemplate: String.raw`# Fiche de synthèse — Écarts complémentaires

## 1. Théorème
Si $x$ est réalisable pour le primal et $y$ pour le dual, alors $x$ et $y$ sont optimaux **si et seulement si** :
$$s_i \cdot y_i = 0 \quad \forall i, \qquad e_j \cdot x_j = 0 \quad \forall j.$$
- $s_i$ : écart de la contrainte primale $i$ (variable d'écart).
- $e_j$ : écart de la contrainte duale $j$.

## 2. Lecture pratique
| Observation | Conséquence |
| --- | --- |
| $y_i > 0$ | Contrainte primale $i$ saturée : $s_i = 0$ |
| $s_i > 0$ | Variable duale $y_i = 0$ |
| $x_j > 0$ | Contrainte duale $j$ saturée : $e_j = 0$ |
| $e_j > 0$ | Variable primale $x_j = 0$ |

## 3. Écart de dualité
- Primal MAX ($\le$), dual MIN ($\ge$) : $w - z = \sum_i s_i y_i + \sum_j e_j x_j \ge 0$.
- Primal MIN ($\ge$), dual MAX ($\le$) : $z - w = \sum_i s_i y_i + \sum_j e_j x_j \ge 0$.
À l'optimum, l'écart est nul et chaque terme (positif) est nul.

## 4. Démarche de mon exercice
1. Vérifier la réalisabilité de $x$ (calculer les $s_i$).
2. Déduire les $y_i$ nuls des $s_i > 0$, puis $e_j = 0$ des $x_j > 0$.
3. Résoudre le système dual restant.
4. Vérifier $y \ge 0$, les contraintes duales et $z = w$.
`,
  essentiel: String.raw`## Position du problème

Le chapitre 5 a montré que, si $x$ est réalisable pour le primal (max) et $y$ réalisable pour le dual (min), alors $Z(x) \le w(y)$. À l’optimum, il y a égalité $Z^* = w^*$. Le théorème des écarts complémentaires précise **quand** cette égalité est atteinte : il donne une condition nécessaire et suffisante d’optimalité portant sur les variables et les variables d’écart.

## Notations

On considère le primal (MAX, contraintes $\le$) et son dual (MIN, contraintes $\ge$).

- $x = (x_1,\dots,x_n)$ : variables primales ; $s = (s_1,\dots,s_m)$ : variables d’écart primales, avec $s_i = b_i - (Ax)_i \ge 0$.
- $y = (y_1,\dots,y_m)$ : variables duales ; $e = (e_1,\dots,e_n)$ : variables d’écart duales, avec $e_j = (A^T y)_j - c_j \ge 0$.

Écritures avec les variables d’écart :

$$Ax + s = b, \qquad x, s \ge 0$$
$$A^T y - e = c, \qquad y, e \ge 0.$$

:::def Théorème des écarts complémentaires
Soit $x$ une solution réalisable du primal et $y$ une solution réalisable du dual. Alors $x$ et $y$ sont des solutions optimales (l’une du primal, l’autre du dual) **si et seulement si** :

$$s_i \, y_i = 0 \quad \text{pour tout } i = 1,\dots,m$$
$$e_j \, x_j = 0 \quad \text{pour tout } j = 1,\dots,n.$$
:::

Comme $s_i \ge 0$, $y_i \ge 0$, $e_j \ge 0$ et $x_j \ge 0$, chaque produit est positif ou nul. La condition signifie donc que, pour chaque indice, **l’un au moins des deux facteurs est nul** :

| Si… | alors… |
| --- | --- |
| $y_i > 0$ | la contrainte primale $i$ est saturée : $s_i = 0$ |
| $s_i > 0$ | la variable duale $y_i = 0$ |
| $x_j > 0$ | la contrainte duale $j$ est saturée : $e_j = 0$ |
| $e_j > 0$ | la variable primale $x_j = 0$ |

## Démonstration de l’écart de dualité

Pour un primal MAX et son dual MIN :

$$w - z = b^T y - c^T x.$$

Or $s = b - Ax$, donc $b = Ax + s$, et $c = A^T y - e$. En remplaçant :

$$w - z = (Ax + s)^T y - (A^T y - e)^T x = x^T A^T y + s^T y - x^T A^T y + e^T x = s^T y + e^T x.$$

Ainsi :

$$w - z = \sum_{i=1}^{m} s_i y_i + \sum_{j=1}^{n} e_j x_j \ge 0.$$

Chaque terme est positif ou nul. Donc $w = z$ (optimalité) si et seulement si **chaque terme est nul**, c’est-à-dire $s_i y_i = 0$ pour tout $i$ et $e_j x_j = 0$ pour tout $j$.

:::note Cas d’un primal MIN
Si le primal est un MIN avec des contraintes $\ge$ et le dual un MAX avec des contraintes $\le$, les écarts se définissent par $s = Ax - b \ge 0$ et $e = c - A^T y \ge 0$. On obtient cette fois :

$$z - w = \sum_i s_i y_i + \sum_j e_j x_j \ge 0,$$

et la condition d’optimalité reste exactement $s_i y_i = 0$ et $e_j x_j = 0$. L’écart de dualité est toujours positif, mais son signe s’écrit $z - w$ au lieu de $w - z$.
:::

:::exam À retenir pour l’examen
Le théorème est une **équivalence** : si vous exposez un couple $(x,y)$ réalisable qui vérifie tous les produits nuls, vous avez prouvé qu’il est optimal sans faire de simplexe. Inversement, si un produit est strictement positif, le couple ne peut pas être optimal.
:::

## Utilité pratique

1. **Vérifier** qu’un couple $(x,y)$ donné est optimal : calculer $s$, $e$, puis tous les produits $s_i y_i$ et $e_j x_j$.
2. **Reconstruire** la solution primale à partir de la solution duale (ou l’inverse) : les variables duales positives imposent des contraintes primales saturées ; les variables primales positives imposent des contraintes duales saturées. On résout ensuite le système d’équations obtenu.
3. **Détecter** qu’une solution réalisable n’est pas optimale : on exhibe un produit strictement positif.

## Stratégie de résolution d’un exercice type

:::methode Vérifier ou trouver l’optimum par les écarts complémentaires
1. Écrire le primal et son dual.
2. Pour le point $x$ proposé : calculer les écarts $s_i$ et vérifier $s_i \ge 0$ (réalisabilité). Calculer $z = c^T x$.
3. Déduire des $s_i > 0$ les variables $y_i = 0$ ; des $s_i = 0$ les variables $y_i$ éventuellement positives.
4. Si $x_j > 0$, imposer $e_j = 0$ (contrainte duale saturée). Écrire les équations correspondantes et résoudre pour les $y_i$ restants.
5. Vérifier $y \ge 0$, les contraintes duales ($e \ge 0$) et $w = z$. Conclure : optimal ou non.
:::

:::piege Pièges classiques
- Confondre $s_i y_i = 0$ (écart primal × variable duale) et $e_j x_j = 0$ (écart dual × variable primale).
- Oublier de vérifier la **réalisabilité** avant d’utiliser le théorème : un point non réalisable ne peut pas être optimal même si certains produits sont nuls.
- Conclure « optimal » alors que $w \ne z$ : si un produit est strictement positif, l’écart $w-z$ l’est aussi.
- Pour un primal MIN, appliquer la formule $w - z$ du primal MAX : c’est $z - w \ge 0$ qu’il faut écrire.
:::
`,
  details: String.raw`## Exemple complet du cours (RO_05)

Primal :

$$\max z = 60x_1 + 30x_2 + 20x_3$$
$$8x_1 + 6x_2 + x_3 \le 48$$
$$4x_1 + 2x_2 + 1{,}5x_3 \le 20$$
$$2x_1 + 1{,}5x_2 + 0{,}5x_3 \le 8$$
$$x_1, x_2, x_3 \ge 0.$$

Dual :

$$\min w = 48y_1 + 20y_2 + 8y_3$$
$$8y_1 + 4y_2 + 2y_3 \ge 60$$
$$6y_1 + 2y_2 + 1{,}5y_3 \ge 30$$
$$y_1 + 1{,}5y_2 + 0{,}5y_3 \ge 20$$
$$y_1, y_2, y_3 \ge 0.$$

:::note Coquille dans les diapositives
Dans la diapositive « Théorème des écarts complémentaires : exemple » et dans la résolution, le second membre de la troisième contrainte primale est parfois imprimé $48$ au lieu de $8$. Le dual correspondant utilise bien $8y_3$, et toute la résolution est cohérente avec $b_3 = 8$. C’est la valeur retenue ici.
:::

### Vérification du couple optimal

Solution primale annoncée : $x = (2\,;\,0\,;\,8)$ ; solution duale : $y = (0\,;\,10\,;\,10)$.

**Écarts primaux :**

$$s_1 = 48 - (8 \times 2 + 6 \times 0 + 1 \times 8) = 48 - 24 = 24$$
$$s_2 = 20 - (4 \times 2 + 2 \times 0 + 1{,}5 \times 8) = 20 - 20 = 0$$
$$s_3 = 8 - (2 \times 2 + 1{,}5 \times 0 + 0{,}5 \times 8) = 8 - 8 = 0$$

**Écarts duaux :**

$$e_1 = (8 \times 0 + 4 \times 10 + 2 \times 10) - 60 = 60 - 60 = 0$$
$$e_2 = (6 \times 0 + 2 \times 10 + 1{,}5 \times 10) - 30 = 35 - 30 = 5$$
$$e_3 = (1 \times 0 + 1{,}5 \times 10 + 0{,}5 \times 10) - 20 = 20 - 20 = 0$$

**Produits :**

| Indice | $s_i$ | $y_i$ | $s_i y_i$ |
| --- | --- | --- | --- |
| 1 | 24 | 0 | 0 |
| 2 | 0 | 10 | 0 |
| 3 | 0 | 10 | 0 |

| Indice | $e_j$ | $x_j$ | $e_j x_j$ |
| --- | --- | --- | --- |
| 1 | 0 | 2 | 0 |
| 2 | 5 | 0 | 0 |
| 3 | 0 | 8 | 0 |

Tous les produits sont nuls. Les deux solutions sont réalisables et :

$$z = 60(2) + 30(0) + 20(8) = 120 + 160 = 280, \qquad w = 48(0) + 20(10) + 8(10) = 280.$$

Donc $x^* = (2,0,8)$ et $y^* = (0,10,10)$ sont optimales, avec $z^* = w^* = 280$.

### Retrouver le primal à partir du dual

Supposons connue seulement la solution duale $y = (0,10,10)$, et cherchons $x$.

- $y_1 = 0 \Rightarrow s_1$ peut être $\ge 0$ ; $y_2 = 10 > 0 \Rightarrow s_2 = 0$ ; $y_3 = 10 > 0 \Rightarrow s_3 = 0$.
- $e_1 = 0 \Rightarrow x_1$ peut être $\ge 0$ ; $e_2 = 5 > 0 \Rightarrow x_2 = 0$ ; $e_3 = 0 \Rightarrow x_3$ peut être $\ge 0$.

Le primal devient donc le système :

$$8x_1 + x_3 + s_1 = 48$$
$$4x_1 + 1{,}5x_3 = 20$$
$$2x_1 + 0{,}5x_3 = 8$$

De la troisième équation : $x_3 = 16 - 4x_1$. En reportant dans la deuxième : $4x_1 + 1{,}5(16 - 4x_1) = 20$, soit $4x_1 + 24 - 6x_1 = 20$, d’où $x_1 = 2$ et $x_3 = 8$. Enfin $s_1 = 48 - 8(2) - 8 = 24$. On retrouve bien $x = (2,0,8)$, $s = (24,0,0)$ et $z = 280$.

## Méthode : vérifier qu’un point est optimal

| Étape | Calcul | Si le résultat est… |
| --- | --- | --- |
| 1 | $s_i = b_i - (Ax)_i$ (MAX) ou $(Ax)_i - b_i$ (MIN) | $s_i < 0$ : $x$ non réalisable |
| 2 | $z = c^T x$ | — |
| 3 | $s_i y_i$ et $e_j x_j$ | un produit $> 0$ : pas optimal |
| 4 | $w = b^T y$ et $w - z$ (ou $z - w$ pour MIN) | $w \ne z$ : pas optimal |
| 5 | $y \ge 0$, $e \ge 0$ | sinon $y$ non réalisable |

:::eco Lien avec les prix d’ombre
Les conditions $s_i y_i = 0$ ont une lecture économique : si une ressource est **en surplus** à l’optimum ($s_i > 0$), son prix d’ombre est nul ($y_i = 0$) — une unité supplémentaire de cette ressource n’apporterait aucun gain. Si son prix d’ombre est strictement positif, c’est que la ressource est **entièrement utilisée** ($s_i = 0$).
:::

## Cas d’un primal MIN

Pour un primal de minimisation avec contraintes $\ge$ (comme dans les exercices TD4 2 et 3), les formules deviennent :

- écart primal : $s_i = (Ax)_i - b_i \ge 0$ ;
- écart dual : $e_j = c_j - (A^T y)_j \ge 0$ ;
- théorème : $s_i y_i = 0$ et $e_j x_j = 0$ ;
- écart : $z - w = \sum_i s_i y_i + \sum_j e_j x_j \ge 0$.

En pratique, la lecture reste la même : **variable duale positive ⇒ contrainte primale saturée** ; **variable primale positive ⇒ contrainte duale saturée**.
`,
  exercices: [
    {
      id: 'ch6-ex1',
      title: 'Retrouver le dual optimal par les écarts complémentaires (TD4 · Exercice 2)',
      source: 'TD4 · Exercice 2',
      tags: ['Écarts complémentaires', 'Dual'],
      difficulty: 'Moyen',
      canvas: { tab: 'calculs', preset: 'td4-ex2', sub: 'ecarts' },
      statement: String.raw`On considère le programme linéaire :

$$(P) \quad \min z = 2x_1 + 3x_2$$
$$4x_1 + x_2 \ge 5 \qquad (1)$$
$$3x_1 + 2x_2 \ge 6 \qquad (2)$$
$$x_1 + 2x_2 \ge 3 \qquad (3)$$
$$x_1, x_2 \ge 0.$$

La solution optimale de $(P)$ est $x_1 = 3/2$, $x_2 = 3/4$, et $z = 21/4$.

1. Écrire le dual $(D)$ de $(P)$.
2. Retrouver la solution optimale du dual à l’aide du théorème des écarts complémentaires.`,
      solution: [
        {
          title: 'Écriture du dual',
          body: String.raw`$(P)$ est un MIN avec trois contraintes $\ge$ et deux variables $\ge 0$ (les coefficients de la troisième contrainte sont $1$ et $2$ dans l’énoncé corrigé). Le dual est donc :

$$(D) \quad \max w = 5y_1 + 6y_2 + 3y_3$$
$$4y_1 + 3y_2 + y_3 \le 2$$
$$y_1 + 2y_2 + 2y_3 \le 3$$
$$y_1, y_2, y_3 \ge 0.$$`,
        },
        {
          title: 'Écarts primaux de la solution donnée',
          body: String.raw`Pour $(P)$ de type MIN avec contraintes $\ge$, les écarts sont $s_i = (Ax)_i - b_i$ :

$$s_1 = 4 \times \frac{3}{2} + \frac{3}{4} - 5 = 6 + \frac{3}{4} - 5 = \frac{7}{4} > 0$$
$$s_2 = 3 \times \frac{3}{2} + 2 \times \frac{3}{4} - 6 = \frac{9}{2} + \frac{3}{2} - 6 = 0$$
$$s_3 = \frac{3}{2} + 2 \times \frac{3}{4} - 3 = \frac{3}{2} + \frac{3}{2} - 3 = 0.$$

Comme $s_1 > 0$, les écarts complémentaires imposent $y_1 = 0$. Comme $s_2 = s_3 = 0$, les variables $y_2$ et $y_3$ peuvent être positives.`,
        },
        {
          title: 'Écarts duaux imposés par x > 0',
          body: String.raw`Les deux variables primales sont strictement positives : $x_1 = 3/2 > 0$ et $x_2 = 3/4 > 0$. Donc les deux contraintes duales sont saturées :

$$e_1 = 0 \Rightarrow 4y_1 + 3y_2 + y_3 = 2$$
$$e_2 = 0 \Rightarrow y_1 + 2y_2 + 2y_3 = 3.$$

Avec $y_1 = 0$, on obtient le système :

$$3y_2 + y_3 = 2$$
$$2y_2 + 2y_3 = 3.$$

En multipliant la première par $2$ : $6y_2 + 2y_3 = 4$. En retranchant la seconde : $4y_2 = 1$, donc $y_2 = 1/4$. Puis $3(1/4) + y_3 = 2$ donne $y_3 = 2 - 3/4 = 5/4$.`,
        },
        {
          title: 'Vérification et conclusion',
          body: String.raw`$y = (0\,;\,1/4\,;\,5/4)$ est bien non négatif. Les contraintes duales sont saturées par construction ($e_1 = e_2 = 0$). Calculons les objectifs :

$$w = 5(0) + 6\left(\frac{1}{4}\right) + 3\left(\frac{5}{4}\right) = \frac{6}{4} + \frac{15}{4} = \frac{21}{4} = z.$$

Tous les produits $s_i y_i$ et $e_j x_j$ sont nuls et $w = z = 21/4$ : le couple est optimal. La solution optimale du dual est donc :

$$y_1^* = 0,\quad y_2^* = \frac{1}{4},\quad y_3^* = \frac{5}{4},\quad w^* = \frac{21}{4}.$$`,
        },
      ],
      answer: String.raw`$(D)$ : $\max w = 5y_1+6y_2+3y_3$ sous $4y_1+3y_2+y_3\le 2$, $y_1+2y_2+2y_3\le 3$, $y\ge 0$. Optimum : $y^* = (0\,;\,1/4\,;\,5/4)$, $w^* = 21/4 = z^*$.`,
    },
    {
      id: 'ch6-ex2',
      title: 'Un point réalisable est-il optimal ? (TD4 · Exercice 3)',
      source: 'TD4 · Exercice 3',
      tags: ['Écarts complémentaires', 'Optimalité'],
      difficulty: 'Difficile',
      canvas: { tab: 'calculs', preset: 'td4-ex3-opt', sub: 'ecarts' },
      statement: String.raw`Soit le programme linéaire :

$$(P) \quad \min z = 2x_1 + 3x_2$$
$$2x_1 + x_2 \ge 3 \qquad (1)$$
$$2x_1 - x_2 \ge 5 \qquad (2)$$
$$x_1 + 4x_2 \ge 6 \qquad (3)$$
$$x_1, x_2 \ge 0.$$

En utilisant le théorème des écarts complémentaires, répondre aux deux questions :

1. La solution $\tilde{x}_1 = 3$, $\tilde{x}_2 = 1$ est-elle réalisable ? optimale ?
2. La solution $\hat{x}_1 = 26/9$, $\hat{x}_2 = 7/9$ est-elle réalisable ? optimale ?`,
      solution: [
        {
          title: 'Dual du problème',
          body: String.raw`$(P)$ est un MIN à trois contraintes $\ge$ et deux variables $\ge 0$. Son dual est :

$$(D) \quad \max w = 3y_1 + 5y_2 + 6y_3$$
$$2y_1 + 2y_2 + y_3 \le 2 \qquad (e_1)$$
$$y_1 - y_2 + 4y_3 \le 3 \qquad (e_2)$$
$$y_1, y_2, y_3 \ge 0.$$`,
        },
        {
          title: 'Question 1 — réalisabilité de x̃ = (3 ; 1)',
          body: String.raw`Calculons les écarts primaux $s_i = (Ax)_i - b_i$ :

$$s_1 = 2(3) + 1 - 3 = 6 + 1 - 3 = 4 \ge 0$$
$$s_2 = 2(3) - 1 - 5 = 6 - 1 - 5 = 0 \ge 0$$
$$s_3 = 3 + 4(1) - 6 = 7 - 6 = 1 \ge 0.$$

Tous les écarts sont positifs ou nuls et $x_1, x_2 \ge 0$ : le point $\tilde{x} = (3\,;\,1)$ est **réalisable**. Sa valeur objectif est $z = 2(3) + 3(1) = 9$.`,
        },
        {
          title: 'Question 1 — optimalité ?',
          body: String.raw`Utilisons les conditions d’écarts complémentaires.

- $s_1 = 4 > 0 \Rightarrow y_1 = 0$.
- $s_3 = 1 > 0 \Rightarrow y_3 = 0$.
- $s_2 = 0$ : $y_2$ peut être positif.
- $x_1 = 3 > 0$ et $x_2 = 1 > 0 \Rightarrow$ les deux contraintes duales sont saturées : $e_1 = e_2 = 0$.

Avec $y_1 = y_3 = 0$, la première contrainte duale saturée donne $2(0) + 2y_2 + 0 = 2$, donc $y_2 = 1$. La seconde donne $0 - y_2 + 4(0) = 3$, donc $y_2 = -3$. **Contradiction** : $y_2$ ne peut pas valoir simultanément $1$ et $-3$ (et $-3$ est de plus interdit car $y_2 \ge 0$).

Il n’existe donc aucun $y$ réalisable vérifiant les conditions d’écarts complémentaires pour $\tilde{x}$ : **le point $(3\,;\,1)$ n’est pas optimal**.`,
        },
        {
          title: 'Question 2 — réalisabilité de x̂ = (26/9 ; 7/9)',
          body: String.raw`$$s_1 = 2\left(\frac{26}{9}\right) + \frac{7}{9} - 3 = \frac{52 + 7 - 27}{9} = \frac{32}{9} \ge 0$$
$$s_2 = 2\left(\frac{26}{9}\right) - \frac{7}{9} - 5 = \frac{52 - 7 - 45}{9} = 0 \ge 0$$
$$s_3 = \frac{26}{9} + 4\left(\frac{7}{9}\right) - 6 = \frac{26 + 28 - 54}{9} = 0 \ge 0.$$

Le point $\hat{x} = (26/9\,;\,7/9)$ est **réalisable**, avec :

$$z = 2\left(\frac{26}{9}\right) + 3\left(\frac{7}{9}\right) = \frac{52 + 21}{9} = \frac{73}{9}.$$`,
        },
        {
          title: 'Question 2 — optimalité ?',
          body: String.raw`- $s_1 = 32/9 > 0 \Rightarrow y_1 = 0$.
- $s_2 = s_3 = 0$ : $y_2, y_3 \ge 0$ peuvent être positifs.
- $x_1 > 0$ et $x_2 > 0 \Rightarrow e_1 = e_2 = 0$ : les deux contraintes duales sont saturées.

Avec $y_1 = 0$, le système dual est :

$$2y_2 + y_3 = 2$$
$$-y_2 + 4y_3 = 3.$$

De la première équation, $y_3 = 2 - 2y_2$. En reportant dans la seconde : $-y_2 + 4(2 - 2y_2) = 3$, soit $-y_2 + 8 - 8y_2 = 3$, d’où $-9y_2 = -5$ et $y_2 = 5/9$. Alors $y_3 = 2 - 10/9 = 8/9$.

On vérifie $y_2, y_3 \ge 0$ et :

$$w = 3(0) + 5\left(\frac{5}{9}\right) + 6\left(\frac{8}{9}\right) = \frac{25 + 48}{9} = \frac{73}{9} = z.$$

Tous les produits d’écarts complémentaires sont nuls, donc $\hat{x} = (26/9\,;\,7/9)$ est **optimale**, avec $Z_{\min} = 73/9$.`,
        },
      ],
      answer: String.raw`1. $\tilde{x}=(3\,;\,1)$ est réalisable ($s=(4,0,1)$) mais **pas optimale** : les écarts complémentaires imposent $y_2=1$ et $y_2=-3$, contradiction. 2. $\hat{x}=(26/9\,;\,7/9)$ est réalisable ($s=(32/9,0,0)$) et **optimale** : $y=(0\,;\,5/9\,;\,8/9)$, $z=w=73/9$.`,
    },
  ],
};
