import { el } from '../../../ui/kit/components';
import { ensureTheme } from '../../../ui/kit/theme';

/**
 * Runner HUD: `WORD = [?]` at the top. The slot stays hidden while the
 * player decides; when the wave resolves it reveals the correct object's
 * image framed green (answered right) or red (answered wrong).
 */
export class RunnerHud {
  readonly root: HTMLDivElement;
  private readonly word: HTMLElement;
  private readonly slot: HTMLElement;
  private readonly caption: HTMLElement;
  private readonly score: HTMLElement;
  private readonly message: HTMLElement;

  constructor() {
    ensureTheme();
    this.root = document.createElement('div');
    this.root.id = 'runner-hud';
    this.root.className = 'ie-runner';

    const board = el('div', 'ie-runner-board');
    this.word = el('div', 'ie-runner-word');
    const equals = el('div', 'ie-runner-eq', '=');
    this.slot = el('div', 'ie-runner-slot');
    this.caption = el('div', 'ie-runner-caption');

    const column = el('div');
    column.style.cssText =
      'display:flex;flex-direction:column;align-items:center;gap:0.25rem';
    column.append(this.slot, this.caption);
    board.append(this.word, equals, column);

    this.score = el('div', 'ie-chip');
    this.message = el('div', 'ie-chip');

    this.root.append(board, this.score, this.message);
    this.conceal();
  }

  /** New wave: show its word and hide the object slot again. */
  setPrompt(word: string): void {
    this.word.textContent = word.toUpperCase();
  }

  conceal(): void {
    this.slot.replaceChildren();
    this.slot.className = 'ie-runner-slot';
    this.slot.textContent = '?';
    this.slot.style.fontSize = '';
    this.caption.className = 'ie-runner-caption';
    this.caption.textContent = '';
  }

  /** Wave resolved: reveal the correct object, framed by the result. */
  reveal(imageUrl: string | null, label: string, isCorrect: boolean): void {
    const state = isCorrect ? 'is-good' : 'is-bad';
    this.slot.className = `ie-runner-slot ${state}`;
    if (imageUrl) {
      const img = document.createElement('img');
      img.src = imageUrl;
      img.alt = label;
      img.style.cssText = 'width:100%;height:100%;object-fit:contain';
      this.slot.replaceChildren(img);
    } else {
      this.slot.textContent = label;
      this.slot.style.fontSize = '1rem';
    }
    this.caption.className = `ie-runner-caption ${state}`;
    this.caption.textContent = label;
  }

  setScore(text: string): void {
    this.score.textContent = text;
  }

  showMessage(text: string): void {
    this.message.textContent = text;
  }

  remove(): void {
    this.root.remove();
  }
}
