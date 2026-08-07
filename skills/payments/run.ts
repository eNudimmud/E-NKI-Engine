import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'send'],
  allowedSources: ['ledger', 'api:bank'],
  outboundRequiresSignoff: true,
  statement: 'Mandat de paiement préparé, exécution après signoff nommé.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'payments',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const action = (p.action as string) ?? 'read';
    const method = (p.method as string) ?? 'transfer';
    return {
      action,
      source: (p.source as string) ?? 'ledger',
      label: action === 'send' ? 'Exécution paiement' : 'Préparation paiement',
      detail: action === 'send' ? `Exécuter ${method} — signoff requis.` : `Préparer mandat ${method}.`,
    };
  },
  execute(p, caps): Observation {
    const method = (p.method as string) ?? 'transfer';
    const handlerRel = (p._handler as string) ?? 'data/orders.jsonl';
    let count = 0;
    try { count = caps.read(handlerRel).trim().split('\n').filter(Boolean).length; } catch { count = 0; }
    n += 1;
    const id = `Y${Date.now().toString(36)}-${n}`;
    caps.write(`.payments/${id}.json`, JSON.stringify({ id, method, entries: count, at: new Date().toISOString() }, null, 2));
    return { label: 'Mandat préparé', detail: `Mandat ${id} (${method}, ${count} ligne(s)). En attente de signoff.` };
  },
  emit(p, caps): Observation {
    const id = `Y${Date.now().toString(36)}-${n}`;
    caps.write(`.payments/${id}.sent`, `Exécuté ${new Date().toISOString()}\n`);
    return { label: 'Paiement exécuté', detail: `Mandat ${id} exécuté après signoff.` };
  },
};
export default skill;
