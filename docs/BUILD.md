# Génération des niveaux

## Prérequis

- Node.js ≥ 22 (TypeScript exécuté nativement via `--experimental-strip-types`).
- `npm install` (genshin-ts 0.3.0, typescript, @types/node).

## Commandes

```bash
npm run levels:list                       # niveaux, versions, états, fichiers
npm run build:level -- dps-arena          # un niveau (identifiant ou numéro)
npm run build:all                         # tous les niveaux
npm run validate:all                      # revalide tous les fichiers de dist/
npm run validate -- chemin/fichier.gil    # validation générique d'un .gil quelconque
npm run compatibility                     # matrice artisan pour le niveau configuré
npm run create:level -- 02 infinite-survival "Survie infinie" "Infinite Survival"
npm test                                  # tests automatiques
npm run inspect -- dist/01_DPS_Arena_Ultimate.gil 5   # dump d'une section (diagnostic)
```

Options : `--artisan=3` (simule un autre niveau d'artisan sans modifier `paradisia.config.ts`),
`--lang=en`, `--skip-graphs` (réutilise les `.gia` déjà compilés).

## Pipeline (framework/build/pipeline.ts)

1. **Sauvegardes officielles** : contrôle SHA-256 de `vendor/official/*.gil` (URL d'origine dans `manifest.json`).
2. **Graphes** : configuration genshin-ts générée (`.gsts-<id>.config.ts`, racine du dépôt), compilation de
   `levels/<niveau>/graphs/*.ts` en `.gia` (build/graphs/<id>/…). Les graphes peuvent importer `framework/combat/*`.
3. **Assemblage** : `levels/<niveau>/level.ts` → `assemble(ctx)` avec `ctx.caps` (capacités du niveau d'artisan).
4. **Injection** : `injectGilBytes` de genshin-ts remplit chaque emplacement de graphe.
5. **Validation** : `framework/build/verify.ts`. Si un contrôle échoue, aucun fichier n'est écrit.
6. **Sortie** : `dist/<NN>_<Nom>.gil` + `dist/<id>/` (rapport de build, guide, documents générés).

## Créer un niveau

`npm run create:level -- NN id "Nom FR" "Nom EN"` copie `templates/level` : un niveau réel et générable
(base classique, accueil à onglets, 4 points d'apparition, couronne de piliers, Game Manager minimal :
attente → compte à rebours → partie → fin). On l'enrichit ensuite avec les modules du framework.

## Propagation des changements du framework

Les niveaux importent le framework : `npm run build:all` régénère tous les niveaux avec la version courante.
Les paramètres propres à un niveau restent dans son dossier (`config.ts`, `level.ts`) et ne sont jamais écrasés.

## Reproductibilité

La logique générée est identique d'un build à l'autre ; seules les coordonnées d'affichage des nœuds dans
l'éditeur varient (gigue aléatoire de genshin-ts).
