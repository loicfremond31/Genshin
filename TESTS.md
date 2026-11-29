# Résultats des tests

Environnement : conteneur Linux, Node.js 22.23, genshin-ts 0.3.0. **Pas de client Genshin Impact ni
d'éditeur Miliastra** : aucun test d'import ou de jeu n'a pu être fait (voir la section « Validation en jeu »).

## 1. Tests automatiques — `npm test` : 10/10 réussis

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
| Le niveau assemblé contient 8 terminaux, 15 préfabriqués, 9 instances joueur et le HUD, et se relit | ✅ |
| `dist/DPS_Arena_Duo.gil` passe les 20 contrôles structurels | ✅ |

En amont, le codec a aussi été vérifié sur les **52** sauvegardes et actifs officiels publiés par miHoYo : 52/52 identiques à l'octet près.

## 2. Contrôles du pipeline — `npm run build` : 20/20

```
✓ ré-encodage identique                 ✓ décodage profond sans perte
✓ mode classique (champ 42 = 1)         ✓ nom du niveau (DPS Arena Duo)
✓ graphe terminal présent (302 nœuds)   ✓ graphe arena présent (1169 nœuds)
✓ graphe enemy présent (171 nœuds)      ✓ chaque graphe ≤ 3000 nœuds (×3)
✓ GUID de modèles uniques               ✓ GUID d'entités uniques (41 entités / 58 enregistrements)
✓ graphe Arène monté sur l'entité de niveau
✓ terminaux avec graphe (9)             ✓ préfabriqués d'ennemis avec graphe (15)
✓ variables joueur déclarées (56)       ✓ variables de niveau déclarées (15)
✓ noms de variables uniques             ✓ contrôles HUD présents
✓ GUID d'interface uniques
```

Fichier produit : `dist/DPS_Arena_Duo.gil`, 757 118 octets (SHA-256 dans `dist/build-report.json`).

## 3. Vérification indépendante — miliastra-ugc `gi.mjs verify`

Outil tiers, autre décodeur, autre table de nœuds.

- Enveloppe, en-tête, longueurs : **valides**. Nom « DPS Arena Duo », version d'éditeur 6.2.54, 3 graphes listés.
- Autotest de l'outil (`check-gia-gil.mjs --selftest`) : 13/13.
- Bilan : **3 « erreurs » GG104 et 11 avertissements, tous des faux positifs dus à une table plus ancienne** :
  - GG104 : `受到攻击时` sorties #7 et #8, `获取造物属性` sortie #8. La table de miliastra-ugc date du
    jeu **6.2.0**. Les données extraites du client actuel par genshin-ts listent bien ces broches :
    `是否暴击`, `受击等级` (攻击时) et `造物重量` (造物属性). genshin-ts écrit toutes les sorties d'un
    nœud d'événement. Le graphe Ennemi n'utilise plus `是否暴击`, par prudence.
  - GG103 (avertissements) : nœuds 793/795/796… absents de cette table 6.2.0. Ce sont les nœuds réservés
    au mode classique (`设置角色元素能量` = 795, `增加角色元素能量` = 796, présents aussi dans le graphe officiel du tutoriel).

## 4. Compilation des graphes (genshin-ts)

`gsts --noinject` : 3 `.gia` générés sans erreur, mode `classic`. Les nœuds réservés au mode 超限 sont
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

## 6. Validation en jeu (à faire par l'utilisateur)

| Étape | Attendu | Résultat |
|---|---|---|
| Import de `dist/DPS_Arena_Duo.gil` | le niveau « DPS Arena Duo » apparaît, en mode classique | ⏳ |
| Gestion des graphes | 3 graphes « DPS — … », nœuds reliés | ⏳ |
| Entrée en solo, puis à deux | sélection des personnages, apparition près des feux de camp | ⏳ |
| Terminal Préréglages → Cible standard | un mannequin apparaît à environ 20 m devant | ⏳ |
| Démarrer, frapper | le chrono défile, le DPS s'affiche dans le HUD | ⏳ |
| Mode illimité | le déchaînement redevient disponible en moins de 0,25 s | ⏳ |
| Duo | DPS J1/J2 distincts, total = somme | ⏳ |
| Masquer le HUD | les 3 zones disparaissent pour ce joueur seulement | ⏳ |

En cas de problème : exportez la sauvegarde depuis l'éditeur et comparez-la à `dist/DPS_Arena_Duo.gil`
(`gi.mjs diff` de miliastra-ugc, ou `scripts/inspect.ts`). L'écart indique le champ à corriger.
