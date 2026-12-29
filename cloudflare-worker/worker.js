/**
 * English Master · Cloudflare Worker Proxy (Corrector IA de Writings)
 * Cascada gratuita con failover automático:
 *   1. Google Gemini API (gemini-2.5-flash)
 *   2. Groq Cloud API (llama-3.3-70b-versatile)
 *   3. OpenRouter API (meta-llama/llama-3.3-70b-instruct:free -> openrouter/free)
 *
 * Variables secretas en Cloudflare Workers (Settings -> Variables & Secrets):
 *   - GEMINI_API_KEY      (Recomendada como principal · gratis en aistudio.google.com)
 *   - GROQ_API_KEY        (Respaldo ultrarrápido · gratis en console.groq.com)
 *   - OPENROUTER_API_KEY  (Tercer respaldo · gratis en openrouter.ai)
 *   - ALLOWED_ORIGIN      (Opcional: ej. https://tuusuario.github.io ; si se omite permite *)
 */

export default {
  async fetch(request, env) {
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const url = new URL(request.url);

    // 1) Health check para el botón "Probar conexión" en Ajustes
    if (request.method === 'GET' && (url.pathname === '/health' || url.pathname === '/')) {
      const providers = {
        gemini: Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim()),
        groq: Boolean(env.GROQ_API_KEY && env.GROQ_API_KEY.trim()),
        openrouter: Boolean(env.OPENROUTER_API_KEY && env.OPENROUTER_API_KEY.trim())
      };
      const anyActive = providers.gemini || providers.groq || providers.openrouter;
      return jsonResponse(
        {
          ok: anyActive,
          service: 'English Master AI Multi-Skill Hub (v8)',
          providers,
          message: anyActive
            ? 'Proxy operativo con cascada de IA gratuita.'
            : 'El Worker funciona, pero aún no has añadido ninguna API key en Secrets.'
        },
        200,
        corsHeaders
      );
    }

    // 2) Endpoint principal de corrección de Writings
    if (request.method === 'POST' && url.pathname === '/evaluate-writing') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ error: 'JSON inválido en la petición.' }, 400, corsHeaders);
      }

      const text = String(body.text || '').trim();
      const level = String(body.level || 'B1').toUpperCase();
      const examStyle = String(body.examStyle || `Nivel ${level}`);
      const prompt = String(body.prompt || '');
      const checklist = Array.isArray(body.checklist) ? body.checklist : [];
      const minWords = Number(body.minWords) || 40;
      const maxWords = Number(body.maxWords) || 260;

      if (text.length < 25) {
        return jsonResponse(
          { error: 'El texto es demasiado corto. Escribe al menos unas frases en inglés antes de corregir.' },
          400,
          corsHeaders
        );
      }
      if (text.length > 6000) {
        return jsonResponse(
          { error: 'El texto supera el límite máximo permitido (6000 caracteres).' },
          400,
          corsHeaders
        );
      }

      const systemPrompt = buildSystemPrompt(level, examStyle);
      const userPrompt = buildUserPrompt({ text, level, examStyle, prompt, checklist, minWords, maxWords });

      const attempts = [];
      const errors = [];

      // CASCADA 1: Google Gemini
      if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim()) {
        attempts.push('gemini');
        try {
          const raw = await callGemini(env.GEMINI_API_KEY.trim(), systemPrompt, userPrompt);
          const parsed = normalizeEvaluation(parseJsonSafe(raw), level);
          return jsonResponse({ ...parsed, provider: 'gemini', providerLabel: 'Google Gemini' }, 200, corsHeaders);
        } catch (err) {
          errors.push(`Gemini: ${err.message}`);
        }
      }

      // CASCADA 2: Groq Cloud
      if (env.GROQ_API_KEY && env.GROQ_API_KEY.trim()) {
        attempts.push('groq');
        try {
          const raw = await callGroq(env.GROQ_API_KEY.trim(), systemPrompt, userPrompt);
          const parsed = normalizeEvaluation(parseJsonSafe(raw), level);
          return jsonResponse({ ...parsed, provider: 'groq', providerLabel: 'Groq (Llama 3.3 70B)' }, 200, corsHeaders);
        } catch (err) {
          errors.push(`Groq: ${err.message}`);
        }
      }

      // CASCADA 3: OpenRouter
      if (env.OPENROUTER_API_KEY && env.OPENROUTER_API_KEY.trim()) {
        attempts.push('openrouter');
        try {
          const raw = await callOpenRouter(env.OPENROUTER_API_KEY.trim(), systemPrompt, userPrompt);
          const parsed = normalizeEvaluation(parseJsonSafe(raw), level);
          return jsonResponse({ ...parsed, provider: 'openrouter', providerLabel: 'OpenRouter Free' }, 200, corsHeaders);
        } catch (err) {
          errors.push(`OpenRouter: ${err.message}`);
        }
      }

      if (!attempts.length) {
        return jsonResponse(
          { error: 'No hay ninguna API key configurada en Cloudflare Workers (GEMINI_API_KEY, GROQ_API_KEY u OPENROUTER_API_KEY).' },
          503,
          corsHeaders
        );
      }

      return jsonResponse(
        {
          error: 'Todos los proveedores gratuitos están temporalmente saturados o devolvieron error. Inténtalo de nuevo en unos segundos.',
          details: errors
        },
        502,
        corsHeaders
      );
    }


    // 3) Endpoint de evaluación de Speaking (Laboratorio Oral)
    if (request.method === 'POST' && url.pathname === '/evaluate-speaking') {
      let body;
      try { body = await request.json(); } catch {
        return jsonResponse({ error: 'JSON inválido en la petición.' }, 400, corsHeaders);
      }
      const transcript = String(body.transcript || '').trim();
      const level = String(body.level || 'B1').toUpperCase();
      const mode = String(body.mode || 'interview');
      const prompt = String(body.prompt || '');
      const keywords = Array.isArray(body.keywords) ? body.keywords : [];

      if (transcript.length < 15) {
        return jsonResponse({ error: 'La intervención es demasiado corta. Habla al menos unas frases en inglés antes de evaluar.' }, 400, corsHeaders);
      }
      const sysPrompt = `You are an official, encouraging Cambridge English & EOI oral examiner for CEFR level ${level}.
Evaluate the student's spoken English transcript (note: minor speech-to-text punctuation slips should be forgiven; focus on real spoken grammar, vocabulary, fluency/cohesion and task relevance).
Return ALL feedback, comments, summary, strengths and explanations in clear, natural Spanish.
Keep "original", "corrected", and "improvedVersion" in natural spoken English.
Return ONLY valid JSON:
{
  "overallScore": 0-100,
  "cefrEstimate": "A1|A2|B1|B2|C1|C2",
  "passed": true|false,
  "rubric": {
    "content": { "score": 0-5, "max": 5, "comment": "Adecuación a la pregunta y extensión en español" },
    "communicative": { "score": 0-5, "max": 5, "comment": "Fluidez, naturalidad y tono oral en español" },
    "organisation": { "score": 0-5, "max": 5, "comment": "Conectores y cohesión del discurso en español" },
    "language": { "score": 0-5, "max": 5, "comment": "Gramática y vocabulario hablado en español" }
  },
  "summary": "Valoración oral constructiva en español (2-3 frases).",
  "strengths": ["Punto fuerte 1 en español", "Punto fuerte 2 en español"],
  "corrections": [
    {
      "original": "phrase from transcript",
      "corrected": "more natural spoken English phrase",
      "explanation": "Explicación clara en español",
      "type": "grammar|vocab|fluency|register"
    }
  ],
  "improvedVersion": "Natural spoken model response at level ${level} preserving the student's own ideas."
}`;
      const usrPrompt = `CEFR Level: ${level}
Mode: ${mode === 'monologue' ? 'Timed Monologue' : 'Examiner Interview Question'}
Prompt: ${prompt}
Target keywords/connectors: ${keywords.join(', ') || '(None)'}

STUDENT SPOKEN TRANSCRIPT:
"""
${transcript}
"""

Evaluate now and return ONLY the strict JSON object.`;

      return await runCascade(env, sysPrompt, usrPrompt, level, corsHeaders, normalizeEvaluation);
    }

    // 4) Endpoint de corrección de Reflexiones de Lectura (Reading)
    if (request.method === 'POST' && url.pathname === '/evaluate-reading-reflection') {
      let body;
      try { body = await request.json(); } catch {
        return jsonResponse({ error: 'JSON inválido en la petición.' }, 400, corsHeaders);
      }
      const text = String(body.text || '').trim();
      const level = String(body.level || 'B1').toUpperCase();
      const title = String(body.title || '');
      const prompt = String(body.prompt || '');

      if (text.length < 15) {
        return jsonResponse({ error: 'Escribe al menos 1 o 2 frases en inglés antes de corregir.' }, 400, corsHeaders);
      }
      const sysPrompt = `You are a supportive English tutor for Spanish-speaking learners at CEFR level ${level}.
Evaluate this short reading reflection (2-4 sentences). Write ALL feedback and explanations in clear Spanish.
Keep "original", "corrected", and "improvedVersion" in natural English.
Return ONLY valid JSON:
{
  "overallScore": 0-100,
  "cefrEstimate": "A1|A2|B1|B2|C1|C2",
  "passed": true|false,
  "rubric": {
    "content": { "score": 0-5, "max": 5, "comment": "Respuesta a la pregunta en español" },
    "communicative": { "score": 0-5, "max": 5, "comment": "Naturalidad y tono en español" },
    "organisation": { "score": 0-5, "max": 5, "comment": "Conectores y claridad en español" },
    "language": { "score": 0-5, "max": 5, "comment": "Gramática y vocabulario en español" }
  },
  "summary": "Valoración breve y motivadora en español (1-2 frases).",
  "strengths": ["Acierto 1 en español"],
  "corrections": [
    {
      "original": "exact phrase from student",
      "corrected": "corrected natural English phrase",
      "explanation": "Explicación clara en español",
      "type": "grammar|vocab|spelling|style"
    }
  ],
  "improvedVersion": "Polished 2-4 sentence version at level ${level} keeping the student's ideas."
}`;
      const usrPrompt = `CEFR Level: ${level}
Reading title: ${title}
Reflection prompt: ${prompt}

STUDENT REFLECTION:
"""
${text}
"""

Evaluate now and return ONLY the strict JSON object.`;

      return await runCascade(env, sysPrompt, usrPrompt, level, corsHeaders, normalizeEvaluation);
    }

    // 5) Endpoint de explicación detallada para Banco de Fallos
    if (request.method === 'POST' && url.pathname === '/explain-mistake') {
      let body;
      try { body = await request.json(); } catch {
        return jsonResponse({ error: 'JSON inválido en la petición.' }, 400, corsHeaders);
      }
      const prompt = String(body.prompt || '').trim();
      const correct = String(body.correct || '').trim();
      const level = String(body.level || 'B1').toUpperCase();
      const existing = String(body.explanation || '').trim();

      const sysPrompt = `You are a clear, friendly English teacher for Spanish-speaking students (CEFR ${level}).
Explain concisely in Spanish WHY the correct answer is right, contrasting it with the typical Spanish speaker trap, and give 2 practical English examples with Spanish translation.
Return ONLY valid JSON:
{
  "ruleTitle": "Nombre corto de la regla en español",
  "explanationEs": "Explicación clara y directa en español (2-4 frases)",
  "tipEs": "Truco rápido para no volver a fallarla",
  "examples": [
    { "en": "Example sentence 1", "es": "Traducción 1" },
    { "en": "Example sentence 2", "es": "Traducción 2" }
  ]
}`;
      const usrPrompt = `CEFR Level: ${level}
Question / Mistake context: ${prompt}
Correct answer: ${correct}
Short note already shown: ${existing}

Return ONLY the strict JSON object.`;

      return await runCascade(env, sysPrompt, usrPrompt, level, corsHeaders, (obj) => ({
        ruleTitle: String(obj.ruleTitle || 'Regla clave'),
        explanationEs: String(obj.explanationEs || ''),
        tipEs: String(obj.tipEs || ''),
        examples: Array.isArray(obj.examples) ? obj.examples.slice(0, 3).map(e => ({ en: String(e?.en || ''), es: String(e?.es || '') })) : []
      }));
    }


    // 6) Endpoint de turno de Conversación IA (Sliding Window + JSON breve + Groq prioritario por velocidad)
    if (request.method === 'POST' && url.pathname === '/conversation-turn') {
      let body;
      try { body = await request.json(); } catch {
        return jsonResponse({ error: 'JSON inválido en la petición.' }, 400, corsHeaders);
      }
      const level = String(body.level || 'B1').toUpperCase();
      const topicTitle = String(body.topicTitle || 'General English Conversation');
      const scenario = String(body.scenario || '');
      const aiRole = String(body.aiRole || 'friendly native English conversation partner');
      const targetVocab = Array.isArray(body.targetVocab) ? body.targetVocab.slice(0, 10) : [];
      const userMessage = String(body.userMessage || '').trim();
      const history = Array.isArray(body.history) ? body.history.slice(-6) : []; // Sliding window: max 6 turns

      if (!userMessage || userMessage.length < 2) {
        return jsonResponse({ error: 'Escribe o dicta tu respuesta en inglés.' }, 400, corsHeaders);
      }
      if (userMessage.length > 1200) {
        return jsonResponse({ error: 'El turno es demasiado largo (máximo 1200 caracteres).' }, 400, corsHeaders);
      }

      const sysPrompt = `You are roleplaying as a ${aiRole} in a live English practice conversation with a Spanish-speaking learner at CEFR level ${level}.
Topic: ${topicTitle}. Scenario: ${scenario}.
RULES:
- Reply naturally IN CHARACTER in English strictly calibrated to CEFR ${level} (short, lively, 2-3 sentences max, ending with a natural follow-up question to keep the conversation flowing).
- Provide a brief natural Spanish translation of your reply in "replyEs".
- Check the student's LAST message: ONLY if there is a genuine grammar/vocabulary/register mistake for level ${level}, provide "correction" (the corrected English sentence) and "tipEs" (1 concise sentence in Spanish explaining why). If the student's message is good/natural, return "" for both "correction" and "tipEs".
- Gently encourage or weave in target vocabulary when natural: ${targetVocab.join(', ') || 'none'}.
- Return ONLY valid JSON (no markdown fences):
{
  "replyEn": "Your natural in-character English reply (2-3 sentences).",
  "replyEs": "Traducción breve al español de tu respuesta.",
  "correction": "",
  "tipEs": ""
}`;

      const histText = history.length
        ? history.map(h => `${h.role === 'user' ? 'STUDENT' : 'PARTNER'}: ${String(h.text || '').slice(0, 350)}`).join('\n')
        : '(Conversation just started)';

      const usrPrompt = `RECENT CONVERSATION (last turns):
${histText}

STUDENT'S NEW MESSAGE:
"${userMessage}"

Respond in character and return ONLY the strict JSON object.`;

      return await runCascade(env, sysPrompt, usrPrompt, level, corsHeaders, (obj) => ({
        replyEn: String(obj.replyEn || "That's interesting! Could you tell me a bit more?"),
        replyEs: String(obj.replyEs || ''),
        correction: String(obj.correction || '').trim(),
        tipEs: String(obj.tipEs || '').trim()
      }), ['groq', 'gemini', 'openrouter']);
    }

    // 7) Endpoint de preparación rápida para Tema Libre personalizado
    if (request.method === 'POST' && url.pathname === '/conversation-prep') {
      let body;
      try { body = await request.json(); } catch {
        return jsonResponse({ error: 'JSON inválido en la petición.' }, 400, corsHeaders);
      }
      const level = String(body.level || 'B1').toUpperCase();
      const customTopic = String(body.customTopic || '').trim();
      const tone = String(body.tone || 'friendly');
      if (customTopic.length < 3) {
        return jsonResponse({ error: 'Describe brevemente el tema que quieres practicar.' }, 400, corsHeaders);
      }

      const sysPrompt = `You are an expert Cambridge/EOI English teacher designing a quick pre-conversation warm-up for a Spanish-speaking student at CEFR level ${level}.
Topic requested: "${customTopic}". Tone: ${tone}.
Return ONLY valid JSON:
{
  "aiName": "Short character name and role (e.g. Alex (Interviewer))",
  "aiRole": "concise English role description",
  "scenario": "Descripción breve del contexto en español (1-2 frases)",
  "goal": "Objetivo comunicativo breve en español",
  "openerEn": "Natural engaging opening message in English at level ${level} (1-2 sentences ending with a question).",
  "openerEs": "Traducción al español del mensaje inicial.",
  "vocab": [
    { "en": "term 1", "es": "traducción", "pron": "pronunciación aproximada", "ex": "Short example in English." }
  ],
  "phrases": [
    { "en": "useful idiom or connector", "es": "traducción", "use": "cuándo usarla" }
  ],
  "starters": ["Possible opening reply 1 in English", "Possible opening reply 2 in English"]
}
Provide 5 vocab items, 4 phrases, and 2 starters calibrated strictly to level ${level}.`;

      const usrPrompt = `Generate the custom conversation warm-up for "${customTopic}" at CEFR ${level}. Return ONLY strict JSON.`;

      return await runCascade(env, sysPrompt, usrPrompt, level, corsHeaders, (obj) => ({
        aiName: String(obj.aiName || 'Alex (Tutor)'),
        aiRole: String(obj.aiRole || 'friendly English conversation partner'),
        scenario: String(obj.scenario || customTopic),
        goal: String(obj.goal || 'Mantén una conversación fluida de 4 a 6 turnos.'),
        openerEn: String(obj.openerEn || `Hi! Let's talk about ${customTopic}. What are your thoughts on it?`),
        openerEs: String(obj.openerEs || ''),
        vocab: Array.isArray(obj.vocab) ? obj.vocab.slice(0, 6).map(v => ({
          en: String(v?.en || ''), es: String(v?.es || ''), pron: String(v?.pron || ''), ex: String(v?.ex || '')
        })) : [],
        phrases: Array.isArray(obj.phrases) ? obj.phrases.slice(0, 5).map(p => ({
          en: String(p?.en || ''), es: String(p?.es || ''), use: String(p?.use || '')
        })) : [],
        starters: Array.isArray(obj.starters) ? obj.starters.slice(0, 3).map(String) : []
      }), ['groq', 'gemini', 'openrouter']);
    }

    // 8) Endpoint de evaluación final de Conversación IA (rúbrica oficial)
    if (request.method === 'POST' && url.pathname === '/evaluate-conversation') {
      let body;
      try { body = await request.json(); } catch {
        return jsonResponse({ error: 'JSON inválido en la petición.' }, 400, corsHeaders);
      }
      const level = String(body.level || 'B1').toUpperCase();
      const topicTitle = String(body.topicTitle || 'Conversación');
      const userTurns = Array.isArray(body.userTurns) ? body.userTurns.map(String).filter(Boolean) : [];
      const usedVocab = Array.isArray(body.usedVocab) ? body.usedVocab : [];

      if (userTurns.length < 1) {
        return jsonResponse({ error: 'Participa al menos en 1 o 2 turnos antes de evaluar la conversación.' }, 400, corsHeaders);
      }

      const sysPrompt = `You are an official Cambridge English & EOI speaking examiner for CEFR level ${level}.
Evaluate the student's performance across their turns in this conversation on "${topicTitle}".
Write ALL feedback, comments, summary, strengths and explanations in clear, natural Spanish.
Keep "original", "corrected", and "improvedVersion" in natural English.
Return ONLY valid JSON:
{
  "overallScore": 0-100,
  "cefrEstimate": "A1|A2|B1|B2|C1|C2",
  "passed": true|false,
  "rubric": {
    "content": { "score": 0-5, "max": 5, "comment": "Desarrollo de ideas e interacción en español" },
    "communicative": { "score": 0-5, "max": 5, "comment": "Naturalidad, fluidez y registro en español" },
    "organisation": { "score": 0-5, "max": 5, "comment": "Cohesión y conectores conversacionales en español" },
    "language": { "score": 0-5, "max": 5, "comment": "Gramática, precisión y variedad léxica en español" }
  },
  "summary": "Valoración global constructiva en español (2-3 frases).",
  "strengths": ["Punto fuerte 1 en español", "Punto fuerte 2 en español"],
  "corrections": [
    {
      "original": "phrase from student's turns",
      "corrected": "natural corrected English phrase",
      "explanation": "Explicación clara en español",
      "type": "grammar|vocab|register|fluency"
    }
  ],
  "improvedVersion": "A polished 3-4 sentence summary/model intervention at level ${level} showing how a strong speaker would express the student's key ideas."
}`;

      const usrPrompt = `CEFR Level: ${level}
Topic: ${topicTitle}
Target vocabulary used by student: ${usedVocab.join(', ') || '(None)'}

STUDENT'S TURNS IN ORDER:
${userTurns.map((t, i) => `Turn ${i + 1}: ${t}`).join('\n')}

Evaluate now and return ONLY the strict JSON object.`;

      return await runCascade(env, sysPrompt, usrPrompt, level, corsHeaders, normalizeEvaluation, ['gemini', 'groq', 'openrouter']);
    }

    return jsonResponse({ error: 'Ruta no encontrada. Usa /health, /evaluate-writing, /evaluate-speaking, /evaluate-reading-reflection, /explain-mistake, /conversation-turn, /conversation-prep o /evaluate-conversation.' }, 404, corsHeaders);
  }
};

function buildCorsHeaders(request, env) {
  const reqOrigin = (request.headers.get('Origin') || '').replace(/\/+$/, '');
  const allowedRaw = (env.ALLOWED_ORIGIN || '').trim();
  let originHeader = '*';
  if (allowedRaw) {
    const allowedList = allowedRaw.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
    originHeader = allowedList.includes(reqOrigin) ? reqOrigin : allowedList[0] || '*';
  }
  return {
    'Access-Control-Allow-Origin': originHeader,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function jsonResponse(data, status, corsHeaders) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders }
  });
}

function buildSystemPrompt(level, examStyle) {
  return `You are an official, supportive Cambridge English & EOI (Escuela Oficial de Idiomas) senior examiner for CEFR level ${level} (${examStyle}).
Evaluate the student's English writing strictly against official ${level} criteria:
1. Content (0-5): task completion, relevance, word count appropriateness.
2. Communicative Achievement (0-5): register, tone, conventions of the text type (email, essay, proposal, report, article, review).
3. Organisation (0-5): paragraphing, cohesion, linking words, punctuation.
4. Language (0-5): grammatical accuracy, range of structures expected at ${level}, vocabulary precision and spelling.

IMPORTANT RULES:
- Write ALL feedback, comments, summary, strengths and explanations in clear, natural Spanish (for a Spanish-speaking learner).
- Keep "original", "corrected", and "improvedVersion" in natural English.
- Return ONLY a valid JSON object matching this exact schema (no markdown fences, no extra prose):
{
  "overallScore": 0-100,
  "cefrEstimate": "A1|A2|B1|B2|C1|C2",
  "passed": true|false,
  "rubric": {
    "content": { "score": 0-5, "max": 5, "comment": "Breve comentario en español" },
    "communicative": { "score": 0-5, "max": 5, "comment": "Breve comentario en español" },
    "organisation": { "score": 0-5, "max": 5, "comment": "Breve comentario en español" },
    "language": { "score": 0-5, "max": 5, "comment": "Breve comentario en español" }
  },
  "summary": "Valoración general constructiva en español (2-3 frases).",
  "strengths": ["Punto fuerte 1 en español", "Punto fuerte 2 en español"],
  "corrections": [
    {
      "original": "exact wrong or awkward phrase from the student's text",
      "corrected": "natural corrected English phrase",
      "explanation": "Explicación pedagógica clara en español",
      "type": "grammar|vocab|spelling|register|punctuation"
    }
  ],
  "improvedVersion": "Complete polished version in English at target level ${level} preserving the student's own ideas."
}
- Include up to 8 of the most important corrections (if the text is flawless, return an empty array []).
- Be fair and realistic for level ${level}: do not fail a good A2 text for not using C1 inversion, and do expect real precision at C1/C2.`;
}

function buildUserPrompt({ text, level, examStyle, prompt, checklist, minWords, maxWords }) {
  const words = text.split(/\s+/).filter(Boolean).length;
  return `Target CEFR Level: ${level}
Exam format: ${examStyle}
Word count target: ${minWords}-${maxWords} words (Student wrote: ${words} words)
Task prompt: ${prompt || 'General writing task'}
Checklist items:
${checklist.length ? checklist.map((c, i) => `${i + 1}. ${c}`).join('\n') : '(None)'}

STUDENT WRITING:
"""
${text}
"""

Evaluate now and return ONLY the strict JSON object.`;
}

async function callGemini(apiKey, systemPrompt, userPrompt) {
  const model = 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.25,
        responseMimeType: 'application/json'
      }
    })
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${errText.slice(0, 140)}`);
  }
  const data = await res.json();
  const out = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!out) throw new Error('Respuesta vacía de Gemini');
  return out;
}

async function callGroq(apiKey, systemPrompt, userPrompt) {
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.25,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    })
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} ${errText.slice(0, 140)}`);
  }
  const data = await res.json();
  const out = data?.choices?.[0]?.message?.content;
  if (!out) throw new Error('Respuesta vacía de Groq');
  return out;
}

async function callOpenRouter(apiKey, systemPrompt, userPrompt) {
  const models = ['meta-llama/llama-3.3-70b-instruct:free', 'openrouter/free'];
  let lastErr = null;
  for (const model of models) {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://english-master.app',
        'X-Title': 'English Master AI Writing Evaluator'
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      })
    });
    if (res.ok) {
      const data = await res.json();
      const out = data?.choices?.[0]?.message?.content;
      if (out) return out;
    } else {
      const errText = await res.text().catch(() => '');
      lastErr = new Error(`${model}: HTTP ${res.status} ${errText.slice(0, 120)}`);
    }
  }
  throw lastErr || new Error('OpenRouter no devolvió contenido');
}

function parseJsonSafe(raw) {
  const cleaned = String(raw)
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first === -1 || last === -1) throw new Error('No se encontró objeto JSON válido');
  return JSON.parse(cleaned.slice(first, last + 1));
}

function normalizeEvaluation(obj, fallbackLevel) {
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || 0));
  const r = obj.rubric || {};
  const normDim = (d) => ({
    score: clamp(d?.score, 0, 5),
    max: 5,
    comment: String(d?.comment || 'Evaluado según criterios oficiales.')
  });
  const rubric = {
    content: normDim(r.content),
    communicative: normDim(r.communicative),
    organisation: normDim(r.organisation),
    language: normDim(r.language)
  };
  const sum20 = rubric.content.score + rubric.communicative.score + rubric.organisation.score + rubric.language.score;
  const computedPct = Math.round((sum20 / 20) * 100);
  const overallScore = typeof obj.overallScore === 'number' ? clamp(Math.round(obj.overallScore), 0, 100) : computedPct;

  return {
    overallScore,
    cefrEstimate: String(obj.cefrEstimate || fallbackLevel).toUpperCase(),
    passed: typeof obj.passed === 'boolean' ? obj.passed : overallScore >= 60,
    rubric,
    summary: String(obj.summary || 'Evaluación completada.'),
    strengths: Array.isArray(obj.strengths) ? obj.strengths.map(String).slice(0, 5) : [],
    corrections: Array.isArray(obj.corrections)
      ? obj.corrections.slice(0, 10).map((c) => ({
          original: String(c?.original || ''),
          corrected: String(c?.corrected || ''),
          explanation: String(c?.explanation || ''),
          type: String(c?.type || 'grammar')
        }))
      : [],
    improvedVersion: String(obj.improvedVersion || '')
  };
}


async function runCascade(env, sysPrompt, usrPrompt, level, corsHeaders, normalizer, order = ['gemini', 'groq', 'openrouter']) {
  const attempts = [];
  const errors = [];

  for (const prov of order) {
    if (prov === 'gemini' && env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim()) {
      attempts.push('gemini');
      try {
        const raw = await callGemini(env.GEMINI_API_KEY.trim(), sysPrompt, usrPrompt);
        const parsed = normalizer(parseJsonSafe(raw), level);
        return jsonResponse({ ...parsed, provider: 'gemini', providerLabel: 'Google Gemini' }, 200, corsHeaders);
      } catch (err) { errors.push(`Gemini: ${err.message}`); }
    } else if (prov === 'groq' && env.GROQ_API_KEY && env.GROQ_API_KEY.trim()) {
      attempts.push('groq');
      try {
        const raw = await callGroq(env.GROQ_API_KEY.trim(), sysPrompt, usrPrompt);
        const parsed = normalizer(parseJsonSafe(raw), level);
        return jsonResponse({ ...parsed, provider: 'groq', providerLabel: 'Groq (Llama 3.3 70B)' }, 200, corsHeaders);
      } catch (err) { errors.push(`Groq: ${err.message}`); }
    } else if (prov === 'openrouter' && env.OPENROUTER_API_KEY && env.OPENROUTER_API_KEY.trim()) {
      attempts.push('openrouter');
      try {
        const raw = await callOpenRouter(env.OPENROUTER_API_KEY.trim(), sysPrompt, usrPrompt);
        const parsed = normalizer(parseJsonSafe(raw), level);
        return jsonResponse({ ...parsed, provider: 'openrouter', providerLabel: 'OpenRouter Free' }, 200, corsHeaders);
      } catch (err) { errors.push(`OpenRouter: ${err.message}`); }
    }
  }
  if (!attempts.length) {
    return jsonResponse({ error: 'No hay ninguna API key configurada en Cloudflare Workers.' }, 503, corsHeaders);
  }
  return jsonResponse({ error: 'Todos los proveedores gratuitos están temporalmente saturados.', details: errors }, 502, corsHeaders);
}
