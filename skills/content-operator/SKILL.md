---
name: content-operator
description: Prépare du contenu (posts, rapports) sans publication automatique. Use when drafts must be written for later human approval.
trigger: "Preparation de contenu (posts, rapports) pour le client, jamais publie sans validation."
steps:
  1. Lire le brief source via le dataHandler.
  2. Proposer le contenu (prepared).
  3. Rediger le brouillon (observed) dans .content-operator/.
  4. Publication : exiger signoff humain (verified).
pitfalls:
  - Jamais de publication automatique (reputation client).
verify:
  - Brouillon ecrit dans instances/<client>/.content-operator/.
  - Journal prepared + observed (+ verified si publication).
---
