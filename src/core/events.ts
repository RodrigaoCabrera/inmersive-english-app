import type { CefrLevel } from '../learning/items';
import type { ReviewGrade } from '../learning/srs/SchedulingStrategy';
import type { GameStateName } from './states/GameStateMachine';

/**
 * Central catalog of game events and their payloads. Adding an event here
 * makes it type-safe across every emitter and listener.
 * Declared as a type alias (not interface) so it satisfies the
 * Record<string, unknown> constraint of EventBus.
 */
export type GameEvents = {
  /** Player triggered an interactive NPC/object in the world. */
  'activity:requested': { readonly sourceId: string };
  /** An activity (minigame/situational) finished. */
  'activity:completed': {
    readonly activityId: string;
    readonly xpEarned: number;
  };
  /** One item was answered and graded (feeds the SRS scheduler). */
  'item:reviewed': { readonly itemId: string; readonly grade: ReviewGrade };
  /** A CEFR zone became available. */
  'zone:unlocked': { readonly level: CefrLevel };
  /** Top-level game state machine moved between modes. */
  'state:changed': { readonly from: GameStateName; readonly to: GameStateName };
};
