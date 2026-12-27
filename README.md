# E-NKI Engine

Moteur d'orchestration agentique souverain pour **PME et entreprises en
Suisse et dans toute la francophonie** (UE / CH). Chaque client déploie
**son** agent, gouverné, auditable, aligné nLPD / RGPD.

## Les couches

1. **Accueil** (`SOUL.md`) — persona d'accueil et architecte-configurateur.
2. **Core** (`core/`) — prepared / observed / verified, policy firewall, HITL,
   MCP, A2A, résidence, journal append-only, kill-switch.
3. **Skills** (`skills/`) — briques `agentskills.io`, chargement progressif.
4. **Instance** (`instances/<tenant>/`) — config, `SOUL.md` client, périmètre.

`AGENTS.md` porte les règles opérationnelles. `SOUL.md` porte l'identité
d'accueil. Le `SOUL.md` de l'agent client est généré à l'onboarding.

## Principe de confiance

> Préparé · Observé · Vérifié
> L'agent écrit ce qu'il compte faire. Il journalise ce qu'il a fait, échecs inclus.
> Aucun livrable sortant, paiement ou décision individuelle automatisée
> ne part sans qu'un humain nommé l'ait validé (HITL fail-closed).

## Onboarding (recommandé)

Le client n'édite aucun fichier technique. Voir [docs/ONBOARDING.md](docs/ONBOARDING.md).

```bash
npx tsx cli/enki.ts welcome
npx tsx cli/enki.ts onboard --answers ./onboarding.json
```

L'hôte présente le moteur, collecte le contexte (secteur, HITL, résidence
CH/EEE, MCP, persona, budget), puis génère et valide l'instance.

## Démarrage manuel (avancé)

```bash
npx tsx cli/enki.ts init client-acme --persona "Atlas" --sector "fiduciaire"
npx tsx cli/enki.ts skills --discover
npx tsx cli/enki.ts run client-acme orders --params '{"channel":"email"}'
npx tsx cli/enki.ts ledger client-acme
npx tsx cli/enki.ts card client-acme
npx tsx cli/enki.ts kill client-acme
```

## Signature du journal

```bash
export ENKI_LEDGER_SECRET="$(openssl rand -hex 32)"
```

- Secret posé → entrées `verified` signées, piste opposable.
- Secret vide → journal complet, non signé (pas de faux sceau).

Le secret ne vit jamais dans `instances/<tenant>/`.

## Conformité et architecture

- [docs/COMPLIANCE.md](docs/COMPLIANCE.md) — nLPD, RGPD, résidence
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — policy, MCP, A2A, skills
- [docs/METHOD.md](docs/METHOD.md) — méthode prepared / observed / verified

## Déploiement

- Client héberge : `deploy/docker-compose.yml` — single-tenant.
- Hybride : `deploy/hybrid-gateway.md` — données chez le client.

## Licence

AGPL-3.0 — code 100 % ouvert et auditable, pas de format captif. Toute exploitation en service fermé ou commercial nécessite une licence commerciale dédiée.
