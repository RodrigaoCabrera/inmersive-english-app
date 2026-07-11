/** User-facing app settings. UI language is a BCP-47-ish code ('es', 'en'...). */
export interface PlayerSettings {
  readonly language: string;
  readonly soundEnabled: boolean;
  /** Whether the player has already seen the first-time tutorial. */
  readonly hasSeenTutorial: boolean;
}

export const DEFAULT_SETTINGS: PlayerSettings = {
  language: 'es',
  soundEnabled: true,
  hasSeenTutorial: false,
};
