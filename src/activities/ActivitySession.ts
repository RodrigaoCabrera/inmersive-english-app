import { xpForGrade } from '../config/balance';
import type { EventBus } from '../core/EventBus';
import type { GameEvents } from '../core/events';
import { addXp, recordActivity } from '../learning/progression';
import type {
  SchedulingStrategy,
  SrsState,
} from '../learning/srs/SchedulingStrategy';
import type {
  ProgressRepository,
  SrsRepository,
} from '../persistence/repositories';
import type { EvaluationResult } from './evaluation/EvaluationStrategy';
import type { MinigameSummary } from './Minigame';

export interface ActivitySessionDeps {
  readonly scheduler: SchedulingStrategy;
  readonly srs: SrsRepository;
  readonly progress: ProgressRepository;
  readonly bus: EventBus<GameEvents>;
  readonly now: () => number;
}

/**
 * Bridges gameplay and the learning domain: every submitted answer updates
 * the item's SM-2 state (persisted immediately) and accumulates XP;
 * finishing persists progress/streak and emits activity:completed.
 */
export class ActivitySession {
  private states: Map<string, SrsState> | null = null;
  private xpEarned = 0;
  private correct = 0;
  private total = 0;

  constructor(private readonly deps: ActivitySessionDeps) {}

  async submit(itemId: string, result: EvaluationResult): Promise<void> {
    const states = await this.ensureStates();
    const nowMs = this.deps.now();
    const previous =
      states.get(itemId) ?? this.deps.scheduler.initialState(nowMs);
    const next = this.deps.scheduler.review(previous, result.grade, nowMs);

    states.set(itemId, next);
    await this.deps.srs.save(itemId, next);

    this.total += 1;
    if (result.isCorrect) {
      this.correct += 1;
    }
    this.xpEarned += xpForGrade(result.grade);
    this.deps.bus.emit('item:reviewed', { itemId, grade: result.grade });
  }

  /** Persists XP/streak and reports the summary. Call exactly once. */
  async finish(activityId: string): Promise<MinigameSummary> {
    const progress = await this.deps.progress.load();
    const updated = {
      ...addXp(progress, this.xpEarned),
      streak: recordActivity(progress.streak, this.deps.now()),
    };
    await this.deps.progress.save(updated);

    this.deps.bus.emit('activity:completed', {
      activityId,
      xpEarned: this.xpEarned,
    });
    return {
      activityId,
      total: this.total,
      correct: this.correct,
      xpEarned: this.xpEarned,
    };
  }

  private async ensureStates(): Promise<Map<string, SrsState>> {
    this.states ??= new Map(await this.deps.srs.loadAll());
    return this.states;
  }
}
