import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['ledger'],
  outboundRequiresSignoff: false,
  statement: 'Vérification de périmètre et signoff, sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'verification-gate',
  scope: SCOPE,
  propose(p, _c): Proposal {
    return { action: 'write', source: 'ledger', label: 'Vérification', detail: `Vérifier l'action "${(p.action as string) ?? '?'}" contre le périmètre.` };
  },
  execute(p, caps): Observation {
    const action = (p.action as string) ?? '?';
    const signer = (p.signer as string) ?? null;
    const ok = Boolean(signer);
    n += 1;
    const id = `G${Date.now().toString(36)}-${n}`;
    caps.write(`.verification-gate/${id}.json`, JSON.stringify({ id, action, signoff: ok ? `signé:${signer}` : 'absent', at: new Date().toISOString() }, null, 2));
    return { label: 'Vérification faite', detail: `Porte ${id} : signoff ${ok ? 'présent' : 'ABSENT'}.` };
  },
};
export default skill;
