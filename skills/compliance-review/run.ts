import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'ledger'],
  outboundRequiresSignoff: false,
  statement: 'Aide technique à la conformité, sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'compliance-review',
  scope: SCOPE,
  propose(p: Record<string, unknown>): Proposal {
    const fw = (p.framework as string) ?? 'nLPD';
    return { action: 'write', source: (p.source as string) ?? 'doc', label: `Revue ${fw}`, detail: `Aide technique conformité ${fw}.` };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.compliance-review';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    const fw = (p.framework as string) ?? 'nLPD';
    if (real && !existsSync(real)) throw new Error(`Source introuvable (${real}).`);
    const size = real && existsSync(real) ? statSync(real).size : 0;
    n += 1;
    const id = `K${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.md`, `# Revue ${fw} ${id}\n\nSource : ${handler || 'aucune'}\n${size} octets\n\nAide technique — pas un avis juridique.\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Revue conformité', detail: `Note ${id} (${fw}). À valider par le client.` };
  },
};
export default skill;
