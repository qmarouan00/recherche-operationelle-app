export default {
  id: 'ch7',
  number: 7,
  pillarId: 'p4',
  title: 'Programmation linéaire en nombres entiers et Branch and Bound',
  subtitle: 'Relaxation linéaire, arrondis et arbre de séparation-évaluation',
  duration: '50 min',
  source: 'RO_06',
  description:
    'Reconnaître un PLNE, calculer sa relaxation linéaire, comprendre pourquoi l’arrondi ne suffit pas et appliquer l’algorithme Branch and Bound (évaluation et séparation).',
  noteTemplate: String.raw`# Fiche de synthèse — PLNE et Branch and Bound

## 1. Définitions
- **PLNE mixte** : certaines variables sont entières, d'autres réelles.
- **PLNE pur** : toutes les variables sont entières.
- **PLNE 0–1 (binaire)** : variables entières restreintes à $\{0,1\}$.

## 2. Relaxation linéaire
On remplace $x_i \in \mathbb{Z}$ (ou $\{0,1\}$) par $x_i \ge 0$ (ou $0 \le x_i \le 1$).
- MAX : $z^* \le z'$ (la relaxation donne une borne supérieure).
- MIN : $z^* \ge z'$ (la relaxation donne une borne inférieure).
- Si la solution de la relaxation est entière, c'est la solution optimale du PNE.
- Si la relaxation est infaisable ou non bornée, le PNE l'est aussi.
- Arrondir la solution relaxée ne garantit ni la réalisabilité ni l'optimalité.

## 3. Branch and Bound (maximisation)
1. Résoudre la relaxation linéaire.
2. Si la solution est entière : mettre à jour l'incumbent (borne inférieure).
3. Sinon choisir une variable fractionnaire $x_k$ et créer deux sous-problèmes : $x_k \le \lfloor x_k' \rfloor$ et $x_k \ge \lceil x_k' \rceil$.
4. Élaguer un nœud si : infaisable, ou borne supérieure $\le$ incumbent.
5. Arrêter quand tous les nœuds sont élagués ou entiers.

## 4. Mon exercice type
- Modèle PLNE : ...
- Relaxation : ...
- Arbre B&B : ...
- Optimum entier : ...
`,
  essentiel: String.raw`## Pourquoi une programmation en nombres entiers ?

Dans de nombreux problèmes réels, les variables de décision ne peuvent pas prendre n’importe quelle valeur réelle : on ne fabrique pas $2{,}37$ avions, on n’embauche pas $4{,}6$ employés, on prend ou on ne prend pas un objet dans un sac. On impose alors que certaines ou toutes les variables soient **entières**.

:::def Programmation linéaire en nombres entiers (PLNE)
- **PLNE mixte** : le programme est linéaire et **certaines** variables seulement sont entières (les autres sont réelles).
- **PLNE pur** : **toutes** les variables de décision sont entières.
- **PLNE 0–1 (binaire)** : les variables entières ne peuvent prendre que les valeurs $0$ ou $1$ (problèmes « oui/non », sélection d’objets, d’équipes, d’investissements).
:::

Formellement, un PLNE s’écrit comme un PL auquel on ajoute $x_i \in \mathbb{Z}$ (ou $x_i \in \{0,1\}$) pour tout ou partie des variables. Les contraintes restent linéaires.

| Type | Variables entières | Exemple typique |
| --- | --- | --- |
| PLNE mixte | Une partie | Un nombre d’employés entiers, des tonnes de matière réelles |
| PLNE pur | Toutes | Nombre de produits fabriqués |
| PLNE 0–1 | Toutes, dans $\{0,1\}$ | Sac à dos, choix d’investissements |

## La relaxation linéaire

:::def Relaxation linéaire
La **relaxation linéaire** d’un PLNE est le programme linéaire obtenu en supprimant les contraintes d’intégralité : chaque variable entière $x_i \in \mathbb{Z}$ est simplement remplacée par $x_i \ge 0$ (pour une variable binaire, on garde $0 \le x_i \le 1$).
:::

Comme on élargit l’ensemble des solutions réalisables, la valeur optimale de la relaxation est toujours **au moins aussi bonne** que celle du PLNE pour une maximisation, et **au plus petite** pour une minimisation.

:::exam Propriétés de la relaxation linéaire
Soit $z^*$ la valeur optimale du PNE et $z'$ la valeur optimale de sa relaxation linéaire.

- Pour une **maximisation** : $z^* \le z'$ (la relaxation fournit une **borne supérieure**).
- Pour une **minimisation** : $z^* \ge z'$ (la relaxation fournit une **borne inférieure**).
- Si la solution optimale de la relaxation est **entière**, alors c’est aussi une solution optimale du PNE.
- Si la relaxation est **non réalisable** ou **non bornée**, alors le PNE l’est aussi.
- Si la relaxation est réalisable et bornée, elle fournit une borne finie sur $z^*$, mais ne garantit pas l’existence d’une solution entière réalisable (un PNE peut être infaisable même si sa relaxation est réalisable et bornée).
:::

### Pourquoi l’arrondi ne suffit pas

Une idée naïve consiste à résoudre la relaxation puis à arrondir les composantes fractionnaires. C’est dangereux :

- arrondir **vers le haut** peut violer une contrainte de capacité (solution non réalisable) ;
- arrondir **vers le bas** donne une solution réalisable mais pas nécessairement optimale ;
- la solution optimale entière peut être **très éloignée** de la solution relaxée.

## Le principe de Branch and Bound

Le **Branch and Bound** (séparation et évaluation) est l’algorithme de référence pour résoudre les PLNE. Il combine deux idées :

- **Branch (séparation)** : si la solution relaxée d’un sous-problème est fractionnaire sur une variable $x_k$, on crée deux sous-problèmes en ajoutant respectivement les contraintes $x_k \le \lfloor x_k' \rfloor$ et $x_k \ge \lceil x_k' \rceil$ (pour une variable binaire, $x_k = 0$ et $x_k = 1$). Toute solution entière doit satisfaire l’une des deux.
- **Bound (évaluation)** : la relaxation linéaire fournit une borne supérieure (en maximisation) de la meilleure solution entière possible dans ce sous-problème. Si cette borne n’est pas meilleure que la meilleure solution entière déjà trouvée (l’**incumbent**), on peut **élaguer** le nœud sans l’explorer davantage.

:::methode Algorithme Branch and Bound (maximisation)
1. Résoudre la relaxation linéaire du problème initial. Si elle est infaisable, le PNE est infaisable.
2. Choisir un nœud non encore traité (par exemple le plus prometteur, avec la plus grande borne).
3. Résoudre sa relaxation linéaire :
   - si elle est **infaisable**, élaguer le nœud ;
   - si sa borne supérieure est **inférieure ou égale** à l’incumbent, élaguer le nœud ;
   - si la solution est **entière**, mettre à jour l’incumbent et élaguer le nœud ;
   - sinon, choisir une variable $x_k$ **fractionnaire** et créer deux fils avec $x_k \le \lfloor x_k' \rfloor$ et $x_k \ge \lceil x_k' \rceil$.
4. Répéter jusqu’à ce qu’il n’y ait plus de nœud à explorer. L’incumbent est alors la solution optimale du PNE.
:::

:::piege Pièges classiques
- Oublier d’ajouter les contraintes de **bornes** pour les variables binaires ($0 \le x_i \le 1$) dans la relaxation.
- Élaguer un nœud dont la borne est égale à l’incumbent : c’est correct **seulement** si l’on cherche une seule solution optimale (on ne trouvera pas mieux ; pour lister tous les optima, il faudrait continuer).
- Choisir une variable **non fractionnaire** pour brancher : le branchement ne coupe alors aucune solution et ne sert à rien.
- Oublier de **mettre à jour l’incumbent** lorsqu’on découvre une solution entière réalisable.
:::
`,
  details: String.raw`## Exemple 1 — Le problème du sac à dos (RO_06)

Un voyageur dispose d’un sac d’une capacité maximale de $11$ kg et de cinq objets :

| Objet $i$ | 1 : guitare | 2 : PC | 3 : téléphone | 4 : livre | 5 : tablette |
| --- | --- | --- | --- | --- | --- |
| Valeur | 2 | 3 | 4 | 1 | 3 |
| Poids (kg) | 4 | 5 | 3 | 1 | 4 |

On veut choisir les objets à emporter (chaque objet est pris entièrement ou pas du tout) pour maximiser la valeur totale sans dépasser $11$ kg.

### Modèle PLNE 0–1

$$x_i = \begin{cases} 1 & \text{si l’objet } i \text{ est emporté} \\ 0 & \text{sinon} \end{cases}$$

$$\max Z = 2x_1 + 3x_2 + 4x_3 + x_4 + 3x_5$$
$$4x_1 + 5x_2 + 3x_3 + x_4 + 4x_5 \le 11$$
$$x_i \in \{0,1\}, \quad i = 1,\dots,5.$$

### Relaxation linéaire

On remplace $x_i \in \{0,1\}$ par $0 \le x_i \le 1$ :

$$\max Z = 2x_1 + 3x_2 + 4x_3 + x_4 + 3x_5$$
$$4x_1 + 5x_2 + 3x_3 + x_4 + 4x_5 \le 11$$
$$0 \le x_i \le 1 \quad (i=1,\dots,5).$$

La solution optimale de la relaxation est :

$$x' = \left(0\,;\,\frac{3}{5}\,;\,1\,;\,1\,;\,1\right), \qquad Z' = 0 + 3\left(\frac{3}{5}\right) + 4 + 1 + 3 = \frac{49}{5} = 9{,}8.$$

Le poids utilisé est $5(3/5) + 3 + 1 + 4 = 11$ kg : la capacité est saturée. L’objet 2 (PC) est pris à $60\%$, ce qui n’a pas de sens pour un objet indivisible. **La valeur relaxée $Z' = 9{,}8$ est une borne supérieure** : la valeur entière optimale ne peut pas dépasser $9{,}8$, donc elle est au plus $9$.

:::note Coquille dans les diapositives
La diapositive du sac à dos imprime « $z^* = 11$ » à côté de la solution relaxée. Or $11$ est la **capacité** du sac (le poids total), pas la valeur de l’objectif : en remplaçant $x' = (0,3/5,1,1,1)$ dans $Z$, on obtient $Z' = 9{,}8$. La borne supérieure est donc $9{,}8$.
:::

### Résolution entière

En listant les combinaisons réalisables (Ou en appliquant Branch and Bound), on trouve la meilleure sélection :

$$x^* = (1\,;\,0\,;\,1\,;\,0\,;\,1) \quad \text{(guitare + téléphone + tablette)},$$
$$\text{poids} = 4 + 3 + 4 = 11 \le 11, \qquad Z^* = 2 + 4 + 3 = 9.$$

La valeur entière optimale est $Z^* = 9$ : elle est bien inférieure à la borne $9{,}8$. Le tableau de la diapositive confirme cette combinaison avec un poids de $11$ et $z = 9$. Noter que le PC ($x_2 = 1$) empêcherait de prendre guitare et tablette ensemble : PC + téléphone + livre donne un poids de $9$ pour une valeur de $8$ seulement.

## Exemple 2 — Pourquoi arrondir échoue (RO_06)

Soit le PNE :

$$\max Z = 8x_1 + 5x_2$$
$$x_1 + x_2 \le 6$$
$$9x_1 + 5x_2 \le 45$$
$$x_1, x_2 \in \mathbb{Z}_+.$$

La relaxation linéaire a pour solution optimale $x' = (15/4\,;\,9/4) = (3{,}75\,;\,2{,}25)$, avec $Z' = 8(3{,}75) + 5(2{,}25) = 30 + 11{,}25 = 41{,}25$.

| Arrondi | Point | Réalisable ? | Valeur $Z$ |
| --- | --- | --- | --- |
| $(4,2)$ | $x_1=4, x_2=2$ | Non : $9(4)+5(2) = 46 > 45$ | — |
| $(4,3)$ | $x_1=4, x_2=3$ | Non : $4+3=7 > 6$ (et $51 > 45$) | — |
| $(3,3)$ | $x_1=3, x_2=3$ | Oui : $6 \le 6$, $42 \le 45$ | $39$ |
| $(3,2)$ | $x_1=3, x_2=2$ | Oui : $5 \le 6$, $37 \le 45$ | $34$ |

La solution optimale entière est en réalité $x^* = (5,0)$, avec $Z^* = 40$ : elle est très loin de la relaxation et meilleure que tous les arrondis. La borne $Z' = 41{,}25$ est respectée ($40 \le 41{,}25$).

## Exemple 3 — Arbre Branch and Bound complet (RO_06)

Soit le PNE :

$$\max Z = 3x_1 + x_2$$
$$4x_1 + 2x_2 \le 11$$
$$x_1, x_2 \in \mathbb{Z}_+.$$

### Nœud racine $P_1$ — relaxation linéaire

$$\max Z = 3x_1 + x_2 \quad \text{s.c.} \quad 4x_1 + 2x_2 \le 11,\quad x_1, x_2 \ge 0.$$

Le sommet optimal est $(x_1,x_2) = (11/4\,;\,0) = (2{,}75\,;\,0)$ avec $Z = 33/4 = 8{,}25$. La solution est fractionnaire en $x_1$ : on branche sur $x_1$ :

$$x_1 \le 2 \quad (P_2) \qquad \text{ou} \qquad x_1 \ge 3 \quad (P_3).$$

### Nœud $P_2$ : $x_1 \le 2$

La solution relaxée est $(2\,;\,3/2)$ avec $Z = 3(2) + 1{,}5 = 15/2 = 7{,}5$ : $x_2$ est fractionnaire. On branche sur $x_2$ :

$$x_2 \le 1 \quad (P_4) \qquad \text{ou} \qquad x_2 \ge 2 \quad (P_5).$$

### Nœud $P_3$ : $x_1 \ge 3$

La contrainte $4x_1 + 2x_2 \le 11$ donne $4(3) = 12 > 11$ : **$P_3$ est infaisable**, on l’élague.

### Nœud $P_4$ : $x_1 \le 2$, $x_2 \le 1$

La solution relaxée est $(x_1,x_2) = (2\,;\,1)$ avec $Z = 7$. Elle est **entière** : on met à jour l’incumbent $\underline{Z} = 7$ et on élague $P_4$.

### Nœud $P_5$ : $x_1 \le 2$, $x_2 \ge 2$

La solution relaxée est $(x_1,x_2) = (7/4\,;\,2)$ avec $Z = 3(7/4) + 2 = 29/4 = 7{,}25 > 7$ : ce nœud peut encore contenir une meilleure solution entière. $x_1$ est fractionnaire, on branche :

$$x_1 \le 1 \quad (P_6) \qquad \text{ou} \qquad x_1 \ge 2 \quad (P_7).$$

### Nœuds $P_6$ et $P_7$

- $P_6$ : $x_1 \le 1$, $x_2 \ge 2$. La solution relaxée est $(1\,;\,7/2)$ avec $Z = 3 + 3{,}5 = 13/2 = 6{,}5$. Sa borne $6{,}5$ est **inférieure** à l’incumbent $7$ : on élague (aucune solution entière de $P_6$ ne peut dépasser $6{,}5$).
- $P_7$ : $x_1 \ge 2$ et $x_1 \le 2$ avec $x_2 \ge 2$. Alors $4x_1 + 2x_2 \ge 8 + 4 = 12 > 11$ : **infaisable**, on élague.

### Bilan de l’arbre

| Nœud | Contraintes ajoutées | Solution relaxée | $Z$ relaxé | Décision |
| --- | --- | --- | --- | --- |
| $P_1$ | aucune | $(11/4\,;\,0)$ | $33/4 = 8{,}25$ | Brancher sur $x_1$ |
| $P_2$ | $x_1 \le 2$ | $(2\,;\,3/2)$ | $15/2 = 7{,}5$ | Brancher sur $x_2$ |
| $P_3$ | $x_1 \ge 3$ | — | — | Infaisable, élagué |
| $P_4$ | $x_1 \le 2$, $x_2 \le 1$ | $(2\,;\,1)$ | $7$ | Entière : incumbent $= 7$ |
| $P_5$ | $x_1 \le 2$, $x_2 \ge 2$ | $(7/4\,;\,2)$ | $29/4 = 7{,}25$ | Brancher sur $x_1$ |
| $P_6$ | $x_1 \le 1$, $x_2 \ge 2$ | $(1\,;\,7/2)$ | $13/2 = 6{,}5$ | Élagué par la borne ($6{,}5 < 7$) |
| $P_7$ | $x_1 \ge 2$, $x_2 \ge 2$ | — | — | Infaisable, élagué |

Tous les nœuds sont élagués : la solution optimale du PNE est :

$$x_1^* = 2,\quad x_2^* = 1,\quad Z^* = 3(2) + 1 = 7.$$

**Vérification :** $4(2) + 2(1) = 10 \le 11$. Les autres points entiers proches, $(2,0)$ donne $6$ et $(1,3)$ donne $6$ ; $(3,0)$ est infaisable car $4(3) = 12 > 11$.

:::exam Ce qu’il faut savoir refaire
Savoir construire l’arbre complet : résoudre chaque relaxation, indiquer la variable fractionnaire, écrire les deux branches, signaler « infaisable », « entière » ou « élaguée par la borne », et conclure avec l’incumbent final.
:::
`,
  exercices: [
    {
      id: 'ch7-ex1',
      title: 'Sac à dos : relaxation et optimum entier (RO_06)',
      source: 'RO_06 · Problème du sac à dos',
      tags: ['PLNE', 'Relaxation', 'Sac à dos'],
      difficulty: 'Moyen',
      statement: String.raw`Un randonneur dispose d’un sac d’une capacité maximale de $11$ kg. Cinq objets sont disponibles :

| Objet | Guitare | PC | Téléphone | Livre | Tablette |
| --- | --- | --- | --- | --- | --- |
| Valeur | 2 | 3 | 4 | 1 | 3 |
| Poids (kg) | 4 | 5 | 3 | 1 | 4 |

1. Modéliser le problème en variables binaires $x_i \in \{0,1\}$.
2. Résoudre la relaxation linéaire et donner la borne supérieure de la valeur optimale.
3. Pourquoi la solution relaxée n’est-elle pas acceptable ? Déterminer la sélection entière optimale.`,
      solution: [
        {
          title: 'Modèle PLNE 0–1',
          body: String.raw`$x_i = 1$ si l’objet $i$ est emporté, $x_i = 0$ sinon ($i=1$ guitare, $2$ PC, $3$ téléphone, $4$ livre, $5$ tablette).

$$\max Z = 2x_1 + 3x_2 + 4x_3 + x_4 + 3x_5$$
$$4x_1 + 5x_2 + 3x_3 + x_4 + 4x_5 \le 11$$
$$x_i \in \{0,1\}, \quad i=1,\dots,5.$$`,
        },
        {
          title: 'Relaxation linéaire',
          body: String.raw`On remplace $x_i \in \{0,1\}$ par $0 \le x_i \le 1$. La solution optimale de la relaxation est :

$$x' = \left(0\,;\,\frac{3}{5}\,;\,1\,;\,1\,;\,1\right).$$

Calculons sa valeur et son poids :

$$Z' = 2(0) + 3\left(\frac{3}{5}\right) + 4(1) + 1(1) + 3(1) = 0 + 1{,}8 + 4 + 1 + 3 = 9{,}8,$$
$$\text{poids} = 4(0) + 5\left(\frac{3}{5}\right) + 3(1) + 1(1) + 4(1) = 0 + 3 + 3 + 1 + 4 = 11 \le 11.$$

La borne supérieure est donc $Z' = 9{,}8$ (et non $11$, qui est la capacité du sac).`,
        },
        {
          title: 'Rejet de la solution relaxée',
          body: String.raw`$x_2 = 3/5$ significrait emporter $60\%$ du PC, ce qui n’a pas de sens pour un objet indivisible. Il faut donc une solution avec $x_i \in \{0,1\}$. La valeur entière optimale est un entier tel que $Z^* \le 9{,}8$, donc $Z^* \le 9$.`,
        },
        {
          title: 'Recherche de la sélection entière optimale',
          body: String.raw`Testons les combinaisons les plus prometteuses :

| Sélection | Poids | Valeur | Verdict |
| --- | --- | --- | --- |
| PC + téléphone + livre | $5+3+1 = 9$ | $3+4+1 = 8$ | Réalisable |
| Guitare + téléphone + tablette | $4+3+4 = 11$ | $2+4+3 = 9$ | Réalisable |
| Guitare + téléphone + livre | $4+3+1 = 8$ | $2+4+1 = 7$ | Réalisable |
| PC + tablette + livre | $5+4+1 = 10$ | $3+3+1 = 7$ | Réalisable |
| Guitare + PC + téléphone | $4+5+3 = 12$ | $2+3+4 = 9$ | Non réalisable |
| Guitare + PC + livre | $10$ | $6$ | Réalisable |
| Tous les objets | $17$ | $13$ | Non réalisable |

La meilleure valeur réalisable est $9$, atteinte par $x^* = (1\,;\,0\,;\,1\,;\,0\,;\,1)$ (guitare, téléphone, tablette) avec un poids de $11$ kg. On vérifie $Z^* = 9 \le 9{,}8 = Z'$.`,
        },
      ],
      answer: String.raw`Relaxation : $x'=(0\,;\,3/5\,;\,1\,;\,1\,;\,1)$, $Z'=9{,}8$ (borne supérieure). Optimum entier : $x^*=(1\,;\,0\,;\,1\,;\,0\,;\,1)$ (guitare + téléphone + tablette), poids $11$, $Z^*=9$.`,
    },
    {
      id: 'ch7-ex2',
      title: 'Arbre Branch and Bound (RO_06)',
      source: 'RO_06 · Exemple Branch and Bound',
      tags: ['Branch and Bound', 'PLNE'],
      difficulty: 'Difficile',
      statement: String.raw`Résoudre le programme en nombres entiers suivant par la méthode Branch and Bound :

$$\max Z = 3x_1 + x_2$$
$$4x_1 + 2x_2 \le 11$$
$$x_1, x_2 \in \mathbb{Z}_+.$$

Détailler chaque nœud de l’arbre (relaxation, borne, branchement, élagage) et conclure.`,
      solution: [
        {
          title: 'Nœud P1 — relaxation initiale',
          body: String.raw`On relâche $x_1, x_2 \in \mathbb{Z}_+$ en $x_1, x_2 \ge 0$. Le problème a deux variables : on peut le résoudre graphiquement ou par simplexe.

$$\max Z = 3x_1 + x_2 \quad \text{s.c.} \quad 4x_1 + 2x_2 \le 11,\quad x_1, x_2 \ge 0.$$

Les sommets sont $(0,0)$ ($Z = 0$), $(0\,;\,11/2)$ ($Z = 5{,}5$) et $(11/4\,;\,0)$ ($Z = 33/4 = 8{,}25$). L’optimum relaxé est donc :

$$x' = \left(\frac{11}{4}\,;\,0\right) = (2{,}75\,;\,0), \qquad Z_1 = \frac{33}{4} = 8{,}25.$$

$x_1$ est fractionnaire : on branche sur $x_1$ en deux sous-problèmes $x_1 \le 2$ et $x_1 \ge 3$.`,
        },
        {
          title: 'Nœud P2 — x1 ≤ 2',
          body: String.raw`On ajoute $x_1 \le 2$ à la relaxation. La solution optimale est :

$$x' = \left(2\,;\,\frac{3}{2}\right), \qquad Z_2 = 3(2) + \frac{3}{2} = \frac{15}{2} = 7{,}5.$$

$x_2$ est fractionnaire : on branche sur $x_2$ avec $x_2 \le 1$ ($P_4$) et $x_2 \ge 2$ ($P_5$).`,
        },
        {
          title: 'Nœud P3 — x1 ≥ 3',
          body: String.raw`On ajoute $x_1 \ge 3$. Alors $4x_1 \ge 12$, donc $4x_1 + 2x_2 \ge 12 + 2x_2 \ge 12 > 11$ (car $x_2 \ge 0$). Aucune solution réalisable : **$P_3$ est infaisable**, on l’élague.`,
        },
        {
          title: 'Nœud P4 — x1 ≤ 2 et x2 ≤ 1',
          body: String.raw`Avec $x_2 \le 1$, la solution optimale de la relaxation est $x_1 = 2$, $x_2 = 1$ : en effet, $4(2) + 2(1) = 10 \le 11$ et $Z = 3(2) + 1 = 7$. Toute autre valeur entière faisable avec $x_1 \le 2$ et $x_2 \le 1$ donne moins.

La solution est **entière** : on met à jour l’incumbent $\underline{Z} = 7$ (meilleure solution entière connue) et on élague $P_4$.`,
        },
        {
          title: 'Nœud P5 — x1 ≤ 2 et x2 ≥ 2',
          body: String.raw`Avec $x_2 \ge 2$, la contrainte donne $4x_1 \le 11 - 4 = 7$, donc $x_1 \le 7/4$. La solution relaxée est :

$$x' = \left(\frac{7}{4}\,;\,2\right), \qquad Z_5 = 3\left(\frac{7}{4}\right) + 2 = \frac{21}{4} + 2 = \frac{29}{4} = 7{,}25.$$

Comme $7{,}25 > 7 = \underline{Z}$, la méthode du cours ne coupe pas $P_5$ sur la borne continue et poursuit le branchement (remarque : comme $Z = 3x_1 + x_2$ est à coefficients entiers, toute solution entière dans $P_5$ a une valeur entière $\le \lfloor 7{,}25 \rfloor = 7$, qui ne pourrait de toute façon pas dépasser strictement $7$). $x_1$ est fractionnaire : on branche sur $x_1$ en $x_1 \le 1$ ($P_6$) et $x_1 \ge 2$ ($P_7$).`,
        },
        {
          title: 'Nœuds P6 et P7',
          body: String.raw`**$P_6$ :** $x_1 \le 1$, $x_2 \ge 2$ (et $x_1 \le 2$ déjà présent). La solution relaxée est $x_1 = 1$, $x_2 = 7/2$ (car $4 + 2x_2 \le 11 \Rightarrow x_2 \le 3{,}5$), avec :

$$Z_6 = 3(1) + \frac{7}{2} = \frac{13}{2} = 6{,}5.$$

La borne supérieure $6{,}5$ est strictement inférieure à l’incumbent $7$ : aucune solution entière de $P_6$ ne peut battre $7$. On **élague par la borne**.

**$P_7$ :** $x_1 \ge 7/4 \Rightarrow x_1 \ge 2$ (entier) et on avait $x_1 \le 2$ : donc $x_1 = 2$. Avec $x_2 \ge 2$, $4(2) + 2(2) = 12 > 11$ : **infaisable**, on élague.`,
        },
        {
          title: 'Conclusion',
          body: String.raw`Tous les nœuds sont élagués (infaisables, entiers ou bornés par l’incumbent). La meilleure solution entière trouvée est donc optimale :

$$x_1^* = 2,\qquad x_2^* = 1,\qquad Z^* = 7.$$

| Nœud | Solution relaxée | Valeur | Décision |
| --- | --- | --- | --- |
| $P_1$ | $(2{,}75\,;\,0)$ | $8{,}25$ | Brancher sur $x_1$ |
| $P_2$ ($x_1\le 2$) | $(2\,;\,1{,}5)$ | $7{,}5$ | Brancher sur $x_2$ |
| $P_3$ ($x_1\ge 3$) | — | — | Infaisable |
| $P_4$ ($x_2\le 1$) | $(2\,;\,1)$ | $7$ | Entière, incumbent $= 7$ |
| $P_5$ ($x_2\ge 2$) | $(1{,}75\,;\,2)$ | $7{,}25$ | Brancher sur $x_1$ |
| $P_6$ ($x_1\le 1$) | $(1\,;\,3{,}5)$ | $6{,}5$ | Élagué par la borne |
| $P_7$ ($x_1\ge 2$) | — | — | Infaisable |`,
        },
      ],
      answer: String.raw`Arbre B&B : $P_1$ $(11/4,0)$ $Z=8{,}25$ ; $P_2$ $(2,3/2)$ $Z=7{,}5$ ; $P_3$ infaisable ; $P_4$ $(2,1)$ entière $Z=7$ (incumbent) ; $P_5$ $(7/4,2)$ $Z=7{,}25$ ; $P_6$ $(1,7/2)$ $Z=6{,}5$ élagué ; $P_7$ infaisable. Optimum : $x^*=(2\,;\,1)$, $Z^*=7$.`,
    },
    {
      id: 'ch7-ex3',
      title: 'Arrondir la relaxation : que se passe-t-il ? (RO_06)',
      source: 'RO_06 · Problème d’arrondissement',
      tags: ['PLNE', 'Relaxation', 'Arrondi'],
      difficulty: 'Moyen',
      statement: String.raw`Soit le programme en nombres entiers :

$$\max Z = 8x_1 + 5x_2$$
$$x_1 + x_2 \le 6$$
$$9x_1 + 5x_2 \le 45$$
$$x_1, x_2 \in \mathbb{Z}_+.$$

1. Donner la solution optimale de la relaxation linéaire.
2. Tester les quatre arrondis $(4,2)$, $(4,3)$, $(3,3)$, $(3,2)$ : sont-ils réalisables ? optimaux ?
3. Donner la solution optimale entière et vérifier la borne supérieure.`,
      solution: [
        {
          title: 'Relaxation linéaire',
          body: String.raw`Le cours donne la solution optimale de la relaxation :

$$x' = \left(\frac{15}{4}\,;\,\frac{9}{4}\right) = (3{,}75\,;\,2{,}25), \qquad Z' = 8\left(\frac{15}{4}\right) + 5\left(\frac{9}{4}\right) = 30 + \frac{45}{4} = 41{,}25.$$

On vérifie la réalisabilité : $3{,}75 + 2{,}25 = 6 \le 6$ et $9(3{,}75) + 5(2{,}25) = 33{,}75 + 11{,}25 = 45 \le 45$.`,
        },
        {
          title: 'Test des arrondis',
          body: String.raw`| Point | Contrainte 1 : $x_1+x_2 \le 6$ | Contrainte 2 : $9x_1+5x_2 \le 45$ | Réalisable ? | $Z = 8x_1+5x_2$ |
| --- | --- | --- | --- | --- |
| $(4,2)$ | $6 \le 6$ | $36+10 = 46 > 45$ | Non | — |
| $(4,3)$ | $7 > 6$ | $36+15 = 51 > 45$ | Non | — |
| $(3,3)$ | $6 \le 6$ | $27+15 = 42 \le 45$ | Oui | $24+15 = 39$ |
| $(3,2)$ | $5 \le 6$ | $27+10 = 37 \le 45$ | Oui | $24+10 = 34$ |

Les arrondis vers le haut sont infaisables ; les arrondis vers le bas sont réalisables mais pas optimaux.`,
        },
        {
          title: 'Solution optimale entière',
          body: String.raw`Le point $x^* = (5,0)$ vérifie $5 \le 6$ et $9(5) = 45 \le 45$. Sa valeur est $Z^* = 8(5) = 40$. Tout point entier faisable a une valeur $\le 41{,}25$, donc $\le 41$ ; montrons qu’aucun point entier faisable ne donne $41$ ou plus.

- Si $x_1 \le 4$ : $Z = 8x_1 + 5x_2 \le 8(4) + 5(6 - 4) = 32 + 10 = 42$ (et la contrainte 2 limite encore). Essayons $x_1 = 4$ : $x_1 + x_2 \le 6 \Rightarrow x_2 \le 2$, mais $9(4) + 5(2) = 46 > 45$, donc $x_2 \le 1$ : $Z \le 32 + 5 = 37$. Pour $x_1 \le 3$ : $Z \le 8(3) + 5(6 - 3) = 24 + 15 = 39$.
- Si $x_1 \ge 5$ : $9x_1 \ge 45$, donc $x_2 = 0$ et $x_1 \le 5$ (car $9(6) = 54 > 45$) : seul $(5,0)$, $Z = 40$.

Le maximum est donc $Z^* = 40$ en $(5,0)$. On vérifie la borne de la relaxation : $Z^* = 40 \le 41{,}25 = Z'$.`,
        },
      ],
      answer: String.raw`Relaxation : $x'=(15/4\,;\,9/4)$, $Z'=41{,}25$. Arrondis : $(4,2)$ et $(4,3)$ infaisables ; $(3,3)$ donne $39$, $(3,2)$ donne $34$. Optimum entier : $x^*=(5\,;\,0)$, $Z^*=40 \le 41{,}25$.`,
    },
  ],
};
