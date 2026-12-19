import { t } from '../i18n';
/** Starting PIN for a new family. Parents are asked to replace it before anything else. */
export const DEFAULT_PIN_HASH =
  '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';

export async function hashPin(pin: string): Promise<string> {
  const normalized = pin.replace(/\D/g, '').slice(0, 4);
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function isDefaultPin(pinHash: string): boolean {
  return pinHash === DEFAULT_PIN_HASH;
}

const ATTEMPTS_KEY = 'sunbeam_bible_pin_attempts_v1';
const FREE_TRIES = 5;

type AttemptState = { failures: number; lockedUntil: number };

function readAttempts(): AttemptState {
  try {
    const raw = JSON.parse(localStorage.getItem(ATTEMPTS_KEY) ?? '{}');
    return {
      failures: Number.isFinite(raw.failures) ? Math.max(0, raw.failures) : 0,
      lockedUntil: Number.isFinite(raw.lockedUntil) ? raw.lockedUntil : 0,
    };
  } catch {
    return { failures: 0, lockedUntil: 0 };
  }
}

function writeAttempts(state: AttemptState) {
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(state));
  } catch {
    // Private browsing: the wait still applies until the page is reloaded.
  }
}

type PinCheck = { ok: true } | { ok: false; waitSeconds: number };

/**
 * Checks a parent PIN. After five wrong tries in a row every form waits, starting at
 * one minute and doubling up to fifteen, so a child cannot simply guess all 10,000 PINs.
 */
export async function checkParentPin(pin: string, pinHash: string): Promise<PinCheck> {
  const state = readAttempts();
  const now = Date.now();
  if (state.lockedUntil > now) {
    return { ok: false, waitSeconds: Math.ceil((state.lockedUntil - now) / 1000) };
  }
  if ((await hashPin(pin)) === pinHash) {
    writeAttempts({ failures: 0, lockedUntil: 0 });
    return { ok: true };
  }
  const failures = state.failures + 1;
  const extra = failures - FREE_TRIES;
  const lockedUntil = extra >= 0 ? now + Math.min(15 * 60, 60 * 2 ** extra) * 1000 : 0;
  writeAttempts({ failures, lockedUntil });
  return { ok: false, waitSeconds: lockedUntil ? Math.ceil((lockedUntil - now) / 1000) : 0 };
}

export function pinErrorMessage(result: PinCheck, wrongText: string): string {
  if (result.ok) return '';
  if (result.waitSeconds <= 0) return wrongText;
  const minutes = Math.ceil(result.waitSeconds / 60);
  return minutes === 1
    ? t('Too many tries. Please wait a minute and try again.')
    : t('Too many tries. Please wait {n} minutes and try again.', { n: minutes });
}
