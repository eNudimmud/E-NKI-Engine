/**
 * skills/reminders/run.ts — Relances clients (modèle).
 *
 * Réalise la rédaction et la préparation. L'envoi réel exige un signoff
 * humain (runtime, action 'send'). Aucune relance ne part sans validateur.
 */

import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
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

  propose(params: Record<string, unknown>): Proposal {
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

  execute(params: Record<string, unknown>): Observation {
    const outDir = (params._out as string) ?? './.reminders';
    const source = (params.source as string) ?? 'ledger';
    const handler = (params._handler as string) ?? '';
    const realHandler = handler.startsWith('file:') ? handler.slice(5) : handler;

    let count = 0;
    if (realHandler) {
      if (!existsSync(realHandler)) throw new Error(`Source "${source}" introuvable (${realHandler}).`);
      const raw = readFileSync(realHandler, 'utf8').trim();
      count = raw ? raw.split('\n').filter(Boolean).length : 0;
    }

    rem += 1;
    const id = `R${Date.now().toString(36)}-${rem}`;
    mkdirSync(outDir, { recursive: true });
    const file = `${outDir}/${id}.md`;
    writeFileSync(file, `# Relance ${id}\n\nSource : ${source}\nDossiers : ${count}\nÉtat : EN ATTENTE (validation humaine requise)\n\nRédigée ${new Date().toISOString()}\n`);
    return {
      label: 'Relances rédigées',
      detail: `Relance ${id} préparée (${count} dossier(s) depuis "${source}"). En attente de signoff.`,
    };
  },
};

export default skill;
