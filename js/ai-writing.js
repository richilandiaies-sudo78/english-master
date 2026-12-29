/* ============================================================================
   ENGLISH MASTER · AI WRITING EVALUATOR (Cloudflare Worker Proxy)
   Cascada gratuita remota: Google Gemini -> Groq -> OpenRouter
   ============================================================================ */

window.AIWritingEvaluator = (() => {
  const LS_URL_KEY = 'english_master_ai_worker_url';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeUrl(raw) {
    return String(raw || '').trim().replace(/\/+$/, '');
  }

  function getWorkerUrl() {
    try {
      const local = normalizeUrl(localStorage.getItem(LS_URL_KEY) || '');
      if (local) return local;
    } catch {}
    const cfg = (window.AI_WORKER_CONFIG && window.AI_WORKER_CONFIG.workerUrl) || '';
    return normalizeUrl(cfg);
  }

  function setWorkerUrl(url) {
    const clean = normalizeUrl(url);
    try {
      if (clean) localStorage.setItem(LS_URL_KEY, clean);
      else localStorage.removeItem(LS_URL_KEY);
    } catch {}
    return clean;
  }

  function isConfigured() {
    return Boolean(getWorkerUrl());
  }

  async function testConnection(customUrl) {
    const base = normalizeUrl(customUrl !== undefined ? customUrl : getWorkerUrl());
    if (!base) {
      return { ok: false, error: 'Introduce primero la URL de tu Cloudflare Worker.' };
    }
    try {
      const res = await fetch(`${base}/health`, { method: 'GET' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data.error || `Error HTTP ${res.status}` };
      }
      return {
        ok: Boolean(data.ok),
        providers: data.providers || {},
        message: data.message || 'Conexión verificada.'
      };
    } catch (err) {
      return {
        ok: false,
        error: `No se pudo conectar con el Worker (${err.message}). Revisa la URL o tu conexión.`
      };
    }
  }

  async function evaluateWriting(payload) {
    return postEndpoint('/evaluate-writing', payload, true);
  }

  function typeLabel(t) {
    const map = {
      grammar: 'Gramática',
      vocab: 'Vocabulario',
      spelling: 'Ortografía',
      register: 'Registro',
      punctuation: 'Puntuación'
    };
    return map[String(t || '').toLowerCase()] || 'Estilo';
  }

  function renderFeedback(container, result, targetLevel) {
    if (!container || !result) return;
    const score = Number(result.overallScore) || 0;
    const passed = Boolean(result.passed);
    const scoreColor = score >= 80 ? 'var(--success)' : score >= 60 ? 'var(--primary)' : 'var(--warning)';
    const r = result.rubric || {};
    const dims = [
      { key: 'content', label: 'Contenido (Content)', data: r.content },
      { key: 'communicative', label: 'Adecuación y Registro (Communicative)', data: r.communicative },
      { key: 'organisation', label: 'Cohesión y Estructura (Organisation)', data: r.organisation },
      { key: 'language', label: 'Gramática y Léxico (Language)', data: r.language }
    ];

    const uid = 'aiEval_' + Math.random().toString(36).slice(2, 8);

    container.innerHTML = `
      <div class="ai-eval-card">
        <div class="ai-eval-header">
          <div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px;">
              <span class="pill" style="background:var(--primary-soft);color:var(--primary);font-weight:800;">
                🤖 Evaluado con ${esc(result.providerLabel || result.provider || 'IA')}
              </span>
              <span class="pill" style="background:${passed ? 'var(--success-soft)' : 'var(--warning-soft)'};color:${passed ? 'var(--success)' : 'var(--warning)'};font-weight:800;">
                ${passed ? '✅ Apto' : '📘 En progreso'} · Nivel estimado: ${esc(result.cefrEstimate || targetLevel || '')}
              </span>
            </div>
            <h3 style="margin:0;font-size:1.12rem;">Informe Oficial de Corrección</h3>
          </div>
          <div class="ai-score-ring" style="border-color:${scoreColor};color:${scoreColor};">
            <strong>${score}%</strong>
            <span>Nota</span>
          </div>
        </div>

        <p style="margin:12px 0 16px;font-size:0.94rem;line-height:1.55;">${esc(result.summary)}</p>

        <div class="ai-rubric-grid">
          ${dims.map(d => {
            const sc = (d.data && typeof d.data.score === 'number') ? d.data.score : 0;
            const mx = (d.data && d.data.max) || 5;
            const pct = Math.round((sc / mx) * 100);
            return `
              <div class="ai-rubric-item">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                  <strong style="font-size:0.86rem;">${esc(d.label)}</strong>
                  <span style="font-weight:800;color:var(--primary);font-size:0.88rem;">${sc} / ${mx}</span>
                </div>
                <div class="ai-rubric-bar"><div class="ai-rubric-fill" style="width:${pct}%;"></div></div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-top:6px;">${esc((d.data && d.data.comment) || '')}</div>
              </div>
            `;
          }).join('')}
        </div>

        ${Array.isArray(result.strengths) && result.strengths.length ? `
          <div class="ai-section-box" style="background:var(--success-soft);border-color:var(--success);">
            <strong style="display:block;margin-bottom:6px;color:var(--success);">🌟 Puntos fuertes</strong>
            <ul style="margin:0 0 0 18px;font-size:0.88rem;">
              ${result.strengths.map(s => `<li style="margin-bottom:4px;">${esc(s)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        <div style="margin-top:14px;">
          <strong style="display:block;margin-bottom:8px;font-size:0.92rem;">
            ✏️ Correcciones detalladas (${Array.isArray(result.corrections) ? result.corrections.length : 0})
          </strong>
          ${Array.isArray(result.corrections) && result.corrections.length ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${result.corrections.map(c => `
                <div class="ai-correction-item">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                    <span class="ai-corr-badge">${esc(typeLabel(c.type))}</span>
                  </div>
                  <div style="font-size:0.9rem;margin-bottom:4px;">
                    <span class="ai-corr-wrong">${esc(c.original)}</span>
                    <span style="margin:0 6px;color:var(--text-muted);">→</span>
                    <span class="ai-corr-right">${esc(c.corrected)}</span>
                  </div>
                  <div style="font-size:0.83rem;color:var(--text-muted);">${esc(c.explanation)}</div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div style="padding:10px 12px;border-radius:10px;background:var(--success-soft);font-size:0.88rem;color:var(--success);font-weight:600;">
              🎉 ¡No se detectaron errores importantes en tu redacción!
            </div>
          `}
        </div>

        ${result.improvedVersion ? `
          <div class="ai-section-box" style="margin-top:14px;background:var(--surface-2);border-color:var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <strong>✨ Versión mejorada (Nivel ${esc(targetLevel || result.cefrEstimate || '')})</strong>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" id="${uid}_speak">🔊 Escuchar</button>
                <button class="btn btn-secondary btn-sm" id="${uid}_copy">📋 Copiar</button>
              </div>
            </div>
            <div style="white-space:pre-line;font-size:0.92rem;line-height:1.6;">${esc(result.improvedVersion)}</div>
          </div>
        ` : ''}
      </div>
    `;

    const speakBtn = document.getElementById(`${uid}_speak`);
    if (speakBtn && window.AudioEngine) {
      speakBtn.onclick = () => AudioEngine.speak(result.improvedVersion, 0.94);
    }
    const copyBtn = document.getElementById(`${uid}_copy`);
    if (copyBtn) {
      const showCopied = () => {
        copyBtn.textContent = '✅ Copiado';
        setTimeout(() => { copyBtn.textContent = '📋 Copiar'; }, 1600);
      };
      const fallbackCopy = (text) => {
        try {
          const tmp = document.createElement('textarea');
          tmp.value = text;
          tmp.style.position = 'fixed';
          tmp.style.opacity = '0';
          document.body.appendChild(tmp);
          tmp.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(tmp);
          if (ok) showCopied();
        } catch {}
      };
      copyBtn.onclick = () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(result.improvedVersion)
            .then(showCopied)
            .catch(() => fallbackCopy(result.improvedVersion));
        } else {
          fallbackCopy(result.improvedVersion);
        }
      };
    }
  }

  function renderUnconfiguredNotice(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="ai-eval-card" style="border-color:var(--warning);">
        <strong style="display:block;margin-bottom:6px;color:var(--warning);">⚙️ Corrector IA pendiente de conectar</strong>
        <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:10px;">
          Para corregir tus redacciones con rúbrica oficial Cambridge/EOI usando APIs gratuitas (<code>Gemini → Groq → OpenRouter</code>), pega la URL de tu <strong>Cloudflare Worker</strong> en Ajustes (o en <code>js/ai-config.js</code>).
        </p>
        <button class="btn btn-primary btn-sm" id="btnGoAISettings">⚙️ Ir a Ajustes IA</button>
      </div>
    `;
    const btn = document.getElementById('btnGoAISettings');
    if (btn) {
      btn.onclick = () => {
        const tab = document.querySelector('.nav-tab[data-tab="settings"]');
        if (tab) tab.click();
      };
    }
  }

  function renderSettingsCard(container) {
    if (!container) return;
    const currentUrl = getWorkerUrl();
    const fromConfigFile = Boolean(window.AI_WORKER_CONFIG && normalizeUrl(window.AI_WORKER_CONFIG.workerUrl));

    container.innerHTML = `
      <div class="cloud-status-box ${currentUrl ? 'synced' : 'local'}" id="aiStatusBox" style="margin-bottom:12px;">
        <strong>${currentUrl ? '🤖 Worker configurado' : '⚪ Sin configurar'}</strong>
        · ${currentUrl ? esc(currentUrl) : 'Aún no has enlazado tu Cloudflare Worker gratuito.'}
      </div>
      <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:12px;">
        Tus API keys gratuitas (<strong>Gemini → Groq → OpenRouter</strong>) permanecen <strong>ocultas</strong> en los Secrets de Cloudflare Workers.
        ${fromConfigFile ? 'URL preinstalada desde <code>js/ai-config.js</code>.' : 'También puedes fijarla permanentemente en <code>js/ai-config.js</code>.'}
      </p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;">
        <input
          type="url"
          id="aiWorkerUrlInput"
          value="${esc(currentUrl)}"
          placeholder="https://english-master-ai.tu-subdominio.workers.dev"
          style="flex:1;min-width:230px;padding:9px 12px;border-radius:10px;border:1.5px solid var(--border);background:var(--surface);color:var(--text);font-size:0.9rem;"
        />
        <button class="btn btn-primary btn-sm" id="btnSaveAiUrl">💾 Guardar URL</button>
        <button class="btn btn-secondary btn-sm" id="btnTestAiUrl">🔌 Probar conexión</button>
      </div>
      <div id="aiTestResult" style="font-size:0.85rem;"></div>
    `;

    const input = document.getElementById('aiWorkerUrlInput');
    const resBox = document.getElementById('aiTestResult');
    const statusBox = document.getElementById('aiStatusBox');

    document.getElementById('btnSaveAiUrl').onclick = () => {
      setWorkerUrl(input.value);
      const effective = getWorkerUrl();
      input.value = effective;
      const usedDefault = !normalizeUrl(input.value) ? false : (effective === normalizeUrl(window.AI_WORKER_CONFIG && window.AI_WORKER_CONFIG.workerUrl) && fromConfigFile);
      statusBox.className = `cloud-status-box ${effective ? 'synced' : 'local'}`;
      statusBox.innerHTML = `<strong>${effective ? '🤖 Worker configurado' : '⚪ Sin configurar'}</strong> · ${effective ? esc(effective) : 'URL eliminada.'}`;
      if (effective) {
        resBox.innerHTML = usedDefault
          ? '<span style="color:var(--success);font-weight:700;">✅ URL activa (preconfigurada en <code>js/ai-config.js</code>). Pulsa "Probar conexión" para verificar los proveedores.</span>'
          : '<span style="color:var(--success);font-weight:700;">✅ URL guardada en este dispositivo. Pulsa "Probar conexión" para verificar los proveedores.</span>';
      } else {
        resBox.innerHTML = '<span style="color:var(--text-muted);">URL borrada.</span>';
      }
    };

    document.getElementById('btnTestAiUrl').onclick = async () => {
      const urlToTest = normalizeUrl(input.value) || getWorkerUrl();
      if (urlToTest) {
        setWorkerUrl(urlToTest);
        input.value = urlToTest;
      }
      resBox.innerHTML = '<span style="color:var(--primary);font-weight:600;">⏳ Probando conexión con Cloudflare Worker...</span>';
      const check = await testConnection(urlToTest);
      if (!check.ok && !check.providers) {
        statusBox.className = 'cloud-status-box error';
        statusBox.innerHTML = `<strong>❌ Sin conexión</strong> · ${esc(urlToTest || 'URL vacía')}`;
        resBox.innerHTML = `<span style="color:var(--danger);font-weight:700;">❌ ${esc(check.error)}</span>`;
        return;
      }
      const p = check.providers || {};
      statusBox.className = `cloud-status-box ${check.ok ? 'synced' : 'offline'}`;
      statusBox.innerHTML = `<strong>${check.ok ? '✅ Worker operativo' : '⚠️ Faltan API keys en Secrets'}</strong> · ${esc(urlToTest)}`;
      const badge = (name, active) =>
        `<span class="pill" style="margin-right:6px;background:${active ? 'var(--success-soft)' : 'var(--surface-2)'};color:${active ? 'var(--success)' : 'var(--text-muted)'};font-weight:700;">${active ? '✅' : '⚪'} ${name}</span>`;
      resBox.innerHTML = `
        <div style="margin-top:6px;">
          <div style="margin-bottom:6px;font-weight:700;color:${check.ok ? 'var(--success)' : 'var(--warning)'};">${esc(check.message)}</div>
          <div>${badge('1. Gemini', p.gemini)}${badge('2. Groq', p.groq)}${badge('3. OpenRouter', p.openrouter)}</div>
        </div>
      `;
    };
  }


  function cacheKeyFor(path, payload) {
    try {
      const s = path + '::' + JSON.stringify(payload);
      let h = 0;
      for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
      return 'em_ai_cache_' + h;
    } catch { return null; }
  }

  async function postEndpoint(path, payload, useCache = false) {
    const base = getWorkerUrl();
    if (!base) throw new Error('UNCONFIGURED');
    const cKey = useCache ? cacheKeyFor(path, payload) : null;
    if (cKey) {
      try {
        const hit = sessionStorage.getItem(cKey);
        if (hit) return JSON.parse(hit);
      } catch {}
    }
    const res = await fetch(`${base}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = Array.isArray(data.details) && data.details.length ? ` (${data.details.join(' · ')})` : '';
      throw new Error((data.error || `Error del servidor (${res.status})`) + detail);
    }
    if (cKey) {
      try { sessionStorage.setItem(cKey, JSON.stringify(data)); } catch {}
    }
    return data;
  }

  async function evaluateSpeaking(payload) {
    return postEndpoint('/evaluate-speaking', payload, true);
  }

  async function evaluateReadingReflection(payload) {
    return postEndpoint('/evaluate-reading-reflection', payload, true);
  }

  async function explainMistake(payload) {
    return postEndpoint('/explain-mistake', payload, true);
  }

  async function conversationTurn(payload) {
    return postEndpoint('/conversation-turn', payload, false);
  }

  async function prepareCustomTopic(payload) {
    return postEndpoint('/conversation-prep', payload, false);
  }

  async function evaluateConversation(payload) {
    return postEndpoint('/evaluate-conversation', payload, true);
  }

  function renderMistakeExplanation(container, data) {
    if (!container || !data) return;
    const exList = Array.isArray(data.examples) ? data.examples : [];
    container.innerHTML = `
      <div class="ai-eval-card" style="margin-top:10px;border-color:var(--primary);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong>💡 ${esc(data.ruleTitle || 'Explicación detallada')}</strong>
          <span class="pill" style="font-size:0.72rem;background:var(--primary-soft);color:var(--primary);font-weight:700;">🤖 ${esc(data.providerLabel || data.provider || 'IA')}</span>
        </div>
        <p style="font-size:0.9rem;margin-bottom:8px;line-height:1.55;">${esc(data.explanationEs || '')}</p>
        ${data.tipEs ? `<div style="padding:8px 10px;border-radius:8px;background:var(--warning-soft);font-size:0.84rem;margin-bottom:8px;"><strong>Truco rápido:</strong> ${esc(data.tipEs)}</div>` : ''}
        ${exList.length ? `
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${exList.map(ex => `
              <div style="padding:8px 10px;border-radius:8px;background:var(--surface-2);font-size:0.86rem;display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div><strong>${esc(ex.en)}</strong><div style="color:var(--text-muted);font-size:0.82rem;">${esc(ex.es)}</div></div>
                <button class="icon-btn" style="width:28px;height:28px;flex-shrink:0;" onclick="AudioEngine.speak('${esc(ex.en).replace(/'/g, "\\'")}', 0.94)">🔊</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  return {
    getWorkerUrl,
    setWorkerUrl,
    isConfigured,
    testConnection,
    evaluateWriting,
    evaluateSpeaking,
    evaluateReadingReflection,
    explainMistake,
    conversationTurn,
    prepareCustomTopic,
    evaluateConversation,
    renderMistakeExplanation,
    renderFeedback,
    renderUnconfiguredNotice,
    renderSettingsCard
  };
})();
