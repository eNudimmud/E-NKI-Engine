---
name: verification-gate
description: Vérifie périmètre et signoff avant une action sensible. Use when an action must be checked against scope and human approval.
trigger: "Porte de verification avant action sensible : confirme que le perimetre et le signoff sont respectes."
steps:
  1. Lire l'action proposee et le perimetre de l'instance.
  2. Proposer la verification (prepared).
  3. Verifier (observed) : perimetre OK + signoff present ou non.
pitfalls:
  - Si perimetre non respecte : bloquer (escalade), jamais contourner.
verify:
  - Rapport ecrit dans instances/<client>/.verification-gate/.
---
