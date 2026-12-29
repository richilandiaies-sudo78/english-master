/* =========================================================
   grammar-guide.js - Integrated Grammar -> Practice Engine
                      1. Full Unit Grammar Lesson (Rule, Formula,
                         ES Contrast, Tables, Errors, Quick Check)
                      2. Searchable Level Grammar Index & Irregular
                         Verbs Reference (inside Ruta A1-C2)
   ========================================================= */
window.GrammarGuide = (function () {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function speakBtn(text, label = '🔊', extraClass = 'icon-btn', style = '') {
    return `<button type="button" class="${extraClass}" data-gg-speak="${esc(text)}" title="Escuchar" ${style ? `style="${style}"` : ''}>${label}</button>`;
  }

  function bindSpeakButtons(root) {
    root.querySelectorAll('[data-gg-speak]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (window.AudioEngine) AudioEngine.speak(btn.dataset.ggSpeak, 0.96);
      };
    });
  }

  function getManual(unitId) {
    return (window.GRAMMAR_MANUAL && window.GRAMMAR_MANUAL[unitId]) || null;
  }

  function getVerbs() {
    return window.IRREGULAR_VERBS || [];
  }

  /* ---------------------------------------------------------
     MODE A: Full Unit Grammar Lesson (Paso 1 -> Paso 2)
     --------------------------------------------------------- */
  function renderUnitLesson(container, unit) {
    if (window.AudioEngine) AudioEngine.stop();
    const manual = getManual(unit.id);
    const done = StorageManager.isCompleted(unit.id, 'grammar');
    const qcAnswers = {};

    function draw() {
      const qcList = (manual && manual.quickCheck) || [];
      const allQcAnswered = qcList.length === 0 || Object.keys(qcAnswers).length === qcList.length;

      container.innerHTML = `
        <div class="exercise-shell">
          <div class="exercise-header">
            <button class="btn btn-secondary btn-sm" onclick="App.openUnit('${esc(unit.id)}')">← Volver a ${esc(unit.cefr)} · Unidad ${unit.number}</button>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" onclick="App.openGrammarManual('${esc(unit.cefr)}', 'verbs')">⚡ Verbos irregulares</button>
              <button class="btn btn-secondary btn-sm" onclick="App.openGrammarManual('${esc(unit.cefr)}', 'topics')">📚 Temario ${esc(unit.cefr)}</button>
            </div>
          </div>

          <div class="card grammar-hero-card" style="border-top:5px solid ${unit.color};margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
              <div>
                <div class="unit-num">Paso 1 · Gramática · Nivel ${esc(unit.cefr)} · Unidad ${unit.number}</div>
                <h1 style="font-size:1.45rem;margin-top:2px;">${unit.icon} ${esc(unit.title)}</h1>
                ${manual ? `<span class="pill" style="margin-top:8px;font-size:0.76rem;">📂 ${esc(manual.category)}</span>` : ''}
              </div>
              ${done ? `<span class="pill" style="background:var(--success-soft);color:var(--success);border-color:transparent;">✓ Completada</span>` : `<span class="pill xp">+15 XP al completar</span>`}
            </div>
            ${manual ? `<p style="margin-top:12px;font-size:0.96rem;line-height:1.6;">${esc(manual.overview)}</p>` : ''}
          </div>

          ${manual ? `
            <div class="card" style="margin-bottom:16px;">
              <h3 style="margin-bottom:10px;">1. Cuándo usar estas estructuras</h3>
              <ul class="grammar-list">
                ${manual.whenToUse.map(item => `<li>${esc(item)}</li>`).join('')}
              </ul>

              <h3 style="margin:18px 0 10px;">2. Fórmulas básicas</h3>
              <div class="grammar-formula-grid">
                <div class="formula-box aff">
                  <div class="formula-label">Afirmativa / Uso</div>
                  <div>${esc(manual.formula.aff)}</div>
                </div>
                <div class="formula-box neg">
                  <div class="formula-label">Negativa / Contraste</div>
                  <div>${esc(manual.formula.neg)}</div>
                </div>
                <div class="formula-box q">
                  <div class="formula-label">Pregunta / Clave</div>
                  <div>${esc(manual.formula.q)}</div>
                </div>
              </div>

              <div class="contrast-es-box" style="margin-top:16px;">
                <strong>Ojo desde el español:</strong> ${esc(manual.contrastES)}
              </div>
            </div>
          ` : ''}

          ${unit.grammar.map((g, idx) => `
            <div class="card" style="margin-bottom:16px;">
              <h3 style="margin-bottom:6px;">${manual ? `${idx + 3}. ` : `${idx + 1}. `}${esc(g.title)}</h3>
              <p style="color:var(--text-muted);font-size:0.93rem;margin-bottom:12px;">${esc(g.summary)}</p>
              <div style="overflow-x:auto;">
                <table class="grammar-table">
                  <thead>
                    <tr><th>Estructura</th><th>Ejemplo en inglés</th><th>Traducción / Nota</th><th>Audio</th></tr>
                  </thead>
                  <tbody>
                    ${g.rows.map(r => {
                      const speakText = (r[3] || r[1] || '').replace(/[→—–]/g, '. ').replace(/\s*\/\s*/g, ', ');
                      return `
                        <tr>
                          <td><strong>${esc(r[0])}</strong></td>
                          <td>${esc(r[1])}</td>
                          <td style="color:var(--text-muted);">${esc(r[2] || '')}</td>
                          <td>${speakBtn(speakText)}</td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `).join('')}

          ${(unit.errors && unit.errors.length > 0) ? `
            <div class="card" style="margin-bottom:16px;">
              <h3 style="margin-bottom:10px;">Errores frecuentes en esta unidad</h3>
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${unit.errors.slice(0, 4).map(err => `
                  <div class="error-pair-box">
                    <div class="err-wrong">✕ ${esc(err.wrong)}</div>
                    <div class="err-right" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                      <span>✓ ${esc(err.correct)}</span>
                      ${speakBtn(err.correct, '🔊', 'icon-btn', 'width:30px;height:30px;font-size:0.82rem;')}
                    </div>
                    <div class="err-note">${esc(err.explanation)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${qcList.length > 0 ? `
            <div class="card" style="margin-bottom:16px;border-left:4px solid var(--primary);">
              <h3 style="margin-bottom:4px;">Comprobación rápida (antes de pasar a práctica)</h3>
              <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:12px;">Responde estas ${qcList.length} preguntas rápidas para fijar la regla.</p>
              ${qcList.map((q, qi) => {
                const picked = qcAnswers[qi];
                const isAnswered = picked !== undefined;
                return `
                  <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border);">
                    <div style="font-weight:700;margin-bottom:8px;">${qi + 1}. ${esc(q.q)}</div>
                    <div class="options-list" style="margin:6px 0;">
                      ${q.options.map((opt, oi) => {
                        let cls = '';
                        if (isAnswered) {
                          if (oi === q.answer) cls = 'correct';
                          else if (oi === picked) cls = 'wrong';
                        }
                        return `<button type="button" class="option-btn ${cls}" data-qc-q="${qi}" data-qc-o="${oi}" ${isAnswered ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
                      }).join('')}
                    </div>
                    ${isAnswered ? `
                      <div class="feedback-box ${picked === q.answer ? 'ok' : 'err'}" style="margin-top:6px;">
                        ${picked === q.answer ? 'Correcto.' : 'Revisa la regla.'} ${esc(q.explanation)}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
              ${allQcAnswered ? `<div style="font-size:0.88rem;font-weight:700;color:var(--success);">Listo. Ya puedes marcar la gramática como completada y pasar a la práctica.</div>` : ''}
            </div>
          ` : ''}

          <div class="card" style="border-top:4px solid var(--success);">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
              <div>
                <h3>Paso 2 · Practica esta unidad ahora</h3>
                <p style="font-size:0.88rem;color:var(--text-muted);">Aplica la teoría en el orden recomendado: test, construcción de frases y detección de errores.</p>
              </div>
              <button class="btn btn-success" id="btnGrammarMarkDone">
                ${done ? '✓ Gramática guardada' : '✅ Marcar como completada (+15 XP)'}
              </button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">
              <button class="btn btn-primary btn-sm" id="goUnitQuiz">📝 Test Inteligente</button>
              <button class="btn btn-secondary btn-sm" id="goUnitSentences">🧩 Constructor de Frases</button>
              <button class="btn btn-secondary btn-sm" id="goUnitErrors">🕵️ Caza el Error</button>
              <button class="btn btn-secondary btn-sm" id="goUnitFlashcards">🧠 Flashcards SRS</button>
            </div>
          </div>
        </div>
      `;

      bindSpeakButtons(container);

      container.querySelectorAll('[data-qc-q]').forEach(btn => {
        btn.onclick = () => {
          const qi = Number(btn.dataset.qcQ);
          const oi = Number(btn.dataset.qcO);
          qcAnswers[qi] = oi;
          const q = qcList[qi];
          if (oi === q.answer && window.AudioEngine) AudioEngine.speak(q.options[q.answer], 0.96);
          draw();
        };
      });

      const markDoneIfNeeded = () => {
        if (!StorageManager.isCompleted(unit.id, 'grammar')) {
          StorageManager.markCompleted(unit.id, 'grammar');
          StorageManager.addXP(15, 'Gramática dominada');
        }
      };

      document.getElementById('btnGrammarMarkDone').onclick = () => {
        markDoneIfNeeded();
        App.openUnit(unit.id);
      };
      document.getElementById('goUnitQuiz').onclick = () => { markDoneIfNeeded(); App.startActivity(unit.id, 'quiz'); };
      document.getElementById('goUnitSentences').onclick = () => { markDoneIfNeeded(); App.startActivity(unit.id, 'sentences'); };
      document.getElementById('goUnitErrors').onclick = () => { markDoneIfNeeded(); App.startActivity(unit.id, 'errors'); };
      document.getElementById('goUnitFlashcards').onclick = () => { markDoneIfNeeded(); App.startActivity(unit.id, 'flashcards'); };
    }

    draw();
  }

  /* ---------------------------------------------------------
     MODE B: Level Grammar Index & Irregular Verbs (inside Ruta)
     --------------------------------------------------------- */
  function renderLevelManual(container, initialLevel = 'ALL', initialSubTab = 'topics') {
    if (window.AudioEngine) AudioEngine.stop();
    let subTab = initialSubTab === 'verbs' ? 'verbs' : 'topics';
    const ALL_LVLS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    let levelFilter = ALL_LVLS.includes(initialLevel) ? initialLevel : 'ALL';
    let query = '';
    let expandedId = null;

    function draw() {
      const units = StorageManager.getAllUnits().filter(u => ALL_LVLS.includes(u.cefr));
      const activeLvls = ALL_LVLS.filter(l => units.some(u => u.cefr === l));
      const verbs = getVerbs();
      const q = query.trim().toLowerCase();

      const filteredUnits = units.filter(u => {
        if (levelFilter !== 'ALL' && u.cefr !== levelFilter) return false;
        if (!q) return true;
        const m = getManual(u.id);
        const hay = [
          u.title, u.subtitle, u.cefr,
          ...u.grammar.map(g => `${g.title} ${g.summary}`),
          m ? `${m.category} ${m.overview} ${m.contrastES} ${m.formula.aff} ${m.formula.neg} ${m.formula.q}` : ''
        ].join(' ').toLowerCase();
        return hay.includes(q);
      });

      const filteredVerbs = verbs.filter(v => {
        if (levelFilter !== 'ALL' && v.level !== levelFilter) return false;
        if (!q) return true;
        return `${v.base} ${v.past} ${v.participle} ${v.es}`.toLowerCase().includes(q);
      });

      const backLvl = levelFilter === 'ALL' ? (StorageManager.getState().selectedLevel || 'A1') : levelFilter;

      container.innerHTML = `
        <div class="exercise-shell" style="max-width:980px;">
          <div class="exercise-header">
            <button class="btn btn-secondary btn-sm" onclick="App.setTab('home')">← Volver a la Ruta ${esc(backLvl)}</button>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn btn-sm ${subTab === 'topics' ? 'btn-primary' : 'btn-secondary'}" id="gmTabTopics">📘 Temario gramatical (${units.length})</button>
              <button class="btn btn-sm ${subTab === 'verbs' ? 'btn-primary' : 'btn-secondary'}" id="gmTabVerbs">⚡ Verbos irregulares (${verbs.length})</button>
            </div>
          </div>

          <div class="card" style="margin-bottom:18px;background:linear-gradient(135deg, #1e293b 0%, #334155 100%);color:#fff;border:none;">
            <h1 style="font-size:1.5rem;margin-bottom:6px;">
              ${subTab === 'topics' ? '📘 Guía de Gramática (A1 → C2)' : '⚡ Tabla de Verbos Irregulares (A1 → C2)'}
            </h1>
            <p style="opacity:0.9;font-size:0.94rem;">
              ${subTab === 'topics'
                ? 'Consulta cualquier regla explicada para hispanohablantes y salta directamente a su lección o a su práctica.'
                : 'Filtra por nivel o busca en inglés o español. Pulsa el altavoz para escuchar las tres formas seguidas.'}
            </p>
          </div>

          <div class="card" style="margin-bottom:16px;padding:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${['ALL', ...activeLvls].map(lvl => `
                  <button class="btn btn-sm ${levelFilter === lvl ? 'btn-primary' : 'btn-secondary'}" data-gm-lvl="${lvl}">
                    ${lvl === 'ALL' ? 'Todos' : lvl}
                  </button>
                `).join('')}
              </div>
              <input type="text" id="gmSearch" value="${esc(query)}" placeholder="${subTab === 'topics' ? 'Buscar regla (ej. passive, ago, should)...' : 'Buscar verbo (go, ir, bought)...'}" style="min-width:250px;flex:1;max-width:360px;" />
            </div>
          </div>

          ${subTab === 'topics' ? `
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${filteredUnits.length === 0 ? `<div class="card" style="text-align:center;color:var(--text-muted);">No hay reglas que coincidan con "${esc(query)}".</div>` : filteredUnits.map(u => {
                const m = getManual(u.id);
                const done = StorageManager.isCompleted(u.id, 'grammar');
                const open = expandedId === u.id;
                const lvlColors = { A1: '#4f46e5', A2: '#0891b2', B1: '#059669', B2: '#d97706', C1: '#7c3aed', C2: '#be123c' };
                const lvlColor = lvlColors[u.cefr] || '#4f46e5';
                return `
                  <div class="card grammar-index-card" style="border-left:4px solid ${lvlColor};">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
                      <div style="flex:1;min-width:220px;">
                        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
                          <span class="pill" style="font-size:0.72rem;padding:2px 8px;color:${lvlColor};border-color:transparent;background:color-mix(in srgb, ${lvlColor} 12%, var(--surface));">${esc(u.cefr)} · U${u.number}</span>
                          ${m ? `<span style="font-size:0.78rem;color:var(--text-muted);font-weight:700;">${esc(m.category)}</span>` : ''}
                          ${done ? `<span style="font-size:0.76rem;color:var(--success);font-weight:800;">✓ Dominada</span>` : ''}
                        </div>
                        <div style="font-size:1.08rem;font-weight:800;">${u.icon} ${esc(u.title)}</div>
                        <div style="font-size:0.86rem;color:var(--text-muted);margin-top:2px;">${u.grammar.map(g => esc(g.title)).join(' · ')}</div>
                      </div>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        <button class="btn btn-secondary btn-sm" data-gm-toggle="${esc(u.id)}">${open ? 'Ocultar resumen' : 'Ver resumen'}</button>
                        <button class="btn btn-primary btn-sm" onclick="App.openGrammarLesson('${esc(u.id)}')">📖 Lección</button>
                        <button class="btn btn-success btn-sm" onclick="App.startActivity('${esc(u.id)}', 'quiz')">🎮 Practicar</button>
                      </div>
                    </div>
                    ${open && m ? `
                      <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border);">
                        <p style="font-size:0.92rem;margin-bottom:10px;">${esc(m.overview)}</p>
                        <div class="grammar-formula-grid" style="margin-bottom:10px;">
                          <div class="formula-box aff"><div class="formula-label">Afirmativa</div><div>${esc(m.formula.aff)}</div></div>
                          <div class="formula-box neg"><div class="formula-label">Negativa</div><div>${esc(m.formula.neg)}</div></div>
                          <div class="formula-box q"><div class="formula-label">Pregunta</div><div>${esc(m.formula.q)}</div></div>
                        </div>
                        <div class="contrast-es-box"><strong>Ojo desde el español:</strong> ${esc(m.contrastES)}</div>
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="card">
              <div style="overflow-x:auto;">
                <table class="grammar-table">
                  <thead>
                    <tr><th>Nivel</th><th>Infinitivo</th><th>Pasado</th><th>Participio</th><th>Español</th><th>Pronunciación</th><th>Audio</th></tr>
                  </thead>
                  <tbody>
                    ${filteredVerbs.map(v => {
                      const speakText = `${v.base}, ${v.past.replace(/\//g, ' or ')}, ${v.participle.replace(/\//g, ' or ')}`;
                      return `
                        <tr>
                          <td><span class="pill" style="font-size:0.72rem;padding:2px 8px;">${esc(v.level)}</span></td>
                          <td><strong>${esc(v.base)}</strong></td>
                          <td><strong>${esc(v.past)}</strong></td>
                          <td><strong>${esc(v.participle)}</strong></td>
                          <td>${esc(v.es)}</td>
                          <td style="font-family:monospace;font-size:0.8rem;color:var(--text-muted);">${esc(v.pron)}</td>
                          <td>${speakBtn(speakText)}</td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
              <div style="margin-top:12px;font-size:0.84rem;color:var(--text-muted);">Mostrando ${filteredVerbs.length} de ${verbs.length} verbos irregulares frecuentes.</div>
            </div>
          `}
        </div>
      `;

      bindSpeakButtons(container);

      document.getElementById('gmTabTopics').onclick = () => { subTab = 'topics'; draw(); };
      document.getElementById('gmTabVerbs').onclick = () => { subTab = 'verbs'; draw(); };
      container.querySelectorAll('[data-gm-lvl]').forEach(b => {
        b.onclick = () => { levelFilter = b.dataset.gmLvl; draw(); };
      });
      container.querySelectorAll('[data-gm-toggle]').forEach(b => {
        b.onclick = () => {
          const id = b.dataset.gmToggle;
          expandedId = expandedId === id ? null : id;
          draw();
        };
      });
      const searchEl = document.getElementById('gmSearch');
      searchEl.oninput = (e) => {
        const pos = e.target.selectionStart;
        query = e.target.value;
        draw();
        const nextInp = document.getElementById('gmSearch');
        if (nextInp) { nextInp.focus(); try { nextInp.setSelectionRange(pos, pos); } catch (err) {} }
      };
    }

    draw();
  }

  return { renderUnitLesson, renderLevelManual };
})();
