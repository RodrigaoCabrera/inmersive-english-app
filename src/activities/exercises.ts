/** One selectable answer in a choice exercise (an object in the runner). */
export interface ChoiceOption {
  readonly id: string;
  /** Meaning shown/embodied by the option (translation or 3D model). */
  readonly label: string;
  readonly assetUrl?: string;
  /** Display size in meters when shown as a 3D object. */
  readonly assetSize?: number;
}

/**
 * Pedagogical exercise, independent from how a minigame presents it:
 * the runner shows options as drive-through objects, a dialog could show
 * them as buttons — same exercise.
 */
export interface ChoiceExercise {
  readonly kind: 'choice';
  /** LearningItem this exercise trains (feeds the SRS scheduler). */
  readonly itemId: string;
  /** English prompt shown to the player (e.g. "Car"). */
  readonly prompt: string;
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
  /** Feedback shown on mistakes. */
  readonly explanation: string;
}
