---
name: onchain-watch
description: Surveille un état on-chain en lecture seule et alerte sur seuil. Use when a contract or protocol must be watched without sending transactions.
trigger: "Surveillance continue d'un protocole ou contrat on-chain, avec escalade humaine sur seuil."
steps:
  1. Lire l'etat on-chain via le dataHandler (RPC / indexeur).
  2. Proposer la surveillance (prepared).
  3. Relever l'etat (observed) dans .onchain-watch/.
  4. Si seuil depasse : alerter (escalade), jamais d'action automatique.
pitfalls:
  - Aucune transaction automatique : surveillance + alerte uniquement.
  - Cle privee : jamais dans le perimetre de cette skill.
verify:
  - Releve ecrit dans instances/<client>/.onchain-watch/.
---
