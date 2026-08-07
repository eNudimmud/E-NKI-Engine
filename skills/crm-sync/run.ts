import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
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
  propose(p: Record<string, unknown>): Proposal {
    const src = (p.source as string) ?? 'api:crm';
    return { action: 'write', source: src, label: 'Synchro CRM', detail: `Synchroniser depuis "${src}".` };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.crm-sync';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    let count = 0;
    if (real) {
      if (!existsSync(real)) throw new Error(`Source introuvable (${real}).`);
      count = readFileSync(real, 'utf8').trim().split('\n').filter(Boolean).length;
    }
    n += 1;
    const id = `C${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.json`, JSON.stringify({ id, count, at: new Date().toISOString() }, null, 2));
    return { label: 'CRM synchronisé', detail: `Synchro ${id} (${count} entrées). Local à l'instance.` };
  },
};
export default skill;
