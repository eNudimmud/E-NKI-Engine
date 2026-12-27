# Conformité — nLPD (Suisse) et RGPD (francophonie / UE)

E-NKI Engine est conçu pour les responsables de traitement en Suisse et
dans l'espace francophone européen. Ce document s'adresse aux équipes
techniques et aux décideurs. Il ne constitue pas un avis juridique.

## Principes

- Les données du client restent dans le périmètre de son instance.
- Aucune télémétrie. Aucun appel réseau hors sources déclarées.
- Résidence par tenant : `CH`, `EEA` ou `LOCAL`.
- Transfert hors liste d'adéquation : refusé, sauf `authorizedTransfers`.

## nLPD (Suisse)

- Art. 21 : décision individuelle automatisée → information de la personne
  et possibilité d'un examen humain. Le moteur applique un HITL fail-closed
  sur la skill `decide` et tout `automatedDecision`.
- Journal d'audit horodaté, échecs inclus, signataire nommé pour les sortants.
- Kill-switch : arrêt immédiat, non désarmable par une skill.

## RGPD (UE / francophonie)

- Art. 22 : pas de décision exclusivement automatisée produisant des effets
  juridiques sans base et sans intervention humaine. Même porte HITL.
- Minimisation : skills activées = cas d'usage déclarés à l'onboarding.
- Droits des personnes : le client conserve code, config et journaux (AGPL-3.0).

## Résidence et routage

| Profil | Résidence | Modèle |
|---|---|---|
| Suisse | `CH` | local ou hébergé CH |
| Francophonie UE | `EEA` | local ou hébergé EEE |
| Souverain local | `LOCAL` | aucun transfert |

## Registre des traitements (par instance)

| Champ | Source |
|---|---|
| Responsable | `operator.defaultSigner` |
| Finalité | `scope.statement` + skills activées |
| Cadre | `legalFramework` (`nLPD`, `RGPD`, `nLPD+RGPD`) |
| Localisation | `residency.home` + `dataHandlers` |
| Sous-traitants | connexions MCP déclarées |
| Conservation | contrat client |

## Onboarding

Le persona d'accueil (`SOUL.md`) collecte le cadre légal et la résidence
avant toute génération d'instance. Une config incomplète est refusée.
