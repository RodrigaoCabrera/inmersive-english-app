import { describe, expect, it, vi } from 'vitest';
import {
  SpeechRecognitionAdapter,
  type RecognitionEventLike,
  type SpeechRecognitionLike,
} from '../../src/audio/SpeechRecognitionAdapter';
import { TtsAdapter } from '../../src/audio/TtsAdapter';

function fakeUtterance(text: string): SpeechSynthesisUtterance {
  return { text, lang: '', rate: 1 } as SpeechSynthesisUtterance;
}

describe('TtsAdapter', () => {
  it('speaks English with a learner-friendly rate, cancelling prior speech', () => {
    const spoken: SpeechSynthesisUtterance[] = [];
    const synth = { cancel: vi.fn(), speak: (u: SpeechSynthesisUtterance) => spoken.push(u) };
    const tts = new TtsAdapter(synth, fakeUtterance);

    tts.speak('coffee');

    expect(tts.isSupported).toBe(true);
    expect(synth.cancel).toHaveBeenCalledOnce();
    expect(spoken[0]?.text).toBe('coffee');
    expect(spoken[0]?.lang).toBe('en-US');
    expect(spoken[0]?.rate).toBeLessThan(1);
  });

  it('is a safe no-op when synthesis is unavailable', () => {
    const tts = new TtsAdapter(null, fakeUtterance);
    expect(tts.isSupported).toBe(false);
    expect(() => tts.speak('coffee')).not.toThrow();
  });
});

class FakeRecognition implements SpeechRecognitionLike {
  static behavior: 'result' | 'error' | 'silence' = 'result';
  lang = '';
  interimResults = true;
  maxAlternatives = 0;
  onresult: ((event: RecognitionEventLike) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;

  start(): void {
    queueMicrotask(() => {
      if (FakeRecognition.behavior === 'result') {
        this.onresult?.({
          results: [[{ transcript: 'i would like a coffee', confidence: 0.92 }]],
        });
      } else if (FakeRecognition.behavior === 'error') {
        this.onerror?.({ error: 'not-allowed' });
      }
      this.onend?.();
    });
  }
}

describe('SpeechRecognitionAdapter', () => {
  it('resolves with the best transcript', async () => {
    FakeRecognition.behavior = 'result';
    const adapter = new SpeechRecognitionAdapter(FakeRecognition);

    await expect(adapter.listen()).resolves.toEqual({
      transcript: 'i would like a coffee',
      confidence: 0.92,
    });
    expect(adapter.isSupported).toBe(true);
  });

  it('rejects on recognition errors', async () => {
    FakeRecognition.behavior = 'error';
    const adapter = new SpeechRecognitionAdapter(FakeRecognition);
    await expect(adapter.listen()).rejects.toThrow('not-allowed');
  });

  it('rejects when recognition ends without hearing anything', async () => {
    FakeRecognition.behavior = 'silence';
    const adapter = new SpeechRecognitionAdapter(FakeRecognition);
    await expect(adapter.listen()).rejects.toThrow('No speech detected');
  });

  it('reports unsupported environments without crashing', async () => {
    const adapter = new SpeechRecognitionAdapter(null);
    expect(adapter.isSupported).toBe(false);
    await expect(adapter.listen()).rejects.toThrow('not supported');
  });
});
