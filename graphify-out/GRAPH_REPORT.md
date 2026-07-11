# Graph Report - .  (2026-07-10)

## Corpus Check
- Corpus is ~11,893 words - fits in a single context window. You may not need a graph.

## Summary
- 379 nodes · 592 edges · 30 communities (25 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.81)
- Token cost: 123,244 input · 0 output

## Community Hubs (Navigation)
- Persistence & Progress Tracking
- Curriculum & Session Planning
- Game Engine Core
- Design Docs: Patterns & Risks
- Events & State Machine
- Spaced Repetition (SRS)
- Answer Evaluation Activities
- Package Dependencies
- Input Handling
- Dev Tooling Dependencies
- TypeScript Config
- Bootstrap Scene
- Engine Design Patterns (Phase 3)
- Audio & Speech Recognition (Phase 6)
- Persistence Design (Phase 2)
- Project Scaffolding (Phase 0)
- UI & Motivation (Phase 7)
- Content & Comprehensible Input (Phase 8)
- Polish Phase (Phase 9)
- Documentation Roots
- Testing Strategy & Boundaries
- Entry Point
- Project Structure Docs
- Cube Check Screenshot
- Parallelization Notes
- Project Objective

## God Nodes (most connected - your core abstractions)
1. `SrsState` - 18 edges
2. `GameEngine` - 17 edges
3. `InputManager` - 14 edges
4. `LearningItem` - 13 edges
5. `PlayerProgress` - 12 edges
6. `PlayerSettings` - 11 edges
7. `FrameScheduler` - 10 edges
8. `Fase 1 — Dominio pedagógico` - 10 edges
9. `EventBus` - 9 edges
10. `CurriculumGroup` - 9 edges

## Surprising Connections (you probably didn't know these)
- `ManualScheduler` --references--> `FrameCallback`  [EXTRACTED]
  tests/core/gameEngine.test.ts → src/core/FrameScheduler.ts
- `ManualScheduler` --implements--> `FrameScheduler`  [EXTRACTED]
  tests/core/gameEngine.test.ts → src/core/FrameScheduler.ts
- `Risk: minigame scope creep` --semantically_similar_to--> `Anti-over-engineering rule for patterns`  [INFERRED] [semantically similar]
  docs/PLAN.md → docs/SPEC.md
- `GameEvents` --references--> `ReviewGrade`  [EXTRACTED]
  src/core/events.ts → src/learning/srs/SchedulingStrategy.ts
- `SessionPlan` --references--> `LearningItem`  [EXTRACTED]
  src/learning/SessionPlanner.ts → src/learning/items.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Design patterns catalogued in the pattern map** — docs_spec_design_patterns_map, docs_spec_pattern_singleton, docs_spec_pattern_strategy, docs_spec_pattern_factory, docs_spec_pattern_builder, docs_spec_pattern_composite, docs_spec_pattern_observer, docs_spec_pattern_state, docs_spec_pattern_command, docs_spec_pattern_repository, docs_spec_pattern_adapter [EXTRACTED 1.00]
- **Ordered build phases (Fase 0 through Fase 9)** — docs_plan_fase0_scaffolding, docs_plan_fase1_dominio, docs_plan_fase2_persistencia, docs_plan_fase3_motor, docs_plan_fase4_mundo, docs_plan_fase5_minijuegos, docs_plan_fase6_audio_voz, docs_plan_fase7_ui, docs_plan_fase8_contenido, docs_plan_fase9_pulido [INFERRED 0.85]
- **Coffee Shop situational activity flow (tutorial to feedback)** — docs_spec_coffee_shop, docs_spec_feedback_inmediato, docs_plan_fase6_audio_voz, docs_tasks_t6_3 [EXTRACTED 1.00]

## Communities (30 total, 5 thin omitted)

### Community 0 - "Persistence & Progress Tracking"
Cohesion: 0.09
Nodes (29): xpForGrade(), DEFAULT_SETTINGS, PlayerSettings, addXp(), completeLevel(), epochDay(), INITIAL_PROGRESS, isLevelUnlocked() (+21 more)

### Community 1 - "Curriculum & Session Planning"
Cohesion: 0.08
Nodes (20): CurriculumGroup, CurriculumNode, CurriculumUnit, CEFR_LEVELS, LearningItem, LearningItemType, nextLevel(), SessionLimits (+12 more)

### Community 2 - "Game Engine Core"
Cohesion: 0.09
Nodes (8): FrameCallback, FrameScheduler, GameEngine, Renderable, Updatable, RafScheduler, ManualScheduler, setup()

### Community 3 - "Design Docs: Patterns & Risks"
Cohesion: 0.07
Nodes (31): Fase 1 — Dominio pedagógico, Fase 4 — Mundo explorable, Fase 5 — Framework de minijuegos + Vocabulary Runner, Risk: GLTF asset weight / slow initial load, Risk: over-engineering of patterns, Risk: minigame scope creep, Risk: SM-2 misimplementation harms pedagogy, Active Recall Principle (+23 more)

### Community 4 - "Events & State Machine"
Cohesion: 0.13
Nodes (10): EventBus, Listener, StoredListener, GameEvents, GameState, GameStateMachine, GameStateName, VALID_TRANSITIONS (+2 more)

### Community 5 - "Spaced Repetition (SRS)"
Cohesion: 0.16
Nodes (11): EvaluationResult, BALANCE, ReviewGrade, SchedulingStrategy, SrsState, nextEase(), Sm2Strategy, MemorySrsRepository (+3 more)

### Community 6 - "Answer Evaluation Activities"
Cohesion: 0.15
Nodes (14): ChoiceAnswer, ChoiceEvaluation, ChoiceTarget, EvaluationStrategy, containsKeyword(), PhraseAnswer, PhraseMatchEvaluation, PhraseTarget (+6 more)

### Community 7 - "Package Dependencies"
Cohesion: 0.10
Nodes (19): astro, dependencies, astro, three, zod, name, private, scripts (+11 more)

### Community 8 - "Input Handling"
Cohesion: 0.16
Nodes (4): Command, PlayerAction, DEFAULT_BINDINGS, InputManager

### Community 9 - "Dev Tooling Dependencies"
Cohesion: 0.11
Nodes (19): @astrojs/check, eslint, @eslint/js, fake-indexeddb, devDependencies, @astrojs/check, eslint, @eslint/js (+11 more)

### Community 10 - "TypeScript Config"
Cohesion: 0.12
Nodes (15): astro/tsconfigs/strictest, .astro/types.d.ts, dist, node_modules, src, tests, compilerOptions, noEmit (+7 more)

### Community 11 - "Bootstrap Scene"
Cohesion: 0.27
Nodes (3): bootScene, container, BootScene

### Community 12 - "Engine Design Patterns (Phase 3)"
Cohesion: 0.22
Nodes (9): Fase 3 — Motor del juego, Command pattern, Observer pattern, Singleton pattern, State pattern, T3.1 GameEngine Singleton game loop, T3.2 EventBus tipado (Observer), T3.3 Máquina de estados (+1 more)

### Community 13 - "Audio & Speech Recognition (Phase 6)"
Cohesion: 0.25
Nodes (9): Fase 6 — Audio, voz y Coffee Shop, Risk: free-phrase evaluation too strict/lax, Risk: SpeechRecognition browser support, Coffee Shop situational activity, Immediate Feedback Principle, Adapter pattern, T6.1 TtsAdapter + SpeechRecognitionAdapter, T6.2 Minijuego de listening (+1 more)

### Community 14 - "Persistence Design (Phase 2)"
Cohesion: 0.40
Nodes (5): Fase 2 — Persistencia, Risk: IndexedDB corrupt/stale data, Repository pattern, T2.1 Interfaces Repository + in-memory impl, T2.2 IndexedDB impl con Zod

### Community 15 - "Project Scaffolding (Phase 0)"
Cohesion: 0.50
Nodes (4): Fase 0 — Scaffolding, Tech Stack table, T0.1 Inicializar proyecto Vite+TS+ESLint+Vitest, T0.2 Canvas Three.js cubo girando

### Community 16 - "UI & Motivation (Phase 7)"
Cohesion: 0.50
Nodes (4): Fase 7 — UI, HUD e i18n, Motivation: XP, streaks, achievements, T7.1 Sistema i18n liviano, T7.2 HUD + menú + resultados

### Community 17 - "Content & Comprehensible Input (Phase 8)"
Cohesion: 0.50
Nodes (4): Fase 8 — Contenido A1 + esqueleto A2, Comprehensible Input (i+1) Principle, T8.1 Schema Zod del contenido, T8.2 Contenido A1 + Coffee Shop script + esqueleto A2

### Community 18 - "Polish Phase (Phase 9)"
Cohesion: 0.50
Nodes (4): Fase 9 — Pulido y verificación final, T9.1 Performance 60fps <10MB assets A1, T9.2 E2E Playwright, T9.3 Verificación final contra Success Criteria

### Community 19 - "Documentation Roots"
Cohesion: 1.00
Nodes (3): PLAN.md — Plan de implementación, SPEC.md — Immersive English Spec, TASKS.md — Immersive English Tasks

### Community 20 - "Testing Strategy & Boundaries"
Cohesion: 0.67
Nodes (3): Verificación transversal, Boundaries (Always/Ask first/Never), Testing Strategy

## Knowledge Gaps
- **115 isolated node(s):** `name`, `private`, `version`, `type`, `dev` (+110 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `SrsState` connect `Spaced Repetition (SRS)` to `Persistence & Progress Tracking`, `Curriculum & Session Planning`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Why does `ReviewGrade` connect `Spaced Repetition (SRS)` to `Events & State Machine`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **What connects `name`, `private`, `version` to the rest of the system?**
  _118 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Persistence & Progress Tracking` be split into smaller, more focused modules?**
  _Cohesion score 0.08896103896103896 - nodes in this community are weakly interconnected._
- **Should `Curriculum & Session Planning` be split into smaller, more focused modules?**
  _Cohesion score 0.07862679955703211 - nodes in this community are weakly interconnected._
- **Should `Game Engine Core` be split into smaller, more focused modules?**
  _Cohesion score 0.0873015873015873 - nodes in this community are weakly interconnected._
- **Should `Design Docs: Patterns & Risks` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._