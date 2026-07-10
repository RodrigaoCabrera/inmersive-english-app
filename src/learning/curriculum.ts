import type { LearningItem } from './items';

/**
 * Composite pattern: the curriculum is a tree of groups (curriculum → level →
 * unit) whose leaves hold learning items. Consumers traverse it uniformly.
 */
export interface CurriculumNode {
  readonly id: string;
  readonly title: string;
  itemCount(): number;
  collectItems(): readonly LearningItem[];
  findItem(itemId: string): LearningItem | undefined;
}

/** Leaf: a thematic unit holding concrete learning items. */
export class CurriculumUnit implements CurriculumNode {
  constructor(
    readonly id: string,
    readonly title: string,
    private readonly items: readonly LearningItem[],
  ) {}

  itemCount(): number {
    return this.items.length;
  }

  collectItems(): readonly LearningItem[] {
    return this.items;
  }

  findItem(itemId: string): LearningItem | undefined {
    return this.items.find((item) => item.id === itemId);
  }
}

/** Composite: a named group of nodes (a CEFR level, or the whole curriculum). */
export class CurriculumGroup implements CurriculumNode {
  constructor(
    readonly id: string,
    readonly title: string,
    private readonly children: readonly CurriculumNode[],
  ) {}

  getChildren(): readonly CurriculumNode[] {
    return this.children;
  }

  itemCount(): number {
    return this.children.reduce((total, child) => total + child.itemCount(), 0);
  }

  collectItems(): readonly LearningItem[] {
    return this.children.flatMap((child) => child.collectItems());
  }

  findItem(itemId: string): LearningItem | undefined {
    for (const child of this.children) {
      const found = child.findItem(itemId);
      if (found) {
        return found;
      }
    }
    return undefined;
  }
}
