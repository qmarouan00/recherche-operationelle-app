export default {
  id: 'ch4',
  number: 4,
  pillarId: 'p2',
  title: 'Algorithme du simplexe et méthode du Grand M',
  subtitle: 'Pivoter de sommet en sommet jusqu’à l’optimalité',
  duration: '70 min',
  source: 'RO_04 · TD3',
  description:
    'Construire et lire un tableau du simplexe, appliquer les critères de Dantzig, pivoter, traiter les variables artificielles par la méthode du Grand M et interpréter les cinq cas de figure.',
  noteTemplate: String.raw`# Fiche de synthèse — Simplexe et Grand M

## 1. Tableau du simplexe
- Colonnes : variables (x, e, V) + colonne second membre C.
- Lignes : une par variable de base, puis ligne $-Z$ (coefficients de la fonction objectif).
- À l'optimum : tous les coefficients de la ligne $-Z$ sont $\le 0$ et $Z = -C_{-Z}$.

## 2. Une itération
1. **Entrante** : plus grand coefficient positif de la ligne $-Z$ (Dantzig).
2. **Sortante** : plus petit rapport $C_i / a_{ij} > 0$ (Dantzig).
3. **Pivot** : intersection de la colonne entrante et de la ligne sortante.
4. Normaliser la ligne du pivot (pivot = 1), annuler les autres coefficients de la colonne.
5. Recalculer la ligne $-Z$ et répéter.

## 3. Grand M
- Contrainte $\ge$ : $-e_i + V_i$, contrainte $=$ : $+V_i$.
- Objectif : $\max \dots - M\sum V_i$ (ou $\min \dots + M\sum V_i$).
- Faire sortir $V$ de la ligne $-Z$ en ajoutant $M \times$ (ligne de $V$).
- Fin : si $V = 0$ partout, la solution est réalisable ; si une $V > 0$ reste en base, le problème est infaisable.

## 4. Les 5 cas
1. Optimum unique.
2. Infinité de solutions optimales (variable hors base de coût réduit nul).
3. Infaisable ($V > 0$).
4. Non borné (colonne entrante sans coefficient positif).
5. Dégénéré (variable de base nulle, sauts de $Z$ nuls possibles).
`,
  essentiel: String.raw`## Idée de l’algorithme du simplexe

Après mise sous forme standard, les solutions de base réalisables correspondent aux sommets du domaine réalisable. Le simplexe part d’une SBR initiale (souvent l’origine, avec les variables d’écart en base), puis se déplace de sommet adjacent en sommet adjacent en augmentant $Z$ à chaque itération, jusqu’à ce qu’aucune amélioration ne soit plus possible.

:::def Tableau du simplexe
Un tableau du simplexe regroupe le système $Ax = b$ et la ligne de la fonction objectif. Pour chaque variable de base, on lit sa valeur dans la colonne « second membre » $C$. La dernière ligne, notée $-Z$, contient les coefficients des variables dans l’équation :

$$-Z + c_1x_1 + c_2x_2 + \dots = 0.$$
:::

Forme typique d’un tableau (ici avec $2$ variables de décision et $2$ variables d’écart) :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- |
| $e_1$ | $a_{11}$ | $a_{12}$ | $1$ | $0$ | $b_1$ |
| $e_2$ | $a_{21}$ | $a_{22}$ | $0$ | $1$ | $b_2$ |
| $-Z$ | $c_1$ | $c_2$ | $0$ | $0$ | $0$ |

- La colonne « Base » indique les variables de base (elles forment une matrice identité dans les colonnes correspondantes).
- La colonne $C$ contient les valeurs des variables de base et, sur la ligne $-Z$, la valeur de $-Z$.
- Les variables hors base sont nulles.

## Les deux critères de Dantzig

:::methode Une itération du simplexe
1. **Critère d’entrée (optimalité)** : regarder les coefficients de la ligne $-Z$. S’il existe un coefficient **strictement positif**, la solution peut être améliorée : on choisit comme variable entrante celle qui a le plus grand coefficient positif (règle de Dantzig). S’il n’y en a aucun (tous $\le 0$), la solution est optimale.
2. **Critère de sortie (rapport minimal)** : pour la colonne entrante $j$, calculer les rapports $C_i / a_{ij}$ pour toutes les lignes où $a_{ij} > 0$ uniquement. On choisit la variable sortante correspondant au plus petit rapport (Dantzig). S’il n’existe aucun $a_{ij} > 0$ dans la colonne, le problème est non borné.
3. **Pivotage** : le pivot est le coefficient $a_{ij}$ à l’intersection. On divise la ligne du pivot par le pivot pour le rendre égal à $1$, puis on annule tous les autres coefficients de la colonne entrante (y compris dans la ligne $-Z$) par combinaisons linéaires.
4. **Nouveau tableau** : la variable entrante remplace la variable sortante dans la base. On recommence à l’étape 1.
:::

:::exam À retenir pour l’examen
- Les rapports ne se calculent que sur les coefficients **strictement positifs** de la colonne entrante ; un coefficient négatif ou nul donne un rapport non pertinent (noté « — »).
- La ligne $-Z$ donne $Z = -(\text{colonne } C)$ : si la case vaut $-15$, alors $Z = 15$.
- À l’optimum, toutes les variables de base se lisent dans la colonne $C$ ; les variables hors base valent $0$.
:::

## Variables artificielles et méthode du Grand M

Lorsqu’une contrainte est de type $\ge$ ou $=$, les variables d’écart ne fournissent pas de base initiale réalisable : pour $\ge$, l’écart a un coefficient $-1$ et sa valeur serait négative ; pour $=$, il n’y a pas d’écart. On ajoute alors une **variable artificielle** $V_i \ge 0$ dans chaque telle contrainte, avec un coefficient $+1$, pour fabriquer une base initiale artificielle.

:::def Méthode du Grand M
On pénalise chaque variable artificielle dans la fonction objectif avec un coefficient $-M$ (pour une maximisation), où $M$ est un nombre positif choisi « très grand » devant toutes les données du problème. Comme on maximise, l’algorithme cherche à sortir les variables artificielles de la base :

- si à l’optimum **toutes les variables artificielles sont nulles**, la solution est réalisable pour le problème d’origine et optimale ;
- si **au moins une variable artificielle reste strictement positive** en base, le problème d’origine est **infaisable**.
:::

### Mise en place pratique

1. Ajouter les variables artificielles dans les contraintes $\ge$ et $=$.
2. Écrire la ligne $-Z$ avec les coefficients d’origine pour $x_j$, $0$ pour les écarts, et $-M$ pour chaque $V_i$.
3. Comme $V_i$ est basique, son coefficient dans la ligne $-Z$ doit être nul : ajouter $M$ fois la ligne du tableau où $V_i$ est basique à la ligne $-Z$.
4. Appliquer le simplexe normalement, en gardant $M$ comme un très grand nombre symbolique (on compare d’abord les coefficients de $M$, puis les constantes).

| Contrainte d’origine | Forme standard « simplexe » |
| --- | --- |
| $a_1x_1 + a_2x_2 \le b$ | $a_1x_1 + a_2x_2 + e_1 = b$ (base $e_1$) |
| $a_1x_1 + a_2x_2 \ge b$ | $a_1x_1 + a_2x_2 - e_1 + V_1 = b$ (base $V_1$) |
| $a_1x_1 + a_2x_2 = b$ | $a_1x_1 + a_2x_2 + V_1 = b$ (base $V_1$) |

:::piege Piège classique
Ne jamais oublier l’étape « annuler le coefficient de $V$ dans la ligne $-Z$ ». Si la ligne $-Z$ contient encore $-M$ sous une variable artificielle basique, les critères de Dantzig ne s’appliquent pas correctement.
:::

## Les cinq cas de figure à l’optimum

| Cas | Signe dans le tableau final | Conclusion |
| --- | --- | --- |
| 1. Solution optimale unique | Tous les coefficients $-Z$ sont $< 0$ pour les variables hors base (hors artificielles) | Solution unique |
| 2. Infinité de solutions optimales | Tous les coefficients $-Z$ $\le 0$, mais au moins une variable hors base a un coefficient nul | Une infinité de solutions optimales |
| 3. Solution infaisable | Une variable artificielle reste en base avec une valeur $> 0$ | Aucune solution réalisable |
| 4. Solution non bornée | Variable entrante dont tous les coefficients de sa colonne sont $\le 0$ | $Z$ non borné |
| 5. Cas dégénéré | Une variable de base vaut $0$ (second membre nul) | Itération dégénérée, $Z$ peut stagner |
`,
  details: String.raw`## Exemple guidé — Simplexe sans variable artificielle (RO_04)

Résoudre :

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 9,\quad x_1 + 2x_2 \le 9,\quad x_1, x_2 \ge 0.$$

### Forme standard

$$\max Z = 3x_1 + 2x_2 + 0e_1 + 0e_2$$
$$2x_1 + x_2 + e_1 = 9$$
$$x_1 + 2x_2 + e_2 = 9$$
$$x_1, x_2, e_1, e_2 \ge 0.$$

### Tableau initial

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- |
| $e_1$ | $2$ | $1$ | $1$ | $0$ | $9$ |
| $e_2$ | $1$ | $2$ | $0$ | $1$ | $9$ |
| $-Z$ | $3$ | $2$ | $0$ | $0$ | $0$ |

- Variable entrante : $x_1$ (coefficient $3$, le plus grand positif).
- Rapports : $9/2 = 4{,}5$ pour $e_1$ ; $9/1 = 9$ pour $e_2$. Le plus petit est $4{,}5$ : $e_1$ sort.
- Pivot : $2$ (intersection $x_1$ / $e_1$).

### Itération 1 — pivot sur $2$

On divise la ligne $e_1$ par $2$ : $x_1 + \frac{1}{2}x_2 + \frac{1}{2}e_1 = \frac{9}{2}$. Puis $L_{e_2} \leftarrow L_{e_2} - L_{x_1}$ et $L_{-Z} \leftarrow L_{-Z} - 3L_{x_1}$.

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $1/2$ | $1/2$ | $0$ | $9/2$ |
| $e_2$ | $0$ | $3/2$ | $-1/2$ | $1$ | $9/2$ |
| $-Z$ | $0$ | $1/2$ | $-3/2$ | $0$ | $-27/2$ |

Il reste un coefficient positif $1/2$ dans la colonne $x_2$ : $x_2$ entre. Rapports : $(9/2)/(1/2) = 9$ pour $x_1$ ; $(9/2)/(3/2) = 3$ pour $e_2$. $e_2$ sort, pivot $= 3/2$.

### Itération 2 — pivot sur $3/2$

On divise la ligne $e_2$ par $3/2$ (soit multiplication par $2/3$), puis on élimine $x_2$ des autres lignes.

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $0$ | $2/3$ | $-1/3$ | $3$ |
| $x_2$ | $0$ | $1$ | $-1/3$ | $2/3$ | $3$ |
| $-Z$ | $0$ | $0$ | $-4/3$ | $-1/3$ | $-15$ |

Tous les coefficients de la ligne $-Z$ sont négatifs ou nuls : **optimalité**. On lit $x_1 = 3$, $x_2 = 3$, $e_1 = e_2 = 0$ et $Z = 15$. On retrouve l’optimum graphique unique $(3,3)$.

## Grand M — exemple 1 : contrainte ≥ (RO_04)

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 9,\quad x_1 + 2x_2 \ge 9,\quad x_1, x_2 \ge 0.$$

Forme standard avec $e_1$ (pour $\le$), $e_2$ (pour $\ge$) et $V_1$ (artificielle) :

$$\max Z = 3x_1 + 2x_2 + 0e_1 + 0e_2 - MV_1$$
$$2x_1 + x_2 + e_1 = 9$$
$$x_1 + 2x_2 - e_2 + V_1 = 9.$$

Base initiale $\{e_1, V_1\}$. Pour annuler le coefficient $-M$ de $V_1$ dans la ligne $-Z$, on ajoute $M$ fois la deuxième ligne à la ligne initiale $-Z$ (qui vaut $[-M \text{ sous } V_1]$).

### Tableau initial

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $2$ | $1$ | $1$ | $0$ | $0$ | $9$ |
| $V_1$ | $1$ | $2$ | $0$ | $-1$ | $1$ | $9$ |
| $-Z$ | $3+M$ | $2+2M$ | $0$ | $-M$ | $0$ | $9M$ |

Variable entrante : $x_2$ (coefficient $2+2M$, positif et dominant). Rapports : $9/1 = 9$ (ligne $e_1$) et $9/2 = 4{,}5$ (ligne $V_1$) : $V_1$ sort, pivot $2$.

### Itération 1 — pivot sur $2$ (colonne $x_2$, ligne $V_1$)

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $3/2$ | $0$ | $1$ | $1/2$ | $-1/2$ | $9/2$ |
| $x_2$ | $1/2$ | $1$ | $0$ | $-1/2$ | $1/2$ | $9/2$ |
| $-Z$ | $2$ | $0$ | $0$ | $1$ | $-1-M$ | $-9$ |

$x_1$ entre (coefficient $2$). Rapports : $(9/2)/(3/2) = 3$ pour $e_1$ ; $(9/2)/(1/2) = 9$ pour $x_2$. $e_1$ sort, pivot $3/2$.

### Itération 2 — pivot sur $3/2$

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $0$ | $2/3$ | $1/3$ | $-1/3$ | $3$ |
| $x_2$ | $0$ | $1$ | $-1/3$ | $-2/3$ | $2/3$ | $3$ |
| $-Z$ | $0$ | $0$ | $-4/3$ | $1/3$ | $-1/3-M$ | $-15$ |

Il reste un coefficient positif $1/3$ dans la colonne $e_2$ : $e_2$ entre. Seule la ligne $x_1$ a un coefficient positif ($1/3$) : $x_1$ sort, pivot $1/3$.

### Itération 3 — pivot sur $1/3$ (colonne $e_2$)

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_2$ | $3$ | $0$ | $2$ | $1$ | $-1$ | $9$ |
| $x_2$ | $2$ | $1$ | $1$ | $0$ | $0$ | $9$ |
| $-Z$ | $-1$ | $0$ | $-2$ | $0$ | $-M$ | $-18$ |

Tous les coefficients de $-Z$ sont négatifs ou nuls et $V_1$ est hors base (donc nulle) : la solution est réalisable et optimale. On lit $x_2 = 9$, $x_1 = 0$, $e_2 = 9$, $V_1 = 0$ et $Z_{\max} = 18$. C’est le sommet $(0,9)$.

## Grand M — exemple 2 : problème infaisable (RO_04)

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 4,\quad x_1 + 2x_2 \ge 9,\quad x_1, x_2 \ge 0.$$

### Tableau initial

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $2$ | $1$ | $1$ | $0$ | $0$ | $4$ |
| $V_1$ | $1$ | $2$ | $0$ | $-1$ | $1$ | $9$ |
| $-Z$ | $3+M$ | $2+2M$ | $0$ | $-M$ | $0$ | $9M$ |

$x_2$ entre ; rapports $4$ et $4{,}5$ : $e_1$ sort, pivot $1$.

### Tableau final après pivot

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $x_2$ | $2$ | $1$ | $1$ | $0$ | $0$ | $4$ |
| $V_1$ | $-3$ | $0$ | $-2$ | $-1$ | $1$ | $1$ |
| $-Z$ | $-1-3M$ | $0$ | $-2-2M$ | $-M$ | $0$ | $-8+M$ |

Tous les coefficients de $-Z$ sont négatifs ou nuls (les termes en $M$ dominent), donc l’algorithme s’arrête. Mais la variable artificielle $V_1$ reste en base avec la valeur $1 > 0$ : **le problème est infaisable**. Géométriquement, les contraintes $2x_1+x_2 \le 4$ et $x_1+2x_2 \ge 9$ sont incompatibles dans le quadrant positif.

## Cas 2 — infinité de solutions optimales (RO_04)

$$\max Z = 4x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 9,\quad x_1 + 2x_2 \le 9,\quad x_1, x_2 \ge 0.$$

| Itération | Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| Itération $n$ | $x_1$ | $1$ | $1/2$ | $1/2$ | $0$ | $9/2$ |
| Itération $n$ | $e_2$ | $0$ | $3/2$ | $-1/2$ | $1$ | $9/2$ |
| Itération $n$ | $-Z$ | $0$ | $0$ | $-2$ | $0$ | $-18$ |
| Itération $n+1$ | $x_1$ | $1$ | $0$ | $2/3$ | $-1/3$ | $3$ |
| Itération $n+1$ | $x_2$ | $0$ | $1$ | $-1/3$ | $2/3$ | $3$ |
| Itération $n+1$ | $-Z$ | $0$ | $0$ | $-2$ | $0$ | $-18$ |

À l’itération $n$, tous les coefficients de $-Z$ sont négatifs ou nuls (sommet $(4{,}5\,;\,0)$, $Z_{\max} = 18$), mais la variable hors base $x_2$ a un coefficient **nul** dans la ligne $-Z$ : on peut faire entrer $x_2$ (pivot $3/2$, $e_2$ sort) sans changer $Z$. On obtient une autre SBR optimale $(3\,;\,3)$ à l’itération $n+1$ (où $e_2$, désormais hors base, a aussi un coefficient nul), et par convexité tout le segment entre les deux sommets est optimal. $Z_{\max} = 18$.

## Cas 4 — solution non bornée (RO_04)

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \ge 9,\quad x_1 + 2x_2 \ge 9,\quad x_1, x_2 \ge 0.$$

Après introduction de $e_1, e_2$ et des artificielles $V_1, V_2$, le simplexe aboutit à une ligne $-Z$ où une variable entrante possède un coefficient positif, mais **tous les coefficients de sa colonne sont négatifs ou nuls** dans les lignes de contraintes. Aucun rapport positif n’existe : aucune variable ne peut sortir. La valeur de $Z$ peut croître indéfiniment, le problème est **non borné**.

## Cas 5 — cas dégénéré (RO_04)

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 9,\quad x_1 + 2x_2 \le 9,\quad x_1 \le 4{,}5,\quad x_1, x_2 \ge 0.$$

La troisième contrainte est **redondante** : elle passe par le sommet $(4{,}5,0)$ déjà déterminé par les deux premières. Le tableau initial a trois lignes de base $e_1, e_2, e_3$ et les rapports pour $x_1$ sont $9/2 = 4{,}5$, $9/1 = 9$ et $4{,}5/1 = 4{,}5$. Il y a égalité entre $e_1$ et $e_3$. Après pivot, on obtient :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $1/2$ | $1/2$ | $0$ | $0$ | $9/2$ |
| $e_2$ | $0$ | $3/2$ | $-1/2$ | $1$ | $0$ | $9/2$ |
| $e_3$ | $0$ | $-1/2$ | $-1/2$ | $0$ | $1$ | $0$ |
| $-Z$ | $0$ | $1/2$ | $-3/2$ | $0$ | $0$ | $-27/2$ |

La variable de base $e_3$ vaut $0$ : la SBR est **dégénérée**. L’itération suivante (pivot sur $3/2$) conduit au tableau final :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $0$ | $2/3$ | $-1/3$ | $0$ | $3$ |
| $x_2$ | $0$ | $1$ | $-1/3$ | $2/3$ | $0$ | $3$ |
| $e_3$ | $0$ | $0$ | $-2/3$ | $1/3$ | $1$ | $3/2$ |
| $-Z$ | $0$ | $0$ | $-4/3$ | $-1/3$ | $0$ | $-15$ |

L’optimum reste $(x_1,x_2) = (3,3)$, $Z_{\max} = 15$, avec $e_3 = 3/2 > 0$ : la contrainte redondante n’est pas saturée à l’optimum.

:::note Interprétation des cas
- Cas 2 : le coefficient nul signifie que la droite d’iso-objectif est parallèle à une arête du domaine (chapitre 2).
- Cas 3 : le simplexe détecte l’infaisabilité sans avoir à dessiner le domaine.
- Cas 4 : le simplexe détecte la non-bornitude.
- Cas 5 : la dégénérescence ne change pas la valeur optimale, mais peut créer des itérations supplémentaires.
:::
`,
  exercices: [
    {
      id: 'ch4-ex1',
      title: 'Simplexe avec trois variables (TD3 · Exercice 1)',
      source: 'TD3 · Exercice 1',
      tags: ['Simplexe', 'Tableau'],
      difficulty: 'Moyen',
      canvas: { tab: 'calculs', preset: 'td3-ex1' },
      statement: String.raw`Résoudre par l’algorithme du simplexe :

$$\max Z = 2x_1 - x_2 + 2x_3$$
$$2x_1 + x_2 \le 10$$
$$x_1 + 2x_2 - 2x_3 \le 20$$
$$x_2 + 2x_3 \le 5$$
$$x_1, x_2, x_3 \ge 0.$$`,
      solution: [
        {
          title: 'Forme standard et tableau initial',
          body: String.raw`On ajoute $e_1, e_2, e_3 \ge 0$ :

$$\max Z = 2x_1 - x_2 + 2x_3 + 0e_1 + 0e_2 + 0e_3$$
$$2x_1 + x_2 + e_1 = 10$$
$$x_1 + 2x_2 - 2x_3 + e_2 = 20$$
$$x_2 + 2x_3 + e_3 = 5.$$

| Base | $x_1$ | $x_2$ | $x_3$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $2$ | $1$ | $0$ | $1$ | $0$ | $0$ | $10$ |
| $e_2$ | $1$ | $2$ | $-2$ | $0$ | $1$ | $0$ | $20$ |
| $e_3$ | $0$ | $1$ | $2$ | $0$ | $0$ | $1$ | $5$ |
| $-Z$ | $2$ | $-1$ | $2$ | $0$ | $0$ | $0$ | $0$ |`,
        },
        {
          title: 'Itération 1 — entrée de x1',
          body: String.raw`Les coefficients positifs de $-Z$ sont $2$ (pour $x_1$) et $2$ (pour $x_3$). En cas d’égalité, on choisit la première variable rencontrée : $x_1$ entre.

Rapports : $10/2 = 5$ (ligne $e_1$) ; $20/1 = 20$ (ligne $e_2$) ; $5/0$ non défini (ligne $e_3$). Le plus petit est $5$ : $e_1$ sort. Pivot $= 2$.

Après pivotage ($L_1 \leftarrow L_1/2$, $L_2 \leftarrow L_2 - L_1$, $L_{-Z} \leftarrow L_{-Z} - 2L_1$) :

| Base | $x_1$ | $x_2$ | $x_3$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $1/2$ | $0$ | $1/2$ | $0$ | $0$ | $5$ |
| $e_2$ | $0$ | $3/2$ | $-2$ | $-1/2$ | $1$ | $0$ | $15$ |
| $e_3$ | $0$ | $1$ | $2$ | $0$ | $0$ | $1$ | $5$ |
| $-Z$ | $0$ | $-2$ | $2$ | $-1$ | $0$ | $0$ | $-10$ |`,
        },
        {
          title: 'Itération 2 — entrée de x3',
          body: String.raw`Seul coefficient positif de $-Z$ : $2$ dans la colonne $x_3$. $x_3$ entre.

Rapports : ligne $x_1$ : $0$ au dénominateur, non pertinent ; ligne $e_2$ : $-2 < 0$, non pertinent ; ligne $e_3$ : $5/2 = 2{,}5$. $e_3$ sort, pivot $= 2$.

Après pivotage ($L_3 \leftarrow L_3/2$, $L_2 \leftarrow L_2 + 2L_3$, $L_{-Z} \leftarrow L_{-Z} - 2L_3$) :

| Base | $x_1$ | $x_2$ | $x_3$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $1/2$ | $0$ | $1/2$ | $0$ | $0$ | $5$ |
| $e_2$ | $0$ | $5/2$ | $0$ | $-1/2$ | $1$ | $1$ | $20$ |
| $x_3$ | $0$ | $1/2$ | $1$ | $0$ | $0$ | $1/2$ | $5/2$ |
| $-Z$ | $0$ | $-3$ | $0$ | $-1$ | $0$ | $-1$ | $-15$ |`,
        },
        {
          title: 'Optimalité et lecture de la solution',
          body: String.raw`Tous les coefficients de la ligne $-Z$ sont négatifs ou nuls : l’optimum est atteint.

- Variables de base : $x_1 = 5$, $e_2 = 20$, $x_3 = 5/2$.
- Variables hors base : $x_2 = 0$, $e_1 = 0$, $e_3 = 0$.
- $Z_{\max} = 15$.

**Vérification :** $Z = 2(5) - 0 + 2(5/2) = 10 + 5 = 15$. La solution complète est $(x_1,x_2,x_3,e_1,e_2,e_3) = (5, 0, 5/2, 0, 20, 0)$.`,
        },
      ],
      answer: String.raw`$(x_1^*,x_2^*,x_3^*) = (5\,;\,0\,;\,5/2)$, $Z_{\max} = 15$ ; base finale $\{x_1, e_2, x_3\}$ avec $e_2 = 20$.`,
    },
    {
      id: 'ch4-ex2',
      title: 'Simplexe avec un minimum (TD3 · Exercice 2)',
      source: 'TD3 · Exercice 2',
      tags: ['Simplexe', 'Minimum'],
      difficulty: 'Moyen',
      canvas: { tab: 'calculs', preset: 'td3-ex2' },
      statement: String.raw`Résoudre par le simplexe :

$$\min Z = x_1 - 3x_2$$
$$3x_1 - 2x_2 \le 7$$
$$-x_1 + 4x_2 \le 9$$
$$-2x_1 + 3x_2 \le 6$$
$$x_1, x_2 \ge 0.$$`,
      solution: [
        {
          title: 'Transformer le minimum en maximum',
          body: String.raw`On pose $Z' = -Z = -x_1 + 3x_2$. Minimiser $Z$ revient à maximiser $Z'$. La forme standard est :

$$\max Z' = -x_1 + 3x_2 + 0e_1 + 0e_2 + 0e_3$$
$$3x_1 - 2x_2 + e_1 = 7$$
$$-x_1 + 4x_2 + e_2 = 9$$
$$-2x_1 + 3x_2 + e_3 = 6.$$

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $3$ | $-2$ | $1$ | $0$ | $0$ | $7$ |
| $e_2$ | $-1$ | $4$ | $0$ | $1$ | $0$ | $9$ |
| $e_3$ | $-2$ | $3$ | $0$ | $0$ | $1$ | $6$ |
| $-Z'$ | $-1$ | $3$ | $0$ | $0$ | $0$ | $0$ |`,
        },
        {
          title: 'Itération 1 — entrée de x2, sortie de e3',
          body: String.raw`Le seul coefficient positif de $-Z'$ est $3$ (colonne $x_2$) : $x_2$ entre.

Rapports : ligne $e_1$ : $-2 < 0$ non pertinent ; ligne $e_2$ : $9/4 = 2{,}25$ ; ligne $e_3$ : $6/3 = 2$. Le plus petit est $2$ : $e_3$ sort, pivot $= 3$.

Après pivotage ($L_3 \leftarrow L_3/3$, puis $L_1 \leftarrow L_1 + 2L_3$, $L_2 \leftarrow L_2 - 4L_3$, $L_{-Z'} \leftarrow L_{-Z'} - 3L_3$) :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $5/3$ | $0$ | $1$ | $0$ | $2/3$ | $11$ |
| $e_2$ | $5/3$ | $0$ | $0$ | $1$ | $-4/3$ | $1$ |
| $x_2$ | $-2/3$ | $1$ | $0$ | $0$ | $1/3$ | $2$ |
| $-Z'$ | $1$ | $0$ | $0$ | $0$ | $-1$ | $-6$ |`,
        },
        {
          title: 'Itération 2 — entrée de x1, sortie de e2',
          body: String.raw`Il reste le coefficient positif $1$ dans la colonne $x_1$ : $x_1$ entre.

Rapports : ligne $e_1$ : $11/(5/3) = 33/5 = 6{,}6$ ; ligne $e_2$ : $1/(5/3) = 3/5 = 0{,}6$ ; ligne $x_2$ : coefficient $-2/3 < 0$ non pertinent. $e_2$ sort, pivot $= 5/3$.

Après pivotage ($L_2 \leftarrow \frac{3}{5}L_2$, puis $L_1 \leftarrow L_1 - \frac{5}{3}L_2$, $L_3 \leftarrow L_3 + \frac{2}{3}L_2$, $L_{-Z'} \leftarrow L_{-Z'} - L_2$) :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $0$ | $0$ | $1$ | $-1$ | $2$ | $10$ |
| $x_1$ | $1$ | $0$ | $0$ | $3/5$ | $-4/5$ | $3/5$ |
| $x_2$ | $0$ | $1$ | $0$ | $2/5$ | $-1/5$ | $12/5$ |
| $-Z'$ | $0$ | $0$ | $0$ | $-3/5$ | $-1/5$ | $-33/5$ |`,
        },
        {
          title: 'Optimalité et retour à Z',
          body: String.raw`Tous les coefficients de $-Z'$ sont négatifs ou nuls : $Z'_{\max} = 33/5$, avec $x_1 = 3/5$, $x_2 = 12/5$, $e_1 = 10$, $e_2 = e_3 = 0$.

Comme $Z' = -Z$, on a $Z_{\min} = -Z'_{\max} = -33/5 = -6{,}6$.

**Vérification :** $Z = x_1 - 3x_2 = 3/5 - 3(12/5) = 3/5 - 36/5 = -33/5$.`,
        },
      ],
      answer: String.raw`$(x_1^*,x_2^*) = (3/5\,;\,12/5)$, $Z_{\min} = -33/5 = -6{,}6$ ; $e_1 = 10$, $e_2 = e_3 = 0$.`,
    },
    {
      id: 'ch4-ex3',
      title: 'Simplexe et solutions optimales multiples (TD3 · Exercice 3)',
      source: 'TD3 · Exercice 3',
      tags: ['Simplexe', 'Optimums multiples'],
      difficulty: 'Facile',
      canvas: { tab: 'calculs', preset: 'td3-ex3' },
      statement: String.raw`Résoudre par le simplexe :

$$\max Z = 4x_1 + 2x_2$$
$$2x_1 + x_2 \le 9$$
$$x_1 + 2x_2 \le 9$$
$$x_1, x_2 \ge 0.$$`,
      solution: [
        {
          title: 'Forme standard et tableau initial',
          body: String.raw`$$\max Z = 4x_1 + 2x_2 + 0e_1 + 0e_2$$
$$2x_1 + x_2 + e_1 = 9$$
$$x_1 + 2x_2 + e_2 = 9.$$

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- |
| $e_1$ | $2$ | $1$ | $1$ | $0$ | $9$ |
| $e_2$ | $1$ | $2$ | $0$ | $1$ | $9$ |
| $-Z$ | $4$ | $2$ | $0$ | $0$ | $0$ |`,
        },
        {
          title: 'Itération 1 — entrée de x1, sortie de e1',
          body: String.raw`$x_1$ entre (coefficient $4$). Rapports : $9/2 = 4{,}5$ (ligne $e_1$) ; $9/1 = 9$ (ligne $e_2$) : $e_1$ sort, pivot $= 2$.

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $1/2$ | $1/2$ | $0$ | $9/2$ |
| $e_2$ | $0$ | $3/2$ | $-1/2$ | $1$ | $9/2$ |
| $-Z$ | $0$ | $0$ | $-2$ | $0$ | $-18$ |`,
        },
        {
          title: 'Optimalité et infinité de solutions',
          body: String.raw`Tous les coefficients de $-Z$ sont négatifs ou nuls : la solution est optimale, avec $x_1 = 9/2$, $x_2 = 0$, $e_1 = 0$, $e_2 = 9/2$ et $Z_{\max} = 18$.

Cependant, la variable **hors base** $x_2$ a un coefficient **nul** dans la ligne $-Z$. En faisant entrer $x_2$ (colonne à pivot $3/2$ dans la ligne $e_2$, qui sort de la base), on obtient une autre SBR optimale sans modifier $Z$ :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $C$ |
| --- | --- | --- | --- | --- | --- |
| $x_1$ | $1$ | $0$ | $2/3$ | $-1/3$ | $3$ |
| $x_2$ | $0$ | $1$ | $-1/3$ | $2/3$ | $3$ |
| $-Z$ | $0$ | $0$ | $-2$ | $0$ | $-18$ |

On lit la seconde solution optimale $(x_1,x_2) = (3,3)$, $Z = 18$. Toute combinaison convexe des deux solutions est optimale :

$$(x_1,x_2) = \lambda(9/2, 0) + (1-\lambda)(3,3), \quad 0 \le \lambda \le 1.$$`,
        },
      ],
      answer: String.raw`Optimum $Z_{\max} = 18$ atteint sur tout le segment entre $(9/2\,;\,0)$ et $(3\,;\,3)$ ; infinité de solutions optimales (coefficient nul de la variable hors base $x_2$ dans la ligne $-Z$).`,
    },
    {
      id: 'ch4-ex4',
      title: 'Grand M avec contraintes ≥ et = (TD3 · Exercice 4)',
      source: 'TD3 · Exercice 4',
      tags: ['Grand M', 'Variables artificielles'],
      difficulty: 'Difficile',
      canvas: { tab: 'calculs', preset: 'td3-ex4' },
      statement: String.raw`Résoudre par la méthode du Grand M :

$$\min Z = 2x_1 + 3x_2$$
$$0{,}5x_1 + 0{,}25x_2 \le 4$$
$$x_1 + 3x_2 \ge 20$$
$$x_1 + x_2 = 10$$
$$x_1, x_2 \ge 0.$$`,
      solution: [
        {
          title: 'Forme standard avec variables artificielles',
          body: String.raw`On transforme d’abord le minimum : $\max Z' = -2x_1 - 3x_2$ (on retrouvera $Z = -Z'$). On ajoute :

- $e_1 \ge 0$ pour la contrainte $\le$ ;
- $e_2 \ge 0$ (écart retranché) et $V_1 \ge 0$ (artificielle) pour la contrainte $\ge$ ;
- $V_2 \ge 0$ (artificielle) pour la contrainte $=$.

$$\max Z' = -2x_1 - 3x_2 + 0e_1 + 0e_2 - MV_1 - MV_2$$
$$0{,}5x_1 + 0{,}25x_2 + e_1 = 4$$
$$x_1 + 3x_2 - e_2 + V_1 = 20$$
$$x_1 + x_2 + V_2 = 10.$$`,
        },
        {
          title: 'Tableau initial (après élimination des V de la ligne −Z′)',
          body: String.raw`Base initiale $\{e_1, V_1, V_2\}$. On ajoute $M$ fois la ligne $V_1$ et $M$ fois la ligne $V_2$ à la ligne $-Z'$ initiale pour annuler les coefficients $-M$ des variables artificielles basiques.

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $V_2$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $1/2$ | $1/4$ | $1$ | $0$ | $0$ | $0$ | $4$ |
| $V_1$ | $1$ | $3$ | $0$ | $-1$ | $1$ | $0$ | $20$ |
| $V_2$ | $1$ | $1$ | $0$ | $0$ | $0$ | $1$ | $10$ |
| $-Z'$ | $-2+2M$ | $-3+4M$ | $0$ | $-M$ | $0$ | $0$ | $30M$ |`,
        },
        {
          title: 'Itération 1 — entrée de x2, sortie de V1',
          body: String.raw`Les coefficients dominants en $M$ sont $2M$ (colonne $x_1$) et $4M$ (colonne $x_2$) : $x_2$ entre.

Rapports : ligne $e_1$ : $4/(1/4) = 16$ ; ligne $V_1$ : $20/3 \approx 6{,}67$ ; ligne $V_2$ : $10/1 = 10$. Le plus petit est $20/3$ : $V_1$ sort. Pivot $= 3$.

Après pivotage ($L_2 \leftarrow L_2/3$, puis élimination de $x_2$ dans les autres lignes) :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $V_2$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $5/12$ | $0$ | $1$ | $1/12$ | $-1/12$ | $0$ | $7/3$ |
| $x_2$ | $1/3$ | $1$ | $0$ | $-1/3$ | $1/3$ | $0$ | $20/3$ |
| $V_2$ | $2/3$ | $0$ | $0$ | $1/3$ | $-1/3$ | $1$ | $10/3$ |
| $-Z'$ | $-1+\frac{2}{3}M$ | $0$ | $0$ | $-1+\frac{1}{3}M$ | $1-\frac{4}{3}M$ | $0$ | $20+\frac{10}{3}M$ |`,
        },
        {
          title: 'Itération 2 — entrée de x1, sortie de V2',
          body: String.raw`Les coefficients de la ligne $-Z'$ sont des expressions en $M$ ; le terme dominant positif est $\frac{2}{3}M$ dans la colonne $x_1$ : $x_1$ entre.

Rapports (lignes avec coefficient positif en $x_1$) : ligne $e_1$ : $(7/3)/(5/12) = 28/5 = 5{,}6$ ; ligne $x_2$ : $(20/3)/(1/3) = 20$ ; ligne $V_2$ : $(10/3)/(2/3) = 5$. Le plus petit est $5$ : $V_2$ sort, pivot $= 2/3$.

Après pivotage :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $V_1$ | $V_2$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $0$ | $0$ | $1$ | $-1/8$ | $1/8$ | $-5/8$ | $1/4$ |
| $x_2$ | $0$ | $1$ | $0$ | $-1/2$ | $1/2$ | $-1/2$ | $5$ |
| $x_1$ | $1$ | $0$ | $0$ | $1/2$ | $-1/2$ | $3/2$ | $5$ |
| $-Z'$ | $0$ | $0$ | $0$ | $-1/2$ | $1/2-M$ | $3/2-M$ | $25$ |`,
        },
        {
          title: 'Optimalité et retour au minimum',
          body: String.raw`Tous les coefficients de la ligne $-Z'$ sont négatifs ou nuls (les termes en $M$ sont négatifs et les constantes aussi). Les variables artificielles $V_1$ et $V_2$ sont **hors base** (donc nulles) : la solution est réalisable et optimale.

- $x_1 = 5$, $x_2 = 5$, $e_1 = 1/4$, $e_2 = 0$, $V_1 = V_2 = 0$.
- La case $C$ de la ligne $-Z'$ vaut $25$, donc $-Z' = 25$, c’est-à-dire $Z' = -25$. Comme $Z' = -Z$, on retrouve $Z_{\min} = 25$.

**Vérification directe :** $Z = 2x_1 + 3x_2 = 2(5) + 3(5) = 10 + 15 = 25$. La contrainte $x_1 + x_2 = 10$ est bien saturée, $x_1 + 3x_2 = 20 \ge 20$, et $0{,}5x_1 + 0{,}25x_2 = 2{,}5 + 1{,}25 = 3{,}75 \le 4$ (écart $e_1 = 0{,}25$).

:::exam
Rappel de lecture : la ligne $-Z$ (ou $-Z'$) contient l’opposé de la fonction objectif. Si sa colonne $C$ affiche $25$, alors l’objectif associé à cette ligne vaut $-25$. Pour un problème de départ « min $Z$ », on a posé $Z' = -Z$ et maximisé $Z'$ : $Z' = -25$ donne donc $Z = 25$.
:::`,
        },
      ],
      answer: String.raw`$(x_1^*,x_2^*) = (5\,;\,5)$, $Z_{\min} = 25$, $e_1 = 1/4$, $e_2 = 0$, $V_1 = V_2 = 0$.`,
    },
  ],
};
