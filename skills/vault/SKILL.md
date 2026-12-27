---
name: vault
description: Tient la mémoire isolée de l'instance (notes, décisions, contexte). Use when the client agent must record or recall instance-local knowledge.
trigger: "Le client veut une memoire propre a son instance : notes, decisions, contexte reel, recuperee et consignee sous perimetre."
steps:
  1. Lecture des entrees existantes du vault de l'instance (.vault/).
  2. Prendre note (prepared) — aucune ecriture.
  3. Ecrire la note (observed) dans le vault de l'instance, journalise.
  4. Si note sensible / partageable : exiger signoff humain (verified).
pitfalls:
  - Le vault est PAR INSTANCE. Jamais de melange entre clients.
  - Une note de memoire n'est pas une preuve d'execution : la separer du ledger.
  - Ne jamais ecrire dans le vault perso de l'operateur.
verify:
  - La note ecrite existe dans instances/<client>/.vault/ et est journalisee.
  - Aucune note ne sort du perimetre de l'instance.
---
