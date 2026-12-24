export default {
  id: 'ch9',
  number: 9,
  pillarId: 'p5',
  title: 'Examen de la session normale 2025–2026 (SMI-S5)',
  subtitle: 'Sujet complet corrigé : modélisation, simplexe et vérification graphique',
  duration: '1 h 30 (épreuve) · 55 min de correction guidée',
  source: 'Examen Normale RO 2026 · SMI-S5',
  description:
    'Travailler le sujet officiel de la session normale 2025–2026 : formulation d’un programme linéaire (Exercice I), résolution par le simplexe avec tableaux obligatoires puis vérification graphique (Exercice II), et un problème de révision en graphes clairement signalé comme hors sujet.',
  noteTemplate: String.raw`# Fiche de révision — Examen 2026

## Sujet officiel (PDF)
- **Exercice I** : formulation d'un PL — chaises et tables, 3 départements, 2 contraintes supplémentaires.
- **Exercice II a** : simplexe avec tableaux OBLIGATOIRES.
- **Exercice II b** : méthode graphique + vérification de la même solution.
- Le PDF officiel ne contient **que** ces deux exercices.

## Réflexes Exercice I
- Variables : $x_1$ = chaises, $x_2$ = tables.
- Objectif : $\max Z = 45x_1 + 80x_2$.
- Contraintes : $2x_1+4x_2\le160$, $3x_1+2x_2\le180$, $x_1+3x_2\le120$, $x_1\ge10$, $x_2\le2x_1$, $x_1,x_2\ge0$.

## Réflexes Exercice II
- Forme standard : $+e_1,e_2,e_3$.
- Pivots : $x_2$ entre / $e_2$ sort (pivot 2) ; $x_1$ entre / $e_3$ sort (pivot 1/2).
- Optimum : $x_1=2$, $x_2=5$, $e_1=1$, $e_2=e_3=0$, $Z_{\max}=31$.
- Graphique : sommets $(0,0),(5,0),(3,4),(2,5),(0,6)$ ; maximum en $(2,5)$.

## Mon erreur à éviter
- [ ] Ai-je écrit la ligne $-Z$ et lu $Z = -C$ ?
- [ ] Ai-je vérifié les rapports minimaux ?
- [ ] Ai-je conclu les DEUX méthodes par $(2,5)$, $Z=31$ ?
`,
  essentiel: String.raw`## Le sujet officiel en un coup d’œil

L’épreuve est celle de la **session normale 2025–2026**, filière **SMI — semestre 5**, module **Recherche opérationnelle**, de durée **1 h 30 min**. Le PDF fourni comporte **deux exercices** :

| Exercice | Thème | Travail demandé |
| --- | --- | --- |
| Exercice I | Modélisation d’un programme linéaire (chaises et tables) | **Formuler** le problème |
| Exercice II a | Algorithme du simplexe | Résoudre avec **la méthode du tableau OBLIGATOIRE** |
| Exercice II b | Méthode graphique | Appliquer la méthode graphique et **vérifier la même solution** |

:::note Troisième problème de ce chapitre
Le PDF de l’examen ne contient **pas** de troisième exercice. Le « Problème 3 » proposé dans les exercices de ce chapitre est un exercice de **révision en théorie des graphes** (TD Graphes), signalé comme **hors sujet officiel**.
:::

## Exercice I — le réflexe modélisation

Il faut traduire chaque phrase en une inéquation linéaire. On pose :

- $x_1$ = nombre de chaises produites par semaine ;
- $x_2$ = nombre de tables produites par semaine.

L’objectif est de **maximiser le profit** : $Z = 45x_1 + 80x_2$. Les trois départements donnent trois contraintes de capacité, les deux contraintes supplémentaires donnent $x_1 \ge 10$ et $x_2 \le 2x_1$, et les quantités sont non négatives.

$$\max Z = 45x_1 + 80x_2$$
$$\text{s.c.}\quad
\begin{cases}
2x_1 + 4x_2 \le 160 & \text{(menuiserie)}\\
3x_1 + 2x_2 \le 180 & \text{(assemblage)}\\
x_1 + 3x_2 \le 120 & \text{(finition)}\\
x_1 \ge 10 & \text{(obligation contractuelle)}\\
x_2 \le 2x_1 & \text{(demande du marché)}\\
x_1 \ge 0,\; x_2 \ge 0. &
\end{cases}$$

:::methode Vérifier une formulation
1. Chaque variable est définie en français (une quantité, une unité).
2. L’objectif est linéaire et son sens (max ou min) est précisé.
3. Chaque donnée numérique du tableau apparaît au bon endroit : coefficient de ressource dans la bonne ligne, capacité dans le bon second membre.
4. Chaque phrase de contrainte logique devient une inéquation : « au moins 10 chaises » $\Rightarrow x_1 \ge 10$ ; « au plus le double » $\Rightarrow x_2 \le 2x_1$.
5. Les contraintes de signe $x_1 \ge 0$, $x_2 \ge 0$ ne sont jamais oubliées.
:::

## Exercice II — simplexe puis graphique

Le programme à résoudre est :

$$\max Z = 3x_1 + 5x_2 \quad \text{s.c.} \quad 2x_1 + x_2 \le 10,\quad x_1 + 2x_2 \le 12,\quad x_1 + x_2 \le 7,\quad x_1, x_2 \ge 0.$$

### a) Simplexe : la méthode du tableau est OBLIGATOIRE

On introduit les variables d’écart $e_1, e_2, e_3 \ge 0$ une par contrainte. La base initiale est $\{e_1, e_2, e_3\}$, avec $x_1 = x_2 = 0$. Deux itérations suffisent :

1. $x_2$ entre (coefficient 5), $e_2$ sort (rapport minimal $12/2 = 6$), pivot $2$.
2. $x_1$ entre (coefficient $1/2$), $e_3$ sort (rapport minimal $1/(1/2) = 2$), pivot $1/2$.

Le tableau final donne $x_1 = 2$, $x_2 = 5$, $e_1 = 1$, $e_2 = e_3 = 0$, et $Z_{\max} = 31$.

### b) Méthode graphique : la vérification

On trace les trois droites frontières $2x_1+x_2=10$, $x_1+2x_2=12$ et $x_1+x_2=7$ dans le quadrant positif. Les sommets du polygone des solutions réalisables sont :

| Sommet $(x_1,x_2)$ | $(0,0)$ | $(5,0)$ | $(3,4)$ | $(2,5)$ | $(0,6)$ |
| --- | --- | --- | --- | --- | --- |
| $Z = 3x_1+5x_2$ | 0 | 15 | 29 | **31** | 30 |

Le maximum est atteint au sommet $(2,5)$ avec $Z = 31$ : c’est bien la même solution que celle trouvée par le simplexe.

:::exam Ce qu’il faut absolument montrer à l’examen
- Pour le simplexe : les **tableaux** successifs, avec la variable entrante, la variable sortante, le pivot et les rapports.
- Pour le graphique : les **trois droites**, la région réalisable et les **sommets** avec la valeur de $Z$.
- Une **phrase de conclusion** commune aux deux méthodes : $x_1^* = 2$, $x_2^* = 5$, $Z_{\max} = 31$.
:::
`,
  details: String.raw`## Lecture fidèle du sujet

Le PDF de l’examen comporte le texte suivant, sans question supplémentaire :

- **Exercice I** : un fabricant de meubles produit des chaises et des tables dans trois départements (menuiserie, assemblage, finition). Le tableau fournit les heures consommées par unité et le profit par unité. Les capacités hebdomadaires sont 160 h en menuiserie, 180 h en assemblage et 120 h en finition. Deux contraintes supplémentaires s’ajoutent : au moins 10 chaises par semaine, et un nombre de tables ne dépassant pas le double du nombre de chaises. Les quantités sont non négatives. La question est : « Formuler ce problème comme un problème de programmation linéaire. »
- **Exercice II** : $a.$ « En utilisant le simplexe (la méthode du tableau est OBLIGATOIRE) » pour $\max Z = 3x_1+5x_2$ sous $2x_1+x_2 \le 10$, $x_1+2x_2 \le 12$, $x_1+x_2 \le 7$, $x_1,x_2 \ge 0$ ; $b.$ « Appliquer la méthode graphique sur le P.L. et vérifier que vous obtenez la même solution. »

Il n’y a **pas** de troisième exercice dans le PDF. Le problème 3 de révision en graphes ne fait pas partie du sujet.

## Exercice I : détails de la formulation

Le tableau de données se traduit ligne par ligne :

| Département | Chaises ($x_1$) | Tables ($x_2$) | Capacité | Contrainte |
| --- | --- | --- | --- | --- |
| Menuiserie | 2 | 4 | 160 | $2x_1+4x_2 \le 160$ |
| Assemblage | 3 | 2 | 180 | $3x_1+2x_2 \le 180$ |
| Finition | 1 | 3 | 120 | $x_1+3x_2 \le 120$ |
| Profit par unité | 45 | 80 | — | $\max Z = 45x_1+80x_2$ |

Les deux contraintes supplémentaires :

- « au moins 10 chaises » : $x_1 \ge 10$ (attention au sens : c’est une contrainte de **minimum**).
- « le nombre de tables ne peut pas dépasser le double du nombre de chaises » : $x_2 \le 2x_1$, soit $x_2 - 2x_1 \le 0$.
- Quantités non négatives : $x_1 \ge 0$, $x_2 \ge 0$.

La question demande seulement de **formuler**. Il n’est pas demandé de résoudre, mais une résolution graphique complète permet de vérifier la cohérence du modèle.

### Complément : résolution graphique du modèle de l’Exercice I

En écrivant les contraintes avec des variables non négatives et en tenant compte de $x_1 \ge 10$ et $x_2 \le 2x_1$, le polygone réalisable possède cinq sommets. Les voici avec leur valeur d’objectif :

| Sommet | Contraintes saturées | $Z = 45x_1+80x_2$ |
| --- | --- | --- |
| $(10,0)$ | $x_1=10$ et $x_2=0$ | 450 |
| $(10,20)$ | $x_1=10$ et $x_2=2x_1$ | 2 050 |
| $(16,32)$ | $x_2=2x_1$ et $2x_1+4x_2=160$ | 3 280 |
| $(50,15)$ | $2x_1+4x_2=160$ et $3x_1+2x_2=180$ | **3 450** |
| $(60,0)$ | $3x_1+2x_2=180$ et $x_2=0$ | 2 700 |

Le maximum est donc atteint en $(x_1,x_2)=(50,15)$, avec $Z_{\max} = 3\,450$. Vérification des contraintes en ce point :

- menuiserie : $2(50)+4(15) = 100+60 = 160$ (saturée) ;
- assemblage : $3(50)+2(15) = 150+30 = 180$ (saturée) ;
- finition : $50+3(15) = 95 \le 120$ (non saturée) ;
- contrat : $50 \ge 10$ ; marché : $15 \le 2(50)=100$.

:::note
Ce complément est une vérification de révision : la question officielle de l’Exercice I s’arrête à « Formuler ce problème comme un problème de programmation linéaire ».
:::

## Exercice II : détail des tableaux du simplexe

### Itération 0 — tableau initial

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | 2 | 1 | 1 | 0 | 0 | 10 |
| $e_2$ | 1 | 2 | 0 | 1 | 0 | 12 |
| $e_3$ | 1 | 1 | 0 | 0 | 1 | 7 |
| $-Z$ | 3 | 5 | 0 | 0 | 0 | 0 |

La base initiale est $\{e_1,e_2,e_3\}$ : on lit $e_1=10$, $e_2=12$, $e_3=7$, $x_1=x_2=0$, $Z=0$.

### Itération 1 — $x_2$ entre, $e_2$ sort

Coefficient le plus positif de $-Z$ : $5$ dans la colonne $x_2$. Rapports : $10/1 = 10$ (ligne $e_1$), $12/2 = 6$ (ligne $e_2$), $7/1 = 7$ (ligne $e_3$). Le plus petit est $6$ : $e_2$ sort, pivot $=2$.

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $3/2$ | 0 | 1 | $-1/2$ | 0 | 4 |
| $x_2$ | $1/2$ | 1 | 0 | $1/2$ | 0 | 6 |
| $e_3$ | $1/2$ | 0 | 0 | $-1/2$ | 1 | 1 |
| $-Z$ | $1/2$ | 0 | 0 | $-5/2$ | 0 | $-30$ |

### Itération 2 — $x_1$ entre, $e_3$ sort

Coefficient positif de $-Z$ : $1/2$ dans la colonne $x_1$. Rapports : $4/(3/2)=8/3$ (ligne $e_1$), $6/(1/2)=12$ (ligne $x_2$), $1/(1/2)=2$ (ligne $e_3$). Le plus petit est $2$ : $e_3$ sort, pivot $=1/2$.

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | 0 | 0 | 1 | 1 | $-3$ | 1 |
| $x_2$ | 0 | 1 | 0 | 1 | $-1$ | 5 |
| $x_1$ | 1 | 0 | 0 | $-1$ | 2 | 2 |
| $-Z$ | 0 | 0 | 0 | $-2$ | $-1$ | $-31$ |

Tous les coefficients de la ligne $-Z$ sont négatifs ou nuls : la solution est optimale. On lit dans la colonne $C$ : $e_1 = 1$, $x_2 = 5$, $x_1 = 2$, et $Z = 31$ (car la ligne $-Z$ se termine par $-31$).

## Exercice II : détail de la méthode graphique

Les droites frontières sont :

- $D_1 : 2x_1+x_2=10$, qui passe par $(5,0)$ et $(0,10)$ ;
- $D_2 : x_1+2x_2=12$, qui passe par $(12,0)$ et $(0,6)$ ;
- $D_3 : x_1+x_2=7$, qui passe par $(7,0)$ et $(0,7)$.

Les sommets de la région réalisable s’obtiennent en intersectant les frontières qui délimitent le polygone :

- $(0,0)$ : origine ;
- $(5,0)$ : $D_1$ avec l’axe $x_2=0$ ;
- $(3,4)$ : $D_1 \cap D_3$, car $2(3)+4=10$ et $3+4=7$ ; on vérifie $3+2(4)=11 \le 12$ ;
- $(2,5)$ : $D_2 \cap D_3$, car $2+2(5)=12$ et $2+5=7$ ; on vérifie $2(2)+5=9 \le 10$ ;
- $(0,6)$ : $D_2$ avec l’axe $x_1=0$.

Le point d’intersection de $D_1$ et $D_2$ est $(8/3\,;\,14/3)$ : il ne vérifie pas $x_1+x_2 \le 7$ (car $22/3 > 7$), il est donc hors de la région réalisable.

En évaluant $Z$ en chaque sommet :

| Sommet | $(0,0)$ | $(5,0)$ | $(3,4)$ | $(2,5)$ | $(0,6)$ |
| --- | --- | --- | --- | --- | --- |
| $Z=3x_1+5x_2$ | 0 | 15 | 29 | **31** | 30 |

Le maximum est unique et vaut $Z_{\max} = 31$ en $(x_1,x_2) = (2,5)$. La méthode graphique confirme exactement le tableau du simplexe.

:::piege Deux erreurs classiques sur ce sujet
- Oublier une contrainte supplémentaire de l’Exercice I, en particulier $x_2 \le 2x_1$ (il ne faut pas écrire $x_2 \ge 2x_1$ ni $2x_2 \le x_1$).
- Dans l’Exercice II, s’arrêter après le simplexe sans faire la méthode graphique : la question $b.$ demande explicitement de vérifier la même solution par le graphique.
:::

## Gestion du temps (suggestion)

L’épreuve dure 1 h 30. À titre indicatif : environ 25 min pour l’Exercice I (formulation soignée et relue), 45 min pour l’Exercice II (deux tableaux + graphique), et 15 à 20 min pour vérifier les calculs et rédiger les conclusions.`,
  exercices: [
    {
      id: 'ch9-ex1',
      title: 'Exercice I — Modélisation : chaises et tables (Examen 2026)',
      source: 'Examen Normale 2025–2026 · Exercice I',
      tags: ['Examen 2026', 'Modélisation', 'PL'],
      difficulty: 'Moyen',
      canvas: { tab: 'plan', preset: 'examen-1' },
      statement: String.raw`Un fabricant de meubles produit deux types de produits : des **chaises** et des **tables**. Le processus de production comprend trois départements : **menuiserie**, **assemblage** et **finition**. L’entreprise souhaite maximiser son profit tout en respectant les contraintes liées aux ressources disponibles.

| Produit | Menuiserie (heures) | Assemblage (heures) | Finition (heures) | Profit (par unité) |
| --- | --- | --- | --- | --- |
| Chaise | 2 | 3 | 1 | 45 |
| Table | 4 | 2 | 3 | 80 |

Capacité disponible par semaine : menuiserie 160 heures, assemblage 180 heures, finition 120 heures.

Contraintes supplémentaires :

- l’entreprise doit produire **au moins 10 chaises** par semaine (obligation contractuelle) ;
- le nombre de tables produites ne peut pas **dépasser le double** du nombre de chaises ;
- toutes les quantités produites doivent être non négatives.

**Question :** formuler ce problème comme un problème de programmation linéaire.`,
      solution: [
        {
          title: 'Variables de décision',
          body: String.raw`On note :

- $x_1$ : nombre de chaises produites par semaine ;
- $x_2$ : nombre de tables produites par semaine.

Les quantités sont non négatives : $x_1 \ge 0$, $x_2 \ge 0$.`,
        },
        {
          title: 'Fonction objectif',
          body: String.raw`Le profit par chaise est 45 et le profit par table est 80. L’entreprise veut **maximiser son profit** :

$$\max Z = 45x_1 + 80x_2.$$`,
        },
        {
          title: 'Contraintes de capacité (trois départements)',
          body: String.raw`Chaque département dispose d’un nombre d’heures limité :

| Département | Consommation | Capacité | Contrainte |
| --- | --- | --- | --- |
| Menuiserie | $2x_1 + 4x_2$ | 160 | $2x_1 + 4x_2 \le 160$ |
| Assemblage | $3x_1 + 2x_2$ | 180 | $3x_1 + 2x_2 \le 180$ |
| Finition | $x_1 + 3x_2$ | 120 | $x_1 + 3x_2 \le 120$ |`,
        },
        {
          title: 'Contraintes supplémentaires',
          body: String.raw`- « Au moins 10 chaises par semaine » se traduit par $x_1 \ge 10$.
- « Le nombre de tables ne peut pas dépasser le double du nombre de chaises » se traduit par $x_2 \le 2x_1$, soit encore $-2x_1 + x_2 \le 0$.
- Non-négativité : $x_1 \ge 0$, $x_2 \ge 0$.`,
        },
        {
          title: 'Modèle linéaire complet',
          body: String.raw`$$\max Z = 45x_1 + 80x_2$$
sous les contraintes :
$$2x_1 + 4x_2 \le 160 \quad \text{(menuiserie)}$$
$$3x_1 + 2x_2 \le 180 \quad \text{(assemblage)}$$
$$x_1 + 3x_2 \le 120 \quad \text{(finition)}$$
$$x_1 \ge 10 \quad \text{(obligation contractuelle)}$$
$$x_2 \le 2x_1 \quad \text{(demande du marché)}$$
$$x_1 \ge 0,\quad x_2 \ge 0.$$`,
        },
        {
          title: 'Pour aller plus loin — résolution graphique (non demandée par la question)',
          body: String.raw`La question posée s’arrête à la formulation. À titre de vérification, le polygone réalisable a pour sommets :

| Sommet | $Z = 45x_1 + 80x_2$ |
| --- | --- |
| $(10,0)$ | 450 |
| $(10,20)$ | 2 050 |
| $(16,32)$ | 3 280 |
| $(50,15)$ | **3 450** |
| $(60,0)$ | 2 700 |

Le maximum est atteint en $(50,15)$, avec $Z_{\max} = 3\,450$. En ce point, la menuiserie et l’assemblage sont saturés : $2(50)+4(15)=160$ et $3(50)+2(15)=180$ ; la finition utilise $50+3(15)=95$ heures sur 120.`,
        },
      ],
      answer: String.raw`$\max Z=45x_1+80x_2$ sous $2x_1+4x_2\le160$, $3x_1+2x_2\le180$, $x_1+3x_2\le120$, $x_1\ge10$, $x_2\le2x_1$, $x_1,x_2\ge0$. (Complément : optimum en $(50,15)$, $Z=3\,450$.)`,
    },
    {
      id: 'ch9-ex2',
      title: 'Exercice II — Simplexe (tableaux obligatoires) et vérification graphique (Examen 2026)',
      source: 'Examen Normale 2025–2026 · Exercice II',
      tags: ['Examen 2026', 'Simplexe', 'Méthode graphique'],
      difficulty: 'Moyen',
      canvas: { tab: 'calculs', preset: 'examen-2', planPreset: 'examen-2' },
      statement: String.raw`**a.** En utilisant le simplexe (**la méthode du tableau est OBLIGATOIRE**) :

$$\max Z = 3x_1 + 5x_2$$
sous les contraintes :
$$2x_1 + x_2 \le 10$$
$$x_1 + 2x_2 \le 12$$
$$x_1 + x_2 \le 7$$
$$x_1,\; x_2 \ge 0.$$

**b.** Appliquer la méthode graphique sur le P.L. et vérifier que vous obtenez la même solution.

*Astuce workspace : le bouton « Ouvrir dans le calculateur » charge les tableaux du simplexe (jeu « Examen 2026 — Exercice II ») ; le bouton « Plan 2D » trace la région réalisable et ses sommets avec le même jeu de données.*`,
      solution: [
        {
          title: 'a. Forme standard et tableau initial',
          body: String.raw`On introduit une variable d’écart positive par contrainte : $e_1, e_2, e_3 \ge 0$.

$$\max Z = 3x_1 + 5x_2 + 0e_1 + 0e_2 + 0e_3$$
$$2x_1 + x_2 + e_1 = 10$$
$$x_1 + 2x_2 + e_2 = 12$$
$$x_1 + x_2 + e_3 = 7$$
$$x_1,x_2,e_1,e_2,e_3 \ge 0.$$

Base initiale : $\{e_1,e_2,e_3\}$, avec $x_1=x_2=0$, $e_1=10$, $e_2=12$, $e_3=7$, $Z=0$.

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | 2 | 1 | 1 | 0 | 0 | 10 |
| $e_2$ | 1 | 2 | 0 | 1 | 0 | 12 |
| $e_3$ | 1 | 1 | 0 | 0 | 1 | 7 |
| $-Z$ | 3 | 5 | 0 | 0 | 0 | 0 |`,
        },
        {
          title: 'Itération 1 — x2 entre, e2 sort (pivot 2)',
          body: String.raw`La ligne $-Z$ contient les coefficients $3$ et $5$ : le plus grand est $5$, donc $x_2$ est la variable **entrante**.

Rapports du second membre divisé par le coefficient positif de la colonne $x_2$ :

- ligne $e_1$ : $10/1 = 10$ ;
- ligne $e_2$ : $12/2 = 6$ ;
- ligne $e_3$ : $7/1 = 7$.

Le plus petit rapport est $6$ : $e_2$ est la variable **sortante**, le pivot est $2$ (ligne $e_2$, colonne $x_2$).

On divise la ligne $e_2$ par 2, puis on élimine $x_2$ des autres lignes :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | $3/2$ | 0 | 1 | $-1/2$ | 0 | 4 |
| $x_2$ | $1/2$ | 1 | 0 | $1/2$ | 0 | 6 |
| $e_3$ | $1/2$ | 0 | 0 | $-1/2$ | 1 | 1 |
| $-Z$ | $1/2$ | 0 | 0 | $-5/2$ | 0 | $-30$ |`,
        },
        {
          title: 'Itération 2 — x1 entre, e3 sort (pivot 1/2)',
          body: String.raw`Dans la ligne $-Z$, le seul coefficient positif est $1/2$ (colonne $x_1$) : $x_1$ est la variable **entrante**.

Rapports :

- ligne $e_1$ : $4/(3/2) = 8/3 \approx 2{,}67$ ;
- ligne $x_2$ : $6/(1/2) = 12$ ;
- ligne $e_3$ : $1/(1/2) = 2$.

Le plus petit rapport est $2$ : $e_3$ est la variable **sortante**, le pivot est $1/2$.

On divise la ligne $e_3$ par $1/2$ (donc on la multiplie par 2), puis on élimine $x_1$ des autres lignes :

| Base | $x_1$ | $x_2$ | $e_1$ | $e_2$ | $e_3$ | $C$ |
| --- | --- | --- | --- | --- | --- | --- |
| $e_1$ | 0 | 0 | 1 | 1 | $-3$ | 1 |
| $x_2$ | 0 | 1 | 0 | 1 | $-1$ | 5 |
| $x_1$ | 1 | 0 | 0 | $-1$ | 2 | 2 |
| $-Z$ | 0 | 0 | 0 | $-2$ | $-1$ | $-31$ |`,
        },
        {
          title: 'a. Optimalité et lecture de la solution',
          body: String.raw`Tous les coefficients de la ligne $-Z$ sont négatifs ou nuls ($0, 0, 0, -2, -1$) : la solution est **optimale**.

Dans la colonne $C$ :

- $e_1 = 1$ ;
- $x_2 = 5$ ;
- $x_1 = 2$.

Les variables hors base sont $e_2 = 0$ et $e_3 = 0$. La ligne $-Z$ vaut $-31$, donc $Z_{\max} = 31$.

**Vérification des contraintes :**

- $2x_1 + x_2 = 2(2) + 5 = 9 \le 10$ (écart $e_1 = 1$) ;
- $x_1 + 2x_2 = 2 + 10 = 12$ (saturée, $e_2 = 0$) ;
- $x_1 + x_2 = 2 + 5 = 7$ (saturée, $e_3 = 0$).

**Vérification de l’objectif :** $Z = 3(2) + 5(5) = 6 + 25 = 31$.`,
        },
        {
          title: 'b. Méthode graphique — les trois droites',
          body: String.raw`On trace dans le quadrant $x_1 \ge 0$, $x_2 \ge 0$ les droites frontières :

- $D_1 : 2x_1 + x_2 = 10$, passant par $(5,0)$ et $(0,10)$ ;
- $D_2 : x_1 + 2x_2 = 12$, passant par $(12,0)$ et $(0,6)$ ;
- $D_3 : x_1 + x_2 = 7$, passant par $(7,0)$ et $(0,7)$.

La région réalisable est l’intersection des trois demi-plans contenant l’origine.`,
        },
        {
          title: 'b. Sommets et évaluation de Z',
          body: String.raw`Les sommets du polygone réalisable sont :

| Sommet | Origine des coordonnées | $Z = 3x_1+5x_2$ |
| --- | --- | --- |
| $(0,0)$ | axe $x_1=0$ et axe $x_2=0$ | 0 |
| $(5,0)$ | $D_1 \cap \{x_2=0\}$ | $3(5)=15$ |
| $(3,4)$ | $D_1 \cap D_3$ | $9+20=29$ |
| $(2,5)$ | $D_2 \cap D_3$ | $6+25=31$ |
| $(0,6)$ | $D_2 \cap \{x_1=0\}$ | $5(6)=30$ |

Le point $(3,4)$ vérifie bien $x_1+2x_2 = 3+8 = 11 \le 12$ ; le point $(2,5)$ vérifie $2x_1+x_2 = 4+5 = 9 \le 10$. L’intersection de $D_1$ et $D_2$, $(8/3\,;\,14/3)$, vérifie $x_1+x_2 = 22/3 > 7$ : elle est hors de la région réalisable.

Le maximum de $Z$ sur les sommets est $31$, atteint en $(2,5)$.`,
        },
        {
          title: 'Conclusion commune aux deux méthodes',
          body: String.raw`Le simplexe et la méthode graphique donnent le même résultat :

$$x_1^* = 2,\qquad x_2^* = 5,\qquad Z_{\max} = 31.$$

Les contraintes 2 et 3 sont saturées, la contrainte 1 ne l’est pas (il reste $e_1 = 1$).`,
        },
      ],
      answer: String.raw`Tableaux : entrée de $x_2$, sortie de $e_2$ (pivot 2) ; entrée de $x_1$, sortie de $e_3$ (pivot $1/2$). Optimum : $x_1^*=2$, $x_2^*=5$, $e_1=1$, $e_2=e_3=0$, $Z_{\max}=31$. Graphique : sommets $(0,0),(5,0),(3,4),(2,5),(0,6)$ avec $Z=0,15,29,31,30$ : même maximum en $(2,5)$.`,
    },
    {
      id: 'ch9-ex3',
      title: 'Problème 3 — Révision TD Graphes : arbre couvrant minimal (HORS sujet de l’examen PDF)',
      source: 'Révision · TD2 Graphes · Exercice 2 (ne figure pas dans le PDF de l’examen 2026)',
      tags: ['Révision', 'Hors sujet officiel', 'Graphes', 'Kruskal'],
      difficulty: 'Moyen',
      canvas: { tab: 'graph', preset: 'td2-kruskal' },
      statement: String.raw`:::note Exercice de révision ajouté
Le PDF officiel de l’examen 2026 ne comporte **que** les exercices I et II. Ce problème 3 est un entraînement supplémentaire en théorie des graphes (TD2 Graphes, exercice 2) pour ne pas arriver à l’épreuve sans avoir révisé les graphes.
:::

Le graphe ci-dessous représente 7 sites $A$ à $G$. Le poids d’une arête est le coût d’installation d’une liaison (en k€). On veut relier tous les sites au coût total minimal.

Arêtes : $A-D=5$, $C-E=5$, $D-F=6$, $A-B=7$, $B-E=7$, $B-C=8$, $E-F=8$, $B-D=9$, $E-G=9$, $F-G=11$, $D-E=15$.

1. Lister les 11 arêtes par poids croissant.
2. Appliquer l’algorithme de Kruskal : pour chaque arête, donner les composantes avant, la décision (retenue ou rejetée) et le poids cumulé.
3. Donner les arêtes de l’arbre couvrant minimal, son poids total, et vérifier le nombre d’arêtes.`,
      solution: [
        {
          title: 'Tri des arêtes par poids croissant',
          body: String.raw`| Rang | Arête | Poids (k€) |
| --- | --- | --- |
| 1 | A–D | 5 |
| 2 | C–E | 5 |
| 3 | D–F | 6 |
| 4 | A–B | 7 |
| 5 | B–E | 7 |
| 6 | B–C | 8 |
| 7 | E–F | 8 |
| 8 | B–D | 9 |
| 9 | E–G | 9 |
| 10 | F–G | 11 |
| 11 | D–E | 15 |`,
        },
        {
          title: 'Application de Kruskal',
          body: String.raw`| N° | Arête | Poids | Composantes avant | Décision | Cumulé |
| --- | --- | --- | --- | --- | --- |
| 1 | A–D | 5 | $\{A\},\{D\}$ | Retenue | 5 |
| 2 | C–E | 5 | $\{C\},\{E\}$ | Retenue | 10 |
| 3 | D–F | 6 | $\{A,D\},\{F\}$ | Retenue | 16 |
| 4 | A–B | 7 | $\{A,D,F\},\{B\}$ | Retenue | 23 |
| 5 | B–E | 7 | $\{A,B,D,F\},\{C,E\}$ | Retenue | 30 |
| 6 | B–C | 8 | $\{A,B,C,D,E,F\}$ avec elle-même | Rejetée (cycle) | 30 |
| 7 | E–F | 8 | $\{A,B,C,D,E,F\}$ avec elle-même | Rejetée (cycle) | 30 |
| 8 | B–D | 9 | $\{A,B,C,D,E,F\}$ avec elle-même | Rejetée (cycle) | 30 |
| 9 | E–G | 9 | $\{A,B,C,D,E,F\},\{G\}$ | Retenue | 39 |
| 10 | F–G | 11 | $\{A,B,C,D,E,F,G\}$ avec elle-même | Rejetée (cycle) | 39 |
| 11 | D–E | 15 | $\{A,B,C,D,E,F,G\}$ avec elle-même | Rejetée (cycle) | 39 |`,
        },
        {
          title: 'Arbre couvrant minimal et vérifications',
          body: String.raw`Arêtes retenues :

$$A-D=5,\quad C-E=5,\quad D-F=6,\quad A-B=7,\quad B-E=7,\quad E-G=9.$$

Poids total :

$$5+5+6+7+7+9 = 39 \text{ (en milliers d’euros)}.$$

L’arbre comporte $7-1 = 6$ arêtes pour $n=7$ sommets : c’est bien un arbre couvrant. Après l’arête E–G, les 7 sites sont dans une seule composante ; les arêtes suivantes ferment nécessairement un cycle et sont rejetées.`,
        },
      ],
      answer: String.raw`Arêtes retenues : A–D (5), C–E (5), D–F (6), A–B (7), B–E (7), E–G (9). Poids total $=39$ k€ ; $6 = 7-1$ arêtes. Exercice de révision hors sujet officiel.`,
    },
  ],
};
