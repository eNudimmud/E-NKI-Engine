import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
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
  propose(p: Record<string, unknown>): Proposal {
    return { action: 'write', source: (p.source as string) ?? 'doc', label: 'Déploiement', detail: 'Déployer et surveiller le service.' };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.deploy-monitor';
    const handler = (p._handler as string) ?? '';
    const real = handler.startsWith('file:') ? handler.slice(5) : handler;
    const size = real && existsSync(real) ? statSync(real).size : 0;
    n += 1;
    const id = `D${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.json`, JSON.stringify({ id, size, at: new Date().toISOString() }, null, 2));
    return { label: 'Déploiement suivi', detail: `Rapport ${id} (${size} o config).` };
  },
};
export default skill;
