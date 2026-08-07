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
  propose(p, _c): Proposal {
    const fw = (p.framework as string) ?? 'nLPD';
    return { action: 'write', source: (p.source as string) ?? 'doc', label: `Revue ${fw}`, detail: `Aide technique conformité ${fw}.` };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/doc.pdf.jsonl';
    const fw = (p.framework as string) ?? 'nLPD';
    let size = 0;
    try { size = Buffer.byteLength(caps.read(handlerRel), 'utf8'); } catch { size = 0; }
    n += 1;
    const id = `K${Date.now().toString(36)}-${n}`;
    caps.write(`.compliance-review/${id}.md`, `# Revue ${fw} ${id}\n\nSource : ${handlerRel || 'aucune'}\n${size} octets\n\nAide technique — pas un avis juridique.\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Revue conformité', detail: `Note ${id} (${fw}). À valider par le client.` };
  },
};
export default skill;
