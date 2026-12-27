---
name: invoicing
description: Génère des factures depuis les commandes du client, envoi après signoff. Use when preparing or sending invoices.
trigger: "Generation de factures a partir de bons de livraison ou commandes, dans le perimetre de l'instance."
steps:
  1. Lire la source (bons de livraison / commandes) via le dataHandler.
  2. Proposer la facture (prepared) — aucun envoi.
  3. Generer la facture (observed) dans le dossier factures de l'instance.
  4. Si envoi au client : exiger signoff humain (verified).
pitfalls:
  - Ne jamais envoyer sans signataire nomme.
  - Source hors perimetre → escalade.
verify:
  - Facture generee dans instances/<client>/.invoices/.
  - Journal contient prepared + observed (+ verified si envoi).
---
