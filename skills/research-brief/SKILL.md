---
name: research-brief
description: Rédige une synthèse documentaire sourcée. Use when research notes must be consolidated for the client.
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
