import { ChoiceEvaluation } from '../evaluation/ChoiceEvaluation';
import type { EvaluationResult } from '../evaluation/EvaluationStrategy';
import type { ChoiceExercise, ChoiceOption } from '../exercises';

export interface RunnerConfig {
  /** Forward speed of the car (m/s, toward -Z). */
  readonly speed: number;
  /** Lateral steering speed (m/s). */
  readonly steerSpeed: number;
  /** X of the three lanes: [left, middle, right]. */
  readonly laneXs: readonly [number, number, number];
  /** Z of the first wave's nearest gate. */
  readonly firstWaveZ: number;
  /** Distance between consecutive waves. */
  readonly waveSpacing: number;
  /** Staircase offset: right gate closest, middle further, left furthest. */
  readonly stagger: number;
  /** Distance after the last gate to the finish line. */
  readonly finishMargin: number;
}

// Tuned for reading time: ~6s between waves so the player can read the
// prompt, scan the three objects and steer without rushing.
export const DEFAULT_RUNNER_CONFIG: RunnerConfig = {
  speed: 6,
  steerSpeed: 7,
  laneXs: [-3, 0, 3],
  firstWaveZ: -30,
  waveSpacing: 36,
  stagger: 3,
  finishMargin: 12,
};

/** One drive-through object in the world. */
export interface RunnerGate {
  readonly waveIndex: number;
  readonly option: ChoiceOption;
  readonly laneIndex: 0 | 1 | 2;
  readonly x: number;
  readonly z: number;
}

export interface WaveOutcome {
  readonly exercise: ChoiceExercise;
  readonly chosenOptionId: string;
  readonly evaluation: EvaluationResult;
}

/**
 * Pure runner mechanics, no rendering: the car auto-advances toward -Z,
 * the player steers across three lanes, and each wave presents its
 * exercise options as gates laid out as a staircase (right lane nearest,
 * middle further, left furthest — per game design). Crossing a gate while
 * in its lane answers the wave's exercise. Fully deterministic and
 * testable frame by frame.
 */
export class RunnerLogic {
  private readonly evaluation = new ChoiceEvaluation();
  private readonly outcomes: WaveOutcome[] = [];
  private readonly resolvedWaves = new Set<number>();
  private onOutcomeCallback: ((outcome: WaveOutcome) => void) | null = null;
  private onFinishedCallback:
    | ((outcomes: readonly WaveOutcome[]) => void)
    | null = null;

  readonly gates: readonly RunnerGate[];
  readonly finishZ: number;
  /** Deepest gate Z per wave; passing it forces resolution (see update). */
  private readonly waveDeepestZ: readonly number[];
  private x = 0;
  private z = 0;
  private done = false;

  constructor(
    private readonly exercises: readonly ChoiceExercise[],
    private readonly config: RunnerConfig = DEFAULT_RUNNER_CONFIG,
  ) {
    this.gates = exercises.flatMap((exercise, waveIndex) =>
      buildWaveGates(exercise, waveIndex, config),
    );
    this.waveDeepestZ = exercises.map((_, waveIndex) =>
      Math.min(
        ...this.gates
          .filter((gate) => gate.waveIndex === waveIndex)
          .map((gate) => gate.z),
      ),
    );
    const lastGateZ = Math.min(...this.gates.map((gate) => gate.z), 0);
    this.finishZ = lastGateZ - config.finishMargin;
  }

  get carX(): number {
    return this.x;
  }

  get carZ(): number {
    return this.z;
  }

  get finished(): boolean {
    return this.done;
  }

  get results(): readonly WaveOutcome[] {
    return this.outcomes;
  }

  /** Exercise of the first unresolved wave (HUD prompt), if any. */
  get currentExercise(): ChoiceExercise | null {
    for (let i = 0; i < this.exercises.length; i++) {
      if (!this.resolvedWaves.has(i)) {
        return this.exercises[i] ?? null;
      }
    }
    return null;
  }

  onOutcome(callback: (outcome: WaveOutcome) => void): void {
    this.onOutcomeCallback = callback;
  }

  onFinished(callback: (outcomes: readonly WaveOutcome[]) => void): void {
    this.onFinishedCallback = callback;
  }

  /** Advances the simulation. `steer` is -1 (left), 0 or 1 (right). */
  update(deltaSeconds: number, steer: number): void {
    if (this.done) {
      return;
    }

    const [leftLane, , rightLane] = this.config.laneXs;
    this.x = clamp(
      this.x + steer * this.config.steerSpeed * deltaSeconds,
      leftLane,
      rightLane,
    );

    const previousZ = this.z;
    this.z -= this.config.speed * deltaSeconds;

    for (const gate of this.gates) {
      const crossed = previousZ > gate.z && this.z <= gate.z;
      if (
        crossed &&
        !this.resolvedWaves.has(gate.waveIndex) &&
        this.nearestLaneIndex() === gate.laneIndex
      ) {
        this.resolveWave(gate);
      }
    }

    // Failsafe: a car switching lanes mid-wave can cross all three gates
    // without matching any lane. Passing the deepest gate resolves the
    // wave with the nearest lane, so no wave is ever silently skipped.
    this.waveDeepestZ.forEach((deepestZ, waveIndex) => {
      if (this.resolvedWaves.has(waveIndex) || this.z > deepestZ) {
        return;
      }
      const lane = this.nearestLaneIndex();
      const gate = this.gates.find(
        (candidate) =>
          candidate.waveIndex === waveIndex && candidate.laneIndex === lane,
      );
      if (gate) {
        this.resolveWave(gate);
      }
    });

    if (this.z <= this.finishZ) {
      this.done = true;
      this.onFinishedCallback?.(this.outcomes);
    }
  }

  private resolveWave(gate: RunnerGate): void {
    const exercise = this.exercises[gate.waveIndex];
    if (!exercise) {
      return;
    }
    this.resolvedWaves.add(gate.waveIndex);
    const outcome: WaveOutcome = {
      exercise,
      chosenOptionId: gate.option.id,
      evaluation: this.evaluation.evaluate(
        { optionId: gate.option.id },
        {
          correctOptionId: exercise.correctOptionId,
          explanation: exercise.explanation,
        },
      ),
    };
    this.outcomes.push(outcome);
    this.onOutcomeCallback?.(outcome);
  }

  private nearestLaneIndex(): 0 | 1 | 2 {
    const distances = this.config.laneXs.map((laneX) =>
      Math.abs(this.x - laneX),
    );
    let nearest: 0 | 1 | 2 = 0;
    for (const index of [1, 2] as const) {
      if ((distances[index] ?? Infinity) < (distances[nearest] ?? Infinity)) {
        nearest = index;
      }
    }
    return nearest;
  }
}

/**
 * Staircase layout: lane 2 (right) at the wave base Z, lane 1 (middle)
 * one stagger deeper, lane 0 (left) two staggers deeper.
 */
function buildWaveGates(
  exercise: ChoiceExercise,
  waveIndex: number,
  config: RunnerConfig,
): RunnerGate[] {
  const baseZ = config.firstWaveZ - waveIndex * config.waveSpacing;
  return exercise.options.slice(0, 3).map((option, optionIndex) => {
    const laneIndex = optionIndex as 0 | 1 | 2;
    return {
      waveIndex,
      option,
      laneIndex,
      x: config.laneXs[laneIndex],
      z: baseZ - (2 - laneIndex) * config.stagger,
    };
  });
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
