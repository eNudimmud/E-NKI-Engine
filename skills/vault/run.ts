/**
 * skills/vault/run.ts — Mémoire par instance.
 *
 * Chaque instance possède son propre vault. Écriture via caps.write (confiné).
 * Aucun fs direct. Principe prepare/observe/verify appliqué à la mémoire.
 */

import type { SkillModule, Proposal, Observation } from '../_template/manifest.js';
import type { Scope } from '../../core/scope.js';

const SCOPE: Scope = {
  allowedActions: ['read', 'write'],
  allowedSources: ['vault'],
  outboundRequiresSignoff: false,
  statement: 'Mémoire locale de l’instance, sous périmètre, jamais partagée.',
};

let vid = 0;

export const skill: SkillModule = {
  name: 'vault',
  scope: SCOPE,

  propose(params, _caps): Proposal {
    const kind = (params.kind as string) ?? 'note';
    const note = (params.note as string) ?? '';
    return {
      action: 'write',
      source: 'vault',
      label: `Note vault (${kind})`,
      detail: `Prendre note dans le vault de l'instance : "${note.slice(0, 60)}${note.length > 60 ? '…' : ''}".`,
    };
  },

  execute(params, caps): Observation {
    const kind = (params.kind as string) ?? 'note';
    const note = (params.note as string) ?? '';
    const sensitive = Boolean(params.sensitive);
    if (!note.trim()) throw new Error('Note vide — rien à consigner.');
    vid += 1;
    const id = `V${Date.now().toString(36)}-${vid}`;
    const body = `# ${kind}\n\n${note}\n\n---\n*consigné ${new Date().toISOString()}${sensitive ? ' · sensible (signoff requis)' : ''}*\n`;
    caps.write(`.vault/${id}.md`, body);
    return {
      label: `Note vault consignée (${kind})`,
      detail: `Entrée ${id} écrite. ${sensitive ? 'Marquée sensible — validation humaine requise pour partage.' : 'Disponible pour rappel d’instance.'}`,
    };
  },
};

export default skill;
