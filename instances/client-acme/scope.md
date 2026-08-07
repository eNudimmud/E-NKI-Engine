# Périmètre signé — instance client-template

Périmètre défini et signé avec le client avant toute exécution.

## Actions autorisées
- `read` : lecture des sources listées
- `send` : envoi, **uniquement après validation humaine nommée**

## Sources autorisées
- `email`
- `api:shop`

## Règle de sortie
Toute action `send` déclenche une demande de signoff. Sans signataire
humain fourni, l'action reste en attente (jamais envoyée).

## Hors périmètre
Toute action ou source non listée ici → escalade vers un humain, pas
d'exécution automatique.

Signé : __________________  Date : __________
