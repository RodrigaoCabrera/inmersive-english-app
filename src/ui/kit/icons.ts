/**
 * Inline SVG icon set (Lucide, tree-shaken). The single source of icons
 * for the whole UI — translation strings never carry emojis or symbols.
 */
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Brain,
  Briefcase,
  Bus,
  CalendarDays,
  Car,
  CarTaxiFront,
  Check,
  Coffee,
  Gamepad2,
  Headphones,
  Home,
  Info,
  Leaf,
  Lock,
  Map,
  MapPin,
  MessageCircle,
  Mic,
  NotebookPen,
  PenLine,
  Plane,
  RefreshCw,
  Send,
  Sparkles,
  Star,
  Store,
  Trophy,
  Volume2,
  X,
  createElement,
  type IconNode,
} from 'lucide';

const ICONS = {
  arrowDown: ArrowDown,
  arrowRight: ArrowRight,
  bookOpen: BookOpen,
  brain: Brain,
  briefcase: Briefcase,
  bus: Bus,
  calendar: CalendarDays,
  car: Car,
  chat: MessageCircle,
  check: Check,
  close: X,
  coffee: Coffee,
  gamepad: Gamepad2,
  headphones: Headphones,
  home: Home,
  info: Info,
  leaf: Leaf,
  lock: Lock,
  map: Map,
  mapPin: MapPin,
  mic: Mic,
  notebook: NotebookPen,
  pen: PenLine,
  plane: Plane,
  refresh: RefreshCw,
  send: Send,
  sparkles: Sparkles,
  star: Star,
  store: Store,
  taxi: CarTaxiFront,
  trophy: Trophy,
  volume: Volume2,
} satisfies Record<string, IconNode>;

export type IconName = keyof typeof ICONS;

/** Builds a decorative inline SVG icon sized in px (stroke inherits color). */
export function icon(name: IconName, size = 18): SVGElement {
  const node = createElement(ICONS[name]);
  node.setAttribute('width', String(size));
  node.setAttribute('height', String(size));
  node.setAttribute('stroke-width', '2.25');
  node.setAttribute('aria-hidden', 'true');
  node.classList.add('ie-ic');
  return node;
}
