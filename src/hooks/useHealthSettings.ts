/**
 * Health settings lifecycle — Phase 1.5 spec (FR-002, FR-004, FR-005, FR-006).
 *
 * Load → per-field validation → answer → save → clear → delete.
 * Answers never leave the device (FR-008): this module performs no network access.
 */
import { useCallback, useState } from 'react';
import { HEALTH_STORAGE_KEY } from '../constitution/constants';
import { safeGet, safeSet, safeRemove } from '../utils/storage';
import type { AgeBand, TheraTracHealthSettings } from '../types';

const AGE_BANDS: readonly AgeBand[] = ['under_18', '18_44', '45_64', '65_74', '75_plus'];
const BOOLEAN_FIELDS: readonly string[] = [
  'handStiffnessOrPain',
  'recentHandOrFaceSurgery',
  'seizuresOrLightSensitivity',
  'tremor',
];

type HealthState = {
  settings: TheraTracHealthSettings;
  storageFailed: boolean;
};

function isAgeBand(value: unknown): value is AgeBand {
  return typeof value === 'string' && AGE_BANDS.includes(value as AgeBand);
}

function isAffectedSide(value: unknown): value is 'left' | 'right' | 'bilateral' {
  return value === 'left' || value === 'right' || value === 'bilateral';
}

function isBooleanField(
  key: string
): key is 'handStiffnessOrPain' | 'recentHandOrFaceSurgery' | 'seizuresOrLightSensitivity' | 'tremor' {
  return BOOLEAN_FIELDS.includes(key);
}

function isValidValue(field: keyof TheraTracHealthSettings, value: unknown): boolean {
  if (field === 'ageBand') {
    return isAgeBand(value);
  }
  if (field === 'affectedSide') {
    return isAffectedSide(value);
  }
  return typeof value === 'boolean';
}

/** Per-field allowlist sanitization (FR-005): keep valid fields, drop the rest. */
function sanitize(raw: string | null): TheraTracHealthSettings {
  if (raw === null) {
    return {};
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {};
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  const settings: TheraTracHealthSettings = {};
  const record = parsed as Record<string, unknown>;
  for (const key of Object.keys(record)) {
    const value = record[key];
    if (key === 'ageBand' && isAgeBand(value)) {
      settings.ageBand = value;
    } else if (key === 'affectedSide' && isAffectedSide(value)) {
      settings.affectedSide = value;
    } else if (isBooleanField(key) && typeof value === 'boolean') {
      settings[key] = value;
    }
  }
  return settings;
}

export interface UseHealthSettingsResult {
  /** Current valid answers — from storage, or from memory when storage failed. */
  settings: TheraTracHealthSettings;
  /** True when storage is unavailable: answers last only until the page is closed (FR-006). */
  storageFailed: boolean;
  /** Record one answer; invalid values are never stored. */
  setAnswer: <K extends keyof TheraTracHealthSettings>(
    field: K,
    value: NonNullable<TheraTracHealthSettings[K]>
  ) => void;
  /** Remove one answer (field becomes absent). */
  clearAnswer: (field: keyof TheraTracHealthSettings) => void;
  /** Remove the whole key; the UI must obtain in-page confirmation first (FR-007). */
  deleteAll: () => void;
}

export function useHealthSettings(): UseHealthSettingsResult {
  const [state, setState] = useState<HealthState>(() => ({
    settings: sanitize(safeGet(HEALTH_STORAGE_KEY)),
    storageFailed: false,
  }));

  const setAnswer = useCallback(
    <K extends keyof TheraTracHealthSettings>(
      field: K,
      value: NonNullable<TheraTracHealthSettings[K]>
    ): void => {
      if (!isValidValue(field, value)) {
        return;
      }
      const next: TheraTracHealthSettings = { ...state.settings };
      Object.assign(next, { [field]: value });
      const saved = safeSet(HEALTH_STORAGE_KEY, JSON.stringify(next));
      setState({ settings: next, storageFailed: state.storageFailed || !saved });
    },
    [state]
  );

  const clearAnswer = useCallback(
    (field: keyof TheraTracHealthSettings): void => {
      const next: TheraTracHealthSettings = { ...state.settings };
      delete next[field];
      const saved = safeSet(HEALTH_STORAGE_KEY, JSON.stringify(next));
      setState({ settings: next, storageFailed: state.storageFailed || !saved });
    },
    [state]
  );

  const deleteAll = useCallback((): void => {
    const removed = safeRemove(HEALTH_STORAGE_KEY);
    setState({ settings: {}, storageFailed: state.storageFailed || !removed });
  }, [state]);

  return {
    settings: state.settings,
    storageFailed: state.storageFailed,
    setAnswer,
    clearAnswer,
    deleteAll,
  };
}