---
name: compliance-review
description: Produit une aide technique nLPD/RGPD, pas un avis juridique. Use when a document or situation needs a compliance review note.
trigger: "Revue de conformite (nLPD/RGPD, FINMA, LBA) sur une situation ou un document du client."
steps:
  1. Lire le document / la situation via le dataHandler.
  2. Proposer la revue (prepared).
  3. Produire la note de revue (observed) dans .compliance-review/.
pitfalls:
  - La skill produit une aide technique, PAS un avis juridique.
  - Le client reste responsable ; signoff humain pour tout engagement.
verify:
  - Note ecrite dans instances/<client>/.compliance-review/.
---
