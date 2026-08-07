import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['api:ci', 'ledger'],
  outboundRequiresSignoff: false,
  statement: 'Tableau de bord sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'ops-observability',
  scope: SCOPE,
  propose(p, _c): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'ledger', label: 'Tableau de bord', detail: 'Générer un dashboard de surveillance.' };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/orders.jsonl';
    let count = 0;
    try { count = caps.read(handlerRel).trim().split('\n').filter(Boolean).length; } catch { count = 0; }
    n += 1;
    const id = `O${Date.now().toString(36)}-${n}`;
    caps.write(`.ops-observability/${id}.json`, JSON.stringify({ id, metrics: count, at: new Date().toISOString() }, null, 2));
    return { label: 'Dashboard généré', detail: `Dashboard ${id} (${count} métriques).` };
  },
};
export default skill;
