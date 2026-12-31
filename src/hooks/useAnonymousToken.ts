/**
 * Anonymous token lifecycle — Identity spec FR-001, FR-002, FR-003, FR-004, FR-009.
 *
 * Read → validate → create → save → re-read and adopt. The token is never
 * rendered, logged, or sent anywhere (FR-007, enforced by the caller).
 */
import { useState } from 'react';
import { TOKEN_STORAGE_KEY, UUID_V4_PATTERN } from '../constitution/constants';
import { generateAnonymousToken } from '../utils/crypto';
import { safeGet, safeSet } from '../utils/storage';

function isValidStoredToken(value: string | null): value is string {
  return value !== null && UUID_V4_PATTERN.test(value);
}

export function useAnonymousToken(): string {
  const [token] = useState<string>(() => {
    const stored = safeGet(TOKEN_STORAGE_KEY);
    if (isValidStoredToken(stored)) {
      return stored; // FR-003: a valid token is never replaced
    }
    const generated = generateAnonymousToken();
    if (safeSet(TOKEN_STORAGE_KEY, generated)) {
      const reRead = safeGet(TOKEN_STORAGE_KEY);
      if (isValidStoredToken(reRead)) {
        return reRead; // FR-009: adopt the stored value if different and valid
      }
    }
    return generated; // FR-004: storage failed — in-memory for this page session
  });
  return token;
}