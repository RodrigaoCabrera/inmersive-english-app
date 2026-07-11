/**
 * UI strings. `es` is the source of truth for the key set; every other
 * language must cover exactly the same keys (enforced by tests).
 * Learning content (items, scenarios) is NOT here — content is always
 * English-first and lives in src/content/.
 */
export const es = {
  'menu.title': 'Immersive English',
  'menu.tagline': 'Aprendé inglés explorando un mundo 3D',
  'menu.start': 'Jugar',
  'menu.language': 'Idioma: {lang}',
  'pause.title': 'Pausa',
  'pause.resume': 'Reanudar',
  'hud.xp': '⭐ {xp} XP',
  'hud.zone': '📍 Zona {zone}: {done}/{total}',
  'hint.interact': 'Presioná E para interactuar ({target})',
  'hint.allReviewed': '¡Todo repasado por hoy! Volvé mañana.',
  'zone.unlocked': '🎉 ¡Zona {zone} desbloqueada!',
  'zoneMap.title': 'Elegí una zona',
  'zoneMap.zone': '{zone} · {done}/{total}',
  'zoneMap.zoneComingSoon': '{zone} · próximamente',
  'zoneMap.recommended': '⭐ Recomendada',
  'tutorial.title': 'Cómo jugar',
  'tutorial.move': '🕹️ Movete con WASD o las flechas.',
  'tutorial.interact': '💬 Acercate a un personaje y presioná E para interactuar.',
  'tutorial.activity': '🎮 Cada personaje te propone una actividad para practicar inglés.',
  'tutorial.progress':
    '⭐ Tu progreso es XP y cuánto avanzaste en cada zona, sin rachas.',
  'tutorial.continue': 'Entendido →',
  'results.title': 'Resultados',
  'results.score': 'Aciertos: {correct}/{total}',
  'results.xp': '+{xp} XP',
  'results.mastered': '✅ ¡Actividad dominada!',
  'results.retryRecommended': '🔁 Te recomendamos repetir esta actividad.',
  'results.continue': 'Continuar',
  'runner.prompt': '{prompt} · aciertos: {score}',
  'runner.listening': '🔊 ¿Qué escuchaste? · aciertos: {score}',
  'runner.finish': '¡Meta! {correct}/{total} · +{xp} XP',
  'coffee.tutorialTitle': '☕ {npc} te enseña a pedir',
  'coffee.counterTitle': '☕ En la barra — {npc} espera tu pedido',
  'coffee.listen': '🔊 Escuchar',
  'coffee.continue': 'Continuar →',
  'coffee.placeholder': 'Escribí tu pedido en inglés…',
  'coffee.send': 'Enviar',
  'coffee.speak': '🎤 Decirlo',
  'coffee.listening': '🎤 Escuchando…',
  'coffee.notHeard': 'No te escuché, probá de nuevo.',
  'coffee.noVoice':
    'ℹ️ Tu navegador no soporta reconocimiento de voz; escribí tu pedido.',
  'coffee.wellDone': '¡Bien pedido! ✅',
} as const;

export type TranslationKey = keyof typeof es;

export const en: Record<TranslationKey, string> = {
  'menu.title': 'Immersive English',
  'menu.tagline': 'Learn English exploring a 3D world',
  'menu.start': 'Play',
  'menu.language': 'Language: {lang}',
  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'hud.xp': '⭐ {xp} XP',
  'hud.zone': '📍 Zone {zone}: {done}/{total}',
  'hint.interact': 'Press E to interact ({target})',
  'hint.allReviewed': 'All reviewed for today! Come back tomorrow.',
  'zone.unlocked': '🎉 Zone {zone} unlocked!',
  'zoneMap.title': 'Choose a zone',
  'zoneMap.zone': '{zone} · {done}/{total}',
  'zoneMap.zoneComingSoon': '{zone} · coming soon',
  'zoneMap.recommended': '⭐ Recommended',
  'tutorial.title': 'How to play',
  'tutorial.move': '🕹️ Move with WASD or the arrow keys.',
  'tutorial.interact': '💬 Walk up to a character and press E to interact.',
  'tutorial.activity': '🎮 Each character gives you an activity to practice English.',
  'tutorial.progress':
    "⭐ Your progress is XP and how far you've gotten in each zone, no streaks.",
  'tutorial.continue': 'Got it →',
  'results.title': 'Results',
  'results.score': 'Correct: {correct}/{total}',
  'results.xp': '+{xp} XP',
  'results.mastered': '✅ Activity mastered!',
  'results.retryRecommended': "🔁 We'd recommend retrying this activity.",
  'results.continue': 'Continue',
  'runner.prompt': '{prompt} · correct: {score}',
  'runner.listening': '🔊 What did you hear? · correct: {score}',
  'runner.finish': 'Finish! {correct}/{total} · +{xp} XP',
  'coffee.tutorialTitle': '☕ {npc} teaches you how to order',
  'coffee.counterTitle': '☕ At the counter — {npc} awaits your order',
  'coffee.listen': '🔊 Listen',
  'coffee.continue': 'Continue →',
  'coffee.placeholder': 'Type your order in English…',
  'coffee.send': 'Send',
  'coffee.speak': '🎤 Say it',
  'coffee.listening': '🎤 Listening…',
  'coffee.notHeard': "I didn't hear you, try again.",
  'coffee.noVoice':
    'ℹ️ Your browser does not support speech recognition; type your order.',
  'coffee.wellDone': 'Well ordered! ✅',
};

export const DICTIONARIES = { es, en } as const;

export type Language = keyof typeof DICTIONARIES;
