# DPS Arena Duo

Monde personnalisé **Paradisia / Miliastra Wonderland** (Genshin Impact, **mode classique**) pour mesurer
le DPS, tester des compositions et des rotations avec vos **vrais personnages**, seul ou à deux.

- Livrable : **`dist/DPS_Arena_Duo.gil`** (à importer via *Mes aventures → Importer une sauvegarde*).
- Sources : `src/` (TypeScript). Régénération : `npm run build` (voir [BUILD.md](BUILD.md)).
- Ce qui marche, ce qui est partiel, ce qui est impossible : [COMPATIBILITY.md](COMPATIBILITY.md).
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
| 8 terminaux à onglets (touche F) + 1 terminal d'accueil | clones de l'entité officielle « 修改玩家能量 » (torche + onglets + graphe) |
| 15 préfabriqués d'ennemis (5 types × 3 jeux de résistances) | préfabriqués de créatures relevés dans les sauvegardes officielles « 建成我的第一个奇域 » et « 小地图标识 » |
| 3 zones de texte (HUD) | zone de texte officielle de « 制作我的第一个奇域组件 - 文本框 » (`{1:ps.variable}`) |
| 56 variables personnelles (joueur) + 15 variables globales (niveau) | format des variables officielles (vérifié octet par octet) |
| 3 graphes de nœuds (~1 640 nœuds) | écrits en TypeScript, compilés et injectés par [genshin-ts](https://github.com/josStorer/genshin-ts) (MIT) |
| Décor : couronne de 16 piliers/torches, 3 stèles, 2 feux de camp « point d'apparition » | préfabriqués intégrés (identifiants de genshin-ts) |

Les dégâts ne sont **jamais simulés** : ils viennent de l'événement officiel *Lors d'une attaque subie*
(`受到攻击时`), qui fournit les dégâts réels après défense, résistances et réactions, calculés par le jeu.

## Plan de l'arène

```
                    z+ (zone de combat, centre (0, 0, 20), ennemis en cercle de 4,5 m)
        pilier · torche · pilier · torche … (couronne de rayon 30 autour de (0,0,14))

   [Résultats & historique]                              [Composition d'équipe]
          (-12, 4)                                              (12, 4)
                    🔥 J1 (-3, 2)          🔥 J2 (3, 2)
      [Modes de test] [Options perso] [Soins/RAZ] [Chrono] [Ennemis] [Préréglages]
         (-9,-2)        (-6,-5)        (-2,-6.5)  (2,-6.5)  (6,-5)     (9,-2)
                              [Accueil] (0, -8.5)
                                  z-
```

## Utilisation en jeu

1. Entrez dans le niveau avec votre équipe. En duo, le mode coopératif limite chaque joueur à 2 personnages.
2. Au **terminal « Préréglages de cible »**, choisissez par exemple *Cible standard* : un mannequin immortel apparaît.
3. Au **terminal « Modes de test »**, choisissez *Réaliste*, *Rotation*, *Illimité* ou *Personnalisé* (chaque joueur choisit pour lui-même).
4. Au **terminal « Chronomètre »** : *Durée suivante* (10/15/30/60/90/120/180 s/illimité), puis *Démarrer* (compte à rebours de 3 s).
   Avec *Démarrage au premier coup*, le chrono part au premier dégât infligé.
5. Le HUD affiche le chrono, le DPS duo, J1, J2, les parts, le total et le record. Le panneau de gauche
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
| Sélection des ennemis | Type suivant · Nombre suivant (1/2/3/5/10) · Niveau suivant (1…100) · Faire apparaître · Retirer · Cible immortelle · Régénération · Réapparition auto · Résistances (10 %/0 %/70 %) |
| Préréglages de cible | Standard · Sans résistance · Forte résistance · Abîme · Théâtre · Boss · Multicible |
| Résultats et historique | Dernier test · Test précédent · Comparer les deux derniers · Effacer |
| Composition d'équipe | Réinitialiser mes mesures après un changement d'équipe · Réinitialiser l'état de mes personnages |

### Ennemis disponibles

| N° | Type | Source officielle |
|---|---|---|
| 1 | Mannequin d'entraînement (Brutocollinus sans compétences, PV ×10 000) | « 建成我的第一个奇域 », préfab. 丘丘人 |
| 2 | Brutocollinus | idem |
| 3 | Mitachurl au bouclier de bois | « 小地图标识 », préfab. 木盾丘丘暴徒 |
| 4 | Colosse des ruines (Ruin Grader) | « 建成我的第一个奇域 », préfab. 遗迹重机 |
| 5 | Grand slime Hydro (élémentaire) | « 建成我的第一个奇域 », préfab. 大型水史莱姆 |

Le Gardien des ruines et les boss ne sont présents dans aucune sauvegarde officielle disponible. Leurs
enregistrements n'ont pas été inventés (voir COMPATIBILITY.md).

## Importer et tester

1. Dans le jeu : **Mes aventures → Exporter** vos sauvegardes importantes (sécurité).
2. **Importer une sauvegarde** → `dist/DPS_Arena_Duo.gil`.
3. Ouvrez l'éditeur, vérifiez : *Gestion des graphes* (3 graphes « DPS — … »), l'entité de niveau (graphe Arène monté),
   les terminaux (graphe Terminaux, onglets en français), les préfabriqués de créatures (graphe Ennemi),
   la disposition d'interface (3 zones de texte HUD_*), les variables personnalisées du modèle Joueur.
4. Testez en solo, puis en duo. Remontez tout écart (voir TESTS.md, section « Validation en jeu »).

## Arborescence

```
src/config/config.ts   Configuration (textes FR, GUID, catalogue d'ennemis, préréglages, variables)
src/lib/               protowire.ts (codec protobuf sans perte), container.ts (enveloppe .gil), inspect.ts
src/level/             gil.ts (modèle éditable), arena.ts (Arena), players.ts (PlayerManager),
                       enemies.ts (EnemyManager), ui.ts (UserInterface), graphs.ts (emplacements de graphes)
src/graphs/            enemy.ts (DamageTracker/ReactionTracker), terminal.ts (CombatSettings, EnergyManager,
                       CooldownManager, PartyManager), arena.ts (TimerManager, DPSCalculator,
                       MultiplayerManager, TestHistory)
src/build/             level.ts, inject.ts, verify.ts
scripts/build.ts       pipeline complet → dist/DPS_Arena_Duo.gil
scripts/inspect.ts     dump d'un .gil/.gia (diagnostic)
vendor/official/       sauvegardes officielles de tutoriel (miHoYo), avec URL et SHA-256
tests/                 tests automatiques (node --test)
```

## Outils analysés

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
