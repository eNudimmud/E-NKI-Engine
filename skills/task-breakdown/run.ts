import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'ledger'],
  outboundRequiresSignoff: false,
  statement: 'Décomposition de tâche sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'task-breakdown',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const t = (p.task as string) ?? '?';
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Décomposition', detail: `Découper : "${t}".` };
  },
  execute(p, caps): Observation {
    const t = (p.task as string) ?? '?';
    n += 1;
    const id = `T${Date.now().toString(36)}-${n}`;
    caps.write(`.task-breakdown/${id}.md`, `# Plan ${id}\n\nTâche : ${t}\n\nSous-tâches parallélisables.\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Plan écrit', detail: `Décomposition ${id} prête.` };
  },
};
export default skill;
