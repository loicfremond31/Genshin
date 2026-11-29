# Génération du fichier GIL

## Prérequis

- Node.js ≥ 22 (exécution native du TypeScript via `--experimental-strip-types`).
- `npm install` (installe `genshin-ts@0.3.0`, `typescript`, `@types/node`).

## Commandes

```bash
npm install
npm run build      # compile les graphes, construit le niveau, injecte, valide → dist/DPS_Arena_Duo.gil
npm test           # tests automatiques (codec, encodages, niveau, fichier final)
node --experimental-strip-types scripts/inspect.ts dist/DPS_Arena_Duo.gil 5   # dump des entités
```

`npm run build -- --skip-graphs` réutilise les `.gia` déjà compilés dans `build/graphs/`.

## Étapes du pipeline (`scripts/build.ts`)

1. **Sauvegardes officielles** : contrôle SHA-256 de `vendor/official/*.gil` (`manifest.json` donne l'URL
   d'origine de chaque fichier sur `act-webstatic.mihoyo.com` pour les retélécharger).
2. **Graphes** : `gsts --noinject` compile `src/graphs/*.ts` → `build/graphs/graphs/{terminal,arena,enemy}.gia`
   (TS → `.gs.ts` → IR JSON → `.gia`, mode `classic`).
3. **Niveau** (`src/build/level.ts`) à partir de `classic.gil` :
   nom « DPS Arena Duo », emplacements de graphes, terminaux, décor, variables joueur/niveau,
   graphe Arène sur l'entité de niveau, 15 préfabriqués d'ennemis, HUD.
4. **Injection** (`src/build/inject.ts`) : `injectGilBytes` de genshin-ts remplace le contenu des 3 graphes.
5. **Validation** (`src/build/verify.ts`) : 20 contrôles. Si l'un échoue, aucun fichier n'est écrit.
6. **Sortie** : `dist/DPS_Arena_Duo.gil` + `dist/build-report.json` (taille, SHA-256, GUID, contrôles).

## Modifier le monde

| Pour… | Modifier |
|---|---|
| textes des onglets, positions des terminaux, préréglages, durées, niveaux, nombre d'ennemis | `src/config/config.ts` |
| ajouter un type d'ennemi | `ENEMIES` dans `config.ts` (source = sauvegarde officielle + GUID du préfabriqué) |
| texte et position du HUD | `HUD` dans `src/level/ui.ts` |
| logique (mesures, chrono, options) | `src/graphs/*.ts` (sous-ensemble TS de genshin-ts, voir sa documentation) |

Tout changement de `PLAYER_VARS` / `LEVEL_VARS` est automatiquement déclaré dans le niveau.

## Reproductibilité

Deux builds successifs produisent la même logique. Seules les coordonnées d'affichage des nœuds dans
l'éditeur varient : genshin-ts leur ajoute une petite gigue aléatoire. Vérifié avec `gi.mjs diff` de
miliastra-ugc : les seules différences sont des champs `x_pos` / `y_pos`.
