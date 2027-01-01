import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  renderHook,
  render,
  screen,
  fireEvent,
  within,
  cleanup,
  act,
} from '@testing-library/react';
import { createElement } from 'react';
import { useHealthSettings } from './useHealthSettings';
import Settings from '../pages/Settings';
import App from '../App';
import { HEALTH_STORAGE_KEY } from '../constitution/constants';

describe('useHealthSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('E2E-001: partial answers persist across reload; only answered fields stored (SC-001)', () => {
    const { result, unmount } = renderHook(() => useHealthSettings());
    act(() => {
      result.current.setAnswer('tremor', true);
    });
    const stored = localStorage.getItem(HEALTH_STORAGE_KEY);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored ?? '{}')).toEqual({ tremor: true });
    // reload: unmount and re-mount the hook
    unmount();
    const { result: reloaded } = renderHook(() => useHealthSettings());
    expect(reloaded.current.settings).toEqual({ tremor: true });
  });

  it('E2E-002: skipping stores nothing and blocks nothing (SC-004)', () => {
    const { result } = renderHook(() => useHealthSettings());
    expect(result.current.settings).toEqual({});
    expect(localStorage.getItem(HEALTH_STORAGE_KEY)).toBeNull();
    // the hook stays fully usable — skipping blocks nothing
    act(() => {
      result.current.setAnswer('tremor', true);
    });
    expect(result.current.settings).toEqual({ tremor: true });
  });

  it('E2E-006: blocked storage does not crash; answers fall back to memory (FR-006)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked');
    });
    const { result } = renderHook(() => useHealthSettings());
    expect(result.current.settings).toEqual({});
    act(() => {
      result.current.setAnswer('tremor', true);
    });
    expect(result.current.settings).toEqual({ tremor: true });
    expect(result.current.storageFailed).toBe(true);
  });

  it('E2E-006: corrupt storage does not crash; invalid fields dropped, valid kept (FR-005)', () => {
    localStorage.setItem(HEALTH_STORAGE_KEY, 'not-json{{{');
    const { result } = renderHook(() => useHealthSettings());
    expect(result.current.settings).toEqual({});
    localStorage.setItem(
      HEALTH_STORAGE_KEY,
      JSON.stringify({ tremor: true, ageBand: '99', unknownField: 'x' })
    );
    const { result: partial } = renderHook(() => useHealthSettings());
    expect(partial.current.settings).toEqual({ tremor: true });
  });
});

describe('Settings screen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('E2E-004: emergency text visible before first question; warnings on yes (FR-009/010/011/013)', () => {
    render(createElement(Settings, { onBack: () => {} }));
    // Emergency message (FR-009) — visible before the first question
    expect(
      screen.getByText(
        'New face drooping, arm weakness or trouble speaking is an emergency. Call emergency services now.'
      )
    ).toBeDefined();
    // Stiffness/pain = yes → warning not to force movement (FR-010)
    const stiffnessGroup = screen.getByRole('group', {
      name: 'Do you have hand stiffness or pain?',
    });
    fireEvent.click(within(stiffnessGroup).getByRole('button', { name: 'Yes' }));
    const stiffnessWarning = screen.getByText(/do not force movement/i);
    expect(stiffnessWarning).toBeDefined();
    // Warnings are announced in an ARIA live region (FR-013)
    expect(stiffnessWarning.closest('[aria-live]')).not.toBeNull();
    // Surgery = yes → clinician clearance prompt (FR-011)
    const surgeryGroup = screen.getByRole('group', {
      name: 'Have you had recent hand or face surgery?',
    });
    fireEvent.click(within(surgeryGroup).getByRole('button', { name: 'Yes' }));
    expect(screen.getByText(/clinician clearance/i)).toBeDefined();
  });

  it('E2E-003: change, clear, and delete all work; storage matches after each step (FR-002, FR-007)', () => {
    render(createElement(Settings, { onBack: () => {} }));
    const tremorGroup = screen.getByRole('group', { name: 'Do you have a tremor?' });

    // changing an existing answer overwrites it
    fireEvent.click(within(tremorGroup).getByRole('button', { name: 'Yes' }));
    expect(JSON.parse(localStorage.getItem(HEALTH_STORAGE_KEY) ?? '{}')).toEqual({ tremor: true });

    // changing to No overwrites again
    fireEvent.click(within(tremorGroup).getByRole('button', { name: 'No' }));
    expect(JSON.parse(localStorage.getItem(HEALTH_STORAGE_KEY) ?? '{}')).toEqual({ tremor: false });

    // clearing one answer removes only that field
    fireEvent.click(within(tremorGroup).getByRole('button', { name: 'Clear' }));
    const afterClear = JSON.parse(localStorage.getItem(HEALTH_STORAGE_KEY) ?? '{}');
    expect(afterClear).not.toHaveProperty('tremor');

    // "Delete all" requires in-page confirmation, then removes the key
    fireEvent.click(screen.getByRole('button', { name: 'Delete all answers' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete all' }));
    expect(localStorage.getItem(HEALTH_STORAGE_KEY)).toBeNull();
  });

  it('E2E-005: no request or log contains health data (FR-008, SC-002)', () => {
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
    const consoleSpies = (['log', 'info', 'warn', 'error', 'debug'] as const).map((method) =>
      vi.spyOn(console, method).mockImplementation(() => {})
    );

    render(createElement(Settings, { onBack: () => {} }));
    const tremorGroup = screen.getByRole('group', { name: 'Do you have a tremor?' });
    fireEvent.click(within(tremorGroup).getByRole('button', { name: 'Yes' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete all answers' }));

    expect(networkCalls).toHaveLength(0);
    for (const spy of consoleSpies) {
      for (const call of spy.mock.calls) {
        const logged = String(call[0] ?? '');
        expect(logged).not.toContain('tremor');
        expect(logged).not.toContain('theratrac_health');
      }
    }
  });

  it('E2E-007: every task completable with the keyboard alone; save, delete and warning changes announced in ARIA live regions (SC-003, FR-013)', () => {
    render(createElement(App));

    // Every interactive element is a native button — keyboard-focusable and
    // Enter/Space-activatable; fireEvent.click invokes the same handlers.
    for (const button of screen.getAllByRole('button')) {
      expect(button.tagName).toBe('BUTTON');
    }

    // Navigate to Settings
    fireEvent.click(screen.getByRole('button', { name: 'Health settings' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Health settings' })).toBeDefined();

    for (const button of screen.getAllByRole('button')) {
      expect(button.tagName).toBe('BUTTON');
    }

    // Answer — saved and announced in the status live region
    const tremorGroup = screen.getByRole('group', { name: 'Do you have a tremor?' });
    fireEvent.click(within(tremorGroup).getByRole('button', { name: 'Yes' }));
    expect(screen.getByRole('status').textContent ?? '').toContain('Yes saved');

    // Warning change — announced in an ARIA live region
    const stiffnessGroup = screen.getByRole('group', {
      name: 'Do you have hand stiffness or pain?',
    });
    fireEvent.click(within(stiffnessGroup).getByRole('button', { name: 'Yes' }));
    const warning = screen.getByText(/do not force movement/i);
    expect(warning.closest('[aria-live]')).not.toBeNull();

    // Clear — announced
    fireEvent.click(within(tremorGroup).getByRole('button', { name: 'Clear' }));
    expect(screen.getByRole('status').textContent ?? '').toContain('cleared');

    // Delete all — in-page confirmation, then announced
    fireEvent.click(screen.getByRole('button', { name: 'Delete all answers' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete all' }));
    expect(screen.getByRole('status').textContent ?? '').toContain('All answers deleted');

    // Navigate back to the wordmark
    fireEvent.click(screen.getByRole('button', { name: 'Back to TheraTrac' }));
    expect(screen.getByRole('heading', { level: 1, name: 'TheraTrac' })).toBeDefined();
  });
});