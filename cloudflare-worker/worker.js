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
          service: 'English Master AI Writing Evaluator',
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

    return jsonResponse({ error: 'Ruta no encontrada. Usa GET /health o POST /evaluate-writing.' }, 404, corsHeaders);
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
