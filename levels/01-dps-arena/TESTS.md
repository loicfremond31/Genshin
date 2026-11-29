# Résultats des tests — niveau 01

> **À jour pour la version 0.3.0 (Paradisia Framework)** : `npm test` 17/17 (tests du framework + du niveau),
> `npm run build:level -- dps-arena` 25/25 contrôles à l'artisan 2 (édition Lite). Les sections ci-dessous
> conservent l'historique des versions 0.1 à 0.2.5.
>
> Vérificateur tiers (miliastra-ugc) en 0.3.0 : 11 « erreurs » GG104, toutes de même nature. Ce sont des broches
> absentes de sa table de nœuds 6.2.0 mais présentes dans les données du client actuel (genshin-ts) :
> `是否暴击`/`受击等级` (攻击时), `造物重量` (获取造物属性) et `发起者实体` (损失生命, 7 nœuds du tableau des scores).

Environnement : conteneur Linux, Node.js 22.23, genshin-ts 0.3.0. **Pas de client Genshin Impact ni
d'éditeur Miliastra** : aucun test d'import ou de jeu n'a pu être fait (voir la section « Validation en jeu »).

## 1. Tests automatiques — `npm test` : 21/21 réussis

| Test | Résultat |
|---|---|
| Codec : les 5 sauvegardes officielles de `vendor/` sont ré-encodées à l'octet près, sous-messages compris | ✅ |
| Codec : varint 64 bits, valeurs négatives, flottants, UTF-8 | ✅ |
| L'enveloppe rejette un fichier aux balises corrompues | ✅ |
| `varDecl` reproduit **octet par octet** la déclaration officielle « 积分值 » (entier) | ✅ |
| `varDecl` reproduit **octet par octet** la déclaration officielle « 丘丘人 » (chaîne avec valeur) | ✅ |
| Préfabriqués d'ennemis : 8 résistances conformes au préréglage, GUID réattribué, mannequin sans compétences, Brutocollinus avec compétences | ✅ |
| Configuration : onglets uniques, préréglages dans les bornes, durées et effectifs conformes au cahier des charges | ✅ |
| Le décor reste à plus de 9 m du centre de combat (aucun obstacle pour les rotations) | ✅ |
| Le niveau assemblé contient 12 terminaux, 42 préfabriqués, 9 instances joueur et le HUD, et se relit | ✅ |
| `dist/DPS_Arena_Duo.gil` passe les 24 contrôles structurels | ✅ |
| Conversion créature posée → préfabriqué : même structure de champs que le préfabriqué officiel correspondant (« 阵营设置 ») | ✅ |
| Version boss : PV ×10 et taille ×1,6 exactement | ✅ |
| Numérotation des 42 préfabriqués, catalogue intégré (24 identifiants uniques et valides, tenant dans sa plage d'onglets) | ✅ |
| Variables HUD de J1 à J4 présentes | ✅ |
| Au plus 10 onglets par terminal (limite de l'éditeur) | ✅ |
| Factions : monstres sur la faction par défaut ; tableau des scores allié, sans graphe, sans compétences | ✅ |
| Terminaux : 15 objets distincts présents dans le niveau, guide complet (toutes les options) | ✅ |
| Plaques de nom : texte français, sans navigation, identifiants uniques ; décor : plaques seulement sur stèles et points d'apparition | ✅ |
| La base limite au Voyageur ([10000005, 10000007]) ; le niveau généré n'a plus de restriction, 4/2 personnages déployables conservés | ✅ |
| Terminaux espacés d'au moins 1,5 m | ✅ |

En amont, le codec a aussi été vérifié sur les **52** sauvegardes et actifs officiels publiés par miHoYo : 52/52 identiques à l'octet près.

## 2. Contrôles du pipeline — `npm run build` : 29/29 (dont plaques françaises et onglets sans texte chinois) — (dont « ≤ 10 onglets par entité » et « aucune restriction de personnages »)

```
✓ ré-encodage identique                    ✓ décodage profond sans perte
✓ mode classique (champ 42 = 1)            ✓ nom du niveau (DPS Arena Duo)
✓ graphe Terminaux (339 nœuds)             ✓ graphe Arène (1329 nœuds)
✓ graphe Ennemi (214 nœuds)                ✓ graphe Personnage (159 nœuds)
✓ chaque graphe ≤ 3000 nœuds (×4)          ✓ GUID de modèles uniques
✓ GUID d'entités uniques (45 entités / 89 enregistrements)
✓ graphe Arène monté sur l'entité de niveau
✓ terminaux avec graphe (16)               ✓ préfabriqués d'ennemis avec graphe (42)
✓ graphe Personnage monté sur le modèle Personnage et son instance
✓ variables joueur (63)                    ✓ variables de niveau (17)
✓ noms de variables uniques                ✓ contrôles HUD présents
✓ GUID d'interface uniques
```

Fichier produit : `dist/DPS_Arena_Duo.gil`, 892 367 octets (SHA-256 dans `dist/build-report.json`).

## 3. Vérification indépendante — miliastra-ugc `gi.mjs verify`

Outil tiers, autre décodeur, autre table de nœuds.

- Enveloppe, en-tête, longueurs : **valides**. Nom « DPS Arena Duo », version d'éditeur 6.2.54, 4 graphes listés.
- Autotest de l'outil (`check-gia-gil.mjs --selftest`) : 13/13.
- Bilan : **4 « erreurs » GG104 et 12 avertissements, tous des faux positifs dus à une table plus ancienne** :
  - GG104 : `受到攻击时` sorties #7 et #8, `获取造物属性` sortie #8. La table de miliastra-ugc date du
    jeu **6.2.0**. Les données extraites du client actuel par genshin-ts listent bien ces broches :
    `是否暴击`, `受击等级` (受到攻击时 et 攻击命中时) et `造物重量` (造物属性). genshin-ts écrit toutes les sorties d'un
    nœud d'événement. Le graphe Ennemi n'utilise plus `是否暴击`, par prudence.
  - GG103 (avertissements) : nœuds 793/795/796… absents de cette table 6.2.0. Ce sont les nœuds réservés
    au mode classique (`设置角色元素能量` = 795, `增加角色元素能量` = 796, présents aussi dans le graphe officiel du tutoriel).

## 4. Compilation des graphes (genshin-ts)

`gsts --noinject` : 4 `.gia` générés sans erreur, mode `classic`. Les nœuds réservés au mode 超限 sont
refusés par le compilateur : aucun n'est utilisé. Problèmes rencontrés pendant l'écriture puis corrigés :
comparaisons d'énumérations (passage par `enumerationsEqual`), `return` anticipé dans les fonctions
`gstsServer*`, constantes calculées dans le graphe, construction de vecteurs dynamiques (`create3dVector`),
liste de préfabriqués.

`tsc` signale des incompatibilités de **types TypeScript** : le type `entity` est utilisé en annotation,
et le joueur et le personnage sont mis dans la même variable. Le compilateur genshin-ts, qui vérifie
lui-même les types des broches, les accepte. Elles n'ont aucun effet sur le graphe produit.

## 5. Ce qui n'est pas simulé

La logique des graphes (calcul du DPS, chrono, historique) n'est **pas exécutée** hors jeu : il n'existe
pas d'interpréteur de graphes serveur. Elle a été relue, et l'IR (`build/graphs/graphs/*.json`, `.gs.ts`)
peut être inspecté.

## 6. Validation en jeu

### Essai utilisateur de la 0.3.0

| Étape | Résultat |
|---|---|
| Tambour (Préréglages), option 1 | ✅ un Brutocollinus apparaît : c'est le mannequin (Brutocollinus sans attaques). Le terminal, la boucle du graphe Arène et la création de préfabriqués **fonctionnent en jeu** |
| Tableau des scores présent | ❌ absent → création déplacée dans la boucle + variante de secours (0.3.1), à revalider ⏳ |
| Chiffres pendant le test | ❌ (pas de tableau) → secours sur le monstre + option Diagnostic (0.3.1), à revalider ⏳ |

### Grille complète

| Étape | Attendu | Résultat |
|---|---|---|
| Import de `dist/DPS_Arena_Duo.gil` | le niveau « DPS Arena Duo » apparaît, en mode classique | ✅ (0.2.0, retour utilisateur) |
| Validation d'essai | aucune erreur de paramètres | ❌ en 0.2.0 : « 10 options au plus par entité » (terminal 1077936149, 12 onglets) → corrigé en 0.2.1, à revalider ⏳ |
| Gestion des graphes | 4 graphes « DPS — … », nœuds reliés | ⏳ |
| Entrée en solo, puis à deux | tous les personnages sélectionnables | ❌ en 0.2.1 (Voyageur seulement) → corrigé en 0.2.2, à revalider ⏳ |
| Terminal Préréglages → Cible standard | un mannequin apparaît à environ 20 m devant | ⏳ |
| Terminal Monstres → Colosse + Version boss | Colosse plus grand, avec 10 fois plus de PV | ⏳ |
| Terminal Boss et élites → Maguu Kenki | le boss apparaît, les dégâts sont comptés (HUD « mesure complète : 0 ») | ⏳ |
| Terminal Niveau → 100, Nombre → 5 | 5 monstres de niveau 100 | ⏳ |
| À 3 ou 4 joueurs | DPS J3/J4 distincts, total = somme | ⏳ |
| Démarrer, frapper | le chrono défile, le DPS s'affiche dans le HUD | ⏳ |
| Mode illimité | le déchaînement redevient disponible en moins de 0,25 s | ⏳ |
| Duo | DPS J1/J2 distincts, total = somme | ⏳ |
| Texte sur les terminaux | nom français au-dessus de chaque terminal | ❌ en 0.2.2 (aucun texte) → plaques ajoutées en 0.2.3, à revalider ⏳ |
| Affichage des DPS | chiffres de DPS visibles | ❌ en 0.2.4 (HUD vide, probablement le niveau d'artisan) → tableau des scores en 0.2.5, à revalider ⏳ |
| Masquer le HUD | les 3 zones disparaissent pour ce joueur seulement | ⏳ |

En cas de problème : exportez la sauvegarde depuis l'éditeur et comparez-la à `dist/DPS_Arena_Duo.gil`
(`gi.mjs diff` de miliastra-ugc, ou `scripts/inspect.ts`). L'écart indique le champ à corriger.
