/**
 * skills/invoicing/run.ts — Génération de factures (modèle).
 *
 * Lit une source (bons de livraison / commandes) via le dataHandler de
 * l'instance, génère une facture dans .invoices/. L'envoi réel exige un
 * signoff humain (géré par le runtime pour action 'send').
 */

import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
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

  propose(params: Record<string, unknown>): Proposal {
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

  execute(params: Record<string, unknown>): Observation {
    const outDir = (params._out as string) ?? './.invoices';
    const source = (params.source as string) ?? 'orders';
    const handler = (params._handler as string) ?? '';
    const realHandler = handler.startsWith('file:') ? handler.slice(5) : handler;

    // Lecture de la source (si handler fichier fourni)
    let count = 0;
    if (realHandler) {
      if (!existsSync(realHandler)) throw new Error(`Source "${source}" introuvable (${realHandler}).`);
      const raw = readFileSync(realHandler, 'utf8').trim();
      count = raw ? raw.split('\n').filter(Boolean).length : 0;
    }

    inv += 1;
    const id = `F${Date.now().toString(36)}-${inv}`;
    mkdirSync(outDir, { recursive: true });
    const file = `${outDir}/${id}.md`;
    writeFileSync(file, `# Facture ${id}\n\nSource : ${source}\nLignes : ${count}\n\nGénérée ${new Date().toISOString()}\n`);
    return {
      label: 'Facture générée',
      detail: `Facture ${id} écrite (${count} ligne(s) depuis "${source}"). Prête pour validation humaine.`,
    };
  },
};

export default skill;
