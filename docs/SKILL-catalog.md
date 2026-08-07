# Catalogue des skills E*NKI Engine

Taxonomie des skills par domaine utile à une PME générique. Chaque skill est
un module `skills/<nom>/` (SKILL.md + manifest.json + run.ts), activable par
instance via `config.ts → skills`. Patrons transposés depuis les repos publics
(oh-my-hermes, hermes-agent, agent-skills) — aucun contenu perso copié.

## A. Back-office & administratif
- `orders` ✓ — consolidation de commandes (existe)
- `invoicing` ✓ — facturation depuis bons de livraison (codé)
- `reminders` ✓ — relances clients, envoi après signoff (codé)
- `pdf-extract` ✓ — extraction de documents libres (codé)

## B. Relation client & vente
- `crm-sync` — synchronisation CRM (à coder)
- `meeting-brief` — compte-rendu de réunion (à coder)
- `content-operator` — posts / rapports (à coder)

## C. Conformité & sécurité
- `compliance-review` — revue légale/nLPD (à coder)
- `verification-gate` — porte de vérification (à coder)
- ledger (core) ✓ — journal intégral

## D. Mémoire & connaissances
- `vault` ✓ — mémoire par instance, isolée (codé)
- `research-brief` — synthèse de recherche (à coder)

## E. Web3 & on-chain
- `onchain-watch` — surveillance on-chain (à coder)
- `payments` — mandat bancaire / stripe (à coder)

## F. Ops & fiabilité
- `deploy-monitor` — déploiement + monitoring (à coder)
- `ops-observability` — tableau de bord (à coder)
- `code-review` — revue de code (à coder)

## G. Décision & méthode (interne agent)
- `decide` — aide à décision (à coder)
- `task-breakdown` — décomposition de tâche (à coder)

## Conventions de skill
- `propose()` : décrit, n'exécute jamais.
- `execute()` : effet observé, lève en cas d'échec (journalisé ÉCHEC).
- Périmètre déclaré dans `manifest.json` (`scope`) ; hors périmètre → escalade.
- Données client via `params._handler` (résolu depuis `dataHandlers` instance).
- Sortie dans `instances/<client>/.<skill>/` — isolation totale.

## Sources d'inspiration (transposition, pas copie)
- rlaope/oh-my-hermes (mémoire, ops, conformité)
- NousResearch/hermes-agent (finance, email, on-chain, mcp)
- addyosmani/agent-skills (méthode, code, sécurité)
