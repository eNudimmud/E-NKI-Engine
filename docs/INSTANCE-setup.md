# Créer une instance client

Voie recommandée : l'onboarding guidé (`docs/ONBOARDING.md`).
La commande `init` reste disponible pour un déploiement avancé.

## Onboarding

```bash
npx tsx cli/enki.ts welcome
npx tsx cli/enki.ts onboard --answers ./onboarding.json
```

## Init manuel

```bash
npx tsx cli/enki.ts init <client> --persona "Atlas" --sector "fiduciaire"
```

Duplique `instances/_template/` (config, `SOUL.md`, persona, périmètre).

## Personnalisation

- **Persona / SOUL** : nom, ton, langue, limites, style de décision.
- **Skills** : `skills: ['orders', ...]`.
- **Périmètre** : `allowedActions`, `allowedSources`, `outboundRequiresSignoff`.
- **Résidence** : `residency.home` (`CH` | `EEA` | `LOCAL`).
- **tenantId** : identifiant d'isolation, identique au dossier d'instance.
- **Signoff** : `operator.defaultSigner`, humain nommé.
