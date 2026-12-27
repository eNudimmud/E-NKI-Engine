---
name: meeting-brief
description: Rédige un brief ou compte-rendu de réunion. Use when meeting notes or transcripts must be summarized.
trigger: "Generation d'un compte-rendu ou d'un brief a partir d'une reunion (notes, transcript)."
steps:
  1. Lire les notes de reunion via le dataHandler.
  2. Proposer le brief (prepared).
  3. Rediger le brief (observed) dans .meeting-brief/.
pitfalls:
  - Contenu interne sensible : rester dans le perimetre.
verify:
  - Brief ecrit dans instances/<client>/.meeting-brief/.
---
