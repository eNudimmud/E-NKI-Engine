/**
 * core/kill-switch.ts — Arrêt immédiat, un appel.
 *
 * L'instance peut couper tout exécution en posant un fichier d'état.
 * Le runtime vérifie ce fichier avant chaque skill.
 */

import { existsSync, writeFileSync, rmSync } from 'node:fs';

const STATE_FILE = '.kill';

export function armKillSwitch(instanceDir: string): void {
  writeFileSync(`${instanceDir}/${STATE_FILE}`, new Date().toISOString());
}

export function disarmKillSwitch(instanceDir: string): void {
  if (existsSync(`${instanceDir}/${STATE_FILE}`)) {
    rmSync(`${instanceDir}/${STATE_FILE}`);
  }
}

export function isKilled(instanceDir: string): boolean {
  return existsSync(`${instanceDir}/${STATE_FILE}`);
}
