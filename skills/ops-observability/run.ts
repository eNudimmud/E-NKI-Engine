import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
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
  propose(p: Record<string, unknown>): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'ledger', label: 'Tableau de bord', detail: 'Générer un dashboard de surveillance.' };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.ops-observability';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    let count = 0;
    if (real && existsSync(real)) count = readFileSync(real, 'utf8').trim().split('\n').filter(Boolean).length;
    n += 1;
    const id = `O${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.json`, JSON.stringify({ id, metrics: count, at: new Date().toISOString() }, null, 2));
    return { label: 'Dashboard généré', detail: `Dashboard ${id} (${count} métriques).` };
  },
};
export default skill;
