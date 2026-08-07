/**
 * cli/enki.ts — Interface ligne de commande E*NKI Engine.
 *
 *   init <client> [--persona NOM] [--sector S]
 *   skills
 *   run <client> <skill> [--params JSON] [--signer NOM]
 *   ledger <client>
 *
 * Aucune dépendance : tsx + node stdlib.
 */

import { existsSync, mkdirSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { formatLedger } from '../core/ledger.js';
import { AuditLog, ledgerDirFor } from '../core/audit.js';
import { runSkill } from '../core/runtime.js';
import type { SkillModule } from '../skills/_template/manifest.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const INSTANCES = `${ROOT}/instances`;
const SKILLS = `${ROOT}/skills`;

function usage(): void {
  console.log(`E*NKI Engine

  init <client> [--persona NOM] [--sector S]
  skills
  run <client> <skill> [--params JSON] [--signer NOM]
  ledger <client>`);
}

async function loadInstance(client: string) {
  const dir = `${INSTANCES}/${client}`;
  if (!existsSync(dir)) throw new Error(`Instance "${client}" introuvable.`);
  // @ts-ignore — import dynamique de config.ts
  const cfg = (await import(`${dir}/config.ts`)).default;
  return { dir, cfg };
}

async function loadSkill(name: string): Promise<SkillModule> {
  const mod = `${SKILLS}/${name}/run.ts`;
  if (!existsSync(mod)) throw new Error(`Skill "${name}" introuvable.`);
  // @ts-ignore — import dynamique de run.ts
  return (await import(mod)).skill as SkillModule;
}

async function cmdInit(client: string, persona?: string, sector?: string) {
  const dest = `${INSTANCES}/${client}`;
  if (existsSync(dest)) throw new Error(`Instance "${client}" existe déjà.`);
  mkdirSync(dest, { recursive: true });
  cpSync(`${INSTANCES}/_template`, dest, { recursive: true });
  // Surcharge persona/sector si fournis
  const cfgPath = `${dest}/config.ts`;
  let src = readFileSync(cfgPath, 'utf8');
  if (persona) src = src.replace(/name: 'Agent'/, `name: '${persona}'`);
  if (sector) src = src.replace(/sector: 'generic'/, `sector: '${sector}'`);
  writeFileSync(cfgPath, src);
  console.log(`Instance "${client}" créée. Persona: ${persona ?? 'Agent'}, secteur: ${sector ?? 'generic'}.`);
}

async function cmdSkills() {
  const { readdirSync } = await import('node:fs');
  const dirs = readdirSync(SKILLS).filter((d) => d !== '_template' && existsSync(`${SKILLS}/${d}/run.ts`));
  console.log('Skills disponibles :');
  for (const d of dirs) console.log(`  - ${d}`);
}

async function cmdRun(client: string, skillName: string, params: Record<string, unknown>, signer: string | null) {
  const { dir, cfg } = await loadInstance(client);
  if (!cfg.skills.includes(skillName)) throw new Error(`Skill "${skillName}" non activée pour "${client}".`);
  const skill = await loadSkill(skillName);
  // résout les chemins de l'instance en absolu (isolation données)
  const cfg2 = cfg as { dataHandlers?: Record<string, string> };
  const handler = cfg2.dataHandlers?.[skillName];
  const absHandler = handler
    ? handler.replace(/^file:\.\//, `${dir}/`).replace(/^file:/, `${dir}/`)
    : undefined;
  // chemins dérivés par instance (vault, dossiers de sortie)
  const enriched: Record<string, unknown> = { ...params };
  if (absHandler) enriched._handler = absHandler;
  enriched._vault = `${dir}/.vault`;
  enriched._out = `${dir}/.${skillName}`;
  const result = runSkill({
    client,
    instanceDir: dir,
    instancesRoot: INSTANCES,
    skill,
    params: enriched,
    signer,
    cfg: { dataHandlers: absHandler ? { [skillName]: absHandler } : {} },
  });
  console.log(formatLedger([result.prepared, result.observed, ...(result.verified ? [result.verified] : [])]));
  if (result.escalated) console.log('\n⚠ Escalade / en attente — voir détail ci-dessus.');
}

async function cmdLedger(client: string) {
  const audit = new AuditLog(ledgerDirFor(INSTANCES, client));
  const all = audit.all();
  if (!all.length) { console.log('Aucune entrée de journal.'); return; }
  console.log(formatLedger(all));
}

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    if (cmd === 'init') {
      const client = args[0];
      const persona = flag(args, '--persona');
      const sector = flag(args, '--sector');
      await cmdInit(client, persona, sector);
    } else if (cmd === 'skills') {
      await cmdSkills();
    } else if (cmd === 'run') {
      const [client, skillName] = args;
      const params = parseParams(flag(args, '--params'));
      const signer = flag(args, '--signer');
      await cmdRun(client, skillName, params, signer);
    } else if (cmd === 'ledger') {
      await cmdLedger(args[0]);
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
  return JSON.parse(json);
}

main();
