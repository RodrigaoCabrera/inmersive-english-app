import { Vector3, type PerspectiveCamera } from 'three';
import type { TranslationKey } from '../../ui/i18n/dictionaries';

/** One aerial waypoint of the first-visit zone tour. */
export interface TourStop {
  /** World position the camera looks at. */
  readonly focus: readonly [number, number, number];
  readonly titleKey: TranslationKey;
  readonly bodyKey: TranslationKey;
}

const AERIAL_OFFSET = new Vector3(0, 16, 10);
const FLY_SECONDS = 1.8;
const DWELL_SECONDS = 3.2;

/**
 * Cinematic first-visit flyover: the camera glides between aerial views
 * of each point of interest while the UI captions what the place is for.
 * Pure camera math — the caller owns the DOM captions via onStop.
 */
export class ZoneTour {
  private stopIndex = -1;
  private phase: 'fly' | 'dwell' = 'fly';
  private phaseElapsed = 0;
  private readonly from = new Vector3();
  private readonly to = new Vector3();
  private readonly look = new Vector3();
  private done = false;

  constructor(
    private readonly camera: PerspectiveCamera,
    private readonly stops: readonly TourStop[],
    private readonly onStop: (stop: TourStop, index: number) => void,
    private readonly onDone: () => void,
  ) {
    this.advance();
  }

  get finished(): boolean {
    return this.done;
  }

  skip(): void {
    if (!this.done) {
      this.done = true;
      this.onDone();
    }
  }

  update(deltaSeconds: number): void {
    if (this.done) {
      return;
    }
    this.phaseElapsed += deltaSeconds;

    if (this.phase === 'fly') {
      const t = Math.min(1, this.phaseElapsed / FLY_SECONDS);
      const eased = t * t * (3 - 2 * t); // smoothstep
      this.camera.position.lerpVectors(this.from, this.to, eased);
      this.camera.lookAt(this.look);
      if (t >= 1) {
        this.phase = 'dwell';
        this.phaseElapsed = 0;
      }
      return;
    }

    this.camera.lookAt(this.look);
    if (this.phaseElapsed >= DWELL_SECONDS) {
      this.advance();
    }
  }

  private advance(): void {
    this.stopIndex += 1;
    const stop = this.stops[this.stopIndex];
    if (!stop) {
      this.skip();
      return;
    }
    this.from.copy(this.camera.position);
    this.look.set(...stop.focus);
    this.to.copy(this.look).add(AERIAL_OFFSET);
    this.phase = 'fly';
    this.phaseElapsed = 0;
    this.onStop(stop, this.stopIndex);
  }
}
