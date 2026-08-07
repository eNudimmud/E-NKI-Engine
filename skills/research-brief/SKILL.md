---
name: research-brief
trigger: "Synthese de recherche documentaire pour le client, consignee dans son vault d'instance."
steps:
  1. Lire les sources via le dataHandler.
  2. Proposer la synthese (prepared).
  3. Rediger la synthese (observed) dans .research-brief/.
pitfalls:
  - Citer les sources observees, jamais inventer la provenance.
verify:
  - Synthese ecrite dans instances/<client>/.research-brief/.
---
