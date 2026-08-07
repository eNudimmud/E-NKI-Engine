# E*NKI Engine

Moteur d'exécution agentique standardisé. Chaque client reçoit **son** agent,
bâti sur une méthode d'exécution vérifiable — pas un produit générique.

## Les trois couches

1. **Core** (`core/`) — la discipline d'exécution, agnostique et réutilisable :
   ledger préparé / observé / vérifié, périmètre écrit avant exécution,
   validation humaine nommée, journal intégral, arrêt d'urgence.
2. **Skills** (`skills/`) — briques modulaires par cas d'usage. On greffe ce qu'il faut.
3. **Instance** (`instances/<client>/`) — la seule chose que le client possède :
   config, persona, périmètre. Format standard, jamais captif.

## Principe de confiance

> Préparé · Observé · Vérifié
> L'agent écrit ce qu'il compte faire. Il journalise ce qu'il a fait, échecs inclus.
> Aucun livrable ne part sans qu'un humain nommé l'ait validé.

## Démarrage

```bash
# créer une instance client depuis le template
npx tsx cli/enki.ts init client-acme --persona "Atlas" --sector "fiduciaire"

# lister les skills disponibles
npx tsx cli/enki.ts skills

# exécuter une skill dans le périmètre de l'instance
npx tsx cli/enki.ts run client-acme orders --params '{"channel":"email"}'

# afficher le journal de la dernière exécution
npx tsx cli/enki.ts ledger client-acme
```

## Déploiement

- **(a) Client héberge** : `deploy/docker-compose.yml` — single-tenant, données chez lui.
- **(c) Hybride** : core managé par l'opérateur, données restent chez le client.
  Voir `deploy/hybrid-gateway.md`.

Dans les deux cas : les données du client ne sortent jamais du périmètre défini
(`instances/<client>/config.ts` → `dataHandlers`). Le core ne sait pas où elles vivent.

## Licence

MIT — pas de format captif, pas de licence de revente. Le client repart avec
le code et la doc.
