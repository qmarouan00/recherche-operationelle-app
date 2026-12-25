export default {
  id: 'ch1',
  number: 1,
  pillarId: 'p1',
  title: 'Modélisation en programmation linéaire',
  subtitle: 'Traduire un problème concret en programme linéaire',
  duration: '45 min',
  source: 'RO_01 · TD1',
  description:
    'De la définition de la recherche opérationnelle à la construction complète d’un modèle : variables de décision, fonction objectif, contraintes et conditions de signe.',
  noteTemplate: String.raw`# Fiche de synthèse — Modélisation PL

## 1. Les 4 étapes de la modélisation
1. **Variables de décision** : que cherche-t-on à déterminer ? (quantités, surfaces, nombres de lots…)
2. **Fonction objectif** : que veut-on maximiser (profit, marge, rendement) ou minimiser (coût, distance, temps) ?
3. **Contraintes** : ressources disponibles ($\le$), exigences minimales ($\ge$), bilans ou égalités ($=$).
4. **Conditions de signe** : $x_i \ge 0$ sauf indication contraire (variable libre ou non positive).

## 2. Linéarité
- Chaque terme est un coefficient constant multiplié par **une seule** variable.
- Pas de produit $x_1 x_2$, pas de carré, pas de racine, pas de fraction de variables.
- Additivité + proportionnalité.

## 3. Mon problème type
- Variables : ...
- Objectif : $\max Z = ...$ ou $\min Z = ...$
- Contraintes : ...
- Signes : ...

## 4. Pièges à éviter
- Oublier de convertir les unités (année → mois, kg → g).
- Écrire $x_1 + x_2 \le 1$ au lieu de $x_1 + x_2 = 1$ pour un mélange.
- Confondre « au moins » ($\ge$) et « au plus » ($\le$).
- Écrire une contrainte de liaison avec un second membre oublié (ex. $x_2 \le 2x_1$).
`,
  essentiel: String.raw`## Qu’est-ce que la recherche opérationnelle ?

:::def Recherche opérationnelle (RO)
La **recherche opérationnelle** est la discipline qui applique des méthodes scientifiques (mathématiques, statistiques, algorithmique) à la **prise de décision** : elle cherche la meilleure solution possible — dite **optimale** — parmi un ensemble de solutions réalisables, sous des contraintes de ressources.
:::

La programmation linéaire (PL) est le modèle de base de la RO. Elle intervient dès que l’on veut répartir des ressources limitées entre des activités concurrentes, avec un objectif et des contraintes qui s’expriment **linéairement**.

:::def Programme linéaire
Un programme linéaire est un problème d’optimisation de la forme :

$$\max\ (\text{ou }\min)\ Z = c_1x_1 + c_2x_2 + \dots + c_nx_n$$

sous les contraintes :

$$a_{i1}x_1 + a_{i2}x_2 + \dots + a_{in}x_n\ \ (\le,\ \ge,\ =)\ \ b_i \qquad (i=1,\dots,m)$$

et les conditions de signe : $x_j \ge 0$ (ou $x_j \le 0$, ou $x_j$ libre) pour $j=1,\dots,n$.
:::

### Les trois composantes d’un modèle

| Composante | Question à se poser | Exemple |
| --- | --- | --- |
| Variables de décision | Que puis-je choisir ? | Nombre de chaises $x_1$, nombre de tables $x_2$ |
| Fonction objectif | Que veux-je optimiser ? | $\max Z = 45x_1 + 80x_2$ (profit) |
| Contraintes | Quelles limites je ne peux pas dépasser ? | $2x_1 + 4x_2 \le 160$ (heures de menuiserie) |

## La méthode de modélisation en 4 étapes

:::methode De l’énoncé au modèle
1. **Lire et repérer** : identifier les activités (ce que l’on décide) et les ressources (ce qui est limité).
2. **Définir les variables** : donner un nom, une unité et un sens précis à chaque variable de décision.
3. **Écrire l’objectif** : traduire « maximiser le profit », « minimiser le coût », etc. en une somme de coefficients fois les variables.
4. **Traduire chaque phrase en contrainte** : une phrase = une inégalité ou une égalité ; terminer par les conditions de signe.
:::

:::exam À retenir pour l’examen
Un modèle est complet si et seulement s’il contient : **la définition des variables**, **la fonction objectif avec son sens (max/min)**, **toutes les contraintes**, et **les conditions de signe**. Justifier chaque contrainte en une phrase (ex. « contrainte de disponibilité de la matière première ») rapporte souvent des points.
:::

## Linéarité : ce qui est autorisé, ce qui ne l’est pas

| Expression | Linéaire ? | Pourquoi |
| --- | --- | --- |
| $3x_1 + 5x_2$ | Oui | Somme de coefficients constants fois une variable |
| $2x_1 - x_2 \le 10$ | Oui | Inégalité linéaire |
| $x_1 x_2$ | Non | Produit de deux variables |
| $x_1^2 + x_2$ | Non | Puissance non linéaire |
| $x_1 / x_2$ | Non | Quotient de variables |
| $0{,}5x_1 + 0{,}25x_2 \le 4$ | Oui | Les coefficients peuvent être décimaux |

## Max ou min ?

Rien ne change dans la structure du modèle : seul le sens de l’optimisation change. Pour passer d’un problème à l’autre, on utilise la relation :

$$\max Z = -\min(-Z) \qquad \text{et} \qquad \min Z = -\max(-Z).$$

Cette transformation sera utile pour appliquer le simplexe (qui travaille par défaut sur une maximisation).
`,
  details: String.raw`## Exemple guidé 1 — Atelier de fabrication (cours RO_01, Exemple 1)

Un atelier fabrique deux produits à partir de trois ressources. On note $x_1$ le nombre de produits du type 1 et $x_2$ le nombre de produits du type 2.

- Profit unitaire : 3 pour le produit 1, 5 pour le produit 2.
- Contraintes : $x_1 \le 4$ ; $2x_2 \le 12$ ; $3x_1 + 2x_2 \le 18$.
- Signes : $x_1, x_2 \ge 0$.

Le modèle s’écrit :

$$\max Z = 3x_1 + 5x_2$$
$$x_1 \le 4$$
$$2x_2 \le 12 \iff x_2 \le 6$$
$$3x_1 + 2x_2 \le 18$$
$$x_1, x_2 \ge 0$$

**Lecture des contraintes :** la première limite la quantité de produit 1 (produit A), la deuxième limite la quantité de produit 2 (produit B), la troisième est une contrainte commune aux deux produits (ressource partagée). Par résolution graphique (accessible via le preset correspondant du Plan 2D), l’optimum est $(x_1,x_2) = (2,6)$ avec $Z_{\max} = 36$.

## Exemple guidé 2 — Deux produits, deux ressources (cours)

Une entreprise fabrique deux produits en quantités $x_1$ et $x_2$. Les temps disponibles sont 9 heures pour chaque ressource et les consommations sont :

| Ressource | Produit 1 | Produit 2 | Disponibilité |
| --- | --- | --- | --- |
| Ressource 1 | 2 | 1 | 9 |
| Ressource 2 | 1 | 2 | 9 |

Chaque unité de produit 1 rapporte 10, coûte 2 de matière et 5 de main-d’œuvre ; chaque unité de produit 2 rapporte 8, coûte 2 de matière et 4 de main-d’œuvre. Le profit net s’écrit :

$$Z = (10x_1 + 8x_2) - (2x_1 + 2x_2) - (5x_1 + 4x_2)$$
$$Z = (10-2-5)x_1 + (8-2-4)x_2 = 3x_1 + 2x_2.$$

D’où le modèle :

$$\max Z = 3x_1 + 2x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 9,\quad x_1 + 2x_2 \le 9,\quad x_1,x_2 \ge 0.$$

:::piege Piège classique
Ne pas oublier de **soustraire tous les coûts** du chiffre d’affaires avant d’écrire l’objectif. Ici, le coefficient de $x_1$ est $10-2-5 = 3$ et non $10$.
:::

## Tableau de traduction des phrases en contraintes

| Formulation dans l’énoncé | Traduction mathématique |
| --- | --- |
| « au plus », « au maximum », « ne peut pas dépasser », « disponible » | $\le$ |
| « au moins », « au minimum », « au moins … unités », « exige » | $\ge$ |
| « exactement », « doit contenir 1 kg », « équilibre » | $=$ |
| « au moins 10 chaises » | $x_1 \ge 10$ |
| « les tables ne dépassent pas le double des chaises » | $x_2 \le 2x_1$, soit $x_2 - 2x_1 \le 0$ |
| « proportion de mélange » | somme des proportions $= 1$ |
| « quantité non négative » | $x_i \ge 0$ |

## Contraintes de bilan (flux)

Dans un problème de production avec stock, la quantité disponible au début du mois, augmentée de la production, diminuée de la demande, donne le stock de fin de mois :

$$\text{Stock initial} + \text{Production} - \text{Demande} = \text{Stock final}.$$

Exemple (TD1, exercice 4) : $I_0 + x_1 + y_1 - 200 = I_1$, avec $I_0 = 100$.

## Bonnes pratiques de rédaction

1. **Définir chaque variable par une phrase** : « $x_1$ : nombre de chaises fabriquées par semaine ».
2. **Préciser l’unité de temps** : par mois, par semaine, par jour. Convertir les données annuelles (diviser par 12).
3. **Numéroter les contraintes** pour pouvoir les citer dans la solution.
4. **Vérifier les unités** de chaque terme d’une contrainte : tous les termes doivent être dans la même unité.
5. **Tester un point réalisable simple** (souvent l’origine ou zéro production) pour vérifier le sens des inégalités.

:::note Variables entières ou binaires
Un programme linéaire **en nombres entiers** (PLNE) ajoute $x_i \in \mathbb{N}$ ou $x_i \in \{0,1\}$. Le modèle linéaire continu correspondant s’appelle sa **relaxation linéaire** (chapitre 7). Pour un problème de recrutement (exercice 5 du TD1), les variables doivent être entières.
:::

## Synthèse : les questions à se poser

| Étape | Si vous bloquez, demandez-vous… |
| --- | --- |
| Variables | « Qu’est-ce que je peux choisir librement pour améliorer la situation ? » |
| Objectif | « Qu’est-ce qui est compté comme bon (max) ou mauvais (min) ? » |
| Contraintes | « Qu’est-ce qui m’empêche de choisir des valeurs infinies ? » |
| Signes | « Une quantité négative aurait-elle un sens ici ? » |
`,
  exercices: [
    {
      id: 'ch1-ex1',
      title: 'Transport de conteneurs (TD1 · Exercice 1)',
      source: 'TD1 · Exercice 1',
      tags: ['Transport', 'Modélisation'],
      difficulty: 'Facile',
      statement: String.raw`Trois magasins $A$, $B$ et $C$ ont commandé chacun $200$ conteneurs. Deux dépôts sont disponibles : le dépôt $D_1$ dispose de $250$ conteneurs et le dépôt $D_2$ de $450$ conteneurs. Les coûts de transport par conteneur sont donnés dans le tableau suivant :

| Origine \ Destination | Magasin $A$ | Magasin $B$ | Magasin $C$ |
| --- | --- | --- | --- |
| Dépôt $D_1$ | 3,4 | 2,2 | 2,9 |
| Dépôt $D_2$ | 3,4 | 2,4 | 2,5 |

Formuler un programme linéaire qui minimise le coût total de transport des conteneurs des dépôts vers les magasins.`,
      solution: [
        {
          title: 'Variables de décision',
          body: String.raw`On note $x_{ij}$ le nombre de conteneurs expédiés du dépôt $D_i$ vers le magasin $j$, avec $i \in \{1,2\}$ et $j \in \{A,B,C\}$. Il y a donc $2 \times 3 = 6$ variables : $x_{1A}, x_{1B}, x_{1C}, x_{2A}, x_{2B}, x_{2C}$.`,
        },
        {
          title: 'Fonction objectif',
          body: String.raw`On minimise la somme des coûts unitaires multipliés par les quantités transportées :

$$\min Z = 3{,}4x_{1A} + 2{,}2x_{1B} + 2{,}9x_{1C} + 3{,}4x_{2A} + 2{,}4x_{2B} + 2{,}5x_{2C}.$$`,
        },
        {
          title: 'Contraintes de disponibilité (dépôts)',
          body: String.raw`Chaque dépôt ne peut pas expédier plus que les conteneurs disponibles :

$$x_{1A} + x_{1B} + x_{1C} \le 250 \qquad (D_1)$$
$$x_{2A} + x_{2B} + x_{2C} \le 450 \qquad (D_2)$$`,
        },
        {
          title: 'Contraintes de satisfaction de la demande (magasins)',
          body: String.raw`Chaque magasin doit recevoir exactement les $200$ conteneurs commandés :

$$x_{1A} + x_{2A} = 200 \qquad (A)$$
$$x_{1B} + x_{2B} = 200 \qquad (B)$$
$$x_{1C} + x_{2C} = 200 \qquad (C)$$`,
        },
        {
          title: 'Conditions de signe et modèle complet',
          body: String.raw`$$x_{ij} \ge 0 \quad \forall i \in \{1,2\},\ \forall j \in \{A,B,C\}.$$

Remarque : l’offre totale est $250 + 450 = 700$ conteneurs pour une demande totale de $3 \times 200 = 600$ ; les contraintes des dépôts sont donc des inégalités $\le$ et non des égalités.`,
        },
      ],
      answer: String.raw`$\min Z = 3{,}4x_{1A} + 2{,}2x_{1B} + 2{,}9x_{1C} + 3{,}4x_{2A} + 2{,}4x_{2B} + 2{,}5x_{2C}$ sous $x_{1A}+x_{1B}+x_{1C}\le 250$, $x_{2A}+x_{2B}+x_{2C}\le 450$, $x_{1j}+x_{2j}=200$ pour $j=A,B,C$, et $x_{ij}\ge 0$.`,
    },
    {
      id: 'ch1-ex2',
      title: 'Production de deux produits A et B (TD1 · Exercice 2)',
      source: 'TD1 · Exercice 2',
      tags: ['Production', 'Modélisation'],
      difficulty: 'Facile',
      statement: String.raw`Une entreprise fabrique deux produits $A$ et $B$. Le marché peut absorber au maximum $7\,000$ unités de $A$ et $10\,000$ unités de $B$ par mois. La disponibilité annuelle en matière première est de $96\,000$ kg. Il faut $7$ kg de matière première pour une unité de $A$ et $5$ kg pour une unité de $B$. Le profit unitaire est de $3$ dollars pour $A$ et de $2$ dollars pour $B$.

Formuler le programme linéaire qui maximise le profit mensuel de l’entreprise.`,
      solution: [
        {
          title: 'Variables de décision',
          body: String.raw`$x_A$ : nombre d’unités de produit $A$ fabriquées **par mois** ;
$x_B$ : nombre d’unités de produit $B$ fabriquées **par mois**.`,
        },
        {
          title: 'Fonction objectif',
          body: String.raw`$$\max Z = 3x_A + 2x_B \quad \text{(profit mensuel en dollars)}.$$`,
        },
        {
          title: 'Contraintes du marché',
          body: String.raw`$$x_A \le 7\,000, \qquad x_B \le 10\,000.$$`,
        },
        {
          title: 'Contrainte de matière première — attention à l’unité',
          body: String.raw`La disponibilité est donnée **par an** alors que les variables sont mensuelles. On la convertit :

$$96\,000\ \text{kg/an} \div 12 = 8\,000\ \text{kg/mois}.$$

La consommation mensuelle est $7x_A + 5x_B$ kg, d’où :

$$7x_A + 5x_B \le 8\,000.$$

:::note
Dans le corrigé, la division est écrite directement $7x_A + 5x_B \le 96\,000/12 = 8\,000$.
:::`,
        },
        {
          title: 'Modèle complet',
          body: String.raw`$$\max Z = 3x_A + 2x_B$$
$$x_A \le 7\,000$$
$$x_B \le 10\,000$$
$$7x_A + 5x_B \le 8\,000$$
$$x_A, x_B \ge 0.$$`,
        },
      ],
      answer: String.raw`$\max Z = 3x_A + 2x_B$ sous $x_A \le 7\,000$, $x_B \le 10\,000$, $7x_A + 5x_B \le 8\,000$, $x_A, x_B \ge 0$.`,
    },
    {
      id: 'ch1-ex3',
      title: 'Mélange pour l’alimentation animale (TD1 · Exercice 3)',
      source: 'TD1 · Exercice 3',
      tags: ['Mélange', 'Modélisation'],
      difficulty: 'Moyen',
      statement: String.raw`Un agriculteur veut produire de la nourriture pour animaux en mélangeant du calcaire, du maïs et du soja. Chaque kilogramme du produit final doit contenir entre $0{,}008$ et $0{,}012$ kg de calcium, au moins $0{,}22$ kg de protéines et au maximum $0{,}05$ kg de fibres.

- $1$ kg de calcaire contient $0{,}38$ kg de calcium et coûte $0{,}1$ dollar.
- $1$ kg de maïs contient $0{,}001$ kg de calcium, $0{,}09$ kg de protéines, $0{,}02$ kg de fibres et coûte $0{,}2$ dollar.
- $1$ kg de soja contient $0{,}002$ kg de calcium, $0{,}50$ kg de protéines, $0{,}08$ kg de fibres et coûte $0{,}4$ dollar.

Formuler le programme linéaire qui donne la combinaison optimale la moins chère.`,
      solution: [
        {
          title: 'Variables de décision',
          body: String.raw`$x_C$ : quantité de calcaire dans $1$ kg du produit final ;
$x_M$ : quantité de maïs dans $1$ kg du produit final ;
$x_S$ : quantité de soja dans $1$ kg du produit final.

Ces quantités sont les **proportions** du mélange : elles doivent donc totaliser $1$ kg.`,
        },
        {
          title: 'Fonction objectif',
          body: String.raw`$$\min Z = 0{,}1x_C + 0{,}2x_M + 0{,}4x_S.$$`,
        },
        {
          title: 'Contrainte de masse',
          body: String.raw`$$x_C + x_M + x_S = 1.$$`,
        },
        {
          title: 'Contraintes nutritionnelles',
          body: String.raw`**Calcium** (entre $0{,}008$ et $0{,}012$ kg) : le calcaire apporte $0{,}38$ kg de calcium par kg, le maïs $0{,}001$ et le soja $0{,}002$.

$$0{,}008 \le 0{,}38x_C + 0{,}001x_M + 0{,}002x_S \le 0{,}012.$$

Cette double inégalité pourra être écrite comme deux contraintes distinctes :

$$0{,}38x_C + 0{,}001x_M + 0{,}002x_S \ge 0{,}008, \qquad 0{,}38x_C + 0{,}001x_M + 0{,}002x_S \le 0{,}012.$$

**Protéines** (au moins $0{,}22$ kg ; seuls le maïs et le soja en apportent) :

$$0{,}09x_M + 0{,}50x_S \ge 0{,}22.$$

**Fibres** (au maximum $0{,}05$ kg ; maïs et soja seulement) :

$$0{,}02x_M + 0{,}08x_S \le 0{,}05.$$`,
        },
        {
          title: 'Conditions de signe',
          body: String.raw`$$x_C, x_M, x_S \ge 0.$$`,
        },
      ],
      answer: String.raw`$\min Z = 0{,}1x_C + 0{,}2x_M + 0{,}4x_S$ sous $x_C+x_M+x_S=1$, $0{,}008 \le 0{,}38x_C+0{,}001x_M+0{,}002x_S \le 0{,}012$, $0{,}09x_M+0{,}50x_S \ge 0{,}22$, $0{,}02x_M+0{,}08x_S \le 0{,}05$, $x_C,x_M,x_S \ge 0$.`,
    },
    {
      id: 'ch1-ex4',
      title: 'Planification de production sur 3 mois (TD1 · Exercice 4)',
      source: 'TD1 · Exercice 4',
      tags: ['Stock', 'Bilan', 'Modélisation'],
      difficulty: 'Moyen',
      statement: String.raw`Une compagnie planifie sa production sur les $3$ prochains mois. Les demandes sont de $200$ produits au mois 1, $150$ au mois 2 et $400$ au mois 3. Chaque produit peut être fabriqué :

- en horaires normaux, au coût de $2\,000$ dollars par produit, dans la limite de $200$ produits par mois ;
- en heures supplémentaires, au coût de $3\,000$ dollars par produit, sans limite de quantité.

Si la production d’un mois dépasse la demande, le stock de fin de mois coûte $500$ dollars par produit et cet inventaire est reporté au mois suivant (en payant $500$ dollars à la fin de chaque mois où il reste en stock). L’inventaire initial $I_0$ est de $100$ produits (sans coût de stockage initial).

Formuler le programme linéaire qui minimise le coût total sur les $3$ mois.`,
      solution: [
        {
          title: 'Variables de décision',
          body: String.raw`Pour $t = 1, 2, 3$ :

- $x_t$ : nombre de produits fabriqués en horaires normaux au mois $t$ ;
- $y_t$ : nombre de produits fabriqués en heures supplémentaires au mois $t$ ;
- $I_t$ : inventaire à la fin du mois $t$.`,
        },
        {
          title: 'Fonction objectif',
          body: String.raw`$$\min Z = 2\,000(x_1+x_2+x_3) + 3\,000(y_1+y_2+y_3) + 500(I_1+I_2+I_3).$$`,
        },
        {
          title: 'Contraintes de capacité',
          body: String.raw`$$x_1 \le 200, \qquad x_2 \le 200, \qquad x_3 \le 200.$$

Les variables $y_t$ ne sont pas limitées (heures supplémentaires en quantité illimitée).`,
        },
        {
          title: 'Contraintes de bilan de stock',
          body: String.raw`Pour chaque mois : stock initial + production − demande = stock final.

$$I_0 + x_1 + y_1 - 200 = I_1$$
$$I_1 + x_2 + y_2 - 150 = I_2$$
$$I_2 + x_3 + y_3 - 400 = I_3$$

avec $I_0 = 100$.`,
        },
        {
          title: 'Conditions de signe',
          body: String.raw`$$x_t, y_t, I_t \ge 0 \qquad (t=1,2,3).$$

:::note
$I_0 = 100$ est une donnée, pas une variable. Les contraintes de bilan peuvent aussi s’écrire $I_1 = 100 + x_1 + y_1 - 200$, etc.
:::`,
        },
      ],
      answer: String.raw`$\min Z = 2\,000\sum_{t=1}^{3} x_t + 3\,000\sum_{t=1}^{3} y_t + 500\sum_{t=1}^{3} I_t$ sous $x_t \le 200$, $I_0+x_1+y_1-200=I_1$, $I_1+x_2+y_2-150=I_2$, $I_2+x_3+y_3-400=I_3$, $I_0=100$, $x_t,y_t,I_t\ge 0$.`,
    },
    {
      id: 'ch1-ex5',
      title: 'Planning hebdomadaire d’employés (TD1 · Exercice 5)',
      source: 'TD1 · Exercice 5',
      tags: ['Planning', 'Modélisation'],
      difficulty: 'Moyen',
      statement: String.raw`Une compagnie a besoin du nombre d’employés suivant chaque jour de la semaine :

| Jour | Lundi | Mardi | Mercredi | Jeudi | Vendredi | Samedi | Dimanche |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Employés requis | 10 | 12 | 20 | 17 | 15 | 12 | 8 |

Chaque employé travaille $5$ jours consécutifs puis bénéficie de $2$ jours de repos. Par exemple, un employé qui commence le mercredi travaille du mercredi au dimanche et se repose le lundi et le mardi.

Formuler un programme linéaire pour minimiser le nombre d’employés à recruter.

:::note Écart entre les documents
Le sujet PDF du TD1 imprime $5$ employés requis le dimanche, tandis que le corrigé distribué utilise $8$. Nous retenons la valeur $8$ du corrigé ; la démarche est identique avec $5$.
:::`,
      solution: [
        {
          title: 'Variables de décision',
          body: String.raw`Pour chaque jour de la semaine, une variable compte le nombre d’employés qui **commencent** leur période de $5$ jours de travail ce jour-là :

- $x_L$ : nombre d’employés commençant le lundi ;
- $x_{Ma}$ : commençant le mardi ; $x_{Me}$ : le mercredi ; $x_J$ : le jeudi ; $x_V$ : le vendredi ; $x_S$ : le samedi ; $x_D$ : le dimanche.

Chaque employé travaille $5$ jours consécutifs à partir de son jour de début : un employé commençant le jour $j$ travaille les jours $j, j+1, \dots, j+4$ (modulo la semaine).`,
        },
        {
          title: 'Fonction objectif',
          body: String.raw`On minimise le nombre total d’employés recrutés :

$$\min Z = x_L + x_{Ma} + x_{Me} + x_J + x_V + x_S + x_D.$$`,
        },
        {
          title: 'Contraintes de couverture quotidienne',
          body: String.raw`Pour chaque jour, la somme des employés dont la période de $5$ jours inclut ce jour doit être au moins égale au besoin.

$$x_L + x_J + x_V + x_S + x_D \ge 10 \qquad (\text{lundi})$$
$$x_{Ma} + x_L + x_D + x_S + x_V \ge 12 \qquad (\text{mardi})$$
$$x_{Me} + x_{Ma} + x_L + x_D + x_S \ge 20 \qquad (\text{mercredi})$$
$$x_J + x_{Me} + x_{Ma} + x_L + x_D \ge 17 \qquad (\text{jeudi})$$
$$x_V + x_J + x_{Me} + x_{Ma} + x_L \ge 15 \qquad (\text{vendredi})$$
$$x_S + x_V + x_J + x_{Me} + x_{Ma} \ge 12 \qquad (\text{samedi})$$
$$x_D + x_S + x_V + x_J + x_{Me} \ge 8 \qquad (\text{dimanche})$$`,
        },
        {
          title: 'Conditions de signe et de divisibilité',
          body: String.raw`$$x_L, x_{Ma}, x_{Me}, x_J, x_V, x_S, x_D \in \mathbb{N}.$$

Dans le cadre d’un programme linéaire continu, on écrit simplement $x_i \ge 0$ ; pour obtenir un nombre entier d’employés, il faut ajouter la contrainte d’intégralité (PLNE).

:::note Vérification
Chaque variable apparaît dans exactement $5$ contraintes (les $5$ jours travaillés) et le total des seconds membres vaut $10+12+20+17+15+12+8 = 94$. Ainsi $5\sum x_i \ge 94$, donc $\sum x_i \ge 18{,}8$, soit au moins $19$ employés.
:::`,
        },
      ],
      answer: String.raw`$\min Z = x_L+x_{Ma}+x_{Me}+x_J+x_V+x_S+x_D$ sous les $7$ contraintes de couverture quotidienne (somme des $5$ variables des jours travaillés $\ge$ besoin du jour) et $x_i \ge 0$ (entiers).`,
    },
  ],
};
