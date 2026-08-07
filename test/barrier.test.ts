/**
 * test/barrier.test.ts — Les quatre scénarios de barrière (correctifs Opus5).
 * Rejouables : `npm test`. Si un execute() mal écrit casse la barrière, ce
 * test le détecte au lieu de le laisser passer en silence.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync, mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { runSkill } from '../core/runtime.js';
import { confine, confineRead } from '../core/confine.js';
import { AuditLog, ledgerDirFor } from '../core/audit.js';
import type { Scope } from '../core/scope.js';
import type { SkillModule } from '../skills/_template/manifest.js';

const ROOT = join(process.cwd(), 'instances', '_test');
const SECRET = 'test-secret';

const fullScope: Scope = {
  allowedActions: ['read', 'send', 'write'],
  allowedSources: ['email', 'api:shop', 'orders', 'ledger'],
  outboundRequiresSignoff: true,
  statement: 'test',
};
const emptyScope: Scope = { allowedActions: [], allowedSources: [], outboundRequiresSignoff: true, statement: 'test' };

function mkSkill(name: string, scope: Scope, sends: boolean): SkillModule {
  return {
    name,
    scope,
    propose: (p) => ({ action: (p.action as string) ?? 'read', source: 'orders', label: 'L', detail: 'D' }),
    execute: (p, caps) => {
      const h = (p._handler as string) ?? 'data/orders.jsonl';
      caps.read(h);
      return { label: 'exec', detail: 'ok' };
    },
    ...(sends ? { emit: (_p, caps) => { caps.write('.payments/x.sent', 'sent'); return { label: 'emit', detail: 'ok' }; } } : {}),
  };
}

function setup() {
  rmSync(ROOT, { recursive: true, force: true });
  mkdirSync(join(ROOT, 'data'), { recursive: true });
  writeFileSync(join(ROOT, 'data', 'orders.jsonl'), '{"a":1}\n{"b":2}\n');
}

test('1. Signoff après effet : aucun sortant sans signer', () => {
  setup();
  const skill = mkSkill('payments', fullScope, true);
  const r = runSkill({
    client: '_test', instanceDir: ROOT, instancesRoot: join(process.cwd(), 'instances'),
    skill, params: { action: 'send' }, signer: null, instanceScope: fullScope,
    cfg: {},
  });
  assert.equal(r.escalated, true, 'doit escalader (pas de signer)');
  assert.equal(r.verified, null, 'pas de verified');
  assert.equal(existsSync(join(ROOT, '.payments', 'x.sent')), false, 'aucun fichier sortant écrit');
});

test('2. Périmètre croisé : scope instance vide → escalade', () => {
  setup();
  const skill = mkSkill('orders', fullScope, false);
  const r = runSkill({
    client: '_test', instanceDir: ROOT, instancesRoot: join(process.cwd(), 'instances'),
    skill, params: { action: 'read' }, signer: null, instanceScope: emptyScope,
    cfg: {},
  });
  assert.equal(r.escalated, true, 'doit escalader (scope vide)');
  assert.match(r.error ?? '', /périmètre/i);
});

test('3. Confinement : ../ et chemin absolu bloqués', () => {
  assert.throws(() => confineRead(ROOT, '../escape.jsonl'), /périmètre/i);
  assert.throws(() => confineRead(ROOT, '/etc/passwd'), /périmètre/i);
  assert.throws(() => confine(ROOT, '.kill'), /kill-switch/i);
});

test('4. Journal chaîné : truquer une ligne est détecté', () => {
  setup();
  const dir = ledgerDirFor(join(process.cwd(), 'instances'), '_test');
  const a = new AuditLog(dir, SECRET);
  a.append({ state: 'prepared', source: 's', label: 'a', detail: '1' });
  a.append({ state: 'observed', source: 's', label: 'b', detail: '2' });
  a.append({ state: 'verified', source: 's', label: 'c', detail: '3', signedBy: 'JD' });
  assert.equal(a.verifyChain().ok, true, 'intègre avant trucage');
  // trucage : supprime la ligne 2
  const file = `${dir}/ledger.jsonl`;
  const lines = readFileSync(file, 'utf8').trim().split('\n');
  lines.splice(1, 1);
  writeFileSync(file, lines.join('\n') + '\n');
  const b = new AuditLog(dir, SECRET);
  const v = b.verifyChain();
  assert.equal(v.ok, false, 'doit détecter la rupture');
  assert.ok(v.brokenAt !== undefined, 'brokenAt indiqué');
});

test('5. Signature : entrée verified porte un sig valide (secret via env)', () => {
  setup();
  process.env.ENKI_LEDGER_SECRET = SECRET;
  const skill = mkSkill('payments', fullScope, true);
  const r = runSkill({
    client: '_test', instanceDir: ROOT, instancesRoot: join(process.cwd(), 'instances'),
    skill, params: { action: 'send' }, signer: 'JD', instanceScope: fullScope,
    cfg: {},
  });
  delete process.env.ENKI_LEDGER_SECRET;
  assert.ok(r.verified, 'doit être vérifié avec signer');
  assert.ok(r.verified!.sig, 'l\'entrée verified porte un sig');
  const dir = ledgerDirFor(join(process.cwd(), 'instances'), '_test');
  // verifyChain lit le secret depuis le constructeur (comme le runtime lit l'env)
  assert.equal(new AuditLog(dir, SECRET).verifyChain().ok, true, 'sig valide avec bon secret');
  assert.equal(new AuditLog(dir, 'mauvais').verifyChain().ok, false, 'sig invalide avec mauvais secret');
});

test('6. Chaîne persistante entre deux constructions (comme deux runs de suite)', () => {
  setup();
  const dir = ledgerDirFor(join(process.cwd(), 'instances'), '_test');
  const a = new AuditLog(dir, SECRET);
  a.append({ state: 'prepared', source: 's', label: 'a', detail: '1' });
  a.append({ state: 'observed', source: 's', label: 'b', detail: '2' });
  // Nouvelle construction = nouveau processus : doit relire la tête depuis le fichier
  const b = new AuditLog(dir, SECRET);
  b.append({ state: 'verified', source: 's', label: 'c', detail: '3', signedBy: 'JD' });
  assert.equal(b.verifyChain().ok, true, 'la chaîne continue après reconstruction de l’objet');
});

test('7. (1 bis) Aucune signature si le secret est vide — pas de faux sceau', () => {
  setup();
  delete process.env.ENKI_LEDGER_SECRET; // aucun secret d'environnement
  const skill = mkSkill('payments', fullScope, true);
  const r = runSkill({
    client: '_test', instanceDir: ROOT, instancesRoot: join(process.cwd(), 'instances'),
    skill, params: { action: 'send' }, signer: 'JD', instanceScope: fullScope,
    cfg: {},
  });
  assert.ok(r.verified, 'doit être vérifié avec signer');
  assert.equal(r.verified!.sig, undefined, 'sans secret : AUCUNE signature (1 bis)');
  const dir = ledgerDirFor(join(process.cwd(), 'instances'), '_test');
  // verifyChain sans secret ne doit pas exiger de sig : chaîne OK
  assert.equal(new AuditLog(dir, '').verifyChain().ok, true, 'verifyChain OK sans secret');
});
