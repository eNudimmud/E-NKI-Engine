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
- `crm-sync` ✓ — synchronisation CRM (codé)
- `meeting-brief` ✓ — compte-rendu de réunion (codé)
- `content-operator` ✓ — posts / rapports, envoi après signoff (codé)

## C. Conformité & sécurité
- `compliance-review` ✓ — revue légale/nLPD (codé)
- `verification-gate` ✓ — porte de vérification (codé)
- ledger (core) ✓ — journal intégral

## D. Mémoire & connaissances
- `vault` ✓ — mémoire par instance, isolée (codé)
- `research-brief` ✓ — synthèse de recherche (codé)

## E. Web3 & on-chain
- `onchain-watch` ✓ — surveillance on-chain (codé)
- `payments` ✓ — mandat bancaire / stripe, signoff requis (codé)

## F. Ops & fiabilité
- `deploy-monitor` ✓ — déploiement + monitoring (codé)
- `ops-observability` ✓ — tableau de bord (codé)
- `code-review` ✓ — revue de code (codé)

## G. Décision & méthode (interne agent)
- `decide` ✓ — aide à décision (codé)
- `task-breakdown` ✓ — décomposition de tâche (codé)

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
