/** Tiny DOM helpers shared by the overlay components. */

export function el(
  tag: string,
  cssText: string,
  textContent = '',
): HTMLElement {
  const node = document.createElement(tag);
  node.style.cssText = cssText;
  if (textContent) {
    node.textContent = textContent;
  }
  return node;
}

export function actionButton(
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const node = document.createElement('button');
  node.textContent = label;
  node.style.cssText =
    'background:#4f9dff;border:none;color:#0b1523;font-weight:700;' +
    'padding:0.7rem 1.6rem;border-radius:10px;cursor:pointer;font-size:1.05rem';
  node.addEventListener('click', onClick);
  return node;
}

export const PANEL_CSS =
  'position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;' +
  'justify-content:center;gap:0.8rem;background:rgb(10 14 24 / 78%);' +
  'color:#f2f5fa;font-family:system-ui,sans-serif;z-index:10';
