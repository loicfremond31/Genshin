# 01 — DPS Arena Ultimate (Arène d'entraînement ultime)

Monde personnalisé **Paradisia / Miliastra Wonderland** (Genshin Impact, **mode classique**) pour mesurer
le DPS, tester des compositions et des rotations avec vos **vrais personnages**, de **1 à 4 joueurs**.

- Livrable : **`dist/01_DPS_Arena_Ultimate.gil`** (à importer via *Mes aventures → Importer une sauvegarde*).
  Au niveau d'artisan 2, le fichier est l'édition **Lite** (voir plus bas) ; il devient **Ultimate** dès que
  `artisanLevel` vaut 3 dans `paradisia.config.ts` (régénération : `npm run build:level -- dps-arena`).
- Sources : ce dossier (`config.ts`, `level.ts`, `graphs/`, `hud.ts`, `guide.ts`) + le framework commun.
- Fiche de publication : [PUBLICATION.md](PUBLICATION.md).
- Ce qui marche, ce qui est partiel, ce qui est impossible : [COMPATIBILITY.md](COMPATIBILITY.md).
- **Guide imprimable des terminaux** (objets et ordre des options, utile sans niveau d'artisan) : [dist/dps-arena/GUIDE.md](../../dist/dps-arena/GUIDE.md).
- Résultats des tests : [TESTS.md](TESTS.md). Historique : [CHANGELOG.md](CHANGELOG.md).

> ⚠️ **Le fichier n'a pas pu être importé dans l'éditeur officiel pendant le développement** : il n'y a pas
> de client Genshin dans l'environnement de développement. Il est validé hors jeu : structure, encodage
> octet par octet comparé aux sauvegardes officielles, vérificateur indépendant. Avant la première
> utilisation, **exportez une sauvegarde de vos niveaux** et suivez la [procédure d'import](#importer-et-tester).

## Principe

Le niveau n'est pas écrit en partant de zéro. Il est **dérivé de la sauvegarde officielle du tutoriel
« 1.7 Mode classique »** de miHoYo (`vendor/official/classic.gil`), qui est déjà un niveau classique
fonctionnel. On y ajoute :

| Ajout | Origine |
|---|---|
| 15 terminaux à onglets (touche F, 10 options au plus chacun) + 1 terminal d'accueil, avec une plaque de nom en français au-dessus de chacun | clones de l'entité officielle « 修改玩家能量 » (torche + onglets + graphe) |
| 42 préfabriqués de monstres « à mesure complète » (7 types × normal/boss × 3 jeux de résistances) | créatures relevées dans les sauvegardes officielles « 建成我的第一个奇域 », « 小地图标识 », « 投射运动器 », « 阵营设置 » |
| Catalogue de 24 créatures intégrées (12 boss/élites, 12 monstres) | identifiants de jeu de genshin-ts, créés par `创建元件` comme dans le graphe officiel « 召唤 » |
| 3 zones de texte (HUD) | zone de texte officielle de « 制作我的第一个奇域组件 - 文本框 » (`{1:ps.variable}`) |
| 63 variables personnelles (joueur) + 17 variables globales (niveau) | format des variables officielles (vérifié octet par octet) |
| 4 graphes de nœuds (~2 040 nœuds) | écrits en TypeScript, compilés et injectés par [genshin-ts](https://github.com/josStorer/genshin-ts) (MIT) |
| Décor : couronne de 16 piliers/torches, 3 stèles, 2 feux de camp « point d'apparition » | préfabriqués intégrés (identifiants de genshin-ts) |

Les dégâts ne sont **jamais simulés** : ils viennent de l'événement officiel *Lors d'une attaque subie*
(`受到攻击时`), qui fournit les dégâts réels après défense, résistances et réactions, calculés par le jeu.

## Plan de l'arène

```
                    z+ zone de combat : centre (0, 0, 20), monstres en cercle de 4,5 m
        couronne de 16 piliers et torches (rayon 30 autour de (0, 0, 14))

                    🔥 J1 (-3, 2)          🔥 J2 (3, 2)          (point d'apparition réel = celui du niveau)
                                  origine
       15 terminaux en arc de cercle (rayon 13, côté z-), de gauche à droite :
       Modes · Options · Soins · Chrono · Monstres · Boss et élites (1/2) · (2/2) ·
       Autres monstres (1/2) · (2/2) · Niveau · Nombre et apparition · Options des monstres ·
       Préréglages · Résultats · Équipe
                              [Accueil] (0, -8.5)
                                  z-
```

## Utilisation en jeu

> Chaque terminal affiche son nom au-dessus de lui (plaque visible à 15 m), et ses options apparaissent quand on
> s'en approche (touche F). Si aucun texte ne s'affiche, vérifiez votre niveau d'artisan : selon les tutoriels
> officiels, l'affichage de texte personnalisé (« 自定义文本外显 ») se débloque à un certain niveau.

1. Entrez dans le niveau avec votre équipe, seul ou jusqu'à 4. Le mode coopératif limite chaque joueur à 4 personnages seul, 2 à deux, 1 à trois ou quatre.
2. Choisissez les monstres. **Chaque sélection les fait apparaître immédiatement** :
   - **« Monstres (mesure complète) »** : choisissez un monstre dans la liste, et activez au besoin *Version boss* (PV ×10, taille ×1,6) ;
   - **« Boss et élites »** ou **« Autres monstres »** : choisissez une créature du catalogue du jeu ;
   - **« Niveau des monstres »** : niveau 1, 20, 40, 60, 70, 80, 90, 95 ou 100 ;
   - **« Nombre et apparition »** : 1, 2, 3, 5 ou 10 monstres ; **« Options des monstres »** : immortalité, régénération, réapparition, résistances ;
   - ou un **préréglage** (*Cible standard* = mannequin immortel niveau 90).
3. Au **terminal « Modes de test »**, choisissez *Réaliste*, *Rotation*, *Illimité* ou *Personnalisé* (chaque joueur choisit pour lui-même).
4. Au **terminal « Chronomètre »** : *Durée suivante* (10/15/30/60/90/120/180 s/illimité), puis *Démarrer* (compte à rebours de 3 s).
   Avec *Démarrage au premier coup*, le chrono part au premier dégât infligé.
5. Le HUD affiche le chrono, le DPS de l'équipe, de J1 à J4 avec leurs parts, le total et le record. Le panneau de gauche
   montre vos mesures (DPS moyen, instantané, max, dégâts, plus gros coup, coups, contribution).
6. À la fin, le test est enregistré (20 derniers). Le **terminal « Résultats »** affiche le dernier test,
   le précédent, ou compare les deux derniers (écart en %).
7. *Recommencer* refait apparaître les ennemis, remet les stats à zéro et relance le compte à rebours, sans quitter le monde.

### Terminaux et onglets

| Terminal | Onglets |
|---|---|
| Modes de test | Réaliste · Rotation · Illimité · Personnalisé · Afficher/masquer le HUD |
| Options personnalisées | Énergie infinie · Déchaînement instantané · Immortalité · Régén. PV · Réanimation auto · Énergie pleine au début · PV pleins au début |
| Soins et réinitialisation | Restaurer les PV · Recharger les déchaînements · Réanimer · Réinitialiser complètement · Vider l'énergie |
| Chronomètre | Démarrer · Arrêter · Recommencer · Réinitialiser les stats · Durée suivante · Démarrage au premier coup |
| Monstres (mesure complète) | les 7 monstres ci-dessous · Version boss : oui/non |
| Boss et élites (1/2) et (2/2) | les 12 boss et élites du catalogue, 6 par terminal |
| Autres monstres (1/2) et (2/2) | les 12 autres monstres du catalogue, 6 par terminal |
| Niveau des monstres | Niveau 1 · 20 · 40 · 60 · 70 · 80 · 90 · 95 · 100 |
| Nombre et apparition | 1 · 2 · 3 · 5 · 10 monstres · Faire apparaître · Retirer |
| Options des monstres | Cible immortelle · Régénération · Réapparition auto · Résistances (10 %/0 %/70 %) |
| Préréglages de cible | Standard · Sans résistance · Forte résistance · Abîme · Théâtre · Boss · Multicible |
| Résultats et historique | Dernier test · Test précédent · Comparer les deux derniers · Effacer |
| Composition d'équipe | Réinitialiser mes mesures après un changement d'équipe · Réinitialiser l'état de mes personnages |

### Monstres « à mesure complète »

Ils portent le graphe « Ennemi » : tous les dégâts sont comptés, y compris ceux des invocations,
attribués au bon joueur et au bon personnage. Résistances réglables, version boss au choix.

| N° | Monstre | Source officielle |
|---|---|---|
| 1 | Mannequin d'entraînement (Brutocollinus sans compétences, PV ×10 000) | « 建成我的第一个奇域 », préfab. 丘丘人 |
| 2 | Brutocollinus | idem |
| 3 | Brutocollinus bagarreur | « 投射运动器 », créature 打手丘丘人 |
| 4 | Brutocollinus archer Pyro | « 阵营设置 », créature 火箭丘丘人 |
| 5 | Mitachurl au bouclier de bois | « 小地图标识 », préfab. 木盾丘丘暴徒 |
| 6 | Grand slime Hydro | « 建成我的第一个奇域 », préfab. 大型水史莱姆 |
| 7 | Colosse des ruines | « 建成我的第一个奇域 », préfab. 遗迹重机 |

### Catalogue intégré (boss, élites, autres monstres)

N° 8 à 19 : **Boss et élites**. Maguu Kenki, Tyran qucusaure Flammedor, les trois Lawachurls (Casque-tonnerre,
Bras-de-givre, Cuir-de-pierre), Gardien des ruines, Drake des ruines : Garde céleste, Colosse des ruines,
Mitachurl à la hache ardente, et trois Avant-gardes Fatui (Marteau électro, Fusilier cryo, Pistolero pyro).

N° 20 à 31 : **Autres monstres**. Mages de l'Abîme (Pyro, Hydro, Électro, Cryo), Samachurl Hydro, Fleurs
trompeuses (Cryo, Pyro, Électro), Champignon Hydro flottant, Cryochampignon ailé, Pilleur de trésors : Éclaireur, Grand slime Pyro.

Ces créatures sont créées avec leur identifiant de jeu. Elles ne peuvent pas porter notre graphe : leurs
dégâts sont mesurés **côté personnage** (graphe « Personnage », expérimental). Les coups des invocations
ne sont pas comptés, leurs résistances sont celles du jeu, et la *Version boss* ne s'y applique pas.
Le HUD indique « mesure complète : 0 ». Les noms français sont des traductions et peuvent différer de ceux du jeu.

## Importer et tester

1. Dans le jeu : **Mes aventures → Exporter** vos sauvegardes importantes (sécurité).
2. **Importer une sauvegarde** → `dist/01_DPS_Arena_Ultimate.gil`.
3. Ouvrez l'éditeur, vérifiez : *Gestion des graphes* (4 graphes « DPS — … »), l'entité de niveau (graphe Arène monté),
   les terminaux (graphe Terminaux, onglets en français), les préfabriqués de créatures (graphe Ennemi),
   la disposition d'interface (3 zones de texte HUD_*), les variables personnalisées du modèle Joueur.
4. Testez en solo, puis en duo. Remontez tout écart (voir TESTS.md, section « Validation en jeu »).

## Éditions Lite et Ultimate

| | Lite (artisan 2, fichier actuel) | Ultimate (artisan ≥ 3) |
|---|---|---|
| Terminaux | objets distincts + options en ordre fixe (guide imprimable) | idem + plaques de nom françaises |
| Textes d'onglets | présents dans le fichier, affichés seulement à partir du niveau 3 | affichés |
| HUD (chrono, DPS J1–J4, record…) | absent (remplacé par le tableau des scores) | 3 zones de texte |
| DPS visibles | chiffres de dégâts sur le **tableau des scores** | HUD + tableau des scores |
| Mesures, chrono, ennemis, options, historique | identiques | identiques |

## Fichiers du niveau

```
config.ts        constantes : GUID, variables, terminaux, monstres, préréglages, catalogue intégré
level.ts         assemblage (modules du framework) selon les capacités du niveau d'artisan
graphs/          terminal.ts (réglages), arena.ts (chrono, mesures, apparitions, historique, tableau des scores),
                 enemy.ts + character.ts (comptage, via framework/combat/damage.ts)
hud.ts           zones de texte (édition Ultimate)
guide.ts         guide imprimable (dist/dps-arena/GUIDE.md)
```

## Outils analysés (voir aussi [docs/RESEARCH.md](../../docs/RESEARCH.md))

| Projet | Licence | État | Utilisation |
|---|---|---|---|
| [josStorer/genshin-ts](https://github.com/josStorer/genshin-ts) | MIT | actif, v0.3.0 (11/2026), 816 nœuds extraits du client | **compilateur des graphes + injecteur** (dépendance npm) |
| [QHY8IV/miliastra-ugc](https://github.com/QHY8IV/miliastra-ugc) | aucune licence déclarée | actif (10/2026) | **référence** : format, 50 sauvegardes officielles, vérificateur `gi.mjs verify` utilisé en test (non redistribué) |
| [script-1024/genshin-miliastra-file-format](https://github.com/script-1024/genshin-miliastra-file-format) | MIT | 12/2025 | documentation du format (protos) |
| [marcos0318/auto-miliastra](https://github.com/marcos0318/auto-miliastra) | MIT | 07/2026, lecture seule pour les .gil | lecture du schéma des entités |
| git.littlebell.top/8itlab/genshin-miliastra-mcp | — | **inaccessible** (HTTP 403) | non utilisé |

Aucun niveau d'arène ou de test DPS publié avec une licence de réutilisation n'a été trouvé. Les seuls
niveaux complets réutilisables trouvés sont les **sauvegardes de tutoriel officielles** de miHoYo
(`act-webstatic.mihoyo.com/ugc-tutorial/...`), mises à disposition des créateurs.

Le fichier `test.gil` mentionné dans le cahier des charges **n'était pas présent dans le dépôt** : la base
utilisée est la sauvegarde officielle « Mode classique ». Si vous ajoutez `test.gil` à la racine, il ne sera pas modifié.

## Licences

Code de ce dépôt : MIT. `vendor/official/*.gil` : © miHoYo / HoYoverse (supports de cours officiels pour créateurs).
genshin-ts : MIT © josStorer.
