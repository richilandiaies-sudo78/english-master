/* =========================================================
   levels.js - CEFR Level Definitions (A1 to C2) & Roadmaps
   ========================================================= */
window.CEFR_LEVELS = [
  {
    code: 'A1',
    name: 'Principiante',
    fullTitle: 'Nivel A1 · Acceso (Breakthrough)',
    icon: '🌱',
    color: '#4f46e5',
    gradient: 'linear-gradient(135deg, #4f46e5 0%, #2563eb 55%, #0891b2 100%)',
    description: 'Domina las 10 situaciones esenciales de supervivencia: presentaciones, familia, rutinas, comida, compras, direcciones, casa, clima, salud y viajes.',
    plannedUnits: []
  },
  {
    code: 'A2',
    name: 'Elemental',
    fullTitle: 'Nivel A2 · Plataforma (Waystage)',
    icon: '🧭',
    color: '#0891b2',
    gradient: 'linear-gradient(135deg, #0891b2 0%, #0284c7 55%, #0d9488 100%)',
    description: '10 unidades completas + módulos oficiales Cambridge A2 Key (KET) y EOI: Reading, Use of English (Cloze), Listening situacional y Writing guiado.',
    plannedUnits: [
      { title: 'Recuerdos y Biografías', desc: 'Past Simple regular/irregular y anécdotas' },
      { title: 'Planes y Futuro', desc: 'Be going to, Present Continuous futuro y citas' },
      { title: 'Comparando Lugares y Productos', desc: 'Comparativos, superlativos y opiniones' },
      { title: 'Trabajo y Oficina Básica', desc: 'Correos simples, horarios y tareas diarias' },
      { title: 'Experiencias de Vida', desc: 'Introducción al Present Perfect (ever/never)' },
      { title: 'Tecnología y Redes', desc: 'Móvil, internet, incidencias y soporte básico' },
      { title: 'Restaurante y Quejas Educadas', desc: 'Pedir cambios, alergias y preferencias' },
      { title: 'Viajes y Transporte Avanzado', desc: 'Retrasos, alquiler de coche e incidencias' }
    ]
  },
  {
    code: 'B1',
    name: 'Intermedio',
    fullTitle: 'Nivel B1 · Umbral (Threshold)',
    icon: '🚀',
    color: '#059669',
    gradient: 'linear-gradient(135deg, #059669 0%, #10b981 55%, #0284c7 100%)',
    description: '10 unidades completas + Laboratorio Oral B1 (entrevista y monólogo con grabadora), Listening multi-voz con distractores y 6 simulacros Cambridge PET & EOI B1.',
    plannedUnits: [
      { title: 'Entrevista de Trabajo', desc: 'Present Perfect vs Past Simple, logros y CV' },
      { title: 'Debates y Opiniones', desc: 'Conectores (however, although) y argumentación' },
      { title: 'Hipótesis y Decisiones', desc: 'Primer y Segundo Condicional (if + would)' },
      { title: 'Historias y Sucesos', desc: 'Past Continuous vs Past Simple en narraciones' },
      { title: 'Salud, Hábitos y Bienestar', desc: 'Modales de obligación (must, have to, should)' },
      { title: 'Phrasal Verbs del Día a Día', desc: 'Look up, give up, run out of, get along' },
      { title: 'Noticias y Medios', desc: 'Voz pasiva básica y estilo indirecto' },
      { title: 'Resolución de Problemas', desc: 'Reclamaciones formales y negociaciones simples' }
    ]
  },
  {
    code: 'B2',
    name: 'Intermedio Alto',
    fullTitle: 'Nivel B2 · Avanzado (Vantage)',
    icon: '⚡',
    color: '#d97706',
    gradient: 'linear-gradient(135deg, #d97706 0%, #ea580c 55%, #e11d48 100%)',
    description: '12 unidades completas basadas en Cambridge Complete First Certificate + Common Learner Errors, Lecturas B2 y 4 simulacros oficiales FCE & EOI B2.',
    plannedUnits: [
      { title: 'Reuniones y Presentaciones', desc: 'Lenguaje corporativo, gráficos y persuasión' },
      { title: 'Arrepentimientos e Hipótesis', desc: 'Tercer Condicional y wish / if only' },
      { title: 'Negociación y Acuerdos', desc: 'Fórmulas diplomáticas y concesiones' },
      { title: 'Cultura, Cine y Crítica', desc: 'Adjetivos avanzados y matices de opinión' },
      { title: 'Ciencia, Clima y Futuro', desc: 'Future Perfect, Future Continuous y predicciones' },
      { title: 'Modismos y Collocations', desc: 'Expresiones idiomáticas reales y registro' }
    ]
  },
  {
    code: 'C1',
    name: 'Dominio Operativo',
    fullTitle: 'Nivel C1 · Eficacia (Effective Operational)',
    icon: '🎯',
    color: '#7c3aed',
    gradient: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 55%, #4f46e5 100%)',
    description: '10 unidades completas basadas en Advanced Language Practice (Michael Vince): tiempos avanzados, pasivas, condicionales mixtos, modales en pasado, phrasal verbs, registro formal y 4 simulacros oficiales CAE & EOI C1.',
    plannedUnits: [
      { title: 'Liderazgo y Estrategia', desc: 'Discurso ejecutivo, hedging y diplomacia' },
      { title: 'Énfasis y Estilo Avanzado', desc: 'Inversión negativa (Not only..., Seldom...) y cleft sentences' },
      { title: 'Debate Ético y Social', desc: 'Argumentación matizada y refutación elegante' },
      { title: 'Humor, Ironía y Subtexto', desc: 'Understatement británico e implicaturas' },
      { title: 'Redacción y Síntesis C1', desc: 'Cohesión avanzada, registro formal vs informal' }
    ]
  },
  {
    code: 'C2',
    name: 'Maestría',
    fullTitle: 'Nivel C2 · Maestría (Mastery)',
    icon: '👑',
    color: '#be123c',
    gradient: 'linear-gradient(135deg, #be123c 0%, #9f1239 55%, #7c3aed 100%)',
    description: '8 unidades completas de Maestría (CPE & EOI C2): inversión enfática, cleft sentences, tiempo irreal, cláusulas participiales, polisemia, modismos, retórica, 6 lecturas C2 y 4 simulacros oficiales CPE & EOI C2.',
    plannedUnits: [
      { title: 'Retórica y Oratoria de Alto Nivel', desc: 'Recursos estilísticos, ritmo y persuasión' },
      { title: 'Matices Semánticos y Registro', desc: 'Sinónimos de precisión y connotaciones finas' },
      { title: 'Dialectos y Variedades del Inglés', desc: 'UK, US, Australia e inglés internacional' },
      { title: 'Análisis Crítico y Ensayo', desc: 'Síntesis compleja y estilo literario/académico' }
    ]
  }
];
