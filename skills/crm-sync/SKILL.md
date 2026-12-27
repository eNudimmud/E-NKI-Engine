---
name: crm-sync
description: Synchronise le CRM du client dans le périmètre de l'instance. Use when CRM records must be aligned with internal tools.
trigger: "Synchronisation de donnees entre le CRM du client et ses outils internes, sous perimetre."
steps:
  1. Lire les entrees CRM via le dataHandler.
  2. Proposer la synchro (prepared) — aucune ecriture distante.
  3. Appliquer la synchro (observed) dans le dossier local de l'instance.
  4. Si ecriture vers systeme tiers : exiger signoff (verified).
pitfalls:
  - CRM = donnees clients sensibles : rester dans le perimetre.
  - Jamais de同步 sans validation si cible externe.
verify:
  - Synchro ecrite dans instances/<client>/.crm-sync/.
  - Journal prepared + observed (+ verified si cible externe).
---
