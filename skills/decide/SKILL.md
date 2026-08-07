---
name: decide
trigger: "Aide a la decision structuree pour l'agent : pese les options dans le perimetre, propose, ne decide pas a la place de l'humain."
steps:
  1. Lire la question et les options via le dataHandler.
  2. Proposer l'analyse (prepared).
  3. Produire l'analyse (observed) dans .decide/.
pitfalls:
  - La skill aide, elle ne decide pas : validation humaine requise.
verify:
  - Analyse ecrite dans instances/<client>/.decide/.
---
