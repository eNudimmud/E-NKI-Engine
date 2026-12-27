---
name: task-breakdown
description: Découpe une tâche en sous-tâches. Use when a piece of work must be planned before execution.
trigger: "Decomposition d'une tache en sous-taches parallélisables, pour l'agent."
steps:
  1. Lire la tache via le dataHandler.
  2. Proposer la decomposition (prepared).
  3. Ecrire le plan (observed) dans .task-breakdown/.
pitfalls:
  - Plan d'execution : reste sous perimetre de l'instance.
verify:
  - Plan ecrit dans instances/<client>/.task-breakdown/.
---
