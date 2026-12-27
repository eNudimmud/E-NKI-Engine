/**
 * cli/enki.ts — Interface ligne de commande E-NKI Engine.
 *
 *   welcome
 *   onboard [--answers JSON|fichier] [--tenant ID]
 *   init <client> [--persona NOM] [--sector S]
 *   skills [--discover]
 *   activate <skill>
 *   run <client> <skill> [--params JSON] [--signer NOM] [--role ROLE]
 *   ledger <client>
 *   card <client>
 *   kill <client>
 *   unkill <client>
 */

import { existsSync, mkdirSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { formatLedger } from '../core/ledger.js';
import { AuditLog, ledgerDirFor } from '../core/audit.js';
import { runSkill } from '../core/runtime.js';
import { discoverSkills, activateSkill } from '../core/skills-catalog.js';
import { formatInterview } from '../core/onboarding/interview.js';
import { generateInstance } from '../core/onboarding/generate.js';
import { buildAgentCard, assertAgentCard } from '../core/a2a/agent-card.js';
import { armKillSwitch, disarmKillSwitch } from '../core/kill-switch.js';
import type { SkillModule } from '../skills/_template/manifest.js';
import type { PolicyConfig } from '../core/policy.js';
import type { ResidencyConfig } from '../core/residency.js';
import type { Scope } from '../core/scope.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const INSTANCES = `${ROOT}/instances`;
const SKILLS = `${ROOT}/skills`;

function usage(): void {
  console.log(`E-NKI Engine

  welcome                         Présentation du persona d'accueil
  onboard [--answers JSON|fichier]
  init <client> [--persona NOM] [--sector S]
  skills [--discover]
  activate <skill>
  run <client> <skill> [--params JSON] [--signer NOM] [--role ROLE]
  ledger <client>
  card <client>
  kill <client>
  unkill <client>`);
}

function welcomeText(): string {
  const soul = existsSync(`${ROOT}/SOUL.md`) ? readFileSync(`${ROOT}/SOUL.md`, 'utf8') : '';
  return `${soul}\n\n--- Parcours d'onboarding ---\n\n${formatInterview()}`;
}

async function loadInstance(client: string) {
  const dir = `${INSTANCES}/${client}`;
  if (!existsSync(dir)) throw new Error(`Instance "${client}" introuvable.`);
  const mod = await import(`${dir}/config.ts`) as { default: Record<string, unknown> };
  return { dir, cfg: mod.default };
}

async function loadSkill(name: string): Promise<SkillModule> {
  const mod = `${SKILLS}/${name}/run.ts`;
  if (!existsSync(mod)) throw new Error(`Skill "${name}" introuvable.`);
  const loaded = await import(mod) as { skill: SkillModule };
  return loaded.skill;
}

async function cmdInit(client: string, persona?: string, sector?: string) {
  const dest = `${INSTANCES}/${client}`;
  if (existsSync(dest)) throw new Error(`Instance "${client}" existe déjà.`);
  mkdirSync(dest, { recursive: true });
  cpSync(`${INSTANCES}/_template`, dest, { recursive: true });
  const cfgPath = `${dest}/config.ts`;
  let src = readFileSync(cfgPath, 'utf8');
  if (persona) src = src.replace(/name: 'Agent'/, `name: '${persona}'`);
  if (sector) src = src.replace(/sector: 'generic'/, `sector: '${sector}'`);
  src = src.replace(/client: 'client-template'/, `client: '${client}'`);
  src = src.replace(/tenantId: 'client-template'/, `tenantId: '${client}'`);
  writeFileSync(cfgPath, src);
  console.log(`Instance "${client}" créée. Persona: ${persona ?? 'Agent'}, secteur: ${sector ?? 'generic'}.`);
}

async function cmdSkills(discover: boolean) {
  if (discover) {
    const catalog = discoverSkills(SKILLS);
    console.log('Catalogue (discovery — name + description) :');
    for (const s of catalog) console.log(`  - ${s.name}: ${s.description}`);
    return;
  }
  const { readdirSync } = await import('node:fs');
  const dirs = readdirSync(SKILLS).filter((d) => d !== '_template' && existsSync(`${SKILLS}/${d}/run.ts`));
  console.log('Skills disponibles :');
  for (const d of dirs) console.log(`  - ${d}`);
}

function parseAnswers(raw?: string): unknown {
  if (!raw) throw new Error('Onboarding : fournir --answers JSON ou un chemin de fichier.');
  if (existsSync(raw)) return JSON.parse(readFileSync(raw, 'utf8'));
  return JSON.parse(raw);
}

async function cmdOnboard(answersRaw?: string) {
  console.log(welcomeText());
  if (!answersRaw) {
    console.log('\nPour générer l\'instance sans édition manuelle :');
    console.log('  npx tsx cli/enki.ts onboard --answers ./onboarding.json');
    return;
  }
  const generated = generateInstance(INSTANCES, SKILLS, parseAnswers(answersRaw));
  console.log(`\nInstance "${generated.tenantId}" générée et validée :`);
  for (const f of generated.files) console.log(`  - ${f}`);
}

async function cmdRun(
  client: string,
  skillName: string,
  params: Record<string, unknown>,
  signer: string | null,
  role: string,
) {
  const { dir, cfg } = await loadInstance(client);
  const skills = cfg.skills as string[];
  if (!skills.includes(skillName)) throw new Error(`Skill "${skillName}" non activée pour "${client}".`);
  const skill = await loadSkill(skillName);
  const instanceScope = cfg.scope as Scope;
  const handler = (cfg.dataHandlers as Record<string, string> | undefined)?.[skillName];
  const safeParams: Record<string, unknown> = { ...params };
  for (const k of ['_handler', '_out', '_vault']) delete safeParams[k];
  const enriched: Record<string, unknown> = { ...safeParams };
  if (handler) enriched._handler = handler.replace(/^file:\.\//, '').replace(/^file:/, '');
  const tenantId = (cfg.tenantId as string | undefined) ?? client;
  const result = runSkill({
    client,
    tenantId,
    role,
    sessionId: `cli-${client}`,
    actor: signer ?? 'agent',
    instanceDir: dir,
    instancesRoot: INSTANCES,
    skill,
    params: enriched,
    signer,
    instanceScope,
    policy: cfg.policy as PolicyConfig | undefined,
    residency: cfg.residency as ResidencyConfig | undefined,
    destination: typeof params.destination === 'string' ? params.destination : undefined,
    cfg: { dataHandlers: handler ? { [skillName]: handler } : {} },
  });
  console.log(formatLedger([result.prepared, result.observed, ...(result.verified ? [result.verified] : [])]));
  if (result.escalated) console.log('\nEscalade / en attente — voir détail ci-dessus.');
}

async function cmdLedger(client: string) {
  const audit = new AuditLog(ledgerDirFor(INSTANCES, client), process.env.ENKI_LEDGER_SECRET ?? '', client);
  const all = audit.all();
  if (!all.length) { console.log('Aucune entrée de journal.'); return; }
  console.log(formatLedger(all));
}

async function cmdCard(client: string) {
  const { dir, cfg } = await loadInstance(client);
  const catalog = discoverSkills(SKILLS).filter((s) => (cfg.skills as string[]).includes(s.name));
  const persona = cfg.persona as { name: string };
  const card = buildAgentCard({
    name: persona.name,
    description: `Agent souverain de l'instance ${client}, orchestré par E-NKI Engine.`,
    version: '0.2.0',
    endpoint: `https://localhost/a2a/${client}`,
    tenantId: (cfg.tenantId as string | undefined) ?? client,
    skills: catalog,
  });
  assertAgentCard(card);
  mkdirSync(`${dir}/.well-known`, { recursive: true });
  writeFileSync(`${dir}/.well-known/agent-card.json`, JSON.stringify(card, null, 2) + '\n');
  console.log(JSON.stringify(card, null, 2));
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    if (cmd === 'welcome') {
      console.log(welcomeText());
    } else if (cmd === 'onboard') {
      await cmdOnboard(flag(args, '--answers'));
    } else if (cmd === 'init') {
      await cmdInit(args[0], flag(args, '--persona'), flag(args, '--sector'));
    } else if (cmd === 'skills') {
      await cmdSkills(args.includes('--discover'));
    } else if (cmd === 'activate') {
      const activated = activateSkill(SKILLS, args[0]);
      console.log(activated.body);
    } else if (cmd === 'run') {
      const [client, skillName] = args;
      const params = parseParams(flag(args, '--params'));
      const signer = flag(args, '--signer') ?? null;
      const role = flag(args, '--role') ?? 'agent';
      await cmdRun(client, skillName, params, signer, role);
    } else if (cmd === 'ledger') {
      await cmdLedger(args[0]);
    } else if (cmd === 'card') {
      await cmdCard(args[0]);
    } else if (cmd === 'kill') {
      const dir = `${INSTANCES}/${args[0]}`;
      if (!existsSync(dir)) throw new Error(`Instance "${args[0]}" introuvable.`);
      armKillSwitch(dir);
      console.log(`Kill-switch armé pour "${args[0]}".`);
    } else if (cmd === 'unkill') {
      const dir = `${INSTANCES}/${args[0]}`;
      if (!existsSync(dir)) throw new Error(`Instance "${args[0]}" introuvable.`);
      disarmKillSwitch(dir);
      console.log(`Kill-switch désarmé pour "${args[0]}" (opérateur uniquement).`);
    } else {
      usage();
    }
  } catch (err) {
    console.error('Erreur :', (err as Error).message);
    process.exit(1);
  }
}

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}
function parseParams(json?: string): Record<string, unknown> {
  if (!json) return {};
  return JSON.parse(json) as Record<string, unknown>;
}

main();
