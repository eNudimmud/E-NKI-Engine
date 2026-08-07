# Conformité — nLPD / RGPD

E*NKI Engine est conçu pour tenir la conformité suisse (nLPD révisée) et le
RGPD quand applicable.

## Principe : les données du client ne sortent pas

- Le core ne sait pas où vivent les données. Les handlers (`dataHandlers`)
  sont définis par l'instance et pointent chez le client.
- Aucune télémétrie, aucun appel réseau non déclaré dans le périmètre.

## Registre des traitements

Pour chaque instance, documenter :

| Champ | Source |
|---|---|
| Responsable du traitement | `config.ts` → `operator.defaultSigner` |
| Finalité | périmètre (`scope.statement`) |
| Base légale | consentement client |
| Localisation des données | `dataHandlers` |
| Sous-traitants | liste fournie au client |
| Durée de conservation | contrat de prestation |

## Droits des personnes

Accès, rectification, effacement, opposition, portabilité — exercés via le
contact de l'instance. Le code et les journaux sont remis au client.

## Audit

Chaque exécution est journalisée (`instances/<client>/.ledger/ledger.jsonl`)
avec horodatage, échecs inclus, et signataire humain pour les sortants.
C'est la piste d'audit exploitable en revue réglementaire.
