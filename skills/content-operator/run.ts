import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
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
  propose(p: Record<string, unknown>): Proposal {
    const action = (p.action as string) ?? 'read';
    const ch = (p.channel as string) ?? 'blog';
    return {
      action,
      source: (p.source as string) ?? 'doc',
      label: action === 'send' ? 'Publication de contenu' : 'Rédaction de contenu',
      detail: action === 'send' ? `Publier sur ${ch} — signoff requis.` : `Brouillon pour ${ch}.`,
    };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.content-operator';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    if (!real || !existsSync(real)) throw new Error('Aucun brief fourni.');
    const size = statSync(real).size;
    n += 1;
    const id = `P${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.md`, `# Brouillon ${id}\n\n${size} octets source\n\nRédigé ${new Date().toISOString()}\n`);
    return { label: 'Brouillon rédigé', detail: `Brouillon ${id} prêt. En attente de signoff pour publication.` };
  },
};
export default skill;
