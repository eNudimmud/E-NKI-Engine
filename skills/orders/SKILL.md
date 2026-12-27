---
name: orders
description: Consolide les commandes clients depuis les canaux autorisés. Use when orders arrive by email or shop API and must be listed before any outbound send.
trigger: "Commandes clients reçues sur un ou plusieurs canaux, à consolider."
steps:
  1. Lire les commandes depuis le handler configuré (email / api:shop).
  2. Proposer la consolidation (prepared) — aucun envoi.
  3. Exécuter la consolidation (observed) — échec journalisé si source KO.
  4. Si envoi de bon de commande : exiger signoff humain (verified).
pitfalls:
  - Ne jamais envoyer sans signataire nommé.
  - Source non listée dans le scope → escalade, pas d'exécution.
verify:
  - Le journal contient prepared + observed (+ verified si sortant).
  - Aucun fichier écrit hors dataHandler de l'instance.
---
