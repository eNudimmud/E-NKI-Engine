---
name: deploy-monitor
description: Suit un déploiement et son monitoring dans le périmètre. Use when a client service deployment must be recorded and watched.
trigger: "Deploiement et monitoring d'un service de l'instance, sous perimetre."
steps:
  1. Lire la config de deploiement via le dataHandler.
  2. Proposer le deploiement (prepared).
  3. Executer / surveiller (observed) dans .deploy-monitor/.
pitfalls:
  - Cible de deploiement doit etre dans le perimetre de l'instance.
verify:
  - Rapport ecrit dans instances/<client>/.deploy-monitor/.
---
