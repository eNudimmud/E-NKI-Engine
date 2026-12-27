# Catalogue des skills E-NKI Engine

Taxonomie des skills par domaine utile à une PME. Chaque skill suit
Agent Skills (`SKILL.md` avec `name` + `description`) et le contrat
`propose` / `execute` / `emit`. Discovery : `npx tsx cli/enki.ts skills --discover`.

## Accueil
- `onboarding` — configurateur guidé, génère SOUL client et config

## A. Back-office
- `orders`, `invoicing`, `reminders`, `pdf-extract`

## B. Relation client
- `crm-sync`, `meeting-brief`, `content-operator`

## C. Conformité
- `compliance-review`, `verification-gate`, journal core

## D. Mémoire
- `vault`, `research-brief`

## E. Finance & on-chain
- `onchain-watch`, `payments`

## F. Ops
- `deploy-monitor`, `ops-observability`, `code-review`

## G. Décision
- `decide`, `task-breakdown`

## Conventions
- Discovery : `name` + `description` uniquement.
- Activation : `SKILL.md` complet, moins de 500 lignes.
- Données client via `params._handler`.
- Sortie dans `instances/<tenant>/.<skill>/`.
