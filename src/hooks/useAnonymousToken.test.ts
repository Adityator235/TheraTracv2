import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { render, renderHook, screen, cleanup } from '@testing-library/react';
import { useAnonymousToken } from './useAnonymousToken';
import App from '../App';
import { TOKEN_STORAGE_KEY, UUID_V4_PATTERN } from '../constitution/constants';

describe('useAnonymousToken', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('E2E-001: first load with empty storage creates and saves a valid token (SC-001)', () => {
    const { result } = renderHook(() => useAnonymousToken());
    expect(result.current).toMatch(UUID_V4_PATTERN);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe(result.current);
  });

  it.each([
    ['not-a-uuid'],
    [''],
    ['550E8400-E29B-41D4-A716-446655440000'],
    ['550e8400-e29b-11d4-a716-446655440000'],
    ['garbage$$$'],
  ])('E2E-003: invalid stored value "%s" is replaced with a new valid token', (stored) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, stored);
    const { result } = renderHook(() => useAnonymousToken());
    expect(result.current).toMatch(UUID_V4_PATTERN);
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe(result.current);
  });

  it('E2E-002: token is identical across 20 consecutive mounts (SC-002)', () => {
    const tokens: string[] = [];
    for (let i = 0; i < 20; i += 1) {
      const { result, unmount } = renderHook(() => useAnonymousToken());
      tokens.push(result.current);
      unmount();
    }
    const first = tokens[0] ?? '';
    expect(first).toMatch(UUID_V4_PATTERN);
    expect(tokens.every((t) => t === first)).toBe(true);
  });

  it('E2E-004: storage failures never block the page (SC-004, FR-004)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(createElement(App));
    expect(screen.getByText('TheraTrac')).toBeDefined();
    expect(errorSpy).not.toHaveBeenCalled();
    const { result } = renderHook(() => useAnonymousToken());
    expect(result.current).toMatch(UUID_V4_PATTERN);
  });

  it('E2E-005: zero app-originated network calls during load (SC-003, FR-006)', () => {
    const networkCalls: string[] = [];
    vi.stubGlobal('fetch', () => {
      networkCalls.push('fetch');
      return Promise.reject(new Error('network disabled in tests'));
    });
    vi.spyOn(XMLHttpRequest.prototype, 'open').mockImplementation(() => {
      networkCalls.push('xhr-open');
    });
    vi.stubGlobal('WebSocket', class {
      constructor() {
        networkCalls.push('websocket');
      }
    });
    Object.defineProperty(globalThis.navigator, 'sendBeacon', {
      configurable: true,
      writable: true,
      value: () => {
        networkCalls.push('sendBeacon');
        return true;
      },
    });
    render(createElement(App));
    expect(networkCalls).toHaveLength(0);
  });

  it('FR-007: token never appears in the DOM or console output', () => {
    const spies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
      vi.spyOn(console, method).mockImplementation(() => {}),
    );
    const { container } = render(createElement(App));
    const token = localStorage.getItem(TOKEN_STORAGE_KEY) ?? '';
    expect(token).toMatch(UUID_V4_PATTERN);
    expect(container.innerHTML).not.toContain(token);
    for (const spy of spies) {
      for (const call of spy.mock.calls) {
        expect(String(call[0] ?? '')).not.toContain(token);
      }
    }
  });
});