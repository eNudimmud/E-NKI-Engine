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
  propose(p, _c): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Synthèse recherche', detail: 'Rédiger une synthèse documentaire.' };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/doc.pdf.jsonl';
    const content = caps.read(handlerRel);
    const size = Buffer.byteLength(content, 'utf8');
    n += 1;
    const id = `B${Date.now().toString(36)}-${n}`;
    caps.write(`.research-brief/${id}.md`, `# Synthèse ${id}\n\nSource : ${handlerRel}\n${size} octets\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Synthèse rédigée', detail: `Brief ${id} (${size} o).` };
  },
};
export default skill;
