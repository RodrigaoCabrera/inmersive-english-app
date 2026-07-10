import { describe, expect, it, vi } from 'vitest';
import { ActivityFactory } from '../../src/activities/ActivityFactory';
import type { MinigameRequest } from '../../src/activities/ActivityFactory';
import type { Minigame } from '../../src/activities/Minigame';

const request = {
  activityId: 'vocabulary-runner',
  exercises: [],
  session: {},
  aspectRatio: 16 / 9,
} as unknown as MinigameRequest;

describe('ActivityFactory', () => {
  it('creates a minigame through its registered creator', () => {
    const factory = new ActivityFactory();
    const minigame = { activityId: 'vocabulary-runner' } as Minigame;
    const creator = vi.fn().mockReturnValue(minigame);
    factory.register('runner', creator);

    expect(factory.create('runner', request)).toBe(minigame);
    expect(creator).toHaveBeenCalledWith(request);
  });

  it('throws a clear error for unknown kinds', () => {
    const factory = new ActivityFactory();
    expect(() => factory.create('karaoke', request)).toThrow(
      'No minigame registered for kind "karaoke"',
    );
  });
});
