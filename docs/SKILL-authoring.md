# Écrire une skill E-NKI Engine

Une skill = un module qui **propose** puis **exécute**. Elle déclare son
périmètre (verbe + source). Le runtime vérifie le périmètre avant
`execute()`.

## Structure

```
skills/<nom>/
  SKILL.md        frontmatter agentskills.io (name, description) + instructions
  manifest.json   nom, scope, inputs/outputs
  run.ts          export `skill: SkillModule`
```

## run.ts — modèle

```ts
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'send'],
  allowedSources: ['email', 'api:shop'],
  outboundRequiresSignoff: true,
  statement: '...',
};

export const skill: SkillModule = {
  name: '<nom>',
  scope: SCOPE,
  propose(params): Proposal {
    // décrit ce qui sera fait, SANS exécuter
    return { action: 'read', source: 'email', label: '...', detail: '...' };
  },
  execute(params): Observation {
    // effet observé (lecture / préparation). Lève en cas d'échec.
    // Pour un envoi : préparer le message, NE PAS envoyer ici.
    // Le runtime gère le signoff pour les sortants.
    return { label: '...', detail: '...' };
  },
};
```

## Règles

- `propose()` ne fait jamais d'effet de bord.
- `execute()` reflète le `action` réel (lu depuis `params.action`) pour que
  le périmètre s'applique.
- Tout échec est levé en erreur → journalisé comme ÉCHEC (jamais swallow).
- Les données client arrivent via `params._handler` (résolu depuis
  `instances/<client>/config.ts` → `dataHandlers`). Le core ne sait pas
  où elles vivent.
