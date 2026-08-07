import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'ledger'],
  outboundRequiresSignoff: false,
  statement: 'Décomposition de tâche sous périmètre.',
};
export const skill: SkillModule = {
  name: 'task-breakdown',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const t = (p.task as string) ?? '?';
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Décomposition', detail: `Découper : "${t}".` };
  },
  execute(p, caps): Observation {
    const t = (p.task as string) ?? '?';
    const id = `T${caps.nextId()}`;
    caps.write(`.task-breakdown/${id}.md`, `# Plan ${id}\n\nTâche : ${t}\n\nSous-tâches parallélisables.\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Plan écrit', detail: `Décomposition ${id} prête.` };
  },
};
export default skill;
