/**
 * skills/orders/run.ts — Skill exemple : consolidation de commandes.
 *
 * Propose() décrit, execute() lit depuis le handler et produit un résumé.
 * Aucune dépendance réseau réelle dans le MVP : on lit un fichier local
 * fourni par le dataHandler de l'instance.
 */

import { readFileSync } from 'node:fs';
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'send'],
  allowedSources: ['email', 'api:shop'],
  outboundRequiresSignoff: true,
  statement: 'Consolidation des commandes client depuis les canaux autorisés.',
};

export const skill: SkillModule = {
  name: 'orders',
  scope: SCOPE,

  propose(params: Record<string, unknown>): Proposal {
    const channel = (params.channel as string) ?? 'email';
    const action = (params.action as string) ?? 'read';
    const outbound = action === 'send';
    return {
      action,
      source: channel,
      label: outbound ? 'Envoi de la liste consolidée' : 'Consolidation des commandes',
      detail: outbound
        ? `Envoi de la liste sur "${channel}" — exige validation humaine nommée.`
        : `Lecture des commandes sur "${channel}" puis liste consolidée. Aucun envoi.`,
    };
  },

  execute(params: Record<string, unknown>): Observation {
    const channel = (params.channel as string) ?? 'email';
    // Handler résolu depuis l'instance (dataHandlers.orders) par le runtime.
    const path = (params._handler as string) ?? './data/orders.jsonl';
    const realPath = path.startsWith('file:') ? path.slice(5) : path;
    let count = 0;
    try {
      const raw = readFileSync(realPath, 'utf8').trim();
      count = raw ? raw.split('\n').filter(Boolean).length : 0;
    } catch {
      throw new Error(`Source "${channel}" illisible (${realPath}).`);
    }
    return {
      label: 'Commandes consolidées',
      detail: `${count} commande(s) lue(s) sur "${channel}". Liste prête pour validation humaine.`,
    };
  },
};

export default skill;
