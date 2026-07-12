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
  'pause.zoneMap': '🗺️ Mapa de zonas',
  'pause.home': '🏠 Volver al inicio',
  'hud.xp': '⭐ {xp} XP',
  'hud.zone': '📍 Zona {zone}: {done}/{total}',
  'hint.interact': 'Presioná E para interactuar ({target})',
  'hint.allReviewed': '¡Todo repasado por hoy! Volvé mañana.',
  'zone.unlocked': '🎉 ¡Zona {zone} desbloqueada!',
  'travel.to': '🚐 Viajando a la zona {zone}…',
  'travel.arrived': '📍 Llegaste a la zona {zone}',
  'zoneMap.title': 'Elegí una zona',
  'zoneMap.zone': '{zone} · {done}/{total}',
  'zoneMap.zoneComingSoon': '{zone} · próximamente',
  'zoneMap.recommended': '⭐ Recomendada',
  'tour.skip': 'Saltar recorrido →',
  'tour.cafeTitle': '☕ El café de Sam',
  'tour.cafeBody':
    'Acá practicás situaciones reales: pedí tu café hablando o escribiendo en inglés.',
  'tour.runnerTitle': '🚗 Coach del runner',
  'tour.runnerBody':
    'Te presta el auto: manejá y agarrá el objeto que corresponde a la palabra.',
  'tour.listeningTitle': '🎧 Coach de listening',
  'tour.listeningBody':
    'Lo mismo pero de oído: escuchás la palabra y elegís el objeto correcto.',
  'tour.vanTitle': '🚐 La van de viaje',
  'tour.vanBody':
    'Acercate y presioná E para viajar a otras zonas de la ciudad.',
  'tour.shopTitle': '🏪 La tienda',
  'tour.shopBody': 'El centro tiene más movimiento: tiendas y frases de calle.',
  'tour.taxiTitle': '🚕 El taxi',
  'tour.taxiBody': 'Tu vuelta al pueblo: presioná E cerca para viajar.',
  'tour.controlsTitle': '🕹️ Tu turno',
  'tour.controlsBody':
    'Movete con WASD o las flechas, presioná E cerca de un personaje con anillo brillante, y ESC para pausar o salir.',
  'notebook.title': '📓 Tu cuaderno',
  'notebook.tabActivities': 'Actividades',
  'notebook.tabCalendar': 'Calendario',
  'notebook.tabRoadmap': 'Roadmap',
  'notebook.tabAchievements': 'Logros',
  'notebook.pendingReview': '🔁 {count} repasos pendientes',
  'notebook.newToday': '🆕 {count} nuevas recomendadas hoy',
  'notebook.studied': '📚 {done}/{total} ya estudiadas en esta zona',
  'notebook.dueToday': '{unit}: {count} repasos hoy',
  'notebook.noDueToday': '✅ Sin repasos pendientes hoy',
  'notebook.statusNotStarted': 'no visto',
  'notebook.statusInProgress': 'en progreso',
  'notebook.statusMastered': 'dominado',
  'notebook.unitProgress': '{unit}: {status} · {done}/{total}',
  'notebook.recommendedNext': '⭐ Zona recomendada: {zone}',
  'notebook.close': 'Cerrar',
  'achievement.firstActivity': 'Primera actividad completada',
  'achievement.unitMastered': 'Primera unidad dominada',
  'achievement.levelCompleted': 'Primer nivel completado',
  'results.title': 'Resultados',
  'results.score': 'Aciertos: {correct}/{total}',
  'results.xp': '+{xp} XP',
  'results.mastered': '✅ ¡Actividad dominada!',
  'results.retryRecommended': '🔁 Te recomendamos repetir esta actividad.',
  'results.continue': 'Continuar',
  'runner.listening': '🔊 ¿Qué escuchaste?',
  'runner.score': 'Aciertos: {score}',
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
  // --- landing -----------------------------------------------------------
  'landing.badge': 'Aprendé jugando, en serio',
  'landing.title': 'Immersive English',
  'landing.tagline':
    'Una ciudad 3D donde cada charla, cada pedido de café y cada vuelta en auto te enseña inglés de verdad.',
  'landing.ctaNew': 'Crear mi personaje',
  'landing.ctaReturning': 'Continuar jugando',
  'landing.ctaSecondary': 'Ver cómo funciona ↓',
  'landing.welcomeBack': '¡Hola de nuevo, {name}!',
  'landing.heroStats': '⭐ {xp} XP acumulados · Zona recomendada: {zone}',
  'landing.editProfile': 'Rehacer mi personalización',
  'landing.language': 'Idioma: {lang}',
  'landing.howTitle': '¿Cómo funciona?',
  'landing.howSubtitle':
    'No hay listas de palabras para memorizar: vivís en la ciudad y el inglés aparece donde lo vas a usar.',
  'landing.step1Title': '1 · Explorá la ciudad',
  'landing.step1Body':
    'Movete con WASD o las flechas por zonas abiertas: el pueblo, el centro y las que vienen. Nada está bloqueado.',
  'landing.step2Title': '2 · Hablá con los personajes',
  'landing.step2Body':
    'Acercate a un personaje y presioná E: cada uno te propone una actividad distinta para practicar.',
  'landing.step3Title': '3 · Progresá a tu ritmo',
  'landing.step3Body':
    'Ganás XP, dominás palabras con repaso inteligente y subís de nivel (A1 → C2). Sin rachas, sin castigos.',
  'landing.zonesTitle': 'Las zonas de la ciudad',
  'landing.zonesSubtitle':
    'Cada zona es un nivel de inglés (CEFR). Todas están abiertas: te recomendamos una según tu nivel, pero elegís vos.',
  'landing.zoneA1Name': 'El pueblo · A1',
  'landing.zoneA1Desc':
    'Tu primer barrio: el café de Sam, comida, saludos y el vocabulario de todos los días.',
  'landing.zoneA2Name': 'El centro · A2',
  'landing.zoneA2Desc':
    'Más movimiento: tiendas, direcciones y frases para desenvolverte en la calle.',
  'landing.zonesSoon': 'B1 → C2 · nuevas zonas en camino',
  'landing.zonesSoonDesc':
    'La ciudad crece con vos: cada nivel que dominás abre un barrio con situaciones más exigentes.',
  'landing.actTitle': 'Las actividades',
  'landing.actSubtitle':
    'Tres formas de practicar, cada una entrena algo distinto.',
  'landing.actRunnerTitle': '🚗 Runner de vocabulario',
  'landing.actRunnerBody':
    'Manejás por la ciudad y agarrás el objeto 3D que corresponde a la palabra. Solo palabras que podés ver y tocar.',
  'landing.actListeningTitle': '🎧 Listening al volante',
  'landing.actListeningBody':
    'Escuchás la palabra en inglés y elegís el objeto correcto. Entrenás el oído sin darte cuenta.',
  'landing.actDialogTitle': '☕ Diálogos situacionales',
  'landing.actDialogBody':
    'Pedís tu café hablando (o escribiendo) en inglés real. A mayor nivel, roles más exigentes: de cliente a mesero.',
  'landing.actThreshold':
    'Cada actividad se domina superando un umbral de aciertos. Repetirla no es un castigo: es práctica.',
  'landing.progTitle': '¿Cómo avanzás y qué ganás?',
  'landing.progXpTitle': '⭐ XP y niveles',
  'landing.progXpBody':
    'Cada actividad suma XP. Completás una zona cuando estudiaste todo su vocabulario, y eso desbloquea tu recomendación siguiente.',
  'landing.progNotebookTitle': '📓 Tu cuaderno',
  'landing.progNotebookBody':
    'Dentro del juego tenés tu hub: actividades pendientes, calendario recomendado, roadmap de conceptos y logros.',
  'landing.progSrsTitle': '🧠 Repaso inteligente',
  'landing.progSrsBody':
    'Repetición espaciada: el juego sabe qué palabra estás por olvidar y te la vuelve a cruzar justo a tiempo.',
  'landing.progNoStreaksTitle': '🧘 Sin rachas',
  'landing.progNoStreaksBody':
    '¿Faltaste tres días? No perdés nada. Tu calendario se reacomoda y seguís donde estabas. Compromiso sin ansiedad.',
  'landing.finalTitle': '¿Listo para mudarte a la ciudad?',
  'landing.finalBody':
    'Creá tu personaje, elegí tu nivel y tu ritmo, y empezá a vivir en inglés. Toma dos minutos.',
  'landing.footer':
    'Sin cuentas ni suscripciones: tu progreso vive en tu navegador · Arte CC0 de Kenney',
  // --- onboarding ----------------------------------------------------------
  'onboarding.title': 'Creá tu personaje',
  'onboarding.close': 'Volver al inicio',
  'onboarding.step': 'Paso {current} de {total}',
  'onboarding.back': '← Atrás',
  'onboarding.next': 'Siguiente →',
  'onboarding.finish': '¡A jugar!',
  'onboarding.nameLabel': '¿Cómo te llamamos?',
  'onboarding.namePlaceholder': 'Tu nombre',
  'onboarding.avatarLabel': 'Elegí tu personaje',
  'onboarding.levelTitle': '¿Cuánto inglés sabés hoy?',
  'onboarding.levelHint':
    'Es solo el punto de partida: todas las zonas quedan abiertas igual.',
  'onboarding.levelA1': 'A1 · Estoy empezando',
  'onboarding.levelA1Desc': 'Palabras sueltas, saludos, lo básico.',
  'onboarding.levelA2': 'A2 · Me defiendo',
  'onboarding.levelA2Desc': 'Frases simples, presente y algo de pasado.',
  'onboarding.levelB1': 'B1 · Ya converso',
  'onboarding.levelB1Desc': 'Mantengo una conversación, con errores.',
  'onboarding.goalTitle': '¿Para qué querés el inglés?',
  'onboarding.goalHint': 'Ajusta qué situaciones te recomendamos primero.',
  'onboarding.goalTravel': '✈️ Viajar',
  'onboarding.goalWork': '💼 Trabajo',
  'onboarding.goalExams': '📝 Exámenes',
  'onboarding.goalConversation': '💬 Conversar',
  'onboarding.paceTitle': 'Tu ritmo (sin rachas, prometido)',
  'onboarding.paceDays': '¿Cuántos días por semana?',
  'onboarding.paceMinutes': '¿Cuánto tiempo por sesión?',
  'onboarding.paceHint':
    'Con esto armamos tu calendario recomendado. Si un día no jugás, no pasa nada: se reacomoda solo.',
  'onboarding.daysUnit': '{count} días',
  'onboarding.minutesUnit': '{count} min',
} as const;

export type TranslationKey = keyof typeof es;

export const en: Record<TranslationKey, string> = {
  'menu.title': 'Immersive English',
  'menu.tagline': 'Learn English exploring a 3D world',
  'menu.start': 'Play',
  'menu.language': 'Language: {lang}',
  'pause.title': 'Paused',
  'pause.resume': 'Resume',
  'pause.zoneMap': '🗺️ Zone map',
  'pause.home': '🏠 Back to home',
  'hud.xp': '⭐ {xp} XP',
  'hud.zone': '📍 Zone {zone}: {done}/{total}',
  'hint.interact': 'Press E to interact ({target})',
  'hint.allReviewed': 'All reviewed for today! Come back tomorrow.',
  'zone.unlocked': '🎉 Zone {zone} unlocked!',
  'travel.to': '🚐 Traveling to zone {zone}…',
  'travel.arrived': '📍 You arrived in zone {zone}',
  'zoneMap.title': 'Choose a zone',
  'zoneMap.zone': '{zone} · {done}/{total}',
  'zoneMap.zoneComingSoon': '{zone} · coming soon',
  'zoneMap.recommended': '⭐ Recommended',
  'tour.skip': 'Skip tour →',
  'tour.cafeTitle': "☕ Sam's café",
  'tour.cafeBody':
    'Practice real situations here: order your coffee by speaking or typing in English.',
  'tour.runnerTitle': '🚗 Runner coach',
  'tour.runnerBody':
    'Lends you the car: drive and grab the object matching the word.',
  'tour.listeningTitle': '🎧 Listening coach',
  'tour.listeningBody':
    'Same but by ear: hear the word and pick the right object.',
  'tour.vanTitle': '🚐 The travel van',
  'tour.vanBody': 'Walk up and press E to travel to other city zones.',
  'tour.shopTitle': '🏪 The shop',
  'tour.shopBody': 'Downtown is busier: shops and street phrases.',
  'tour.taxiTitle': '🚕 The taxi',
  'tour.taxiBody': 'Your ride back to town: press E nearby to travel.',
  'tour.controlsTitle': '🕹️ Your turn',
  'tour.controlsBody':
    'Move with WASD or the arrows, press E near a character with a glowing ring, and ESC to pause or leave.',
  'notebook.title': '📓 Your notebook',
  'notebook.tabActivities': 'Activities',
  'notebook.tabCalendar': 'Calendar',
  'notebook.tabRoadmap': 'Roadmap',
  'notebook.tabAchievements': 'Achievements',
  'notebook.pendingReview': '🔁 {count} reviews pending',
  'notebook.newToday': '🆕 {count} new items recommended today',
  'notebook.studied': '📚 {done}/{total} studied in this zone',
  'notebook.dueToday': '{unit}: {count} reviews today',
  'notebook.noDueToday': '✅ No reviews due today',
  'notebook.statusNotStarted': 'not started',
  'notebook.statusInProgress': 'in progress',
  'notebook.statusMastered': 'mastered',
  'notebook.unitProgress': '{unit}: {status} · {done}/{total}',
  'notebook.recommendedNext': '⭐ Recommended zone: {zone}',
  'notebook.close': 'Close',
  'achievement.firstActivity': 'First activity completed',
  'achievement.unitMastered': 'First unit mastered',
  'achievement.levelCompleted': 'First level completed',
  'results.title': 'Results',
  'results.score': 'Correct: {correct}/{total}',
  'results.xp': '+{xp} XP',
  'results.mastered': '✅ Activity mastered!',
  'results.retryRecommended': "🔁 We'd recommend retrying this activity.",
  'results.continue': 'Continue',
  'runner.listening': '🔊 What did you hear?',
  'runner.score': 'Correct: {score}',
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
  // --- landing -----------------------------------------------------------
  'landing.badge': 'Learn by playing, for real',
  'landing.title': 'Immersive English',
  'landing.tagline':
    'A 3D city where every chat, every coffee order and every drive teaches you real English.',
  'landing.ctaNew': 'Create my character',
  'landing.ctaReturning': 'Keep playing',
  'landing.ctaSecondary': 'See how it works ↓',
  'landing.welcomeBack': 'Welcome back, {name}!',
  'landing.heroStats': '⭐ {xp} XP earned · Recommended zone: {zone}',
  'landing.editProfile': 'Redo my personalization',
  'landing.language': 'Language: {lang}',
  'landing.howTitle': 'How does it work?',
  'landing.howSubtitle':
    'No word lists to memorize: you live in the city and English shows up right where you will use it.',
  'landing.step1Title': '1 · Explore the city',
  'landing.step1Body':
    'Move with WASD or the arrow keys through open zones: the town, downtown and more to come. Nothing is locked.',
  'landing.step2Title': '2 · Talk to the characters',
  'landing.step2Body':
    'Walk up to a character and press E: each one offers a different activity to practice.',
  'landing.step3Title': '3 · Progress at your own pace',
  'landing.step3Body':
    'Earn XP, master words with smart review and level up (A1 → C2). No streaks, no punishments.',
  'landing.zonesTitle': 'The city zones',
  'landing.zonesSubtitle':
    'Each zone is an English level (CEFR). All of them are open: we recommend one for your level, but you choose.',
  'landing.zoneA1Name': 'The town · A1',
  'landing.zoneA1Desc':
    "Your first neighborhood: Sam's café, food, greetings and everyday vocabulary.",
  'landing.zoneA2Name': 'Downtown · A2',
  'landing.zoneA2Desc':
    'More action: shops, directions and the phrases you need out on the street.',
  'landing.zonesSoon': 'B1 → C2 · new zones on the way',
  'landing.zonesSoonDesc':
    'The city grows with you: each level you master opens a district with more demanding situations.',
  'landing.actTitle': 'The activities',
  'landing.actSubtitle':
    'Three ways to practice, each one trains something different.',
  'landing.actRunnerTitle': '🚗 Vocabulary runner',
  'landing.actRunnerBody':
    'Drive through the city and grab the 3D object matching the word. Only words you can see and touch.',
  'landing.actListeningTitle': '🎧 Listening behind the wheel',
  'landing.actListeningBody':
    'Hear the word in English and pick the right object. Ear training without noticing.',
  'landing.actDialogTitle': '☕ Situational dialogues',
  'landing.actDialogBody':
    'Order your coffee by speaking (or typing) in real English. Higher levels mean tougher roles: from customer to waiter.',
  'landing.actThreshold':
    'You master an activity by beating an accuracy threshold. Retrying is not a punishment: it is practice.',
  'landing.progTitle': 'How do you advance and what do you earn?',
  'landing.progXpTitle': '⭐ XP and levels',
  'landing.progXpBody':
    'Every activity earns XP. You complete a zone once you have studied all its vocabulary, unlocking your next recommendation.',
  'landing.progNotebookTitle': '📓 Your notebook',
  'landing.progNotebookBody':
    'Inside the game you get your hub: pending activities, recommended calendar, concept roadmap and achievements.',
  'landing.progSrsTitle': '🧠 Smart review',
  'landing.progSrsBody':
    'Spaced repetition: the game knows which word you are about to forget and crosses it back into your path just in time.',
  'landing.progNoStreaksTitle': '🧘 No streaks',
  'landing.progNoStreaksBody':
    'Missed three days? You lose nothing. Your calendar readjusts and you pick up where you left off. Commitment without anxiety.',
  'landing.finalTitle': 'Ready to move into the city?',
  'landing.finalBody':
    'Create your character, pick your level and your pace, and start living in English. It takes two minutes.',
  'landing.footer':
    'No accounts, no subscriptions: your progress lives in your browser · CC0 art by Kenney',
  // --- onboarding ----------------------------------------------------------
  'onboarding.title': 'Create your character',
  'onboarding.close': 'Back to home',
  'onboarding.step': 'Step {current} of {total}',
  'onboarding.back': '← Back',
  'onboarding.next': 'Next →',
  'onboarding.finish': "Let's play!",
  'onboarding.nameLabel': 'What should we call you?',
  'onboarding.namePlaceholder': 'Your name',
  'onboarding.avatarLabel': 'Pick your character',
  'onboarding.levelTitle': 'How much English do you know today?',
  'onboarding.levelHint':
    'Just a starting point: every zone stays open anyway.',
  'onboarding.levelA1': "A1 · I'm starting out",
  'onboarding.levelA1Desc': 'Single words, greetings, the basics.',
  'onboarding.levelA2': 'A2 · I get by',
  'onboarding.levelA2Desc': 'Simple sentences, present and some past.',
  'onboarding.levelB1': 'B1 · I can chat',
  'onboarding.levelB1Desc': 'I can hold a conversation, with mistakes.',
  'onboarding.goalTitle': 'What do you want English for?',
  'onboarding.goalHint': 'Tunes which situations we recommend first.',
  'onboarding.goalTravel': '✈️ Travel',
  'onboarding.goalWork': '💼 Work',
  'onboarding.goalExams': '📝 Exams',
  'onboarding.goalConversation': '💬 Conversation',
  'onboarding.paceTitle': 'Your pace (no streaks, promised)',
  'onboarding.paceDays': 'How many days a week?',
  'onboarding.paceMinutes': 'How long per session?',
  'onboarding.paceHint':
    'We use this to build your recommended calendar. Skip a day and nothing happens: it readjusts itself.',
  'onboarding.daysUnit': '{count} days',
  'onboarding.minutesUnit': '{count} min',
};

export const DICTIONARIES = { es, en } as const;

export type Language = keyof typeof DICTIONARIES;
