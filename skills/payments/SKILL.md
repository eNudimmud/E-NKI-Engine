---
name: payments
description: Prépare un mandat de paiement, exécution seulement après signoff nommé. Use when a transfer or payment mandate must be prepared.
trigger: "Preparation de mandat de paiement (virement bancaire, stripe) sous perimetre, envoi apres signoff."
steps:
  1. Lire la demande de paiement via le dataHandler.
  2. Proposer le paiement (prepared).
  3. Preparer le mandat (observed) dans .payments/.
  4. Execution : exiger signoff humain nomme (verified).
pitfalls:
  - Argent reel : jamais d'execution sans validateur humain nomme.
  - Pas de crypto imposee : moyen de paiement au choix du client.
verify:
  - Mandat ecrit dans instances/<client>/.payments/.
  - Journal prepared + observed (+ verified si signoff).
---
