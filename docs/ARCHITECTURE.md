# Architecture E-NKI Engine

E-NKI Engine orchestre les systèmes métier d'un client avec un agent
souverain, gouverné et auditable. Le client suisse ou francophone
(UE / CH) déploie **son** instance ; le moteur reste le même.

## Couches

1. **Accueil** — `SOUL.md` (persona d'accueil) + `core/onboarding/` + skill `onboarding`.
2. **Core** — discipline d'exécution, policy, HITL, MCP, A2A, résidence, audit.
3. **Skills** — briques `agentskills.io` (`SKILL.md` + manifeste + `run.ts`).
4. **Instance** — `instances/<tenant>/` : config, `SOUL.md` client, persona, périmètre.

## Séquence d'exécution

```
kill-switch → tenant → PREPARED → scope ∩ → Action Firewall
  → HITL (si requis) → EXECUTE interne → kill-switch
  → si sortant : signoff humain → EMIT → VERIFIED (signé)
```

## Interopérabilité

- **MCP 2026-07-28** : registre d'outils par tenant, `inputSchema` objet,
  `additionalProperties: false`, pin SHA-256 du manifeste.
- **A2A v1.0.0** : Agent Card à `instances/<tenant>/.well-known/agent-card.json`.
- **Agent Skills** : discovery (`name` + `description`) puis activation
  (`SKILL.md` < 500 lignes).

## Isolation

`tenantId` est porté par la session, le journal, le registre MCP et les
handoffs. Un croisement de tenants est une erreur, pas un avertissement.
