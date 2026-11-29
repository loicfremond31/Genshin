# Historique des modifications

## 0.1.0 — 2026-11-29

Première version générée.

- Base : sauvegarde officielle du tutoriel « 1.7 Mode classique » (miHoYo), renommée « DPS Arena Duo ».
- Codec protobuf sans perte (`src/lib/protowire.ts`), vérifié sur 52 fichiers officiels.
- Arène : 8 terminaux à onglets en français + terminal d'accueil, couronne de 16 piliers et torches,
  stèles de zones, repères d'apparition J1/J2.
- Joueurs : 56 variables personnelles (options, mesures, valeurs du HUD) sur le modèle Joueur et ses 9 instances.
- Niveau : 15 variables globales (état, commandes, configuration des ennemis, chrono).
- Ennemis : 15 préfabriqués (mannequin, Brutocollinus, Mitachurl au bouclier, Colosse des ruines,
  Grand slime Hydro × résistances 10 %/0 %/70 %), avec niveau, nombre, immortalité, régénération et réapparition.
- Graphes (genshin-ts, mode classique) : Terminaux (302 nœuds), Arène (1 169), Ennemi (171).
- Modes réaliste, rotation, illimité et personnalisé. Énergie infinie, PV, réanimation.
- Chrono synchronisé (10 s à illimité, compte à rebours de 3 s ou départ au premier coup), historique des 20 derniers tests, comparaison.
- HUD : 3 zones de texte (combat, mes mesures, configuration et comparaison), masquables.
- Pipeline `npm run build` avec 20 contrôles. 10 tests automatiques.
- Limites documentées : temps de recharge, endurance, changement d'équipe en cours de partie, comptage
  des réactions, ventilation par type d'attaque (voir COMPATIBILITY.md).
