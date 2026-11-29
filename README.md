# Paradisia Framework

Framework pour créer une collection de mondes **Miliastra Wonderland** (Paradisia, Genshin Impact) livrés en
fichiers **`.gil`** importables dans l'éditeur officiel (*Mes aventures → Importer une sauvegarde*).

- Niveau d'artisan configuré : **2** (`paradisia.config.ts`). Les fonctions qui exigent un niveau supérieur sont
  remplacées automatiquement, puis réactivées quand vous changez ce nombre (voir [docs/ARTISAN.md](docs/ARTISAN.md)).
- Suivi des 15 niveaux : **[ROADMAP.md](ROADMAP.md)**.
- Génération : [docs/BUILD.md](docs/BUILD.md). Recherche technique et licences : [docs/RESEARCH.md](docs/RESEARCH.md).

> ⚠️ **Validation structurelle ≠ validation en jeu.** Les fichiers sont vérifiés hors jeu : encodage identique
> à l'octet près, références, limites connues de l'éditeur, contrôle croisé avec un outil tiers. Seul vous pouvez
> les tester dans Genshin Impact. Chaque niveau indique ce qui a réellement été observé en jeu.

## Démarrage

```bash
npm install
npm run levels:list
npm run build:all          # → dist/01_DPS_Arena_Ultimate.gil, …
npm test
```

## Architecture

```
paradisia.config.ts      artisanLevel, langue
framework/
  core/                  codec protobuf sans perte, enveloppe .gil, modèle éditable, constantes de la base classique, types
  compatibility/         matrice des niveaux d'artisan (sources citées) → capacités du build
  arenas/                terminaux à onglets, accueil, décor (couronnes, arcs), plaques de nom
  players/               variables joueur/niveau, montage de graphes, restriction de personnages
  enemies/               préfabriqués de créatures officiels (résistances, variante boss, créature d'affichage)
  combat/                comptage des dégâts (code de graphe partagé, sans double comptage)
  interfaces/            zones de texte HUD (artisan ≥ 3)
  build/                 pipeline (compilation genshin-ts, injection, validation, dist/)
levels/NN-id/            un dossier par niveau : config.ts, level.ts, graphs/, docs, CHANGELOG, PUBLICATION
templates/level/         modèle utilisé par « npm run create:level »
tools/                   cli.ts (commandes npm), inspect.ts (diagnostic)
vendor/official/         sauvegardes officielles des tutoriels (© miHoYo), URL et SHA-256
tests/                   tests automatiques
dist/                    fichiers .gil générés + dist/<id>/ (guide, rapport de build)
```

Les modules Game, Wave, Score, Bonus, Difficulty et Timer Manager seront extraits dans `framework/` **au fur et à
mesure des niveaux qui en ont besoin**, comme demandé : le niveau 01 contient déjà un chronomètre, des statistiques
de combat et un gestionnaire d'ennemis, qui seront mutualisés à l'arrivée du niveau 02.

## Principes

- Pas de `.gil` créé de zéro : chaque niveau part de la sauvegarde officielle « Mode classique » et y ajoute des
  enregistrements calqués sur des enregistrements officiels.
- Aucun identifiant de nœud, d'entité ou de créature inventé (sources : genshin-ts, sauvegardes officielles).
- Les restrictions officielles (niveau d'artisan, limites de l'éditeur) sont respectées, jamais contournées.

## Licences

Code : MIT. `vendor/official/*.gil` : © miHoYo / HoYoverse (supports de cours officiels). genshin-ts : MIT © josStorer.
