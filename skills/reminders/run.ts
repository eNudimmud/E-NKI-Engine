/**
 * skills/reminders/run.ts — Relances clients. Rédaction interne, emit() après signoff.
 */

import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'send'],
  allowedSources: ['ledger', 'api:crm'],
  outboundRequiresSignoff: true,
  statement: 'Relances clients, rédaction préparée, envoi après signoff nommé.',
};

let rem = 0;

export const skill: SkillModule = {
  name: 'reminders',
  scope: SCOPE,

  propose(params, _caps): Proposal {
    const source = (params.source as string) ?? 'ledger';
    const action = (params.action as string) ?? 'read';
    return {
      action,
      source,
      label: action === 'send' ? 'Envoi de relances' : 'Rédaction de relances',
      detail: action === 'send'
        ? `Envoyer les relances depuis "${source}" — signoff humain requis.`
        : `Rédiger les relances depuis "${source}". Aucun envoi.`,
    };
  },

  execute(params, caps): Observation {
    const source = (params.source as string) ?? 'ledger';
    const handlerRel = (params._handler as string) ?? 'data/orders.jsonl';
    let count = 0;
    try {
      const raw = caps.read(handlerRel).trim();
      count = raw ? raw.split('\n').filter(Boolean).length : 0;
    } catch { count = 0; }
    rem += 1;
    const id = `R${Date.now().toString(36)}-${rem}`;
    caps.write(`.reminders/${id}.md`, `# Relance ${id}\n\nSource : ${source}\nDossiers : ${count}\nÉtat : EN ATTENTE (validation humaine requise)\n\nRédigée ${new Date().toISOString()}\n`);
    return { label: 'Relances rédigées', detail: `Relance ${id} préparée (${count} dossier(s)). En attente de signoff.` };
  },

  emit(params, caps): Observation {
    const id = `R${Date.now().toString(36)}-${rem}`;
    caps.write(`.reminders/${id}.sent`, `Envoyée ${new Date().toISOString()}\n`);
    return { label: 'Relances envoyées', detail: `Relance ${id} transmise après signoff.` };
  },
};

export default skill;
