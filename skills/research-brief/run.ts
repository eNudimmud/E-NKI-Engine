import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'email'],
  outboundRequiresSignoff: false,
  statement: 'Synthèse de recherche sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'research-brief',
  scope: SCOPE,
  propose(p: Record<string, unknown>): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Synthèse recherche', detail: 'Rédiger une synthèse documentaire.' };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.research-brief';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    if (!real || !existsSync(real)) throw new Error('Aucune source fournie.');
    const size = statSync(real).size;
    n += 1;
    const id = `B${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.md`, `# Synthèse ${id}\n\nSource : ${handler}\n${size} octets\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Synthèse rédigée', detail: `Brief ${id} (${size} o).` };
  },
};
export default skill;
