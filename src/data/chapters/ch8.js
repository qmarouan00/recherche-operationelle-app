export default {
  id: 'ch8',
  number: 8,
  pillarId: 'p4',
  title: 'Théorie des graphes : plus courts chemins et arbre couvrant',
  subtitle: 'Vocabulaire, relâchement, Dijkstra, Bellman-Ford et Kruskal',
  duration: '65 min',
  source: 'TD1 Graphes · TD2 Graphes',
  description:
    'Maîtriser le vocabulaire de base des graphes, le mécanisme de relâchement d’une arête, l’algorithme de Dijkstra, l’algorithme de Bellman-Ford et l’algorithme de Kruskal pour l’arbre couvrant de poids minimal.',
  noteTemplate: String.raw`# Fiche de synthèse — Graphes

## 1. Vocabulaire
- Graphe non orienté $G=(V,E)$ : $n=|V|$ sommets, $m=|E|$ arêtes.
- Degré $d(v)$ : nombre d'arêtes incidentes à $v$.
- **Formule des poignées de main** : $\sum_v d(v) = 2m$.
- Chemin : suite de sommets adjacents ; sa longueur est son nombre d'arêtes.
- Cycle : chemin fermé sans répétition de sommets (hors départ/arrivée).
- Connexe : tout couple de sommets relié par un chemin ; sinon composantes connexes.
- Arbre : graphe connexe sans cycle, donc $n-1$ arêtes.

## 2. Relâchement d'une arête $(u,v)$ de poids $w$
Si $dist[u]+w < dist[v]$, alors $dist[v] \leftarrow dist[u]+w$ et $pred[v] \leftarrow u$.

## 3. Dijkstra (poids positifs ou nuls)
Répéter : choisir le sommet non traité de plus petite distance provisoire, le marquer définitif, relâcher ses voisins.

## 4. Bellman-Ford (arcs orientés, poids négatifs acceptés)
- $n-1$ passes au maximum ; à chaque passe, relâcher tous les arcs dans l'ordre imposé.
- Une passe sans mise à jour prouve la stabilité.
- $n$-ième passe avec mise à jour : cycle de poids négatif accessible.

## 5. Kruskal (arbre couvrant minimal)
1. Trier les arêtes par poids croissant.
2. Ajouter l'arête si elle ne crée pas de cycle (elle relie deux composantes différentes).
3. Sinon la rejeter. On s'arrête à $n-1$ arêtes retenues.
`,
  essentiel: String.raw`## Vocabulaire de base

Un **graphe non orienté** $G=(V,E)$ est la donnée d’un ensemble de **sommets** $V$ et d’un ensemble d’**arêtes** $E$ reliant deux sommets. On note $n=|V|$ le nombre de sommets et $m=|E|$ le nombre d’arêtes. Dans un **graphe orienté**, les liens sont des **arcs** orientés d’un sommet vers un autre.

:::def Vocabulaire essentiel
- **Arêtes adjacentes** : deux arêtes qui partagent un sommet.
- **Sommets voisins** : deux sommets reliés par une arête.
- **Degré d’un sommet** $d(v)$ : nombre d’arêtes incidentes à $v$ (dans un graphe non orienté).
- **Chemin** : suite de sommets adjacents ; sa **longueur** est son nombre d’arêtes.
- **Cycle** : chemin fermé dont les sommets sont distincts (sauf le départ et l’arrivée).
- **Graphe connexe** : tout couple de sommets est relié par un chemin. Sinon, le graphe admet plusieurs **composantes connexes**.
- **Arbre** : graphe connexe et sans cycle. Tout arbre à $n$ sommets possède exactement $n-1$ arêtes.
- **Poids** d’un graphe pondéré : somme des poids de ses arêtes (pour un chemin, poids du chemin).
:::

:::exam Formule des degrés (lemme des poignées de main)
Dans tout graphe non orienté :
$$\sum_{v \in V} d(v) = 2m.$$
Conséquence immédiate : le nombre de sommets de **degré impair** est toujours **pair**.
:::

## Plus court chemin : l’idée de relâchement

Pour un sommet source $S$, on maintient une **distance provisoire** $dist[v]$ (initialement $0$ pour $S$ et $+\infty$ pour les autres) et un prédécesseur $pred[v]$.

:::methode Relâcher une arête $(u,v)$ de poids $w$
Calculer $dist[u] + w$. Si
$$dist[u] + w < dist[v],$$
alors on **met à jour** : $dist[v] \leftarrow dist[u] + w$ et $pred[v] \leftarrow u$. Sinon, on ne change rien (l’inégalité doit être **strictement** vérifiée ; si $dist[u] = +\infty$, le calcul reste infini).
:::

## Dijkstra

L’algorithme de **Dijkstra** calcule les plus courts chemins depuis une source **lorsque tous les poids sont positifs ou nuls**.

:::methode Algorithme de Dijkstra
1. Initialiser $dist[S]=0$, $dist[v]=+\infty$ pour $v \ne S$, et tous les sommets non traités.
2. Choisir parmi les sommets non traités celui qui a la plus petite distance provisoire $dist[u]$.
3. Marquer ce sommet $u$ comme **traité** : sa distance devient **définitive**.
4. Relâcher toutes les arêtes partant de $u$ vers des sommets non traités.
5. Répéter les étapes 2 à 4 jusqu’à avoir traité tous les sommets accessibles.
:::

À chaque étape, on choisit le sommet le plus proche non encore traité : les distances définitives des sommets traités sont donc obtenues par ordre croissant.

## Bellman-Ford

L’algorithme de **Bellman-Ford** s’applique aux graphes orientés acceptant des poids négatifs et détecte les cycles de poids négatif.

:::methode Algorithme de Bellman-Ford
1. Initialiser $dist[S]=0$ et $dist[v]=+\infty$ pour $v \ne S$.
2. Pour $k = 1$ à $n-1$ : relâcher **tous les arcs** dans l’ordre imposé.
3. Si une passe ne modifie aucune distance, l’algorithme est stable : on peut s’arrêter.
4. Après $n-1$ passes, si une $n$-ième passe améliore encore une distance, il existe un **cycle de poids négatif** accessible depuis la source.
:::

Par rapport à Dijkstra, on ne fixe pas les sommets un par un : on relâche tous les arcs, plusieurs fois. Les distances peuvent donc baisser d’une passe à la suivante.

## Arbre couvrant de poids minimal (Kruskal)

Un **arbre couvrant** d’un graphe connexe est un sous-graphe qui contient tous les sommets, reste connexe et sans cycle : c’est un arbre de $n-1$ arêtes. L’**arbre couvrant minimal** minimise la somme des poids des arêtes.

:::methode Algorithme de Kruskal
1. Trier toutes les arêtes par poids croissant.
2. Parcourir les arêtes dans cet ordre.
3. Pour chaque arête : si ses extrémités appartiennent à **deux composantes différentes**, la **retenir** (elle ne crée pas de cycle) et fusionner les deux composantes. Sinon, la **rejeter**.
4. Continuer jusqu’à avoir $n-1$ arêtes retenues (le graphe est alors couvert par une composante unique). Le poids total est la somme des poids des arêtes retenues.
:::
`,
  details: String.raw`## Ce que le corrigé TD1 attend exactement

### Décompte des sommets et des arêtes

Le graphe non orienté de l’exercice 1 du TD1 possède 9 sommets et 10 arêtes. Le tableau des degrés est :

| Sommet | a | b | c | d | e | f | g | h | i |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Degré | 2 | 3 | 3 | 3 | 3 | 2 | 2 | 1 | 1 |

La somme vaut $2+3+3+3+3+2+2+1+1 = 20 = 2 \times 10 = 2m$.

- Les **voisins de $d$** sont $b$, $c$ et $e$.
- Le corrigé donne le chemin $a-c-d-e-f$, de **longueur 4** (4 arêtes). Tel quel, ce chemin relie $a$ à $f$ ; on retiendra surtout la méthode : un chemin est une suite de sommets adjacents et sa longueur se compte en arêtes.
- Un **cycle passant par $e$** : $e-f-g-e$.
- Le graphe **n’est pas connexe** : ses composantes connexes sont $\{a,b,c,d,e,f,g\}$ et $\{h,i\}$.
- Il y a **6 sommets de degré impair** ($b,c,d,e,h,i$). Ce nombre ne pouvait pas être impair : $\sum_v d(v)=2m$ est pair, et la somme des degrés pairs est paire, donc la somme des degrés impairs doit être paire ; comme chaque degré impair contribue pour une quantité impaire, il faut un nombre pair de tels sommets.

### Le tableau de relâchement

Le TD1 demande de compléter un tableau de relâchement. Se souvenir de la règle : on ne met à jour que si $dist[u]+w$ est **strictement inférieur** à $dist[v]$. En particulier, une égalité ne met pas à jour, et une infinité ne peut pas être améliorée par une addition.

### Dijkstra : lecture des distances définitives

Dans le TD1, une fois $S$ traité, les distances provisoires sont mises à jour puis le sommet non traité de plus petite distance est traité. Les distances des sommets traités sont **définitives** et apparaissent dans l’ordre croissant : $S(0)$, $B(2)$, $A(3)$, $C(8)$, $D(10)$, $E(13)$, $T(15)$. L’arbre des plus courts chemins contient les arêtes $SB$, $BA$, $BD$, $AC$, $DE$, $ET$, soit $7-1=6$ arêtes pour $7$ sommets : c’est normal pour un arbre couvrant.

## Bellman-Ford : pourquoi $n-1$ passes ?

Un plus court chemin n’a pas besoin d’être simple s’il existe des poids négatifs, mais en l’absence de cycle de poids négatif, il existe toujours un plus court chemin simple, contenant au plus $n-1$ arcs. Après $k$ passes, l’algorithme connaît donc les plus courts chemins utilisant au plus $k$ arcs. D’où $n-1$ passes suffisent.

Dans le TD2, l’ordre de relâchement des arcs imposé par l’énoncé est : $C \to D$, $B \to C$, $A \to C$, $A \to B$, $S \to B$, $S \to A$ (le corrigé omet $A \to C$ dans l’en-tête récapitulatif, mais l’applique bien dans le tableau, où $C$ passe à $9$ puis $B$ à $5 - 2 = 3$ dès la passe 2).

## Kruskal : lecture des composantes

Pour chaque arête, on compare les composantes **avant** l’arête. Si les deux extrémités sont dans la même composante, l’ajouter créerait un cycle : on la rejette. Sinon on la retient et le nombre de composantes diminue de 1. On part de 7 composantes et on enchaîne jusqu’à une seule composante : il faut donc exactement $7-1=6$ arêtes retenues.

:::note Pourquoi le tri par poids croissant ?
L’algorithme de Kruskal est un algorithme **glouton** : à chaque étape, il choisit l’arête la plus légère qui ne crée pas de cycle. Le résultat est un arbre couvrant minimal. Les rejets se produisent quand l’arête ferme un cycle, même si elle est légère.
:::

## Réflexes de rédaction à l’examen

- Toujours écrire la formule $\sum_v d(v) = 2m$ pour vérifier un tableau de degrés.
- Pour Dijkstra : donner le tableau des distances provisoires, entourer ou cocher la distance du sommet traité, puis expliciter $pred$ pour reconstruire le chemin.
- Pour Bellman-Ford : préciser le nombre de passes ($n-1$) et vérifier par une passe supplémentaire sans changement.
- Pour Kruskal : trier les arêtes d’abord, puis justifier chaque rejet par « cycle » ou « même composante ». Vérifier le nombre final d’arêtes ($n-1$) et le poids total.`,
  exercices: [
    {
      id: 'ch8-ex1',
      title: 'Vocabulaire d’un graphe non orienté (TD1 Graphes · Ex. 1)',
      source: 'TD1 Graphes · Exercice 1',
      tags: ['Graphes', 'Vocabulaire', 'Degrés'],
      difficulty: 'Facile',
      statement: String.raw`On considère le graphe non orienté $G = (V, E)$ de sommets $V = \{a,b,c,d,e,f,g,h,i\}$ et d’arêtes :

$$\begin{aligned}
E = \big\{&\{a,b\},\ \{a,c\},\ \{b,c\},\ \{b,d\},\ \{c,d\},\\
&\{d,e\},\ \{e,f\},\ \{e,g\},\ \{f,g\},\ \{h,i\}\big\}.
\end{aligned}$$

1. Donner le nombre de sommets $n$ et le nombre d’arêtes $m$.
2. Compléter le tableau des degrés, puis vérifier que la somme des degrés vaut $2m$.
3. Quels sont les voisins de $d$ ?
4. Donner un chemin de $a$ à $g$. Quelle est sa longueur ?
5. Citer un cycle passant par le sommet $e$.
6. Le graphe est-il connexe ? Si non, donner ses composantes connexes.
7. Combien de sommets de degré impair compte-t-il ? Ce nombre pouvait-il être impair ? Justifier.`,
      solution: [
        {
          title: 'Nombre de sommets, arêtes et tableau des degrés',
          body: String.raw`On compte $n = 9$ sommets et $m = 10$ arêtes. En comptant le nombre d’arêtes incidentes à chaque sommet :

| Sommet | a | b | c | d | e | f | g | h | i |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Degré | 2 | 3 | 3 | 3 | 3 | 2 | 2 | 1 | 1 |

La somme des degrés vaut :

$$2+3+3+3+3+2+2+1+1 = 20 = 2 \times 10 = 2m.$$

La formule $\sum_v d(v) = 2m$ est bien vérifiée.`,
        },
        {
          title: 'Voisins de d, chemin de a à g et cycle par e',
          body: String.raw`- **Voisins de $d$** : ses sommets adjacents sont $b$, $c$ et $e$.
- **Chemin de $a$ à $g$** : par exemple $a - c - d - e - g$ (ou $a - b - d - e - g$), de **longueur $4$** ($4$ arêtes).
- **Cycle passant par $e$** : $e - f - g - e$, chemin fermé de longueur $3$ dont les sommets sont distincts hormis $e$ au départ et à l’arrivée.`,
        },
        {
          title: 'Connexité et composantes',
          body: String.raw`Le graphe n’est pas connexe : $h$ et $i$ ne sont reliés à aucun sommet de $\{a,b,c,d,e,f,g\}$. Les composantes connexes sont :

$$\{a,b,c,d,e,f,g\} \quad \text{et} \quad \{h,i\}.$$`,
        },
        {
          title: 'Sommets de degré impair',
          body: String.raw`Les degrés impairs sont ceux de $b,c,d,e$ (degré 3) et de $h,i$ (degré 1), soit **6 sommets**.

Ce nombre est nécessairement **pair** : $\sum_v d(v) = 2m$ est pair ; la somme des degrés pairs est paire, donc la somme des degrés impairs est paire. Or une somme de nombres impairs n’est paire que si le nombre de termes est pair.`,
        },
      ],
      answer: String.raw`$n=9$, $m=10$, $\sum d(v)=20=2m$. Voisins de $d$ : $b,c,e$. Chemin de $a$ à $g$ : $a-c-d-e-g$ (longueur 4). Cycle : $e-f-g-e$. Non connexe : $\{a,b,c,d,e,f,g\}$ et $\{h,i\}$. 6 sommets de degré impair (nombre toujours pair).`,
    },
    {
      id: 'ch8-ex2',
      title: 'Table de relâchement d’une arête (TD1 Graphes · Ex. 2)',
      source: 'TD1 Graphes · Exercice 2',
      tags: ['Graphes', 'Relâchement', 'Plus court chemin'],
      difficulty: 'Facile',
      statement: String.raw`Pour chaque ligne, on relâche l’arc $(u,v)$ de poids $w$. Calculer $dist[u]+w$, dire s’il y a mise à jour (on ne met à jour que si $dist[u]+w < dist[v]$) et donner la nouvelle valeur de $dist[v]$.

| Ligne | $dist[u]$ | $w$ | $dist[v]$ avant |
| --- | --- | --- | --- |
| 1 | 0 | 5 | $\infty$ |
| 2 | 4 | 3 | 6 |
| 3 | 4 | 3 | 7 |
| 4 | 10 | $-2$ | 9 |
| 5 | $\infty$ | 1 | 5 |
| 6 | 6 | 0 | 6 |

Recopier et compléter le tableau avec les colonnes $dist[u]+w$, mise à jour ?, $dist[v]$ après.`,
      solution: [
        {
          title: 'Appliquer la règle de relâchement ligne par ligne',
          body: String.raw`On compare $dist[u]+w$ à $dist[v]$ : la mise à jour a lieu seulement si la nouvelle valeur est **strictement inférieure**.

| Ligne | $dist[u]$ | $w$ | $dist[v]$ avant | $dist[u]+w$ | Mise à jour ? | $dist[v]$ après |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 5 | $\infty$ | 5 | Oui ($5<\infty$) | 5 |
| 2 | 4 | 3 | 6 | 7 | Non ($7>6$) | 6 |
| 3 | 4 | 3 | 7 | 7 | Non (égalité) | 7 |
| 4 | 10 | $-2$ | 9 | 8 | Oui ($8<9$) | 8 |
| 5 | $\infty$ | 1 | 5 | $\infty$ | Non | 5 |
| 6 | 6 | 0 | 6 | 6 | Non (égalité) | 6 |`,
        },
        {
          title: 'Deux pièges à retenir',
          body: String.raw`- **L’égalité ne met pas à jour** : lignes 3 et 6, $dist[u]+w = dist[v]$, donc la valeur reste inchangée.
- **Une distance infinie ne s’améliore pas** : ligne 5, $\infty + 1 = \infty$, qui n’est pas strictement inférieur à 5.
- Un poids négatif est autorisé dans un relâchement isolé : ligne 4, $10 + (-2) = 8 < 9$. C’est pour cela que Bellman-Ford peut traiter des poids négatifs, contrairement à Dijkstra.`,
        },
      ],
      answer: String.raw`Lignes : 5 (oui), 6 (non), 7 (non, égalité), 8 (oui), 5 (non, $\infty$), 6 (non, égalité).`,
    },
    {
      id: 'ch8-ex3',
      title: 'Appliquer Dijkstra depuis S (TD1 Graphes · Ex. 3)',
      source: 'TD1 Graphes · Exercice 3',
      tags: ['Graphes', 'Dijkstra', 'Plus court chemin'],
      difficulty: 'Moyen',
      statement: String.raw`On considère le graphe non orienté pondéré ci-dessous (7 sommets $S,A,B,C,D,E,T$). On applique l’algorithme de Dijkstra avec $S$ comme source.

Arêtes et poids : $S-A=4$, $S-B=2$, $A-B=1$, $A-C=5$, $B-D=8$, $C-D=2$, $C-E=6$, $D-E=3$, $D-T=7$, $E-T=2$.

1. Donner l’ordre de traitement des sommets.
2. Donner la distance définitive de $S$ à chaque sommet.
3. Donner le plus court chemin de $S$ à $T$ et son poids.
4. Quelles arêtes forment l’arbre des plus courts chemins ? Combien y en a-t-il et pourquoi ?`,
      canvas: { tab: 'graph', preset: 'td1-dijkstra' },
      solution: [
        {
          title: 'Tableau d’exécution de Dijkstra',
          body: String.raw`Initialement : $S=0$, tous les autres sommets à $\infty$. À chaque étape, on traite le sommet non traité de plus petite distance provisoire, puis on relâche ses voisins non traités.

| Étape | Traité | S | A | B | C | D | E | T |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | — | 0 | $\infty$ | $\infty$ | $\infty$ | $\infty$ | $\infty$ | $\infty$ |
| 1 | S | $0\checkmark$ | 4 | 2 | $\infty$ | $\infty$ | $\infty$ | $\infty$ |
| 2 | B | $0\checkmark$ | 3 | $2\checkmark$ | $\infty$ | 10 | $\infty$ | $\infty$ |
| 3 | A | $0\checkmark$ | $3\checkmark$ | $2\checkmark$ | 8 | 10 | $\infty$ | $\infty$ |
| 4 | C | $0\checkmark$ | $3\checkmark$ | $2\checkmark$ | $8\checkmark$ | 10 | 14 | $\infty$ |
| 5 | D | $0\checkmark$ | $3\checkmark$ | $2\checkmark$ | $8\checkmark$ | $10\checkmark$ | 13 | 17 |
| 6 | E | $0\checkmark$ | $3\checkmark$ | $2\checkmark$ | $8\checkmark$ | $10\checkmark$ | $13\checkmark$ | 15 |
| 7 | T | $0\checkmark$ | $3\checkmark$ | $2\checkmark$ | $8\checkmark$ | $10\checkmark$ | $13\checkmark$ | $15\checkmark$ |

Détail des mises à jour :

- Étape 1, depuis $S$ : $A \leftarrow 4$, $B \leftarrow 2$.
- Étape 2, depuis $B$ : $A \leftarrow \min(4;\,2+1)=3$, $D \leftarrow 2+8=10$.
- Étape 3, depuis $A$ : $C \leftarrow 3+5=8$.
- Étape 4, depuis $C$ : $E \leftarrow 8+6=14$ (D est déjà à 10, on ne l’améliore pas).
- Étape 5, depuis $D$ : $E \leftarrow \min(14;\,10+3)=13$, $T \leftarrow 10+7=17$.
- Étape 6, depuis $E$ : $T \leftarrow \min(17;\,13+2)=15$.`,
        },
        {
          title: 'Ordre de traitement et distances définitives',
          body: String.raw`L’ordre de traitement est :

$$S,\; B,\; A,\; C,\; D,\; E,\; T.$$

Les distances définitives depuis $S$ sont :

| Sommet | S | A | B | C | D | E | T |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Distance | 0 | 3 | 2 | 8 | 10 | 13 | 15 |

On remarque que les distances définitives sont obtenues dans l’ordre **croissant** : $0 < 2 < 3 < 8 < 10 < 13 < 15$. C’est le principe même de Dijkstra : chaque sommet traité reçoit sa distance définitive.`,
        },
        {
          title: 'Plus court chemin de S à T',
          body: String.raw`On remonte les prédécesseurs à partir de $T$ :

$$pred(T)=E,\quad pred(E)=D,\quad pred(D)=B,\quad pred(B)=S.$$

Le plus court chemin est donc :

$$S \to B \to D \to E \to T, \qquad P = 2 + 8 + 3 + 2 = 15.$$`,
        },
        {
          title: 'Arbre des plus courts chemins',
          body: String.raw`Chaque sommet (sauf $S$) est relié à son prédécesseur : les arêtes de l’arbre sont

$$SB,\; BA,\; BD,\; AC,\; DE,\; ET.$$

Il y a $6$ arêtes pour $7$ sommets : un arbre couvrant sur $n$ sommets possède toujours $n-1$ arêtes.`,
        },
      ],
      answer: String.raw`Ordre : $S,B,A,C,D,E,T$. Distances : $S=0$, $A=3$, $B=2$, $C=8$, $D=10$, $E=13$, $T=15$. Chemin : $S\to B\to D\to E\to T$, poids $15$. Arbre : $SB,BA,BD,AC,DE,ET$ (6 arêtes $=n-1$).`,
    },
    {
      id: 'ch8-ex4',
      title: 'Bellman-Ford sur un graphe orienté (TD2 Graphes · Ex. 1)',
      source: 'TD2 Graphes · Exercice 1',
      tags: ['Graphes', 'Bellman-Ford', 'Poids négatifs'],
      difficulty: 'Moyen',
      statement: String.raw`On applique l’algorithme de Bellman-Ford depuis $S$ au graphe orienté à 5 sommets suivant. Les arcs sont relâchés, à chaque passe, dans l’ordre : $C\to D$, $B\to C$, $A\to C$, $A\to B$, $S\to B$, $S\to A$.

Arcs et poids : $S\to A=5$, $S\to B=8$, $A\to B=-2$, $A\to C=4$, $B\to C=3$, $C\to D=2$.

1. Justifier le nombre de passes.
2. Donner le tableau des distances à la fin de chaque passe, puis vérifier la stabilité.
3. Donner le plus court chemin de $S$ à $D$ et son poids.`,
      canvas: { tab: 'graph', preset: 'td2-bellman' },
      solution: [
        {
          title: 'Nombre de passes',
          body: String.raw`Le graphe possède $n=5$ sommets. Sans cycle de poids négatif, un plus court chemin peut être choisi simple et contient au plus $n-1$ arcs : il faut donc au plus

$$n-1 = 5-1 = 4 \text{ passes}.$$

On effectue ensuite une passe supplémentaire (la passe 5) pour vérifier qu’aucune distance ne change : l’algorithme est alors stable.`,
        },
        {
          title: 'Tableau des passes',
          body: String.raw`| Fin de passe | S | A | B | C | D |
| --- | --- | --- | --- | --- | --- |
| 0 (départ) | 0 | $\infty$ | $\infty$ | $\infty$ | $\infty$ |
| 1 | 0 | 5 | 8 | $\infty$ | $\infty$ |
| 2 | 0 | 5 | 3 | 9 | $\infty$ |
| 3 | 0 | 5 | 3 | 6 | 11 |
| 4 | 0 | 5 | 3 | 6 | 8 |
| 5 (stabilité) | 0 | 5 | 3 | 6 | 8 |

Détail des mises à jour, dans l’ordre imposé des arcs :

- **Passe 1** : $C\to D$, $B\to C$, $A\to C$, $A\to B$ ne donnent rien (sources à $\infty$ ou non encore atteintes) ; $S\to B$ : $0+8=8$ ; $S\to A$ : $0+5=5$.
- **Passe 2** : $C\to D$ rien ; $B\to C$ : $8+3=11$ ; $A\to C$ : $5+4=9$ (améliore 11) ; $A\to B$ : $5-2=3$ (améliore 8) ; $S\to B$ et $S\to A$ n’améliorent plus.
- **Passe 3** : $C\to D$ : $9+2=11$ ; $B\to C$ : $3+3=6$ (améliore 9) ; les autres arcs ne changent rien.
- **Passe 4** : $C\to D$ : $6+2=8$ (améliore 11) ; aucun autre changement.
- **Passe 5** : aucune distance ne change : les distances sont définitives.

Note : l’en-tête du corrigé TD2 omet $A \to C$ dans la liste des arcs, mais l’énoncé officiel et le tableau du corrigé incluent bien cet arc ($C$ passe à $9$ en passe 2).`,
        },
        {
          title: 'Plus court chemin de S à D',
          body: String.raw`Les prédécesseurs finaux sont : $pred(A)=S$, $pred(B)=A$, $pred(C)=B$, $pred(D)=C$. En remontant depuis $D$ :

$$S \to A \to B \to C \to D, \qquad P = 5 + (-2) + 3 + 2 = 8.$$`,
        },
      ],
      answer: String.raw`$5-1=4$ passes, puis une passe de stabilité. Distances finales : $S=0$, $A=5$, $B=3$, $C=6$, $D=8$. Chemin : $S\to A\to B\to C\to D$, poids $5-2+3+2=8$.`,
    },
    {
      id: 'ch8-ex5',
      title: 'Arbre couvrant minimal par Kruskal (TD2 Graphes · Ex. 2)',
      source: 'TD2 Graphes · Exercice 2',
      tags: ['Graphes', 'Kruskal', 'Arbre couvrant'],
      difficulty: 'Moyen',
      statement: String.raw`Le graphe ci-dessous représente 7 sites $A$ à $G$. Le poids d’une arête est le coût d’installation d’une liaison, en k€. On veut relier tous les sites au coût total minimal.

Arêtes : $A-D=5$, $C-E=5$, $D-F=6$, $A-B=7$, $B-E=7$, $B-C=8$, $E-F=8$, $B-D=9$, $E-G=9$, $F-G=11$, $D-E=15$.

1. Lister les 11 arêtes par poids croissant.
2. Appliquer Kruskal : pour chaque arête, donner les composantes avant, la décision (retenue ou rejetée) et le poids cumulé.
3. Donner les arêtes de l’arbre couvrant minimal, son poids total, et vérifier le nombre d’arêtes.`,
      canvas: { tab: 'graph', preset: 'td2-kruskal' },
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
| 11 | D–E | 15 |

Pour les poids égaux, l’ordre donné par le corrigé est conservé ; l’arbre minimal obtenu est le même.`,
        },
        {
          title: 'Application de Kruskal',
          body: String.raw`Au départ, chaque site est seul dans sa composante : $\{A\},\{B\},\{C\},\{D\},\{E\},\{F\},\{G\}$.

| N° | Arête | Poids | Composantes avant | Décision | Cumulé |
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
| 11 | D–E | 15 | $\{A,B,C,D,E,F,G\}$ avec elle-même | Rejetée (cycle) | 39 |

Après l’arête E–G, les 7 sites sont dans une seule composante : l’arbre est terminé et les arêtes restantes sont nécessairement rejetées.`,
        },
        {
          title: 'Arbre couvrant minimal et vérifications',
          body: String.raw`Les arêtes retenues sont :

$$A-D=5,\quad C-E=5,\quad D-F=6,\quad A-B=7,\quad B-E=7,\quad E-G=9.$$

Poids total :

$$5+5+6+7+7+9 = 39 \text{ (en milliers d’euros)}.$$

Un arbre sur $n=7$ sommets comporte $n-1 = 7-1 = 6$ arêtes : c’est bien le nombre d’arêtes retenues.`,
        },
      ],
      answer: String.raw`Arêtes retenues : A–D (5), C–E (5), D–F (6), A–B (7), B–E (7), E–G (9). Poids total $=39$ k€ ; $6=7-1$ arêtes.`,
    },
  ],
};
