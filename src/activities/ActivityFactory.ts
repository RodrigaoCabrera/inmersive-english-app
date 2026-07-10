import type { ActivitySession } from './ActivitySession';
import type { ChoiceExercise } from './exercises';
import type { Minigame } from './Minigame';
import type { Scenario } from './situational/Scenario';

/** Everything a minigame needs to be constructed. */
export interface MinigameRequest {
  readonly activityId: string;
  readonly exercises: readonly ChoiceExercise[];
  readonly session: ActivitySession;
  readonly aspectRatio: number;
  /** Present only for situational minigames (role-play scenarios). */
  readonly scenario?: Scenario;
}

export type MinigameCreator = (request: MinigameRequest) => Minigame;

/**
 * Factory pattern with registration: scenes register how to build each
 * minigame kind; game logic asks for a kind without knowing the concrete
 * scene class (keeps activities/ free of Three.js imports).
 */
export class ActivityFactory {
  private readonly creators = new Map<string, MinigameCreator>();

  register(kind: string, creator: MinigameCreator): void {
    this.creators.set(kind, creator);
  }

  create(kind: string, request: MinigameRequest): Minigame {
    const creator = this.creators.get(kind);
    if (!creator) {
      throw new Error(`No minigame registered for kind "${kind}"`);
    }
    return creator(request);
  }
}
