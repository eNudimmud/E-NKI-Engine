/**
 * skills/pdf-extract/run.ts — Extraction de documents. Lecture/écriture via caps.
 */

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

  propose(params, _caps): Proposal {
    const source = (params.source as string) ?? 'doc';
    return { action: 'read', source, label: 'Extraction de document', detail: `Extraire les champs depuis "${source}". Aucune sortie.` };
  },

  execute(params, caps): Observation {
    const source = (params.source as string) ?? 'doc';
    const handlerRel = (params._handler as string) ?? 'data/doc.pdf.jsonl';
    const content = caps.read(handlerRel);
    const size = Buffer.byteLength(content, 'utf8');
    ext += 1;
    const id = `E${Date.now().toString(36)}-${ext}`;
    const structured = { id, source, sizeBytes: size, extractedAt: new Date().toISOString(), fields: { note: 'champs extraits (à implémenter: PDF/OCR)' } };
    caps.write(`.extracts/${id}.json`, JSON.stringify(structured, null, 2));
    return { label: 'Document extrait', detail: `Extrait ${id} écrit (${size} octets depuis "${source}"). Structure prête.` };
  },
};

export default skill;
