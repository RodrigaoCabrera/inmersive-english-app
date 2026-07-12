import type { CefrLevel } from '../learning/items';

/** Why the player is studying; drives copy and future recommendations. */
export type StudyGoal = 'travel' | 'work' | 'exams' | 'conversation';

export const STUDY_GOALS: readonly StudyGoal[] = [
  'travel',
  'work',
  'exams',
  'conversation',
];

/** User-facing app settings. UI language is a BCP-47-ish code ('es', 'en'...). */
export interface PlayerSettings {
  readonly language: string;
  readonly soundEnabled: boolean;
  /** Whether the player has already seen the first-time tutorial. */
  readonly hasSeenTutorial: boolean;
  // --- player profile (captured by the onboarding wizard) ---------------
  readonly playerName: string;
  /** Avatar id from src/config/avatars.ts. */
  readonly avatarId: string;
  readonly startLevel: CefrLevel;
  readonly goal: StudyGoal;
  /** Recommended-calendar pace (no streaks: guidance, not punishment). */
  readonly paceDaysPerWeek: number;
  readonly paceMinutesPerSession: number;
  readonly hasCompletedOnboarding: boolean;
}

export const DEFAULT_SETTINGS: PlayerSettings = {
  language: 'es',
  soundEnabled: true,
  hasSeenTutorial: false,
  playerName: '',
  avatarId: 'male-a',
  startLevel: 'A1',
  goal: 'conversation',
  paceDaysPerWeek: 3,
  paceMinutesPerSession: 15,
  hasCompletedOnboarding: false,
};
