# Méthode E-NKI Engine

E-NKI Engine est un moteur d'exécution agentique standardisé. Chaque client
reçoit **son** agent, bâti sur les principes fondamentaux.

## Le principe de confiance

> **Préparé · Observé · Vérifié**

1. **Préparé** — l'agent écrit ce qu'il compte faire. Aucune exécution.
2. **Observé** — il exécute dans le périmètre, et journalise le résultat,
   y compris les échecs.
3. **Vérifié** — aucun livrable sortant ne part sans qu'un humain nommé
   l'ait validé.

HITL fail-closed s'applique aussi aux paiements, écritures sensibles et
décisions individuelles automatisées (art. 21 nLPD / art. 22 RGPD).

## Les couches

- **Accueil** (`SOUL.md`) — persona d'accueil, distinct des règles `AGENTS.md`.
- **Core** (`core/`) — discipline d'exécution, agnostique, réutilisable.
- **Skills** (`skills/`) — briques modulaires par cas d'usage.
- **Instance** (`instances/<tenant>/`) — config + SOUL client + périmètre.

## Garde-fous

- Périmètre écrit avant exécution ; hors périmètre → escalade humaine.
- Action Firewall : allowlist tenant/rôle, schéma, rate-limit, budget.
- Kill-switch : l'instance coupe tout en posant un fichier d'état.
- Isolation tenant et résidence des données.
- Réversibilité : code, config et doc remis au client (AGPL-3.0).
