# Déploiement (c) — Hybride : core managé, données client

Le core E-NKI Engine tourne chez l'opérateur (pour mise à jour, surveillance
d'invariants, alertes). Les **données** du client restent chez lui.

## Architecture

```
[Client]                    [Opérateur]
dataHandler (local)  ←──→  Core E-NKI (managé)
(instance, .ledger)         surveillance + alertes
```

- Le client expose un handler local (fichier, API interne, DB locale).
- Le core se connecte **uniquement** à ce handler, dans le périmètre signé.
- Aucune donnée du client n'est copiée chez l'opérateur sauf accord écrit.
- Le journal (`ledger.jsonl`) peut être répliqué côté client pour preuve.

## Garde-fous

- Kill-switch : le client peut couper la connexion core à tout moment.
- Registre des traitements : localisation = "chez le client".
- En cas de litige : le client repart avec le code (AGPL-3.0).

C'est le modèle recommandé quand le client veut l'opération sans héberger.
