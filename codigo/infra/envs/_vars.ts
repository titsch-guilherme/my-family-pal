// Values that must stay out of the public repository (account ids, organization and Identity Center ids, e-mails).
// Locally they come from the repo `.env` (gitignored, model in `.env.example`); in CI, from GitHub Environment
// variables. With MFP_PLACEHOLDER_IDS=1 (tests and the CI synth of pull requests) every value is a fake one, so the
// templates can be checked without knowing the real ids.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

let loaded = false;

/** Loads the repo `.env` once, without overriding what is already set. */
export const loadDotEnv = (): void => {
  if (loaded) return;
  loaded = true;
  try {
    for (const line of readFileSync(join(import.meta.dirname, '..', '..', '..', '.env'), 'utf8').split('\n')) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
      const [, key, value] = match ?? [];
      if (key && value !== undefined && value !== '' && !(key in process.env)) {
        process.env[key] = value.replace(/^["']|["']$/g, '');
      }
    }
  } catch {
    // No .env: values come from the process environment.
  }
};

export const placeholders = (): boolean => process.env.MFP_PLACEHOLDER_IDS === '1';

/**
 * A value from the environment; with MFP_PLACEHOLDER_IDS=1, always the placeholder (tests and pull request synths stay
 * the same on every machine and never print a real id).
 */
export const envVar = (name: string, placeholder: string): string => {
  if (placeholders()) return placeholder;
  loadDotEnv();
  return process.env[name] ?? '';
};

/** Fake account ids used only with MFP_PLACEHOLDER_IDS=1. */
export const PLACEHOLDER_ACCOUNTS = {
  management: '111111111111',
  security: '222222222222',
  shared: '333333333333',
  dev: '444444444444',
  prod: '555555555555',
} as const;
