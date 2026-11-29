# Survie infinie — historique

## 0.1.2 — 2026-11-29

- Choix de difficulté : le **niveau minimal des monstres** est indiqué dans le texte des options 1 à 4
  (ex. « Commencer — Normal (monstres niv. 50, +3 par vague, max 100) »), visible à partir de l'artisan 3,
  **et** affiché en chiffre blanc sur le tableau des scores dès le choix (visible au niveau 2).
- Guide : tableau des difficultés avec niveau minimal, progression et vague du niveau 100.

## 0.1.1 — 2026-11-29

- Retour en jeu sur la 0.1.0 : le niveau fonctionne. Attente jugée trop longue → préparation avant la première vague
  ramenée de 5 s à **2 s**, pause entre deux vagues ramenée de 5 s à **1 s** (`FIRST_PREP_MS`, `PREP_MS`).

## 0.1.0 — 2026-11-29

Première version (Lite, artisan 2), créée depuis `templates/level` :
- 4 difficultés, vagues infinies à effectif et niveau croissants, monstres aléatoires, boss toutes les 5 vagues ;
- préparation de 5 s, soins/énergie/réanimation entre les vagues (désactivables) ;
- défaite quand tous les joueurs sont à terre, abandon possible ;
- résultats en chiffres de dégâts (vagues, éliminations, secondes, record) ;
- 1 terminal, 4 points d'apparition, arène circulaire, 12 préfabriqués de créatures officielles.
