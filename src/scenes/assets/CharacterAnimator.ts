import { AnimationMixer, type AnimationAction, type Object3D } from 'three';

/**
 * Plays the animation clips shipped inside a character model (Kenney
 * characters include idle/walk/sprint/...), crossfading between them.
 */
export class CharacterAnimator {
  private readonly mixer: AnimationMixer;
  private readonly actions = new Map<string, AnimationAction>();
  private current: AnimationAction | null = null;

  constructor(model: Object3D) {
    this.mixer = new AnimationMixer(model);
    for (const clip of model.animations) {
      this.actions.set(clip.name, this.mixer.clipAction(clip));
    }
  }

  get hasClips(): boolean {
    return this.actions.size > 0;
  }

  play(name: string, fadeSeconds = 0.2): void {
    const next = this.actions.get(name);
    if (!next || next === this.current) {
      return;
    }
    next.reset().play();
    if (this.current) {
      this.current.crossFadeTo(next, fadeSeconds, false);
    }
    this.current = next;
  }

  update(deltaSeconds: number): void {
    this.mixer.update(deltaSeconds);
  }
}
