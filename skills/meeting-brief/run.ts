import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'email'],
  outboundRequiresSignoff: false,
  statement: 'Brief de réunion interne, sous périmètre.',
};
export const skill: SkillModule = {
  name: 'meeting-brief',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const src = (p.source as string) ?? 'doc';
    return { action: 'write', source: src, label: 'Brief de réunion', detail: `Rédiger un brief depuis "${src}".` };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/doc.pdf.jsonl';
    const content = caps.read(handlerRel);
    const size = Buffer.byteLength(content, 'utf8');
    const id = `M${caps.nextId()}`;
    caps.write(`.meeting-brief/${id}.md`, `# Brief ${id}\n\nSource : ${handlerRel}\n${size} octets\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Brief rédigé', detail: `Brief ${id} (${size} o). Prêt.` };
  },
};
export default skill;
