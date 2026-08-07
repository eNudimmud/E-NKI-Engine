import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['api:crm', 'ledger'],
  outboundRequiresSignoff: true,
  statement: 'Synchronisation CRM sous périmètre, cible externe après signoff.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'crm-sync',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const src = (p.source as string) ?? 'api:crm';
    return { action: 'write', source: src, label: 'Synchro CRM', detail: `Synchroniser depuis "${src}".` };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/orders.jsonl';
    let count = 0;
    try { count = caps.read(handlerRel).trim().split('\n').filter(Boolean).length; } catch { count = 0; }
    n += 1;
    const id = `C${Date.now().toString(36)}-${n}`;
    caps.write(`.crm-sync/${id}.json`, JSON.stringify({ id, count, at: new Date().toISOString() }, null, 2));
    return { label: 'CRM synchronisé', detail: `Synchro ${id} (${count} entrées). Local à l'instance.` };
  },
};
export default skill;
