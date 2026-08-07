/**
 * skills/invoicing/run.ts — Génération de factures (modèle).
 * Lit via caps.read, écrit via caps.write. emit() pour l'envoi (après signoff).
 */

import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'send'],
  allowedSources: ['orders', 'api:shop'],
  outboundRequiresSignoff: true,
  statement: 'Facturation à partir des documents du client, envoi après signoff.',
};

let inv = 0;

export const skill: SkillModule = {
  name: 'invoicing',
  scope: SCOPE,

  propose(params, _caps): Proposal {
    const source = (params.source as string) ?? 'orders';
    const action = (params.action as string) ?? 'read';
    return {
      action,
      source,
      label: action === 'send' ? 'Envoi de facture' : 'Génération de facture',
      detail: action === 'send'
        ? `Préparer l'envoi de la facture depuis "${source}" — signoff humain requis.`
        : `Générer une facture depuis "${source}". Aucun envoi.`,
    };
  },

  execute(params, caps): Observation {
    const source = (params.source as string) ?? 'orders';
    const handlerRel = (params._handler as string) ?? 'data/orders.jsonl';
    let count = 0;
    try {
      const raw = caps.read(handlerRel).trim();
      count = raw ? raw.split('\n').filter(Boolean).length : 0;
    } catch {
      count = 0;
    }
    inv += 1;
    const id = `F${Date.now().toString(36)}-${inv}`;
    caps.write(`.invoices/${id}.md`, `# Facture ${id}\n\nSource : ${source}\nLignes : ${count}\n\nGénérée ${new Date().toISOString()}\n`);
    return {
      label: 'Facture générée',
      detail: `Facture ${id} écrite (${count} ligne(s) depuis "${source}"). Prête pour validation humaine.`,
    };
  },

  emit(params, caps): Observation {
    // Appelé UNIQUEMENT après signoff. Ici : marquer comme envoyée.
    const id = `F${Date.now().toString(36)}-${inv}`;
    caps.write(`.invoices/${id}.sent`, `Envoyée ${new Date().toISOString()}\n`);
    return { label: 'Facture envoyée', detail: `Facture ${id} transmise après signoff.` };
  },
};

export default skill;
