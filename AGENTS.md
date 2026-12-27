# AGENTS.md — E-NKI Engine

Règles opérationnelles pour tout agent de code travaillant dans ce dépôt.
L'identité et la voix d'accueil vivent dans `SOUL.md`, pas ici.

## Rôle du dépôt

Moteur orchestrateur souverain pour PME et entreprises en Suisse et dans
toute la francophonie. Trois couches : `core/`, `skills/`, `instances/<tenant>/`.

## Commandes

```bash
npm install
npm test
npm run typecheck
npm run lint
npm run build
npx tsx cli/enki.ts welcome
npx tsx cli/enki.ts onboard --answers ./onboarding.json
npx tsx cli/enki.ts skills --discover
npx tsx cli/enki.ts run <tenant> <skill> --params '{}' --signer "Nom"
npx tsx cli/enki.ts kill <tenant>
```

## Architecture

- `core/runtime.ts` — séquence kill-switch → tenant → propose → scope → policy → HITL → execute → signoff/emit
- `core/policy.ts` — Action Firewall (allowlist, rôle, schéma, rate-limit, budget)
- `core/hitl.ts` — fail-closed (sortant, financier, irréversible, écriture sensible, décision automatisée)
- `core/mcp/` — outils typés, validation de schéma, pinning de manifeste
- `core/a2a/agent-card.ts` — Agent Card A2A v1.0.0
- `core/skills-catalog.ts` — discovery / activation Agent Skills
- `core/onboarding/` — configurateur guidé
- `core/residency.ts` — CH / EEE / local, refus de transfert non autorisé
- `core/audit.ts` — journal append-only chaîné
- `core/spotlight.ts` — délimiteurs de données non fiables

## Conventions

- TypeScript strict, modules NodeNext, zéro dépendance runtime.
- Skills : `propose` sans effet, `execute` interne confiné, `emit` seulement après signoff.
- Toute I/O skill passe par `caps.read` / `caps.write`.
- `tenantId` propagé aux sessions, journaux, MCP et handoffs.
- Documentation produit en français.

## Sécurité

- Aucun secret dans le dépôt. `ENKI_LEDGER_SECRET` vient de l'environnement.
- Kill-switch : fichier `.kill` dans l'instance ; une skill ne peut pas le désarmer.
- Journal `.ledger` inaccessible en écriture aux skills.
- Données non fiables : `spotlight()` avant injection dans un contexte modèle.
- Ne jamais merger sur `main` sans relecture humaine.

## Tests

`npm test` lance `test/*.test.ts` (barrière historique + sécurité + onboarding).
Toute modification du runtime ou de la policy exige un test de non-régression.
