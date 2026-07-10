import { describe, expect, it } from 'vitest';
import type { ChoiceExercise } from '../../src/activities/exercises';
import {
  DEFAULT_RUNNER_CONFIG,
  RunnerLogic,
} from '../../src/activities/runner/RunnerLogic';

/** Options laid out on lanes: index 0 → left, 1 → middle, 2 → right. */
function exercise(
  itemId: string,
  correctLane: 0 | 1 | 2,
  waveOptions = ['left-opt', 'mid-opt', 'right-opt'],
): ChoiceExercise {
  return {
    kind: 'choice',
    itemId,
    prompt: itemId,
    options: waveOptions.map((id) => ({ id: `${itemId}:${id}`, label: id })),
    correctOptionId: `${itemId}:${waveOptions[correctLane]}`,
    explanation: `explanation for ${itemId}`,
  };
}

/** Steps the simulation with a fixed steer until a condition or timeout. */
function run(
  logic: RunnerLogic,
  steer: number,
  seconds: number,
  step = 1 / 60,
): void {
  for (let t = 0; t < seconds; t += step) {
    logic.update(step, steer);
  }
}

describe('RunnerLogic gate layout', () => {
  it('lays out each wave as a staircase: right nearest, left furthest', () => {
    const logic = new RunnerLogic([exercise('w1', 1)]);
    const [left, middle, right] = [...logic.gates].sort(
      (a, b) => a.laneIndex - b.laneIndex,
    );

    expect(right!.z).toBeGreaterThan(middle!.z);
    expect(middle!.z).toBeGreaterThan(left!.z);
    expect(right!.x).toBe(3);
    expect(left!.x).toBe(-3);
  });

  it('spaces waves along the track and puts the finish after the last gate', () => {
    const logic = new RunnerLogic([exercise('w1', 1), exercise('w2', 1)]);
    const lastGateZ = Math.min(...logic.gates.map((gate) => gate.z));
    expect(logic.finishZ).toBe(lastGateZ - DEFAULT_RUNNER_CONFIG.finishMargin);
  });
});

describe('RunnerLogic driving and answering', () => {
  it('answers correctly by driving straight through the correct middle gate', () => {
    const logic = new RunnerLogic([exercise('w1', 1)]);
    const outcomes: string[] = [];
    logic.onOutcome((outcome) =>
      outcomes.push(`${outcome.chosenOptionId}:${outcome.evaluation.isCorrect}`),
    );

    run(logic, 0, 10);

    expect(outcomes).toEqual(['w1:mid-opt:true']);
  });

  it('answers wrong when steering into an incorrect lane', () => {
    // Correct option is on the middle lane; we steer hard right.
    const logic = new RunnerLogic([exercise('w1', 1)]);

    run(logic, 1, 10);

    expect(logic.results).toHaveLength(1);
    expect(logic.results[0]!.chosenOptionId).toBe('w1:right-opt');
    expect(logic.results[0]!.evaluation.isCorrect).toBe(false);
    expect(logic.results[0]!.evaluation.feedback).toBe('explanation for w1');
  });

  it('resolves each wave exactly once and reaches the finish', () => {
    const logic = new RunnerLogic([
      exercise('w1', 1),
      exercise('w2', 1),
      exercise('w3', 1),
    ]);
    let finishedWith: number | null = null;
    logic.onFinished((outcomes) => {
      finishedWith = outcomes.length;
    });

    run(logic, 0, 30);

    expect(logic.finished).toBe(true);
    expect(finishedWith).toBe(3);
    expect(logic.results.map((r) => r.exercise.itemId)).toEqual([
      'w1',
      'w2',
      'w3',
    ]);
  });

  it('resolves every wave of a full 10-exercise game driving straight', () => {
    const exercises = Array.from({ length: 10 }, (_, i) =>
      exercise(`w${i + 1}`, 1),
    );
    const logic = new RunnerLogic(exercises);

    run(logic, 0, 120);

    expect(logic.finished).toBe(true);
    expect(logic.results).toHaveLength(10);
  });

  it('still resolves a wave when the car is between lanes at every gate', () => {
    // Slow steering keeps the car around x≈1.5-2 (between middle and
    // right) while crossing all three staggered gates.
    const logic = new RunnerLogic([exercise('w1', 1)], {
      ...DEFAULT_RUNNER_CONFIG,
      steerSpeed: 0.6,
    });

    run(logic, 1, 10);

    expect(logic.results).toHaveLength(1);
    // The failsafe picked the nearest lane at the moment the wave ended.
    expect(logic.results[0]!.chosenOptionId).toBe('w1:right-opt');
  });

  it('exposes the current exercise for the HUD and clears it at the end', () => {
    const logic = new RunnerLogic([exercise('w1', 1), exercise('w2', 1)]);
    expect(logic.currentExercise?.itemId).toBe('w1');

    run(logic, 0, 30);

    expect(logic.currentExercise).toBeNull();
  });

  it('clamps steering to the outer lanes', () => {
    const logic = new RunnerLogic([exercise('w1', 1)]);
    run(logic, 1, 3);
    expect(logic.carX).toBe(3);
    run(logic, -1, 6);
    expect(logic.carX).toBe(-3);
  });

  it('ignores updates after finishing', () => {
    const logic = new RunnerLogic([exercise('w1', 1)]);
    run(logic, 0, 30);
    const z = logic.carZ;
    logic.update(1, 0);
    expect(logic.carZ).toBe(z);
  });
});
