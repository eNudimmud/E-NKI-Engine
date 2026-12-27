/**
 * core/skills-catalog.ts — Chargement progressif Agent Skills (agentskills.io).
 *
 * Discovery : name + description uniquement.
 * Activation : SKILL.md complet si < 500 lignes.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';

export interface SkillCatalogEntry {
  name: string;
  description: string;
}

export interface ActivatedSkill {
  name: string;
  description: string;
  body: string;
  lines: number;
}

export class SkillActivationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SkillActivationError';
  }
}

const MAX_SKILL_LINES = 500;

export function parseSkillFrontmatter(raw: string): { name: string; description: string; body: string } {
  const match = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) {
    return { name: '', description: '', body: raw };
  }
  const fm = match[1];
  const body = match[2] ?? '';
  const name = (fm.match(/^name:\s*(.+)$/m)?.[1] ?? '').trim();
  let description = (fm.match(/^description:\s*(.+)$/m)?.[1] ?? '').trim();
  if (!description) {
    const trigger = (fm.match(/^trigger:\s*"?([^"\n]+)"?/m)?.[1] ?? '').trim();
    description = trigger;
  }
  return { name, description, body };
}

export function discoverSkills(skillsRoot: string): SkillCatalogEntry[] {
  if (!existsSync(skillsRoot)) return [];
  const dirs = readdirSync(skillsRoot).filter((d) => d !== '_template');
  const catalog: SkillCatalogEntry[] = [];
  for (const dir of dirs) {
    const path = `${skillsRoot}/${dir}/SKILL.md`;
    if (!existsSync(path)) continue;
    const parsed = parseSkillFrontmatter(readFileSync(path, 'utf8'));
    const name = parsed.name || dir;
    const description = parsed.description || `Skill ${name}`;
    catalog.push({ name, description });
  }
  return catalog.sort((a, b) => a.name.localeCompare(b.name));
}

export function activateSkill(skillsRoot: string, name: string): ActivatedSkill {
  const path = `${skillsRoot}/${name}/SKILL.md`;
  if (!existsSync(path)) throw new SkillActivationError(`Skill "${name}" introuvable.`);
  const raw = readFileSync(path, 'utf8');
  const lines = raw.split('\n').length;
  if (lines > MAX_SKILL_LINES) {
    throw new SkillActivationError(
      `SKILL.md de "${name}" dépasse ${MAX_SKILL_LINES} lignes (${lines}) — scinder avant activation.`,
    );
  }
  const parsed = parseSkillFrontmatter(raw);
  return {
    name: parsed.name || name,
    description: parsed.description || `Skill ${name}`,
    body: raw,
    lines,
  };
}
