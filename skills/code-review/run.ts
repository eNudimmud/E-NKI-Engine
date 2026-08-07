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
  propose(p, _c): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Revue de code', detail: 'Produire une revue de code.' };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/doc.pdf.jsonl';
    const content = caps.read(handlerRel);
    const size = Buffer.byteLength(content, 'utf8');
    n += 1;
    const id = `R${Date.now().toString(36)}-${n}`;
    caps.write(`.code-review/${id}.md`, `# Revue ${id}\n\n${size} octets\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Revue produite', detail: `Revue ${id} (${size} o). Merge = décision humaine.` };
  },
};
export default skill;
