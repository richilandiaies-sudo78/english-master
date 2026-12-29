/* ============================================================================
   ENGLISH MASTER · CONVERSATION & DEBATE LAB (A1 → C2)
   - Modo aparte accesible por cada nivel MCER (A1 a C2)
   - Fase 1: Preparación previa (vocabulario, frases hechas, audio y mini-reto)
   - Fase 2: Conversación / Debate IA en vivo (Sliding Window 6 turnos, voz gratis,
             tracker de vocabulario usado, corrección suave y evaluación final)
   - Tema Libre personalizado en cualquier nivel
   ============================================================================ */

window.ConversationLab = (() => {
  let activeCleanup = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function jsStr(str) {
    return esc(str).replace(/'/g, "\\'");
  }

  function cleanup() {
    if (window.AudioEngine) AudioEngine.stop();
    if (typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch {}
      activeCleanup = null;
    }
  }

  function getTopics() {
    return Array.isArray(window.CONVERSATION_TOPICS) ? window.CONVERSATION_TOPICS : [];
  }

  function renderCatalog(container, forcedLevel) {
    cleanup();
    const st = StorageManager.getState();
    let selectedLevel = forcedLevel || st.selectedLevel || 'A1';
    let selectedCat = 'ALL';
    let customLoading = false;
    let customError = '';
    let customInput = '';
    let customTone = 'friendly';

    function draw() {
      const allTopics = getTopics();
      const levelMeta = (window.CEFR_LEVELS || []).find(l => l.code === selectedLevel) || {
        code: selectedLevel, name: selectedLevel, color: '#4f46e5', gradient: 'linear-gradient(135deg,#4f46e5,#7c3aed)', icon: '💬'
      };
      const lvlTopics = allTopics.filter(t => t.cefr === selectedLevel);
      const cats = Array.from(new Set(lvlTopics.map(t => t.category)));
      const filtered = selectedCat === 'ALL' ? lvlTopics : lvlTopics.filter(t => t.category === selectedCat);

      container.innerHTML = `
        <div class="exercise-shell">
          <div class="card" style="background:${levelMeta.gradient};color:#fff;margin-bottom:18px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
              <div>
                <span class="pill" style="background:rgba(255,255,255,0.2);color:#fff;border:none;margin-bottom:8px;">💬 Modo Conversación & Debate IA · Optimizado (0 €)</span>
                <h1 style="font-size:1.6rem;margin:4px 0 6px;color:#fff;">Conversación y Debates · Nivel ${esc(selectedLevel)}</h1>
                <p style="opacity:0.92;font-size:0.94rem;max-width:650px;margin:0;">
                  Prepara primero el <strong>vocabulario específico y las frases hechas</strong> del tema, y después conversa por voz o texto con tu interlocutor IA (ventana deslizante de 6 turnos para ahorrar cuota gratuita).
                </p>
              </div>
              <button class="btn btn-white btn-sm" id="convBackHome">← Volver a Ruta ${esc(selectedLevel)}</button>
            </div>
          </div>

          <!-- Selector de nivel MCER -->
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            ${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map(code => {
              const cnt = allTopics.filter(t => t.cefr === code).length;
              const active = code === selectedLevel;
              return `
                <button class="btn btn-sm ${active ? 'btn-primary' : 'btn-secondary'}" data-conv-lvl="${code}">
                  ${code} (${cnt})
                </button>
              `;
            }).join('')}
          </div>

          <!-- Tarjeta de Tema Libre Personalizado -->
          <div class="card conv-custom-card" style="margin-bottom:18px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <div>
                <strong style="font-size:1.02rem;">✨ Crea tu propio tema de debate o situación (${esc(selectedLevel)})</strong>
                <div style="font-size:0.84rem;color:var(--text-muted);">Escribe cualquier tema (viajes, medicina, deportes, historia, entrevista...) y la IA te prepara vocabulario previo + conversación al instante.</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px;">
              <input
                type="text"
                id="convCustomTopic"
                value="${esc(customInput)}"
                placeholder="Ej: Alquilar un coche en Escocia / Debatir sobre redes sociales..."
                style="flex:1;min-width:220px;padding:10px 12px;border-radius:10px;border:1.5px solid var(--border);background:var(--surface);color:var(--text);font-size:0.92rem;"
              />
              <select id="convCustomTone" style="padding:10px 12px;border-radius:10px;border:1.5px solid var(--border);background:var(--surface);color:var(--text);font-size:0.88rem;">
                <option value="friendly" ${customTone === 'friendly' ? 'selected' : ''}>😊 Tono amigable</option>
                <option value="professional" ${customTone === 'professional' ? 'selected' : ''}>💼 Profesional / formal</option>
                <option value="debate" ${customTone === 'debate' ? 'selected' : ''}>⚖️ Debate crítico</option>
              </select>
              <button class="btn btn-primary btn-sm" id="btnStartCustomTopic" ${customLoading ? 'disabled' : ''}>
                ${customLoading ? '⏳ Preparando vocabulario...' : '🚀 Crear y practicar'}
              </button>
            </div>
            ${customError ? `<div style="margin-top:8px;color:var(--danger);font-size:0.84rem;font-weight:700;">❌ ${esc(customError)}</div>` : ''}
          </div>

          <!-- Filtro de categorías -->
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
            <button class="pill conv-cat-pill ${selectedCat === 'ALL' ? 'active' : ''}" data-conv-cat="ALL">Todos (${lvlTopics.length})</button>
            ${cats.map(cat => `
              <button class="pill conv-cat-pill ${selectedCat === cat ? 'active' : ''}" data-conv-cat="${esc(cat)}">${esc(cat)}</button>
            `).join('')}
          </div>

          <!-- Rejilla de temas del nivel -->
          <div class="grid-units">
            ${filtered.map(t => {
              const done = StorageManager.isCompleted(t.id, 'conversation');
              return `
                <div class="unit-card conv-topic-card" data-open-topic="${esc(t.id)}">
                  <div class="unit-top">
                    <div>
                      <div class="unit-num">${esc(t.cefr)} · ${esc(t.category)} ${done ? '· ✅ Practicado' : ''}</div>
                      <div class="unit-title">${esc(t.title)}</div>
                    </div>
                    <div class="unit-icon" style="background:${levelMeta.color};">${t.icon}</div>
                  </div>
                  <div class="unit-sub">${esc(t.subtitle)}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;font-size:0.8rem;color:var(--text-muted);">
                    <span>${t.aiAvatar} ${esc(t.aiName)}</span>
                    <span>📚 ${t.vocab.length} vocab · 💬 ${t.phrases.length} frases</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      document.getElementById('convBackHome').onclick = () => App.setTab('home');

      container.querySelectorAll('[data-conv-lvl]').forEach(btn => {
        btn.onclick = () => {
          selectedLevel = btn.dataset.convLvl;
          selectedCat = 'ALL';
          StorageManager.setPref('selectedLevel', selectedLevel);
          draw();
        };
      });

      container.querySelectorAll('[data-conv-cat]').forEach(btn => {
        btn.onclick = () => {
          selectedCat = btn.dataset.convCat;
          draw();
        };
      });

      container.querySelectorAll('[data-open-topic]').forEach(card => {
        card.onclick = () => {
          const topic = allTopics.find(x => x.id === card.dataset.openTopic);
          if (topic) openTopicSession(container, topic, selectedLevel);
        };
      });

      const inp = document.getElementById('convCustomTopic');
      if (inp) inp.oninput = (e) => { customInput = e.target.value; };
      const toneSel = document.getElementById('convCustomTone');
      if (toneSel) toneSel.onchange = (e) => { customTone = e.target.value; };

      const customBtn = document.getElementById('btnStartCustomTopic');
      if (customBtn) {
        customBtn.onclick = async () => {
          const title = customInput.trim();
          if (title.length < 3) {
            customError = 'Escribe un tema de al menos 3 caracteres.';
            draw();
            return;
          }
          if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
            customError = 'Configura tu Cloudflare Worker en Ajustes primero.';
            draw();
            return;
          }
          customError = '';
          customLoading = true;
          draw();
          try {
            const prep = await AIWritingEvaluator.prepareCustomTopic({
              level: selectedLevel,
              customTopic: title,
              tone: customTone
            });
            const customTopicObj = {
              id: 'conv_custom_' + Date.now(),
              cefr: selectedLevel,
              category: 'Tema Libre',
              icon: '✨',
              title,
              subtitle: prep.goal || 'Conversación libre personalizada',
              aiName: prep.aiName || 'Alex (Tutor)',
              aiAvatar: '🤖',
              aiRole: prep.aiRole || 'friendly English conversation partner',
              scenario: prep.scenario || title,
              goal: prep.goal || 'Mantén una conversación fluida y natural.',
              openerEn: prep.openerEn || `Hi! Let's talk about ${title}. What do you think?`,
              openerEs: prep.openerEs || '',
              vocab: prep.vocab || [],
              phrases: prep.phrases || [],
              starters: prep.starters || []
            };
            openTopicSession(container, customTopicObj, selectedLevel);
          } catch (err) {
            customError = err.message;
            customLoading = false;
            draw();
          }
        };
      }
    }

    draw();
  }

  function openTopicSession(container, topic, returnLevel) {
    cleanup();
    let phase = 'prep'; // 'prep' | 'chat'
    let drillIdx = 0;
    let drillRevealed = false;
    let drillScore = 0;
    let drillActive = false;

    // Chat state
    let messages = [
      { role: 'ai', en: topic.openerEn, es: topic.openerEs || '', showEs: false }
    ];
    let draft = '';
    let sending = false;
    let chatError = '';
    let autoSpeak = true;
    let listening = false;
    let showStarters = false;
    let usedVocabSet = new Set();
    let finalEval = null;
    let evalLoading = false;
    let evalError = '';

    const vocabTerms = (topic.vocab || []).map(v => v.en);

    function detectUsedVocab(text) {
      const low = String(text || '').toLowerCase();
      vocabTerms.forEach(term => {
        const clean = term.toLowerCase().replace(/\s*\(.*?\)/g, '').trim();
        if (clean.length >= 3 && low.includes(clean)) {
          usedVocabSet.add(term);
        }
      });
    }

    function countUserTurns() {
      return messages.filter(m => m.role === 'user').length;
    }

    function drawPrep() {
      const drillList = (topic.vocab || []).slice(0, 4);
      const curDrill = drillList[drillIdx];

      container.innerHTML = `
        <div class="exercise-shell">
          <div class="exercise-header">
            <button class="btn btn-secondary btn-sm" id="convBackCat">← Temas ${esc(topic.cefr)}</button>
            <span class="pill xp">${topic.icon} ${esc(topic.cefr)} · ${esc(topic.category)}</span>
          </div>

          <div class="card" style="margin-bottom:16px;">
            <h2 style="margin-bottom:6px;">${topic.icon} ${esc(topic.title)}</h2>
            <p style="color:var(--text-muted);margin-bottom:12px;">${esc(topic.scenario)}</p>
            <div style="padding:11px 14px;border-radius:12px;background:var(--primary-soft);font-size:0.88rem;margin-bottom:14px;">
              <strong>🎯 Objetivo:</strong> ${esc(topic.goal)} · <strong>Interlocutor:</strong> ${topic.aiAvatar} ${esc(topic.aiName)}
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="btnGoChatNow">💬 Empezar Conversación en Vivo →</button>
              ${drillList.length ? `<button class="btn btn-secondary" id="btnToggleDrill">${drillActive ? '🙈 Ocultar mini-reto' : '⚡ Mini-reto de vocabulario (0 tokens)'}</button>` : ''}
            </div>
          </div>

          ${drillActive && curDrill ? `
            <div class="card" style="margin-bottom:16px;border:2px solid var(--primary);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <strong>⚡ Calentamiento rápido (${drillIdx + 1} / ${drillList.length})</strong>
                <span class="pill xp">Aciertos: ${drillScore}</span>
              </div>
              <div style="text-align:center;padding:18px 10px;">
                <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:4px;">¿Recuerdas cómo decir esto o qué significa?</div>
                <div style="font-size:1.35rem;font-weight:800;margin-bottom:6px;">${esc(curDrill.en)}</div>
                <div style="font-family:monospace;color:var(--text-muted);font-size:0.86rem;margin-bottom:10px;">/${esc(curDrill.pron)}/</div>
                <button class="btn btn-secondary btn-sm" id="btnDrillSpeak">🔊 Escuchar</button>
                ${drillRevealed ? `
                  <div style="margin-top:14px;padding:12px;border-radius:10px;background:var(--success-soft);">
                    <strong style="color:var(--success);font-size:1.05rem;">${esc(curDrill.es)}</strong>
                    <div style="font-size:0.86rem;margin-top:4px;"><em>"${esc(curDrill.ex)}"</em></div>
                  </div>
                  <div style="display:flex;gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap;">
                    <button class="btn btn-success btn-sm" id="btnDrillKnown">✅ Lo sabía</button>
                    <button class="btn btn-secondary btn-sm" id="btnDrillReview">🔁 Repasar luego</button>
                  </div>
                ` : `
                  <div style="margin-top:14px;">
                    <button class="btn btn-primary btn-sm" id="btnDrillReveal">👁️ Ver significado y ejemplo</button>
                  </div>
                `}
              </div>
            </div>
          ` : ''}

          <div class="card" style="margin-bottom:16px;">
            <h3 style="margin-bottom:12px;">📚 Paso 1 · Vocabulario específico (${(topic.vocab || []).length} términos)</h3>
            <div class="conv-vocab-grid">
              ${(topic.vocab || []).map(v => `
                <div class="conv-vocab-card">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                    <div>
                      <strong style="font-size:0.98rem;color:var(--primary);">${esc(v.en)}</strong>
                      <div style="font-size:0.78rem;font-family:monospace;color:var(--text-muted);">/${esc(v.pron)}/</div>
                    </div>
                    <button class="icon-btn" style="width:30px;height:30px;" title="Escuchar" onclick="AudioEngine.speak('${jsStr(v.en)}', 0.94)">🔊</button>
                  </div>
                  <div style="font-weight:700;font-size:0.88rem;margin:6px 0 4px;">${esc(v.es)}</div>
                  <div style="font-size:0.82rem;color:var(--text-muted);font-style:italic;">"${esc(v.ex)}"</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card" style="margin-bottom:16px;">
            <h3 style="margin-bottom:12px;">🗣️ Paso 2 · Frases hechas y expresiones clave (${(topic.phrases || []).length})</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${(topic.phrases || []).map(p => `
                <div class="conv-phrase-row">
                  <div style="flex:1;">
                    <strong>${esc(p.en)}</strong>
                    <div style="font-size:0.85rem;color:var(--text-muted);">${esc(p.es)} · <span class="pill" style="font-size:0.72rem;padding:2px 7px;">${esc(p.use)}</span></div>
                  </div>
                  <button class="icon-btn" style="width:30px;height:30px;flex-shrink:0;" title="Escuchar" onclick="AudioEngine.speak('${jsStr(p.en)}', 0.94)">🔊</button>
                </div>
              `).join('')}
            </div>
            <div style="margin-top:16px;text-align:right;">
              <button class="btn btn-primary" id="btnGoChatBottom">💬 ¡Listo! Iniciar Conversación →</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('convBackCat').onclick = () => renderCatalog(container, returnLevel);
      const goChat = () => {
        phase = 'chat';
        draw();
        if (autoSpeak && window.AudioEngine) AudioEngine.speak(topic.openerEn, 0.96);
      };
      document.getElementById('btnGoChatNow').onclick = goChat;
      document.getElementById('btnGoChatBottom').onclick = goChat;

      const tgl = document.getElementById('btnToggleDrill');
      if (tgl) {
        tgl.onclick = () => {
          drillActive = !drillActive;
          drillIdx = 0;
          drillRevealed = false;
          drillScore = 0;
          draw();
        };
      }
      const spk = document.getElementById('btnDrillSpeak');
      if (spk && curDrill) spk.onclick = () => AudioEngine.speak(curDrill.en, 0.92);
      const rev = document.getElementById('btnDrillReveal');
      if (rev) rev.onclick = () => { drillRevealed = true; draw(); };
      const known = document.getElementById('btnDrillKnown');
      if (known) known.onclick = () => {
        drillScore++;
        if (drillIdx < drillList.length - 1) { drillIdx++; drillRevealed = false; }
        else { drillActive = false; if (window.showToast) showToast(`⚡ ¡Calentamiento listo! ${drillScore}/${drillList.length}`); }
        draw();
      };
      const review = document.getElementById('btnDrillReview');
      if (review) review.onclick = () => {
        if (drillIdx < drillList.length - 1) { drillIdx++; drillRevealed = false; }
        else { drillActive = false; }
        draw();
      };
    }

    function drawChat() {
      const userTurns = countUserTurns();
      const canSR = window.AudioEngine && AudioEngine.supportsRecognition();

      container.innerHTML = `
        <div class="exercise-shell">
          <div class="exercise-header">
            <button class="btn btn-secondary btn-sm" id="convBackPrep">← Vocabulario previo</button>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="pill xp">${esc(topic.cefr)} · Turnos: ${userTurns}</span>
              <button class="btn btn-secondary btn-sm" id="btnAutoSpeak">${autoSpeak ? '🔊 Auto-voz ON' : '🔇 Auto-voz OFF'}</button>
            </div>
          </div>

          <div class="card" style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
              <div>
                <h2 style="font-size:1.18rem;margin:0;">${topic.aiAvatar} ${esc(topic.aiName)} · ${esc(topic.title)}</h2>
                <div style="font-size:0.83rem;color:var(--text-muted);">${esc(topic.goal)}</div>
              </div>
              <button class="btn btn-success btn-sm" id="btnEvalConv" ${userTurns < 2 || evalLoading ? 'disabled' : ''} title="Participa al menos en 2 turnos para obtener tu evaluación oficial">
                ${evalLoading ? '⏳ Evaluando...' : '🏁 Terminar y Evaluar (+30 XP)'}
              </button>
            </div>

            <!-- Tracker de vocabulario objetivo -->
            ${vocabTerms.length ? `
              <div class="conv-tracker">
                <span style="font-size:0.78rem;font-weight:700;color:var(--text-muted);">🎯 Vocabulario usado (${usedVocabSet.size}/${vocabTerms.length}):</span>
                ${vocabTerms.map(t => `
                  <span class="conv-vocab-chip ${usedVocabSet.has(t) ? 'used' : ''}" data-insert-word="${esc(t)}" title="Pulsa para insertar en tu respuesta">${usedVocabSet.has(t) ? '✓ ' : ''}${esc(t)}</span>
                `).join('')}
              </div>
            ` : ''}

            <!-- Ventana de mensajes -->
            <div class="conv-chat-box" id="convChatBox">
              ${messages.map((m, idx) => {
                if (m.role === 'ai') {
                  return `
                    <div class="conv-msg ai">
                      <div class="conv-bubble ai">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                          <strong style="font-size:0.8rem;color:var(--primary);">${topic.aiAvatar} ${esc(topic.aiName)}</strong>
                          <div style="display:flex;gap:4px;">
                            <button class="icon-btn" style="width:26px;height:26px;font-size:0.8rem;" data-speak-msg="${idx}" title="Escuchar">🔊</button>
                            ${m.es ? `<button class="btn btn-secondary btn-sm" style="padding:2px 7px;font-size:0.72rem;" data-toggle-es="${idx}">${m.showEs ? 'Ocultar ES' : '🇪🇸'}</button>` : ''}
                          </div>
                        </div>
                        <div style="font-size:0.95rem;line-height:1.5;">${esc(m.en)}</div>
                        ${m.showEs && m.es ? `<div style="margin-top:6px;padding-top:6px;border-top:1px dashed var(--border);font-size:0.83rem;color:var(--text-muted);">${esc(m.es)}</div>` : ''}
                      </div>
                    </div>
                  `;
                }
                return `
                  <div class="conv-msg user">
                    <div class="conv-bubble user">
                      <div style="font-size:0.95rem;line-height:1.5;">${esc(m.en)}</div>
                    </div>
                    ${m.correction ? `
                      <div class="conv-micro-tip">
                        <strong>💡 Mejor así:</strong> <span style="color:var(--success);font-weight:700;">${esc(m.correction)}</span>
                        ${m.tipEs ? `<div style="color:var(--text-muted);margin-top:2px;">${esc(m.tipEs)}</div>` : ''}
                      </div>
                    ` : ''}
                  </div>
                `;
              }).join('')}
              ${sending ? `
                <div class="conv-msg ai">
                  <div class="conv-bubble ai" style="opacity:0.75;">⏳ ${esc(topic.aiName)} está respondiendo...</div>
                </div>
              ` : ''}
            </div>

            ${chatError ? `<div style="margin-top:10px;padding:10px;border-radius:10px;background:var(--danger-soft, #fee2e2);color:var(--danger);font-size:0.85rem;font-weight:700;">❌ ${esc(chatError)}</div>` : ''}

            <!-- Arrancadores / frases de ayuda plegables -->
            ${(topic.starters && topic.starters.length) ? `
              <div style="margin-top:10px;">
                <button class="btn btn-secondary btn-sm" id="btnToggleStarters" style="font-size:0.78rem;">
                  ${showStarters ? '🙈 Ocultar ideas de respuesta' : '💡 ¿En blanco? Ver ideas de respuesta'}
                </button>
                ${showStarters ? `
                  <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
                    ${topic.starters.map((s, si) => `
                      <button class="conv-starter-btn" data-starter-idx="${si}">💬 "${esc(s)}"</button>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            ` : ''}

            <!-- Input + Micrófono -->
            <div class="conv-input-row">
              <textarea
                id="convInput"
                class="writing-area"
                rows="2"
                placeholder="Escribe o dicta tu respuesta en inglés... (Enter para enviar)"
                ${sending ? 'disabled' : ''}
              >${esc(draft)}</textarea>
              <div style="display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:8px;">
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${canSR ? `
                    <button class="btn ${listening ? 'btn-danger' : 'btn-secondary'} btn-sm" id="btnConvMic" ${sending ? 'disabled' : ''}>
                      ${listening ? '🛑 Escuchando...' : '🎙️ Hablar (Voz gratis)'}
                    </button>
                  ` : ''}
                </div>
                <button class="btn btn-primary btn-sm" id="btnConvSend" ${sending ? 'disabled' : ''}>
                  ${sending ? '⏳ Enviando...' : 'Enviar ➤'}
                </button>
              </div>
            </div>
          </div>

          <!-- Panel de evaluación final -->
          <div id="convEvalBox">
            ${evalError ? `<div class="ai-eval-card" style="border-color:var(--danger);"><strong style="color:var(--danger);">❌ Error al evaluar:</strong> ${esc(evalError)}</div>` : ''}
          </div>
        </div>
      `;

      const chatBox = document.getElementById('convChatBox');
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

      const evalBox = document.getElementById('convEvalBox');
      if (finalEval && evalBox && window.AIWritingEvaluator) {
        AIWritingEvaluator.renderFeedback(evalBox, finalEval, topic.cefr);
      }

      document.getElementById('convBackPrep').onclick = () => { cleanup(); phase = 'prep'; draw(); };
      document.getElementById('btnAutoSpeak').onclick = () => { autoSpeak = !autoSpeak; draw(); };

      const stBtn = document.getElementById('btnToggleStarters');
      if (stBtn) stBtn.onclick = () => { showStarters = !showStarters; draw(); };

      container.querySelectorAll('[data-starter-idx]').forEach(b => {
        b.onclick = () => {
          draft = topic.starters[Number(b.dataset.starterIdx)] || '';
          showStarters = false;
          draw();
          const ta = document.getElementById('convInput');
          if (ta) ta.focus();
        };
      });

      container.querySelectorAll('[data-insert-word]').forEach(chip => {
        chip.onclick = () => {
          const w = chip.dataset.insertWord;
          draft = draft ? `${draft.trim()} ${w}` : w;
          draw();
          const ta = document.getElementById('convInput');
          if (ta) ta.focus();
        };
      });

      container.querySelectorAll('[data-speak-msg]').forEach(b => {
        b.onclick = () => {
          const m = messages[Number(b.dataset.speakMsg)];
          if (m && window.AudioEngine) AudioEngine.speak(m.en, 0.96);
        };
      });

      container.querySelectorAll('[data-toggle-es]').forEach(b => {
        b.onclick = () => {
          const m = messages[Number(b.dataset.toggleEs)];
          if (m) { m.showEs = !m.showEs; draw(); }
        };
      });

      const ta = document.getElementById('convInput');
      if (ta) {
        ta.oninput = (e) => { draft = e.target.value; };
        ta.onkeydown = (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendTurn();
          }
        };
      }

      const sendBtn = document.getElementById('btnConvSend');
      if (sendBtn) sendBtn.onclick = sendTurn;

      const micBtn = document.getElementById('btnConvMic');
      if (micBtn) {
        micBtn.onclick = () => {
          if (listening) return;
          listening = true;
          draw();
          AudioEngine.listenOnce(
            (txt) => {
              listening = false;
              draft = draft ? `${draft.trim()} ${txt}` : txt;
              draw();
            },
            (err) => {
              listening = false;
              chatError = 'Micrófono: ' + err;
              draw();
            },
            () => {
              if (listening) { listening = false; draw(); }
            }
          );
        };
      }

      const evalBtn = document.getElementById('btnEvalConv');
      if (evalBtn) {
        evalBtn.onclick = async () => {
          if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
            if (window.AIWritingEvaluator && evalBox) AIWritingEvaluator.renderUnconfiguredNotice(evalBox);
            return;
          }
          evalError = '';
          evalLoading = true;
          draw();
          try {
            const userTurnsList = messages.filter(m => m.role === 'user').map(m => m.en);
            finalEval = await AIWritingEvaluator.evaluateConversation({
              level: topic.cefr,
              topicTitle: topic.title,
              userTurns: userTurnsList,
              usedVocab: Array.from(usedVocabSet)
            });
            StorageManager.markCompleted(topic.id, 'conversation');
            StorageManager.addXP(30, `Conversación IA ${topic.cefr} completada`);
            if (StorageManager.recordAiEvaluation) {
              StorageManager.recordAiEvaluation({
                kind: 'conversation',
                cefr: topic.cefr,
                title: topic.title,
                score: finalEval.overallScore,
                cefrEstimate: finalEval.cefrEstimate,
                passed: finalEval.passed,
                summary: finalEval.summary,
                improvedVersion: finalEval.improvedVersion,
                provider: finalEval.providerLabel || finalEval.provider
              });
            }
          } catch (err) {
            evalError = err.message;
          } finally {
            evalLoading = false;
            draw();
          }
        };
      }
    }

    async function sendTurn() {
      const msg = draft.trim();
      if (!msg || sending) return;
      if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
        chatError = 'Conecta tu Cloudflare Worker en Ajustes para conversar con la IA.';
        draw();
        return;
      }
      chatError = '';
      detectUsedVocab(msg);
      const recentHistory = messages.slice(-6).map(m => ({ role: m.role, text: m.en }));
      const userEntry = { role: 'user', en: msg, correction: '', tipEs: '' };
      messages.push(userEntry);
      draft = '';
      sending = true;
      draw();

      try {
        const res = await AIWritingEvaluator.conversationTurn({
          level: topic.cefr,
          topicTitle: topic.title,
          scenario: topic.scenario,
          aiRole: topic.aiRole,
          targetVocab: vocabTerms,
          userMessage: msg,
          history: recentHistory
        });
        if (res.correction) {
          userEntry.correction = res.correction;
          userEntry.tipEs = res.tipEs || '';
        }
        messages.push({
          role: 'ai',
          en: res.replyEn,
          es: res.replyEs || '',
          showEs: false
        });
        if (autoSpeak && window.AudioEngine) AudioEngine.speak(res.replyEn, 0.96);
      } catch (err) {
        chatError = err.message;
      } finally {
        sending = false;
        draw();
      }
    }

    function draw() {
      if (phase === 'prep') drawPrep();
      else drawChat();
    }

    draw();
  }

  return { renderCatalog, cleanup };
})();
