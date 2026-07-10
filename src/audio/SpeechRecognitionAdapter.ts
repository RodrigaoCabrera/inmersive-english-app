export interface RecognitionResult {
  readonly transcript: string;
  readonly confidence: number;
}

/** Minimal structural type of the (webkit)SpeechRecognition instances. */
export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: RecognitionEventLike) => void) | null;
  onerror: ((event: { readonly error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
}

export interface RecognitionEventLike {
  readonly results: ArrayLike<
    ArrayLike<{ readonly transcript: string; readonly confidence: number }>
  >;
}

export type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

/**
 * Adapter over the Web Speech API recognition (Chrome/Edge only). One-shot:
 * listen() resolves with the best transcript or rejects (unsupported,
 * recognition error, or silence). Callers must check isSupported to decide
 * whether to offer speaking exercises at all.
 */
export class SpeechRecognitionAdapter {
  constructor(
    private readonly Recognition: SpeechRecognitionCtor | null = detectSpeechRecognition(),
  ) {}

  get isSupported(): boolean {
    return this.Recognition !== null;
  }

  listen(lang = 'en-US'): Promise<RecognitionResult> {
    return new Promise((resolve, reject) => {
      if (!this.Recognition) {
        reject(new Error('Speech recognition is not supported'));
        return;
      }
      const recognition = new this.Recognition();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      let settled = false;
      recognition.onresult = (event) => {
        settled = true;
        const best = event.results[0]?.[0];
        if (best) {
          resolve({ transcript: best.transcript, confidence: best.confidence });
        } else {
          reject(new Error('Speech recognition returned no alternatives'));
        }
      };
      recognition.onerror = (event) => {
        settled = true;
        reject(new Error(`Speech recognition error: ${event.error}`));
      };
      recognition.onend = () => {
        if (!settled) {
          reject(new Error('No speech detected'));
        }
      };
      recognition.start();
    });
  }
}

export function detectSpeechRecognition(): SpeechRecognitionCtor | null {
  const globals = globalThis as Record<string, unknown>;
  const ctor = globals['SpeechRecognition'] ?? globals['webkitSpeechRecognition'];
  return typeof ctor === 'function' ? (ctor as SpeechRecognitionCtor) : null;
}
