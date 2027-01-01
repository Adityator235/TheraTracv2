/**
 * TheraTrac data schema — Constitution Article 4.
 *
 * These shapes are permanent. They may only be extended, never modified or
 * narrowed, and only through a constitution amendment.
 */

/** Core therapy session record. */
export interface TheraTracSession {
  id: string;
  anonymousToken: string;
  exerciseType: 'hand_open_close' | 'hand_pinch' | 'face_symmetry' | 'bilateral_comparison';
  startTimestamp: number;
  endTimestamp: number;
  repetitionCount: number;
  precisionScore: number;
  symmetryScore: number | null;
  calibrationBaseline: number;
  fatigueTriggered: boolean;
  repTimestamps: number[];
}

/** Personal calibration record. */
export interface TheraTracCalibration {
  exerciseType: string;
  measuredAt: number;
  maximumRange: number;
  handedness: 'left' | 'right' | 'bilateral' | null;
}

/** User preferences record. */
export interface TheraTracPreferences {
  highContrastMode: boolean;
  audioEnabled: boolean;
  audioVolume: number;
  spokenAnnouncementsEnabled: boolean;
  repAnnouncementInterval: number;
}

/** The only data structure permitted to cross the network boundary. */
export interface SessionPayload {
  anonymousToken: string;
  exerciseType: string;
  repetitionCount: number;
  precisionScore: number;
}

/** Age band for health settings (Amendment 001). */
export type AgeBand = 'under_18' | '18_44' | '45_64' | '65_74' | '75_plus';

/**
 * Optional on-device health settings (Amendment 001).
 * Never leaves the device: never in SessionPayload, any network call, a log, or an export.
 */
export interface TheraTracHealthSettings {
  ageBand?: AgeBand;
  affectedSide?: 'left' | 'right' | 'bilateral'; // absent means unsure
  handStiffnessOrPain?: boolean;
  recentHandOrFaceSurgery?: boolean;
  seizuresOrLightSensitivity?: boolean;
  tremor?: boolean;
}