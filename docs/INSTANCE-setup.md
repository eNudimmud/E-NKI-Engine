# Créer une instance client

Une instance = un dossier `instances/<client>/` contenant la config, le
persona et le périmètre signé. C'est tout ce que le client possède.

## Commande

```bash
npx tsx cli/enki.ts init <client> --persona "Atlas" --sector "fiduciaire"
```

Cela duplique `instances/_template/` et surcharge `persona.name` et `sector`.

## Personnalisation

- **Persona** (`config.ts`) : `persona.name` (ex: "Atlas"), `voice`,
  `tagline`. Le client a SON agent, pas un E*NKI déguisé.
- **Skills activées** : `skills: ['orders', ...]`.
- **Périmètre** (`scope`) : `allowedActions`, `allowedSources`,
  `outboundRequiresSignoff`. Toute action hors liste → escalade.
- **Isolation données** (`dataHandlers`) : `file:`, `api:`, `db:` pointés
  par le client. Le core ne sait pas où vivent les données.
- **Signoff** (`operator.defaultSigner`) : nom humain traçable.

## Le lore reste hors produit

Le persona/lore d'E*NKI (lapin, NeukoAI, G*BOY, $ENKI) reste dans le dépôt
personnel de l'auteur. Ce repo est le moteur générique — pas un avatar.
