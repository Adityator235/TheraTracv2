/**
 * Safe localStorage wrappers — Identity spec FR-004.
 *
 * Every localStorage access is wrapped in try-catch; on any throw the
 * getters return null / false so callers degrade gracefully with no
 * user-facing error (research decision 3).
 */
import { TOKEN_STORAGE_KEY } from '../constitution/constants';

/** Read a storage value; returns null when missing or when storage throws. */
export function safeGet(key: string = TOKEN_STORAGE_KEY): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Write a storage value; returns false when storage throws. */
export function safeSet(key: string = TOKEN_STORAGE_KEY, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/** Remove a storage key; returns false when storage throws. */
export function safeRemove(key: string = TOKEN_STORAGE_KEY): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}