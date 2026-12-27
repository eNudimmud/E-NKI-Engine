---
name: pdf-extract
description: Extrait et structure des champs depuis des documents libres. Use when PDFs, emails or scans must become structured records.
trigger: "Extraction et structuration de donnees depuis des documents libres (PDF, e-mails, photos) dans le perimetre de l'instance."
steps:
  1. Lire le document source via le dataHandler.
  2. Proposer l'extraction (prepared) — aucune ecriture.
  3. Extraire les champs (observed) dans .extracts/.
  4. Si export vers systeme tiers : exiger signoff (verified).
pitfalls:
  - Document sensible : rester dans le perimetre, jamais de sortie non signee.
  - Source illisible → echec journalise, pas de silence.
verify:
  - Champs extraits dans instances/<client>/.extracts/.
  - Journal prepared + observed (+ verified si export).
---
