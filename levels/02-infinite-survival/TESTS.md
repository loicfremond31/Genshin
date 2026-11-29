# Survie infinie — tests

## Hors jeu (structure)

- `npm run build:level -- infinite-survival` : 19/19 contrôles. Graphe principal : 406 nœuds stockés (≈ 934 pour l'éditeur).
- `npm test` : 5 tests propres au niveau (configuration, préfabriqués, tableau des scores, guide, fichier final).

## En jeu

Retour utilisateur sur la 0.1.0 : le niveau fonctionne (« top ») ; seule remarque : les monstres mettaient trop de
temps à arriver (5 s de préparation) → 2 s avant la première vague et 1 s entre les vagues en 0.1.1.
Les lignes encore ⏳ n'ont pas fait l'objet d'un retour détaillé.


| Étape | Attendu | Résultat |
|---|---|---|
| Import + validation d'essai | aucune erreur | ✅ (0.1.0, retour utilisateur : « le niveau 2 est top ») |
| Arrivée | tambour devant vous, stèle « tableau des scores » à gauche, 4 feux de camp | ⏳ |
| Tambour, option 2 (Normal) | 2 s plus tard, 2 à 3 monstres de niveau 50 ; chiffre critique « 1 » sur la stèle | ⏳ |
| Vaincre la vague | soins, puis vague 2 après 1 s (chiffre « 2 ») | ⏳ |
| Vague 5 | Colosse des ruines plus grand + escorte | ⏳ |
| Tous à terre (ou option 5) | monstres retirés ; séquence : vagues, éliminations, secondes, record | ⏳ |
| À 2–4 joueurs | une vague plus fournie par joueur supplémentaire | ⏳ |
