import type { CurriculumNode } from './curriculum';
import type { LearningItem } from './items';
import type { SrsState } from './srs/SchedulingStrategy';

export interface SessionLimits {
  readonly maxReview: number;
  readonly maxNew: number;
}

export interface SessionPlan {
  /** Items already seen whose review is due, most overdue first. */
  readonly review: readonly LearningItem[];
  /** Never-seen items, in curriculum order (comprehensible input: i+1). */
  readonly fresh: readonly LearningItem[];
}

/**
 * Plans a study session over a curriculum subtree (e.g. one zone):
 * due reviews always come before new content.
 */
export class SessionPlanner {
  constructor(private readonly curriculum: CurriculumNode) {}

  plan(
    states: ReadonlyMap<string, SrsState>,
    nowMs: number,
    limits: SessionLimits,
  ): SessionPlan {
    const items = this.curriculum.collectItems();

    const due = items
      .map((item) => ({ item, state: states.get(item.id) }))
      .filter(
        (entry): entry is { item: LearningItem; state: SrsState } =>
          entry.state !== undefined && entry.state.dueAtMs <= nowMs,
      )
      .sort((a, b) => a.state.dueAtMs - b.state.dueAtMs)
      .map((entry) => entry.item)
      .slice(0, limits.maxReview);

    const fresh = items
      .filter((item) => !states.has(item.id))
      .slice(0, limits.maxNew);

    return { review: due, fresh };
  }
}
