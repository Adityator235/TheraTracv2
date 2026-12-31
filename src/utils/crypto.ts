/**
 * Anonymous token generation — Identity spec FR-002 / FR-005.
 *
 * The token is never derived from device, browser, or patient data, and
 * this module contains no network imports (FR-006).
 */

/**
 * Generate a canonical lowercase RFC-4122 UUID v4.
 *
 * Uses `crypto.randomUUID()` when available (secure contexts); otherwise
 * constructs the same format from `crypto.getRandomValues()`, which is
 * available in every context (research decision 1).
 */
export function generateAnonymousToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40; // version 4
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80; // variant 10xx
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}