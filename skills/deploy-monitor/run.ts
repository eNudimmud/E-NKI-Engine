import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'api:ci'],
  outboundRequiresSignoff: false,
  statement: 'Déploiement et monitoring sous périmètre.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'deploy-monitor',
  scope: SCOPE,
  propose(p, _c): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Déploiement', detail: 'Déployer et surveiller le service.' };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/doc.pdf.jsonl';
    let size = 0;
    try { size = Buffer.byteLength(caps.read(handlerRel), 'utf8'); } catch { size = 0; }
    n += 1;
    const id = `D${Date.now().toString(36)}-${n}`;
    caps.write(`.deploy-monitor/${id}.json`, JSON.stringify({ id, size, at: new Date().toISOString() }, null, 2));
    return { label: 'Déploiement suivi', detail: `Rapport ${id} (${size} o config).` };
  },
};
export default skill;
