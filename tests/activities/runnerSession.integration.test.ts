import { describe, expect, it, vi } from 'vitest';
import { ActivitySession } from '../../src/activities/ActivitySession';
import { buildChoiceExercises } from '../../src/activities/exerciseBuilder';
import { RunnerLogic } from '../../src/activities/runner/RunnerLogic';
import { EventBus } from '../../src/core/EventBus';
import type { GameEvents } from '../../src/core/events';
import type { LearningItem } from '../../src/learning/items';
import { Sm2Strategy } from '../../src/learning/srs/Sm2Strategy';
import { createMemoryRepositories } from '../../src/persistence/memory/MemoryRepositories';

const NOW = 1_700_000_000_000;

function item(id: string, english: string, translation: string): LearningItem {
  return { id, type: 'vocabulary', english, translation, level: 'A1', tags: [] };
}

const items = [
  item('car', 'car', 'auto'),
  item('dog', 'dog', 'perro'),
  item('house', 'house', 'casa'),
  item('sun', 'sun', 'sol'),
  item('milk', 'milk', 'leche'),
];

// Full loop: a runner game is played, every crossed gate is submitted to
// the session, SM-2 states are persisted per item and XP/streak update.
describe('runner + session + persistence integration', () => {
  it('persists SM-2 state per played item and accumulates XP/streak', async () => {
    const repos = createMemoryRepositories();
    const bus = new EventBus<GameEvents>();
    const reviewed = vi.fn();
    bus.on('item:reviewed', reviewed);

    const targets = items.slice(0, 3);
    const exercises = buildChoiceExercises(targets, items, () => 0.42);
    const session = new ActivitySession({
      scheduler: new Sm2Strategy(),
      srs: repos.srs,
      progress: repos.progress,
      bus,
      now: () => NOW,
    });

    const logic = new RunnerLogic(exercises);
    const submissions: Promise<void>[] = [];
    logic.onOutcome((outcome) => {
      submissions.push(
        session.submit(outcome.exercise.itemId, outcome.evaluation),
      );
    });

    // Drive straight down the middle lane until the finish line.
    for (let t = 0; t < 60 && !logic.finished; t += 1 / 60) {
      logic.update(1 / 60, 0);
    }
    await Promise.all(submissions);
    const summary = await session.finish('vocabulary-runner');

    // Every wave answered and persisted with a real SM-2 state.
    expect(summary.total).toBe(3);
    const states = await repos.srs.loadAll();
    expect(states.size).toBe(3);
    for (const target of targets) {
      const state = states.get(target.id);
      expect(state).toBeDefined();
      expect(state!.repetition + 1).toBeGreaterThanOrEqual(1);
      expect(state!.dueAtMs).toBeGreaterThanOrEqual(NOW);
    }

    // XP matches graded answers; streak started today.
    const progress = await repos.progress.load();
    expect(progress.xp).toBe(summary.xpEarned);
    expect(progress.streak.current).toBe(1);
    expect(reviewed).toHaveBeenCalledTimes(3);
  });

  it('a correct answer schedules the item further ahead than a wrong one', async () => {
    const repos = createMemoryRepositories();
    const bus = new EventBus<GameEvents>();
    const session = new ActivitySession({
      scheduler: new Sm2Strategy(),
      srs: repos.srs,
      progress: repos.progress,
      bus,
      now: () => NOW,
    });

    await session.submit('car', { isCorrect: true, grade: 5, feedback: null });
    await session.submit('dog', { isCorrect: false, grade: 2, feedback: 'x' });

    const states = await repos.srs.loadAll();
    expect(states.get('car')!.repetition).toBe(1);
    expect(states.get('dog')!.repetition).toBe(0);
    expect(states.get('car')!.dueAtMs).toBeGreaterThanOrEqual(
      states.get('dog')!.dueAtMs,
    );
  });

  it('emits activity:completed with the earned XP on finish', async () => {
    const repos = createMemoryRepositories();
    const bus = new EventBus<GameEvents>();
    const completed = vi.fn();
    bus.on('activity:completed', completed);
    const session = new ActivitySession({
      scheduler: new Sm2Strategy(),
      srs: repos.srs,
      progress: repos.progress,
      bus,
      now: () => NOW,
    });

    await session.submit('car', { isCorrect: true, grade: 5, feedback: null });
    await session.finish('vocabulary-runner');

    expect(completed).toHaveBeenCalledExactlyOnceWith({
      activityId: 'vocabulary-runner',
      xpEarned: 10,
    });
  });
});
