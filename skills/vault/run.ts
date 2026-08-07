/**
 * skills/vault/run.ts — Mémoire par instance.
 *
 * Chaque instance possède son propre vault (instances/<client>/.vault/).
 * Principe transpose de omh-memory-sync : prepare / observe / verify applique
 * a la memoire. Le vault est isole par instance (jamais melange entre clients).
 *
 * Cette skill ecrit OBSERVED (la note existe), mais la VERIFICATION d'une note
 * sensible reste une decision humaine (signoff) si le parametre `sensitive` est vrai.
 */

import { mkdirSync, appendFileSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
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

  propose(params: Record<string, unknown>): Proposal {
    const kind = (params.kind as string) ?? 'note';
    const note = (params.note as string) ?? '';
    return {
      action: 'write',
      source: 'vault',
      label: `Note vault (${kind})`,
      detail: `Prendre note dans le vault de l'instance : "${note.slice(0, 60)}${note.length > 60 ? '…' : ''}".`,
    };
  },

  execute(params: Record<string, unknown>): Observation {
    const vaultRoot = (params._vault as string) ?? './.vault';
    const kind = (params.kind as string) ?? 'note';
    const note = (params.note as string) ?? '';
    const sensitive = Boolean(params.sensitive);

    if (!note.trim()) throw new Error('Note vide — rien à consigner.');

    mkdirSync(vaultRoot, { recursive: true });
    vid += 1;
    const id = `V${Date.now().toString(36)}-${vid}`;
    const file = `${vaultRoot}/${id}.md`;
    const body = `# ${kind}\n\n${note}\n\n---\n*consigné ${new Date().toISOString()}${sensitive ? ' · sensible (signoff requis)' : ''}*\n`;
    writeFileSync(file, body);

    return {
      label: `Note vault consignée (${kind})`,
      detail: `Entrée ${id} écrite dans ${vaultRoot}. ${sensitive ? 'Marquée sensible — validation humaine requise pour partage.' : 'Disponible pour rappel d’instance.'}`,
    };
  },
};

export default skill;
