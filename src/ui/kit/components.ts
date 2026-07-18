/**
 * Small DOM builders on top of the theme stylesheet. Every overlay and
 * page composes these instead of writing inline cssText.
 */
import { icon, type IconName } from './icons';
import { ensureTheme } from './theme';

export function el(tag: string, className = '', text = ''): HTMLElement {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text) {
    node.textContent = text;
  }
  return node;
}

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonOptions {
  readonly variant?: ButtonVariant;
  readonly icon?: IconName;
  /** Places the icon after the label (e.g. forward arrows). */
  readonly iconAfter?: boolean;
}

export function button(
  label: string,
  onClick: () => void,
  options: ButtonOptions = {},
): HTMLButtonElement {
  const node = document.createElement('button');
  node.type = 'button';
  node.className = `ie-btn ie-btn-${options.variant ?? 'primary'}`;
  const graphic = options.icon ? icon(options.icon) : null;
  if (graphic && !options.iconAfter) {
    node.append(graphic);
  }
  node.append(document.createTextNode(label));
  if (graphic && options.iconAfter) {
    node.append(graphic);
  }
  node.addEventListener('click', onClick);
  return node;
}

/** Full-screen dimmed backdrop that centers its content. */
export function scrim(): HTMLElement {
  ensureTheme();
  return el('div', 'ie-scrim');
}

export function panel(): HTMLElement {
  return el('div', 'ie-panel');
}

/** Panel heading: tinted icon tile + display-face title. */
export function panelTitle(name: IconName, text: string): HTMLElement {
  const heading = el('h2', 'ie-panel-title');
  const tile = el('span', 'ie-panel-icon');
  tile.append(icon(name, 22));
  heading.append(tile, document.createTextNode(text));
  return heading;
}

/** Icon + text line used in lists (notebook stats, achievements…). */
export function row(
  name: IconName | null,
  text: string,
  { muted = false }: { readonly muted?: boolean } = {},
): HTMLElement {
  const node = el('div', muted ? 'ie-row ie-row-muted' : 'ie-row');
  if (name) {
    node.append(icon(name, 17));
  }
  node.append(document.createTextNode(text));
  return node;
}

export interface ProgressBar {
  readonly root: HTMLElement;
  set(ratio: number): void;
}

/** Rounded track + animated fill; `ratio` is clamped to [0, 1]. */
export function progressBar(ratio: number): ProgressBar {
  const root = el('div', 'ie-bar');
  const fill = el('div', 'ie-bar-fill');
  root.append(fill);
  const set = (value: number): void => {
    const clamped = Math.max(0, Math.min(1, value));
    fill.style.width = `${(clamped * 100).toFixed(1)}%`;
  };
  set(ratio);
  return { root, set };
}

/** Step indicator dots (tour, wizards). */
export function dots(total: number, active: number): HTMLElement {
  const wrap = el('div', 'ie-dots');
  for (let i = 0; i < total; i += 1) {
    wrap.append(el('span', i === active ? 'ie-dot is-active' : 'ie-dot'));
  }
  return wrap;
}
