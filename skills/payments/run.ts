import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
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
  propose(p: Record<string, unknown>): Proposal {
    const action = (p.action as string) ?? 'read';
    const method = (p.method as string) ?? 'transfer';
    return {
      action,
      source: (p.source as string) ?? 'ledger',
      label: action === 'send' ? 'Exécution paiement' : 'Préparation paiement',
      detail: action === 'send' ? `Exécuter ${method} — signoff requis.` : `Préparer mandat ${method}.`,
    };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.payments';
    const method = (p.method as string) ?? 'transfer';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    let count = 0;
    if (real && existsSync(real)) count = readFileSync(real, 'utf8').trim().split('\n').filter(Boolean).length;
    n += 1;
    const id = `Y${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.json`, JSON.stringify({ id, method, entries: count, at: new Date().toISOString() }, null, 2));
    return { label: 'Mandat préparé', detail: `Mandat ${id} (${method}, ${count} ligne(s)). En attente de signoff.` };
  },
};
export default skill;
