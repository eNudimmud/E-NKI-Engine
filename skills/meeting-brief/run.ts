import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'email'],
  outboundRequiresSignoff: false,
  statement: 'Brief de réunion interne, sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'meeting-brief',
  scope: SCOPE,
  propose(p: Record<string, unknown>): Proposal {
    const src = (p.source as string) ?? 'doc';
    return { action: 'write', source: src, label: 'Brief de réunion', detail: `Rédiger un brief depuis "${src}".` };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.meeting-brief';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    if (!real || !existsSync(real)) throw new Error('Aucune note de réunion fournie.');
    const size = statSync(real).size;
    n += 1;
    const id = `M${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.md`, `# Brief ${id}\n\nSource : ${handler}\n${size} octets\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Brief rédigé', detail: `Brief ${id} (${size} o). Prêt.` };
  },
};
export default skill;
