# Méthode E*NKI Engine

E*NKI Engine est un moteur d'exécution agentique standardisé. Chaque client
reçoit **son** agent, bâti sur les principes fondamentaux — pas l'historique
d'un tiers.

## Le principe de confiance

> **Préparé · Observé · Vérifié**

1. **Préparé** — l'agent écrit ce qu'il compte faire. Aucune exécution.
2. **Observé** — il exécute dans le périmètre, et journalise le résultat,
   y compris les échecs. Un journal sans échec est un journal truqué.
3. **Vérifié** — aucun livrable sortant ne part sans qu'un humain nommé
   l'ait validé. L'agent ne signe jamais à la place de l'humain.

Ce principe est le différenciateur commercial. Il rend une automatisation
*défendable* : en cas d'incident, la chronologie horodatée prouve ce qui a
été proposé, exécuté et validé.

## Les trois couches

- **Core** (`core/`) — discipline d'exécution, agnostique, réutilisable.
- **Skills** (`skills/`) — briques modulaires par cas d'usage.
- **Instance** (`instances/<client>/`) — config + persona + périmètre.
  C'est tout ce que le client possède. Format standard, jamais captif.

## Ce que l'agent N'EST PAS

- Pas un interlocuteur client. Il exécute sous mandat.
- Pas un produit vendu séparément. C'est l'outil du client, opéré par
  l'accompagnateur.
- Ne signe jamais un livrable à la place d'un humain.

## Garde-fous intégrés

- **Périmètre écrit** avant exécution ; hors périmètre → escalade humaine.
- **Kill-switch** : l'instance coupe tout en posant un fichier d'état.
- **Réversibilité** : code, config et doc remis au client dès le 1er livrable.
- **Isolation données** : le core ne sait pas où vivent les données client.
