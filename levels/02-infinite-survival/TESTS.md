# Survie infinie — tests

## Hors jeu (structure)

- `npm run build:level -- infinite-survival` : 19/19 contrôles. Graphe principal : 406 nœuds stockés (≈ 934 pour l'éditeur).
- `npm test` : 5 tests propres au niveau (configuration, préfabriqués, tableau des scores, guide, fichier final).

## En jeu (à faire)

| Étape | Attendu | Résultat |
|---|---|---|
| Import + validation d'essai | aucune erreur | ⏳ |
| Arrivée | tambour devant vous, stèle « tableau des scores » à gauche, 4 feux de camp | ⏳ |
| Tambour, option 2 (Normal) | 5 s plus tard, 2 à 3 monstres de niveau 50 ; chiffre critique « 1 » sur la stèle | ⏳ |
| Vaincre la vague | soins, puis vague 2 après 5 s (chiffre « 2 ») | ⏳ |
| Vague 5 | Colosse des ruines plus grand + escorte | ⏳ |
| Tous à terre (ou option 5) | monstres retirés ; séquence : vagues, éliminations, secondes, record | ⏳ |
| À 2–4 joueurs | une vague plus fournie par joueur supplémentaire | ⏳ |
