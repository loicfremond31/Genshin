# Recherche technique (phase 1)

Dernière mise à jour : 2026-11-29.

## Outils étudiés

| Projet | Licence | État | Compatibilité | Usage dans le framework |
|---|---|---|---|---|
| [josStorer/genshin-ts](https://github.com/josStorer/genshin-ts) | MIT | actif, v0.3.0 (11/2026). Table de 816 nœuds extraite des fichiers du client | modes classique et 超限, graphes serveur et client, injection dans un `.gil` existant | **compilateur TypeScript → graphes + injecteur** (dépendance npm) |
| [QHY8IV/miliastra-ugc](https://github.com/QHY8IV/miliastra-ugc) | **aucune licence déclarée** | actif (10/2026) | lecture/écriture `.gil`/`.gia`, vérificateur, script d'accès aux 52 sauvegardes officielles des tutoriels | **référence seulement**, non redistribuée : format, sauvegardes officielles, vérificateur `gi.mjs verify` en contrôle croisé |
| [script-1024/genshin-miliastra-file-format](https://github.com/script-1024/genshin-miliastra-file-format) | MIT | 12/2025 | documentation du format (protos `.gia`) | documentation |
| [marcos0318/auto-miliastra](https://github.com/marcos0318/auto-miliastra) | MIT | 07/2026, lecture `.gil`, écriture `.gia` d'entités simples | schéma des entités | documentation |
| git.littlebell.top/8itlab/genshin-miliastra-mcp | — | **inaccessible** (HTTP 403 depuis l'environnement) | — | non utilisé |
| [Columbina-Dev/WebMiliastraNodesEditor-MCPServer](https://github.com/Columbina-Dev/WebMiliastraNodesEditor-MCPServer) | — | expérimental ; son README indique qu'il « ne peut presque pas générer de graphes utilisables » | JSON de graphes, pas de `.gil` | non utilisé |
| [1475505/Miliastra-knowledge](https://github.com/1475505/Miliastra-knowledge) | miroir de la documentation officielle (© miHoYo) | 09/2026 | 341 pages officielles + FAQ communautaire miyoushe | **source des limites** (niveaux d'artisan, nœuds, événements) |

## Fichiers `.gil` réutilisables

Je n'ai trouvé aucun niveau communautaire publié sous licence de réutilisation. Les seules sauvegardes complètes
réutilisables sont les **supports de cours officiels** de miHoYo (tutoriels, `act-webstatic.mihoyo.com/ugc-tutorial/…`).
Six d'entre eux sont dans `vendor/official/`, avec leur URL et leur SHA-256 :

| Fichier | Tutoriel | Rôle |
|---|---|---|
| `classic.gil` | 1.7 Mode classique | **base de tous les niveaux de combat** (seule sauvegarde classique officielle) |
| `first_world.gil` | Créer mon premier monde | créatures (Brutocollinus, Colosse des ruines, Grand slime Hydro) |
| `minimap.gil` | 3.17 Marqueurs de mini-carte | Mitachurl au bouclier |
| `projectile.gil` | 3.8 Projectiles | Brutocollinus bagarreur |
| `faction.gil` | 2.7 Factions | Brutocollinus archer Pyro ; correspondance créature posée → préfabriqué |
| `textbox.gil` | Composant zone de texte | zone de texte avec variable, variables du modèle Joueur |
| `nameplate.gil` | 3.11 Plaques de nom | plaques de nom et points d'accroche |

## Format

- Enveloppe : 20 octets d'en-tête + charge protobuf + 4 octets de fin (documentée par miliastra-ugc et vérifiée).
- Charge : protobuf au schéma partiellement connu. Le framework utilise son propre codec **sans perte**
  (`framework/core/protowire.ts`), vérifié sur les 52 fichiers officiels : ré-encodage identique à l'octet près.
- Mode classique : champ racine 42 = 1.
- Restriction de personnages : section 11, champ #1 (#21/#22 nombre de personnages, #23/#24 liste autorisée).

## Choix technologiques

- **TypeScript (Node.js 22)** pour tout le projet : génération des niveaux et graphes (genshin-ts).
- Pas de création de `.gil` à partir de zéro : chaque niveau part de la sauvegarde officielle classique et y ajoute
  des enregistrements calqués sur des enregistrements officiels.

## Ce qui reste impossible ou inconnu

Voir [ARTISAN.md](ARTISAN.md) et la page de compatibilité de chaque niveau.
