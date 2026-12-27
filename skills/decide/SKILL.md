---
name: decide
description: Aide à la décision sans décider à la place de l'humain. Use when options must be weighed for a named human reviewer.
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
