---
name: reminders
description: Rédige des relances clients, jamais envoyées sans validation humaine. Use when unpaid invoices or follow-ups must be prepared.
trigger: "Relance de clients (impayes, rappels) redigee et preparee, jamais envoyee sans validation humaine."
steps:
  1. Lire les dossiers a relancer via le dataHandler.
  2. Proposer les relances (prepared) — aucun envoi.
  3. Rediger les relances (observed) dans .reminders/, marquees « en attente ».
  4. Envoi : exiger signoff humain nomme (verified).
pitfalls:
  - Une relance reactive un client : jamais d'envoi automatique.
  - Retirer de la liste tout dossier en litige (escalade humaine).
verify:
  - Relances generees dans instances/<client>/.reminders/, etat « en attente ».
  - Journal prepared + observed (+ verified si signoff).
---
