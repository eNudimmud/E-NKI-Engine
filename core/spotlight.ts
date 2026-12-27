/**
 * core/spotlight.ts — Délimiteurs stricts (spotlighting) contre
 * l'injection de prompt indirecte.
 *
 * Toute donnée externe / non fiable est encapsulée avant d'entrer dans
 * un contexte LLM ou un journal destiné à un modèle. Les marqueurs
 * internes éventuellement présents dans la donnée sont neutralisés.
 */

export const UNTRUSTED_OPEN = '<<<UNTRUSTED_DATA>>>';
export const UNTRUSTED_CLOSE = '<<</UNTRUSTED_DATA>>>';

export function spotlight(untrusted: string, origin = 'external'): string {
  const neutralized = untrusted
    .replaceAll(UNTRUSTED_OPEN, '<<<UNTRUSTED_DATA_ESCAPED>>>')
    .replaceAll(UNTRUSTED_CLOSE, '<<</UNTRUSTED_DATA_ESCAPED>>>');
  return `${UNTRUSTED_OPEN} origin=${origin}\n${neutralized}\n${UNTRUSTED_CLOSE}`;
}

export function isSpotlighted(text: string): boolean {
  return text.includes(UNTRUSTED_OPEN) && text.includes(UNTRUSTED_CLOSE);
}

/** Applique le spotlighting aux champs texte d'un objet de paramètres. */
export function spotlightParams(
  params: Record<string, unknown>,
  keys: string[],
  origin = 'params',
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...params };
  for (const key of keys) {
    const value = out[key];
    if (typeof value === 'string' && value.length > 0 && !isSpotlighted(value)) {
      out[key] = spotlight(value, `${origin}.${key}`);
    }
  }
  return out;
}
