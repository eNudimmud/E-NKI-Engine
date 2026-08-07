/**
 * skills/pdf-extract/run.ts — Extraction de documents (modèle).
 *
 * Lit un document source, produit une structure (JSON simulé ici) dans
 * .extracts/. Aucune dépendance réseau ; le handler pointe sur le fichier
 * du client. L'extraction réelle (PDF/OCR) serait branchée ici, sous périmètre.
 */

import { mkdirSync, writeFileSync, readFileSync, existsSync, statSync } from 'node:fs';
import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['doc', 'email', 'api:shop'],
  outboundRequiresSignoff: false,
  statement: 'Extraction de documents du client vers structure interne, sous périmètre.',
};

let ext = 0;

export const skill: SkillModule = {
  name: 'pdf-extract',
  scope: SCOPE,

  propose(params: Record<string, unknown>): Proposal {
    const source = (params.source as string) ?? 'doc';
    return {
      action: 'read',
      source,
      label: 'Extraction de document',
      detail: `Extraire les champs depuis "${source}". Aucune sortie.`,
    };
  },

  execute(params: Record<string, unknown>): Observation {
    const outDir = (params._out as string) ?? './.extracts';
    const source = (params.source as string) ?? 'doc';
    const handler = (params._handler as string) ?? '';
    const realHandler = handler.startsWith('file:') ? handler.slice(5) : handler;

    if (!realHandler) throw new Error('Aucun document source fourni (dataHandler manquant).');
    if (!existsSync(realHandler)) throw new Error(`Document "${source}" introuvable (${realHandler}).`);

    const size = statSync(realHandler).size;
    ext += 1;
    const id = `E${Date.now().toString(36)}-${ext}`;
    mkdirSync(outDir, { recursive: true });
    const file = `${outDir}/${id}.json`;
    // Modèle : structure simulée. L'extraction réelle (PDF/OCR) remplace ce bloc.
    const structured = {
      id,
      source,
      sizeBytes: size,
      extractedAt: new Date().toISOString(),
      fields: { note: 'champs extraits (à implémenter: PDF/OCR)' },
    };
    writeFileSync(file, JSON.stringify(structured, null, 2));
    return {
      label: 'Document extrait',
      detail: `Extrait ${id} écrit (${size} octets depuis "${source}"). Structure prête.`,
    };
  },
};

export default skill;
