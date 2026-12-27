---
name: ops-observability
description: Génère un tableau de bord de métriques internes. Use when operational metrics must be summarized.
trigger: "Generation d'un tableau de bord de surveillance (metriques) pour l'instance."
steps:
  1. Lire les metriques via le dataHandler.
  2. Proposer le tableau (prepared).
  3. Generer le tableau (observed) dans .ops-observability/.
pitfalls:
  - Metriques internes : rester dans le perimetre.
verify:
  - Tableau ecrit dans instances/<client>/.ops-observability/.
---
