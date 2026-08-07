import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'send'],
  allowedSources: ['doc', 'email'],
  outboundRequiresSignoff: true,
  statement: 'Contenu préparé, publication après signoff nommé.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'content-operator',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const action = (p.action as string) ?? 'read';
    const ch = (p.channel as string) ?? 'blog';
    return {
      action,
      source: (p.source as string) ?? 'doc',
      label: action === 'send' ? 'Publication de contenu' : 'Rédaction de contenu',
      detail: action === 'send' ? `Publier sur ${ch} — signoff requis.` : `Brouillon pour ${ch}.`,
    };
  },
  execute(p, caps): Observation {
    const handlerRel = (p._handler as string) ?? 'data/doc.pdf.jsonl';
    const content = caps.read(handlerRel);
    const size = Buffer.byteLength(content, 'utf8');
    n += 1;
    const id = `P${Date.now().toString(36)}-${n}`;
    caps.write(`.content-operator/${id}.md`, `# Brouillon ${id}\n\n${size} octets source\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Brouillon rédigé', detail: `Brouillon ${id} prêt. En attente de signoff pour publication.` };
  },
  emit(p, caps): Observation {
    const id = `P${Date.now().toString(36)}-${n}`;
    caps.write(`.content-operator/${id}.sent`, `Publié ${new Date().toISOString()}\n`);
    return { label: 'Contenu publié', detail: `Brouillon ${id} publié après signoff.` };
  },
};
export default skill;
