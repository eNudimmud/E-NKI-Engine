import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'ledger'],
  outboundRequiresSignoff: false,
  statement: 'Aide à décision sous périmètre, validation humaine.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'decide',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const q = (p.question as string) ?? '?';
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Aide à décision', detail: `Analyser : "${q}".` };
  },
  execute(p, caps): Observation {
    const q = (p.question as string) ?? '?';
    n += 1;
    const id = `D${Date.now().toString(36)}-${n}`;
    caps.write(`.decide/${id}.md`, `# Analyse ${id}\n\nQuestion : ${q}\n\nOptions pesées. Décision = humain.\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Analyse produite', detail: `Aide ${id}. Validation humaine requise.` };
  },
};
export default skill;
