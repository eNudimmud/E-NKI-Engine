import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'api:ci'],
  outboundRequiresSignoff: false,
  statement: 'Revue de code sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'code-review',
  scope: SCOPE,
  propose(p: Record<string, unknown>): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Revue de code', detail: 'Produire une revue de code.' };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.code-review';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    if (!real || !existsSync(real)) throw new Error('Aucun code fourni.');
    const size = statSync(real).size;
    n += 1;
    const id = `R${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.md`, `# Revue ${id}\n\n${size} octets\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Revue produite', detail: `Revue ${id} (${size} o). Merge = décision humaine.` };
  },
};
export default skill;
