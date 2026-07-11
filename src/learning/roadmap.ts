import type { CurriculumNode } from './curriculum';
import type { SrsState } from './srs/SchedulingStrategy';

export type UnitStatus = 'notStarted' | 'inProgress' | 'mastered';

/** Per-unit study snapshot: enough to drive the roadmap and the calendar. */
export interface UnitSummary {
  readonly id: string;
  readonly title: string;
  readonly status: UnitStatus;
  readonly done: number;
  readonly total: number;
  /** Items in this unit whose SM-2 review is due now. */
  readonly dueNow: number;
}

/**
 * Studied-at-least-once is the same "mastery" signal used elsewhere
 * (isLevelComplete): a unit is mastered once every item in it has an SRS
 * state, in progress once some do, and untouched otherwise.
 */
export function summarizeUnit(
  unit: CurriculumNode,
  states: ReadonlyMap<string, SrsState>,
  nowMs: number,
): UnitSummary {
  const items = unit.collectItems();
  let done = 0;
  let dueNow = 0;
  for (const item of items) {
    const state = states.get(item.id);
    if (state) {
      done += 1;
      if (state.dueAtMs <= nowMs) {
        dueNow += 1;
      }
    }
  }
  const status: UnitStatus =
    done === 0 ? 'notStarted' : done === items.length ? 'mastered' : 'inProgress';
  return { id: unit.id, title: unit.title, status, done, total: items.length, dueNow };
}
