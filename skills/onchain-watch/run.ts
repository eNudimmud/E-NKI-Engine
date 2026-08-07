import { mkdirSync, writeFileSync } from 'node:fs';
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read'],
  allowedSources: ['api:rpc', 'api:indexer'],
  outboundRequiresSignoff: false,
  statement: 'Surveillance on-chain en lecture seule, alerte sur seuil.',
};

let n = 0;
export const skill: SkillModule = {
  name: 'onchain-watch',
  scope: SCOPE,
  propose(p: Record<string, unknown>): Proposal {
    const src = (p.source as string) ?? 'api:rpc';
    return { action: 'read', source: src, label: 'Surveillance on-chain', detail: `Relever l'état depuis "${src}". Lecture seule.` };
  },
  execute(p: Record<string, unknown>): Observation {
    const out = (p._out as string) ?? './.onchain-watch';
    const threshold = Number(p.threshold ?? 0);
    // Modèle : relevé simulé. La lecture réelle (RPC/indexeur) se branche ici.
    const value = Math.floor(Math.random() * 100);
    const alert = value > threshold;
    n += 1;
    const id = `W${Date.now().toString(36)}-${n}`;
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/${id}.json`, JSON.stringify({ id, value, threshold, alert, at: new Date().toISOString() }, null, 2));
    return {
      label: 'Relevé on-chain',
      detail: alert
        ? `Seuil dépassé (${value} > ${threshold}) — ESCALADE humaine requise.`
        : `Etat ${value} sous seuil (${threshold}). OK.`,
    };
  },
};
export default skill;
