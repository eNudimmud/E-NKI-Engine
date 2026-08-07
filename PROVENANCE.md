# PROVENANCE des skills E*NKI Engine

Transposition de patrons (pas copie de code) depuis trois dépôts publics.
Chaque skill a été réécrite selon l'architecture E*NKI Engine (core + scope +
signoff + confinement). Aucun fichier binaire ou snippet sous licence
incompatible n'a été importé tel quel.

| Skill | Source d'inspiration | Licence source | Ce qui a été repris |
|-------|---------------------|----------------|---------------------|
| vault | rlaope/oh-my-hermes (`omh-memory-sync`) | MIT | Concept de mémoire par instance isolée |
| vault | rlaope/oh-my-hermes (`omh-decision-recall`) | MIT | Rappel décisionnel contextualisé |
| orders | NousResearch/hermes-agent (skills de recherche) | MIT | Boucle propose/exécute |
| crm-sync | addyosmani/agent-skills | MIT | Synchronisation source externe |
| meeting-brief | addyosmani/agent-skills | MIT | Synthèse de réunion |
| content-operator | addyosmani/agent-skills | MIT | Préparation de contenu avec validation |
| compliance-review | addyosmani/agent-skills | MIT | Aide conformité (patron) |
| verification-gate | NousResearch/hermes-agent (guardrails) | MIT | Porte de vérification |
| research-brief | NousResearch/hermes-agent (deep-research) | MIT | Synthèse documentaire |
| onchain-watch | (interne) | — | Surveillance on-chain lecture seule |
| payments | (interne, inspire de finance hermes) | — | Mandat avec signoff |
| deploy-monitor | NousResearch/hermes-agent (cron/watchdog) | MIT | Monitoring de déploiement |
| ops-observability | addyosmani/agent-skills | MIT | Tableau de bord |
| code-review | NousResearch/hermes-agent (review) | MIT | Revue assistée |
| decide | NousResearch/hermes-agent (planning) | MIT | Aide à décision |
| task-breakdown | NousResearch/hermes-agent (decompose) | MIT | Décomposition de tâche |
| reminders | (interne) | — | Relance avec signoff |
| pdf-extract | (interne) | — | Extraction documentaire |
| invoicing | Helvetic Vault (grille préparé/observé/vérifié) | Propriétaire JD | Principe de journalisation |

Toutes les sources listées sont sous licence MIT (permissive, compatible avec
notre MIT). Aucune dépendance à code source fermé. En cas de réutilisation chez
un client soumis à audit (fiduciaire, finance), ce document tient lieu de
traçabilité.
