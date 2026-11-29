# Compatibilité des fonctionnalités

**Légende de faisabilité**

- **N** : disponible nativement (réglage du niveau ou comportement du jeu).
- **G** : réalisé avec des graphes de nœuds.
- **A** : réalisé par une solution de remplacement officielle.
- **I** : impossible avec les nœuds et outils actuels.

**Validation**

- ✅ structure : présent dans le fichier et validé hors jeu (encodage, références, compilation).
- ⏳ en jeu : comportement réel **pas encore observé en jeu**, faute de client Genshin dans l'environnement.

**Aucune fonctionnalité n'a été validée en jeu.** Toutes sont au mieux « ✅ structure / ⏳ en jeu ».

Chaque nœud utilisé provient de la table de nœuds de genshin-ts v0.3.0 (816 nœuds extraits des fichiers
du client). Les nœuds réservés à un mode sont vérifiés par `NODE_TYPE_BY_METHOD` de genshin-ts. Aucun
identifiant n'a été inventé.

## Priorités du cahier des charges

| # | Fonctionnalité | Faisabilité | Comment | Validation |
|---|---|---|---|---|
| 1 | Vrais personnages (niveaux, constellations, armes, artefacts, aptitudes) | **N** | base = sauvegarde officielle **mode classique** (champ 42 = 1) : les personnages de Teyvat y entrent avec leur build | ✅ / ⏳ |
| 2 | Jouer à deux | **N** | le mode classique accepte jusqu'à 4 joueurs. En duo, le jeu impose 2 personnages par joueur | ✅ / ⏳ |
| 3 | Cible d'entraînement immortelle | **G** | soin immédiat de la totalité des dégâts reçus (`直接恢复生命`), plus des PV de base ×10 000 pour le mannequin | ✅ / ⏳ |
| 4 | DPS individuel et collectif | **G** | événement `受到攻击时` sur chaque ennemi, agrégé par le graphe Arène toutes les 250 ms | ✅ / ⏳ |
| 5 | Recharge instantanée des déchaînements | **G** | `设置角色元素能量` (réservé au mode classique) : énergie remise au maximum toutes les 250 ms ou à la demande | ✅ / ⏳ |
| 6 | Changer de composition sans quitter le monde | **I** (partiel **A**) | aucun nœud n'ouvre la sélection d'équipe. L'équipe se choisit à l'entrée du niveau. Le terminal « Composition d'équipe » remet les mesures et l'état à zéro après un changement fait hors du monde | ✅ / ⏳ |
| 7 | Réinitialiser les tests sans relancer la partie | **G** | Recommencer / Réinitialiser les stats / Faire réapparaître | ✅ / ⏳ |

## Personnages (§5)

| Fonctionnalité | Faisabilité | Détail |
|---|---|---|
| Modifier l'équipe en cours de partie | **I** | pas de nœud. Il faut ressortir et rentrer dans le niveau |
| Modifier l'équipement | **I** | les nœuds d'équipement concernent les objets UGC, pas les armes/artefacts de Teyvat |
| Restaurer tous les PV | **G** | `直接恢复生命` de la valeur des PV max (`获取角色属性`) sur chaque personnage |
| Restaurer toute l'énergie | **G** | `设置角色元素能量` à 1000. On suppose que le jeu plafonne à l'énergie requise (⏳) |
| Réanimer | **G** | `复苏当前场上角色` (réservé au mode classique) : seulement le personnage actif. `复苏玩家所有角色` ne marche que si toute l'équipe est à terre |
| Réinitialiser l'état | **G** | réanimation + PV + énergie |

## Paramètres de combat (§6)

| Option | Faisabilité | Détail |
|---|---|---|
| Énergie infinie | **G** | énergie remise au max toutes les 250 ms |
| Recharge instantanée des déchaînements | **G** | même mécanisme, donc au plus 250 ms après le déchaînement |
| Suppression du temps de recharge des déchaînements | **I** | `设置角色技能冷却` et `修改角色技能冷却` sont réservés au mode **超限** (Beyond) |
| Suppression du temps de recharge des compétences | **I** | idem |
| Endurance infinie | **I** | aucun nœud d'endurance |
| Immortalité | **G** (partiel) | les personnages sous 60 % des PV sont soignés à 100 %. Un coup fatal entre deux échantillons reste possible : combiner avec la réanimation auto |
| Régénération automatique des PV | **G** | +1 % des PV max toutes les 250 ms |
| Réanimation automatique | **G** | personnage actif réanimé s'il est à 0 PV |
| Réinitialisation des compétences au début | **I** | temps de recharge non modifiables en mode classique |
| Réinitialisation de l'énergie au début | **G** | option « Énergie pleine au début du test » |
| Mavuika (Esprit combatif) | **I** probable | les nœuds d'énergie ciblent l'énergie élémentaire. Effet sur les ressources spéciales non documenté (⏳) |
| Skirk (Subtilité du serpent) | **I** probable | idem |
| Dégâts réels, sans simulation | **N** | les dégâts lus sont ceux calculés par le jeu |

## Modes de test (§7)

| Mode | Faisabilité | Détail |
|---|---|---|
| Réaliste | **G** | toutes les options désactivées |
| Rotation | **G** | énergie et PV pleins + réanimation au départ, puis fonctionnement normal. Les compétences **ne sont pas** remises à zéro (impossible) |
| Illimité | **G** | énergie infinie + déchaînement instantané. Recharges et endurance inchangées (impossible) |
| Personnalisé | **G** | chaque option est indépendante, par joueur |

## Ennemis (§8)

| Fonctionnalité | Faisabilité | Détail |
|---|---|---|
| Mannequin immobile | **G** (expérimental) | Brutocollinus officiel dont la liste de compétences est vidée (il ne devrait pas attaquer). L'IA de déplacement reste active |
| Brutocollinus, Mitachurl, Colosse des ruines, élémentaire (Grand slime Hydro) | **G** | préfabriqués de créatures officiels, créés par `创建元件` (même usage que le graphe officiel « 召唤 ») |
| Gardien des ruines, boss | **I** dans cette version | aucun enregistrement officiel disponible. La simulation de boss utilise le Colosse niveau 100. Pour en ajouter : créez le préfabriqué dans l'éditeur, exportez, ajoutez-le à `ENEMIES` |
| Niveau de l'ennemi | **G** | `创建元件` avec « écraser le niveau » : 1, 20, 40, 60, 70, 80, 90, 95, 100 |
| Nombre 1/2/3/5/10 | **G** | cercle de 4,5 m autour du centre de combat |
| Points de vie | **A** | fixés par le préfabriqué et le niveau. Deux options : PV normaux (types 2-5) ou réservoir ×10 000 (mannequin) |
| Immortalité de la cible | **G** | soin de chaque coup reçu (option globale) |
| IA / déplacements / attaques on-off | **I** à la volée | aucun nœud en mode classique. Seul le mannequin passif l'approche |
| Résistances physique + 7 éléments | **A** | 3 jeux préréglés appliqués aux 8 résistances (10 %, 0 %, 70 %), un préfabriqué par jeu. Pas de réglage élément par élément |
| Régénération des ennemis | **G** | +1 % des PV max toutes les 250 ms |
| Réapparition automatique | **G** | à la mort du dernier ennemi (`实体销毁时` sur l'entité de niveau) |
| Préréglages standard / sans résistance / forte résistance | **G** | |
| Abîme / Théâtre / boss / multicible | **A** | approximations : niveau 95, 2 cibles · niveau 100, 3 cibles · Colosse niveau 100 · 10 cibles |
| Formules réelles de dégâts, défense, résistance | **N** | calculées par le jeu |

## Mesures (§9)

| Mesure | Faisabilité | Détail |
|---|---|---|
| DPS moyen, instantané (fenêtre 1 s), max, dégâts cumulés, plus gros coup, coups, durée, contribution | **G** | |
| Dégâts par personnage | **G** | 4 emplacements par joueur, identifiés par `查询经典模式角色编号`. Les dégâts d'invocations sont rattachés au propriétaire via `获取拥有者实体` (⏳ : comportement des invocations de Teyvat à confirmer) |
| Dégâts par élément | **G** | `元素类型` de l'événement (physique + 7 éléments) |
| Compétence / déchaînement / normale / chargée / plongeante | **I** | l'événement ne donne pas la source de l'attaque. `攻击标签列表` n'est renseigné que par les compétences UGC |
| Dégâts de réactions | **N** (inclus) / **I** (ventilation) | inclus dans les totaux, sans distinction possible |
| Nombre de réactions | **I** | `发生元素反应事件时` exige l'état d'unité « 监听元素反应 » sur la cible : un actif de l'éditeur non disponible ici |
| Réactions lunaires et récentes | **N** (incluses dans les dégâts) | |
| Pas de double comptage | **G** | un seul point de comptage : le graphe de la cible touchée |
| Joueur responsable | **G** | `获取角色归属的玩家实体` |
| DPS combiné, contributions, meilleur DPS collectif | **G** | |
| Temps pour vaincre les ennemis | **G** | variable de niveau `temps_victoire_ms` (pas affichée par le HUD dans cette version) |

## Chronomètre (§10)

| Fonctionnalité | Faisabilité | Détail |
|---|---|---|
| 10/15/30/60/90/120/180 s, illimité | **G** | |
| Départ manuel avec compte à rebours de 3 s | **G** | |
| Départ automatique au premier dégât | **G** | état « armé », passe à « en cours » au premier coup |
| Démarrer / Arrêter / Recommencer / Réinitialiser les statistiques | **G** | |
| Synchronisé entre les deux joueurs | **G** | une seule horloge serveur (entité de niveau) |

Précision : 250 ms par échantillon (`setInterval`). L'arrêt automatique a lieu au premier échantillon qui suit la durée.

## Interface (§11)

| Fonctionnalité | Faisabilité | Détail |
|---|---|---|
| Chrono, DPS duo, J1, J2, total, record, contributions | **G** | zones de texte avec variables `{1:ps.…}`, même syntaxe que l'exemple officiel |
| Panneau détaillé | **G** (partiel) | panneau « Mes mesures ». Les détails par élément ou personnage sont mesurés mais pas affichés (limite de la zone de texte) |
| Masquer le HUD | **G** (⏳) | `修改界面布局内界面控件状态`. Hypothèse : l'index du contrôle est son GUID |
| Textes en français | **N** | onglets, noms, HUD. Les messages `打印字符串` ne vont qu'au journal |
| Affichage d'un texte dynamique | ⏳ | l'interpolation `{1:ps.var}` est reprise de l'exemple officiel (entier). Le tutoriel indique que « 自定义文本外显 » demande un certain niveau d'artisan |

## Historique (§12)

| Fonctionnalité | Faisabilité | Détail |
|---|---|---|
| 20 derniers tests | **G** | listes dans les variables du graphe Arène : n°, DPS duo, J1, J2, total, durée, plus gros coup, configuration ennemie codée, modes, composition (IDs des personnages) |
| Conservation après la fermeture du monde | **I** | pas de stockage persistant pour ces données. L'historique dure le temps de la session |
| Date | **A** | numéro de test au lieu d'une date |
| Comparaison de deux tests | **G** | dernier contre précédent, écart en % |

## Multijoueur (§13)

| Point | Faisabilité | Détail |
|---|---|---|
| Ennemis synchronisés | **N** | entités serveur |
| Attribution correcte | **G** | par l'attaquant du coup |
| Chrono synchronisé | **G** | |
| Paramètres personnels indépendants | **G** | variables du joueur |
| Pas de double comptage | **G** | |
| Réactions déclenchées à deux | **N** | le jeu attribue le coup à un attaquant, et c'est lui qui est crédité |
| Connexion / déconnexion | **G** | liste des joueurs relue à chaque échantillon. J1/J2 = numéros de joueur 1 et 2 |
| Solo | **G** | J2 reste à 0 |

## Points techniques non vérifiés (à confirmer en jeu)

1. Préfabriqués de créatures copiés de sauvegardes **超限** (Beyond) vers une sauvegarde classique. Le
   tutoriel indique que les créatures (« 奇偶 ») sont admises en mode classique, mais ce transfert d'enregistrement n'a pas été testé.
2. Graphe monté sur l'entité de niveau et graphes ajoutés en section 10 : même format que les graphes officiels, sans test d'import.
3. Plafonnement de l'énergie à 1000 par le jeu.
4. Sens de `uiControlIndex` pour masquer le HUD.
5. Mannequin sans compétences : comportement réel de la créature.
6. Position des terminaux et du décor par rapport au terrain de la sauvegarde de base (le sol est supposé plat près de l'origine).
