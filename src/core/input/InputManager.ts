import type { Command, PlayerAction } from './Command';

/** Default bindings: WASD + arrows to move, E to interact, Escape to pause. */
const DEFAULT_BINDINGS: ReadonlyMap<string, PlayerAction> = new Map([
  ['KeyW', 'moveForward'],
  ['ArrowUp', 'moveForward'],
  ['KeyS', 'moveBackward'],
  ['ArrowDown', 'moveBackward'],
  ['KeyA', 'moveLeft'],
  ['ArrowLeft', 'moveLeft'],
  ['KeyD', 'moveRight'],
  ['ArrowRight', 'moveRight'],
  ['KeyE', 'interact'],
  ['Escape', 'pause'],
  ['KeyM', 'openMap'],
  ['KeyN', 'openNotebook'],
]);

/**
 * Singleton pattern: one keyboard-to-action mapper. DOM wiring is optional
 * (attach/detach); tests drive handleKeyDown/handleKeyUp directly with key
 * codes, no real DOM needed.
 */
export class InputManager {
  private static instance: InputManager | null = null;

  static getInstance(): InputManager {
    InputManager.instance ??= new InputManager();
    return InputManager.instance;
  }

  /** Test-only: drops the singleton so each test starts clean. */
  static reset(): void {
    InputManager.instance?.detach();
    InputManager.instance = null;
  }

  private bindings = new Map(DEFAULT_BINDINGS);
  private readonly commands = new Map<PlayerAction, Command>();
  private readonly activeActions = new Set<PlayerAction>();
  private target: EventTarget | null = null;

  private constructor() {}

  /** Rebinds a physical key code to an action (custom key mapping). */
  rebind(code: string, action: PlayerAction): void {
    this.bindings = new Map(this.bindings).set(code, action);
  }

  /** Registers the command executed when a bound key is pressed. */
  setCommand(action: PlayerAction, command: Command): void {
    this.commands.set(action, command);
  }

  /** True while any key bound to `action` is held down. */
  isActive(action: PlayerAction): boolean {
    return this.activeActions.has(action);
  }

  handleKeyDown(code: string, isRepeat = false): void {
    const action = this.bindings.get(code);
    if (!action) {
      return;
    }
    this.activeActions.add(action);
    if (!isRepeat) {
      this.commands.get(action)?.execute();
    }
  }

  handleKeyUp(code: string): void {
    const action = this.bindings.get(code);
    if (action) {
      this.activeActions.delete(action);
    }
  }

  /** Hooks keyboard events on a DOM target (window in the real game). */
  attach(target: EventTarget): void {
    this.detach();
    this.target = target;
    target.addEventListener('keydown', this.onKeyDown);
    target.addEventListener('keyup', this.onKeyUp);
  }

  detach(): void {
    if (this.target) {
      this.target.removeEventListener('keydown', this.onKeyDown);
      this.target.removeEventListener('keyup', this.onKeyUp);
      this.target = null;
    }
    this.activeActions.clear();
  }

  private readonly onKeyDown = (event: Event): void => {
    if (isTextEntryTarget(event.target)) {
      return; // typing in a form field must not trigger game actions
    }
    const keyboard = event as KeyboardEvent;
    this.handleKeyDown(keyboard.code, keyboard.repeat);
  };

  private readonly onKeyUp = (event: Event): void => {
    if (isTextEntryTarget(event.target)) {
      return;
    }
    this.handleKeyUp((event as KeyboardEvent).code);
  };
}

function isTextEntryTarget(target: EventTarget | null): boolean {
  // Duck-typed (not instanceof Element) so it works in DOM-less tests.
  const tag = (target as { tagName?: string } | null)?.tagName?.toLowerCase();
  return tag === 'input' || tag === 'textarea';
}
