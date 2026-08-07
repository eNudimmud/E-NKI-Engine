---
name: code-review
trigger: "Revue de code pour le client, ecrit sous perimetre, jamais poussee sans validation."
steps:
  1. Lire le diff / le code via le dataHandler.
  2. Proposer la revue (prepared).
  3. Produire la revue (observed) dans .code-review/.
pitfalls:
  - La revue est une aide ; le merge reste une decision humaine.
verify:
  - Revue ecrite dans instances/<client>/.code-review/.
---
