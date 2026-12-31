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