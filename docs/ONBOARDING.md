# Parcours d'onboarding

Le client n'édite pas de fichiers techniques. L'hôte E-NKI (`SOUL.md`)
conduit l'entretien, puis le moteur génère et valide l'instance.

## 1. Accueil

```bash
npx tsx cli/enki.ts welcome
```

L'hôte se présente : moteur souverain pour PME suisses et francophones,
gouverné, auditable. Il n'est pas encore l'agent métier du client.

## 2. Entretien guidé

Sept étapes : entreprise, cas d'usage, autonomie / HITL, résidence et
cadre légal, connexions MCP et moindre privilège, persona client,
budget / kill-switch.

## 3. Génération

Fichier `onboarding.json` (exemple) :

```json
{
  "tenantId": "fiduciaire-leman",
  "company": { "name": "Fiduciaire Léman", "sector": "fiduciaire", "teamSize": 12, "country": "CH" },
  "useCases": ["orders", "invoicing", "compliance-review"],
  "autonomy": "supervised",
  "residency": { "home": "CH", "modelHosting": "ch-hosted" },
  "legalFramework": "nLPD+RGPD",
  "persona": {
    "name": "Léa",
    "role": "Assistante fiduciaire",
    "tone": "warm",
    "language": "fr",
    "limits": "Aucun envoi client sans validation humaine.",
    "decisionStyle": "prudent"
  },
  "budget": { "maxTokensPerSession": 20000, "maxToolCallsPerSession": 20, "rateLimitPerMinute": 10 },
  "operator": { "defaultSigner": "Camille Rochat", "killSwitchContact": "Camille Rochat" }
}
```

```bash
npx tsx cli/enki.ts onboard --answers ./onboarding.json
```

## 4. Livrables générés

- `instances/<tenant>/config.ts` — tenant, policy, résidence, skills
- `instances/<tenant>/SOUL.md` — persona **du client**
- `instances/<tenant>/persona.md` et `scope.md`
- `instances/<tenant>/.well-known/agent-card.json` — A2A v1.0.0

La validation stricte refuse un schéma incomplet, une skill inconnue,
ou une Agent Card sans tenant.
