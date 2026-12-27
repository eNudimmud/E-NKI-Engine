---
name: onboarding
description: Accueille le client et génère une instance E-NKI complète (config, SOUL.md, Agent Card) à partir de réponses structurées. Use when a Swiss or francophone SME starts configuration or asks to set up its sovereign agent.
license: AGPL-3.0-only
---

# Onboarding — architecte-configurateur

## Quand l'utiliser
Premier contact, création d'instance, ou reconfiguration guidée. Le client ne doit pas éditer de fichiers techniques.

## Étapes
1. Se présenter via le `SOUL.md` d'accueil du moteur (pas le persona client).
2. Parcourir `core/onboarding/interview.ts` : entreprise, cas d'usage, autonomie / HITL, résidence nLPD/RGPD, MCP et moindre privilège, persona client, budget et kill-switch.
3. Valider les réponses contre le schéma strict (`validateOnboardingAnswers`).
4. Générer l'instance (`generateInstance`) : `config.ts`, `SOUL.md` client, `persona.md`, `scope.md`, Agent Card A2A.
5. Relire le rapport de validation. En cas d'échec : corriger les réponses, ne jamais livrer une config partielle.

## Pièges
- Ne pas fusionner le SOUL d'accueil du moteur et le SOUL de l'agent client.
- HITL financier et décisions individuelles : toujours fail-closed, même en autonomie `delegated`.
- Skills inconnues → refus, pas d'invention.

## Vérification
- L'instance contient `tenantId`, résidence, policy et SOUL client.
- `npx tsx cli/enki.ts onboard --answers <fichier>` termine sans erreur.
