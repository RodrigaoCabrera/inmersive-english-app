/** The slice of window.speechSynthesis we use (injectable for tests). */
export interface SpeechSynthesisLike {
  cancel(): void;
  speak(utterance: SpeechSynthesisUtterance): void;
}

/**
 * Adapter over the Web Speech API synthesis: pronounces English content.
 * Degrades to a no-op (isSupported = false) where unavailable, so callers
 * can hide 🔊 affordances without feature-detecting themselves.
 */
export class TtsAdapter {
  constructor(
    private readonly synth: SpeechSynthesisLike | null = detectSynthesis(),
    private readonly createUtterance: (
      text: string,
    ) => SpeechSynthesisUtterance = (text) =>
      new SpeechSynthesisUtterance(text),
  ) {}

  get isSupported(): boolean {
    return this.synth !== null;
  }

  /** Speaks `text`, cancelling anything currently being spoken. */
  speak(text: string, lang = 'en-US'): void {
    if (!this.synth) {
      return;
    }
    this.synth.cancel();
    const utterance = this.createUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.95; // slightly slow: learner-friendly
    this.synth.speak(utterance);
  }
}

function detectSynthesis(): SpeechSynthesisLike | null {
  return typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
}
