import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read'],
  allowedSources: ['api:rpc', 'api:indexer'],
  outboundRequiresSignoff: false,
  statement: 'Surveillance on-chain en lecture seule, alerte sur seuil.',
};
export const skill: SkillModule = {
  name: 'onchain-watch',
  scope: SCOPE,
  propose(p, _c): Proposal {
    const src = (p.source as string) ?? 'api:rpc';
    return { action: 'read', source: src, label: 'Surveillance on-chain', detail: `Relever l'état depuis "${src}". Lecture seule.` };
  },
  execute(p, caps): Observation {
    const threshold = Number(p.threshold ?? 0);
    const handlerRel = (p._handler as string) ?? 'data/onchain.jsonl';
    let value = 0;
    try {
      const raw = caps.read(handlerRel).trim().split('\n').filter(Boolean).pop() ?? '{}';
      value = Number((JSON.parse(raw) as { value?: number }).value ?? 0);
    } catch {
      throw new Error(`Source on-chain illisible (${handlerRel}).`);
    }
    const alert = value > threshold;
    const id = `W${caps.nextId()}`;
    caps.write(`.onchain-watch/${id}.json`, JSON.stringify({ id, value, threshold, alert, at: new Date().toISOString() }, null, 2));
    return {
      label: 'Relevé on-chain',
      detail: alert ? `Seuil dépassé (${value} > ${threshold}) — ESCALADE humaine requise.` : `Etat ${value} sous seuil (${threshold}). OK.`,
    };
  },
};
export default skill;
