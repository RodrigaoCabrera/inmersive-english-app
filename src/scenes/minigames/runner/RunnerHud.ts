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
    this.root = document.createElement('div');
    this.root.id = 'runner-hud';
    this.root.style.cssText =
      'position:fixed;top:1.6rem;left:50%;transform:translateX(-50%);' +
      'display:flex;flex-direction:column;align-items:center;gap:0.5rem;' +
      'color:#fff;font-family:system-ui,sans-serif;pointer-events:none;z-index:10';

    const row = document.createElement('div');
    row.style.cssText =
      'display:flex;align-items:center;gap:0.9rem;padding:0.6rem 1.2rem;' +
      'background:rgb(10 14 24 / 72%);border:1px solid rgb(159 182 212 / 30%);' +
      'border-radius:16px;backdrop-filter:blur(4px)';

    this.word = document.createElement('div');
    this.word.style.cssText =
      'font-size:1.9rem;font-weight:800;letter-spacing:0.04em;' +
      'text-shadow:0 2px 6px rgb(0 0 0 / 80%)';

    const equals = document.createElement('div');
    equals.textContent = '=';
    equals.style.cssText = 'font-size:1.7rem;font-weight:700;opacity:0.7';

    this.slot = document.createElement('div');
    this.slot.style.cssText =
      'width:84px;height:84px;border-radius:14px;display:flex;align-items:center;' +
      'justify-content:center;font-size:2.2rem;font-weight:800;' +
      'border:2px dashed rgb(159 182 212 / 60%);background:rgb(255 255 255 / 6%);' +
      'transition:border-color 0.2s ease, box-shadow 0.2s ease';

    const column = document.createElement('div');
    column.style.cssText =
      'display:flex;flex-direction:column;align-items:center;gap:0.25rem';
    this.caption = document.createElement('div');
    this.caption.style.cssText =
      'font-size:0.95rem;font-weight:700;min-height:1.2em;' +
      'text-shadow:0 1px 4px rgb(0 0 0 / 80%)';
    column.append(this.slot, this.caption);

    row.append(this.word, equals, column);

    this.score = document.createElement('div');
    this.score.style.cssText =
      'font-size:1.05rem;font-weight:700;text-shadow:0 1px 4px rgb(0 0 0 / 80%)';

    this.message = document.createElement('div');
    this.message.style.cssText =
      'font-size:1.15rem;font-weight:700;min-height:1.3em;color:#ffd9a3;' +
      'text-shadow:0 1px 4px rgb(0 0 0 / 80%)';

    this.root.append(row, this.score, this.message);
    this.conceal();
  }

  /** New wave: show its word and hide the object slot again. */
  setPrompt(word: string): void {
    this.word.textContent = word.toUpperCase();
  }

  conceal(): void {
    this.slot.replaceChildren();
    this.slot.textContent = '?';
    this.slot.style.borderColor = 'rgb(159 182 212 / 60%)';
    this.slot.style.borderStyle = 'dashed';
    this.slot.style.boxShadow = 'none';
    this.caption.textContent = '';
  }

  /** Wave resolved: reveal the correct object, framed by the result. */
  reveal(imageUrl: string | null, label: string, isCorrect: boolean): void {
    const color = isCorrect ? '#35c46a' : '#d6453d';
    this.slot.style.borderColor = color;
    this.slot.style.borderStyle = 'solid';
    this.slot.style.boxShadow = `0 0 18px ${color}`;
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
    this.caption.textContent = label;
    this.caption.style.color = color;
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
