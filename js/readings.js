/* =========================================================
   readings.js - Graded Reading Library (A1, A2 & B1)
                 Multi-Speed Audio, Interactive Glossary,
                 Comprehension Quiz, Vocab-in-Context & Reflection
   ========================================================= */
window.ReadingLibrary = (function () {
  let fontSize = 1.04;
  let activeRec = null;

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function norm(str) {
    return String(str)
      .toLowerCase()
      .replace(/[.,!?;:'"¿¡-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanup() {
    if (window.AudioEngine) AudioEngine.stop();
    if (activeRec) {
      try { activeRec.stop(); } catch (e) {}
      activeRec = null;
    }
  }

  function countWords(text) {
    const m = String(text || '').trim().match(/\S+/g);
    return m ? m.length : 0;
  }

  function getAllReadings() {
    return window.GRADED_READINGS || [];
  }

  function isReadingDone(id) {
    return StorageManager.isCompleted('reading', id);
  }

  function renderCatalog(container) {
    cleanup();
    const readings = getAllReadings();
    let levelFilter = 'ALL';
    let catFilter = 'ALL';

    const categories = ['ALL', ...new Set(readings.map(r => r.category))];

    function draw() {
      const filtered = readings.filter(r =>
        (levelFilter === 'ALL' || r.cefr === levelFilter) &&
        (catFilter === 'ALL' || r.category === catFilter)
      );
      const doneCount = readings.filter(r => isReadingDone(r.id)).length;
      const wordsRead = readings
        .filter(r => isReadingDone(r.id))
        .reduce((acc, r) => acc + countWords(r.isDialogue ? r.dialogue.map(d => d.text).join(' ') : r.paragraphs.join(' ')), 0);

      container.innerHTML = `
        <div class="hero-card" style="background:linear-gradient(135deg, #0f766e 0%, #0284c7 55%, #4f46e5 100%);">
          <div>
            <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;opacity:0.88;letter-spacing:0.06em;">Biblioteca Graduada · A1 → C2</div>
            <h1>📖 Lecturas con Audio y Preguntas</h1>
            <p>Historias cortas, series por capítulos, artículos y diálogos escritos en inglés natural. Escucha a 3 velocidades, consulta el glosario y comprueba cuánto entiendes.</p>
            <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
              <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);">📚 ${readings.length} lecturas graduadas</span>
              <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);">✅ ${doneCount} completadas</span>
              <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);">📝 ${wordsRead} palabras leídas</span>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="btn btn-white" id="btnRandReading">🎲 Lectura aleatoria</button>
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:18px;">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:0.9rem;margin-right:4px;">Nivel:</strong>
            ${['ALL', ...['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].filter(lv => readings.some(r => r.cefr === lv))].map(l => `
              <button class="btn btn-sm ${levelFilter === l ? 'btn-primary' : 'btn-secondary'}" data-rlf="${l}">
                ${l === 'ALL' ? 'Todos' : 'Nivel ' + l}
              </button>
            `).join('')}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${categories.map(c => `
              <button class="btn btn-sm ${catFilter === c ? 'btn-primary' : 'btn-secondary'}" data-rcf="${esc(c)}">
                ${c === 'ALL' ? 'Todas' : esc(c)}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid-units">
          ${filtered.map(r => {
            const done = isReadingDone(r.id);
            const lvlColors = { A1: '#4f46e5', A2: '#0891b2', B1: '#059669', B2: '#d97706', C1: '#7c3aed', C2: '#be123c' };
            const lvlColor = lvlColors[r.cefr] || '#4f46e5';
            const wc = countWords(r.isDialogue ? r.dialogue.map(d => d.text).join(' ') : r.paragraphs.join(' '));
            return `
              <div class="unit-card" style="border-top:4px solid ${lvlColor};" data-open-reading="${esc(r.id)}">
                <div class="unit-top">
                  <div>
                    <div class="unit-num">${esc(r.cefr)} · ${esc(r.category)}${r.series ? ' · ' + esc(r.series) : ''}</div>
                    <div class="unit-title">${esc(r.title)}</div>
                  </div>
                  <div class="unit-icon" style="background:${lvlColor};">${r.icon || '📖'}</div>
                </div>
                <div class="unit-sub">${esc(r.summary)}</div>
                <div class="unit-meta">
                  <span>📝 ~${wc} palabras · ⏱️ ${r.readMin || 3} min</span>
                  <span style="color:${done ? 'var(--success)' : 'var(--primary)'};">${done ? '✓ Leída' : 'Leer →'}</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;

      container.querySelectorAll('[data-rlf]').forEach(b => {
        b.onclick = () => { levelFilter = b.dataset.rlf; draw(); };
      });
      container.querySelectorAll('[data-rcf]').forEach(b => {
        b.onclick = () => { catFilter = b.dataset.rcf; draw(); };
      });
      container.querySelectorAll('[data-open-reading]').forEach(card => {
        card.onclick = () => {
          const item = readings.find(x => x.id === card.dataset.openReading);
          if (item) openReading(container, item);
        };
      });
      document.getElementById('btnRandReading').onclick = () => {
        const pool = filtered.length ? filtered : readings;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) openReading(container, pick);
      };
    }

    draw();
  }

  function openReading(container, item) {
    cleanup();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let showGlossary = false;
    let answers = {};
    let vocabVals = {};
    let checked = false;
    let reflectionDraft = '';
    let showSampleRef = false;
    let refAiResult = null;
    let refAiLoading = false;
    let refAiError = '';
    let activeLine = -1;

    const fullPlainText = item.isDialogue
      ? item.dialogue.map(d => d.text).join(' ')
      : item.paragraphs.join(' ');

    function playAudio(rate) {
      if (item.isDialogue) {
        AudioEngine.speakDialogue(item.dialogue, rate, (i, sp) => {
          activeLine = i;
          const stEl = document.getElementById('rdAudioStatus');
          if (stEl) stEl.textContent = i >= 0 ? `🎙️ Hablando: ${sp}...` : '✅ Audio finalizado';
          container.querySelectorAll('.script-line').forEach((el, idx) => {
            el.classList.toggle('active-line', idx === i);
          });
        });
      } else {
        const stEl = document.getElementById('rdAudioStatus');
        if (stEl) stEl.textContent = '🔊 Reproduciendo lectura...';
        AudioEngine.speak(fullPlainText, rate, 0, 1.0, () => {
          const el = document.getElementById('rdAudioStatus');
          if (el) el.textContent = '✅ Audio finalizado';
        });
      }
    }

    function isVocabOk(v, val) {
      const clean = norm(val || '');
      const list = v.accepted || [v.answer];
      return list.some(a => norm(a) === clean);
    }

    function draw() {
      const totalQ = item.questions.length;
      const totalV = (item.vocabCheck || []).length;
      const totalAll = totalQ + totalV;
      let earned = 0;
      if (checked) {
        item.questions.forEach((q, i) => { if (answers[i] === q.answer) earned++; });
        (item.vocabCheck || []).forEach((v, i) => { if (isVocabOk(v, vocabVals[i])) earned++; });
      }
      const pct = totalAll ? Math.round((earned / totalAll) * 100) : 0;

      // Find next chapter if serialized
      const all = getAllReadings();
      const myIdx = all.findIndex(r => r.id === item.id);
      const nextItem = (myIdx >= 0 && myIdx + 1 < all.length && all[myIdx + 1].series && all[myIdx + 1].series === item.series)
        ? all[myIdx + 1]
        : null;

      container.innerHTML = `
        <div class="exercise-shell">
          <div class="exercise-header">
            <button class="btn btn-secondary btn-sm" id="rdBack">← Volver a la Biblioteca</button>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="pill xp">${esc(item.cefr)} · ${esc(item.category)}</span>
              <button class="btn btn-secondary btn-sm" id="rdFontDec" title="Texto más pequeño">A-</button>
              <button class="btn btn-secondary btn-sm" id="rdFontInc" title="Texto más grande">A+</button>
            </div>
          </div>

          <div class="card" style="margin-bottom:18px;">
            ${item.series ? `<div class="unit-num" style="margin-bottom:4px;">${esc(item.series)}</div>` : ''}
            <h1 style="font-size:1.5rem;margin-bottom:6px;">${item.icon || '📖'} ${esc(item.title)}</h1>
            <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:14px;">${esc(item.summary)}</p>

            <div style="padding:12px 14px;background:var(--surface-2);border-radius:12px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" id="rdSlow">🐢 0.72x</button>
                <button class="btn btn-primary btn-sm" id="rdPlay">🔊 Escuchar (1x)</button>
                <button class="btn btn-secondary btn-sm" id="rdFast">⚡ 1.12x</button>
                <button class="btn btn-secondary btn-sm" id="rdStop">⏹ Parar</button>
              </div>
              <div id="rdAudioStatus" style="font-size:0.82rem;font-weight:700;color:var(--primary);">Lee y escucha a la vez para afinar el oído</div>
            </div>

            <div class="reading-passage" style="font-size:${fontSize}rem;">
              ${item.isDialogue
                ? item.dialogue.map((line, i) => `
                    <div class="script-line ${i === activeLine ? 'active-line' : ''}" style="padding:7px 10px;border-radius:8px;margin-bottom:6px;display:flex;justify-content:space-between;gap:10px;align-items:flex-start;">
                      <div><strong>${esc(line.speaker)}:</strong> ${esc(line.text)}</div>
                      <button class="icon-btn" style="width:28px;height:28px;font-size:0.78rem;flex-shrink:0;" onclick="AudioEngine.speak('${esc(line.text).replace(/&#39;/g, "\\'")}', 0.94, ${i})">🔊</button>
                    </div>
                  `).join('')
                : item.paragraphs.map(p => `<p style="margin-bottom:14px;">${esc(p)}</p>`).join('')}
            </div>

            <div style="margin-top:14px;">
              <button class="btn btn-secondary btn-sm" id="rdToggleGloss">
                ${showGlossary ? '🙈 Ocultar glosario clave' : `📚 Ver glosario clave (${item.glossary.length} expresiones)`}
              </button>
              ${showGlossary ? `
                <div style="margin-top:12px;overflow-x:auto;">
                  <table class="grammar-table">
                    <thead><tr><th>Expresión</th><th>Significado</th><th>Pronunciación</th><th>Audio</th></tr></thead>
                    <tbody>
                      ${item.glossary.map(g => `
                        <tr>
                          <td><strong>${esc(g.en)}</strong></td>
                          <td>${esc(g.es)}</td>
                          <td style="font-family:monospace;color:var(--text-muted);">/${esc(g.pron)}/</td>
                          <td><button class="icon-btn" style="width:30px;height:30px;" onclick="AudioEngine.speak('${esc(g.en).replace(/&#39;/g, "\\'")}')">🔊</button></td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="card" style="margin-bottom:18px;">
            <h3 style="margin-bottom:14px;">1. Comprensión lectora (${totalQ} preguntas)</h3>
            ${item.questions.map((q, qi) => `
              <div style="margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border);">
                <div style="font-weight:800;margin-bottom:8px;">${qi + 1}. ${esc(q.q)}</div>
                <div class="options-list" style="margin:6px 0;">
                  ${q.options.map((opt, oi) => {
                    let cls = '';
                    if (checked) {
                      if (oi === q.answer) cls = 'correct';
                      else if (answers[qi] === oi && oi !== q.answer) cls = 'wrong';
                    } else if (answers[qi] === oi) {
                      cls = 'selected-opt';
                    }
                    return `<button class="option-btn ${cls}" data-rq="${qi}" data-ro="${oi}" ${checked ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
                  }).join('')}
                </div>
                ${checked ? `<div class="feedback-box ${answers[qi] === q.answer ? 'ok' : 'err'}" style="margin-top:6px;">${answers[qi] === q.answer ? '✅' : '❌'} ${esc(q.explanation)}</div>` : ''}
              </div>
            `).join('')}

            ${totalV > 0 ? `
              <h3 style="margin:20px 0 10px;">2. Vocabulario en contexto (${totalV} ítems)</h3>
              <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:12px;">Completa cada frase con una palabra o expresión que aparece en el texto:</p>
              ${item.vocabCheck.map((v, vi) => {
                const cur = vocabVals[vi] || '';
                const ok = checked && isVocabOk(v, cur);
                return `
                  <div style="margin-bottom:12px;padding:12px;border-radius:10px;background:var(--surface-2);">
                    <div style="font-weight:700;margin-bottom:6px;">${vi + 1}. ${esc(v.prompt)}</div>
                    <input type="text" class="cloze-input ${checked ? (ok ? 'cloze-ok' : 'cloze-err') : ''}" style="width:220px;text-align:left;" data-rv="${vi}" value="${esc(cur)}" placeholder="Escribe la palabra del texto..." ${checked ? 'disabled' : ''} autocomplete="off" />
                    ${checked ? `<span style="margin-left:10px;font-size:0.85rem;font-weight:700;color:${ok ? 'var(--success)' : 'var(--danger)'};">${ok ? '✅ Exacto' : `❌ Respuesta: ${esc(v.answer)}`}</span>` : ''}
                  </div>
                `;
              }).join('')}
            ` : ''}

            ${checked ? `
              <div class="feedback-box ${pct >= 60 ? 'ok' : 'err'}" style="text-align:center;margin-top:16px;">
                Resultado de la lectura: <strong>${earned} / ${totalAll} (${pct}%)</strong> ${pct >= 60 ? '· ¡Lectura superada! (+40 XP)' : '· Repasa el texto e inténtalo de nuevo.'}
              </div>
              <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap;">
                <button class="btn btn-primary" id="rdRetry">🔄 Repetir ejercicios</button>
                ${nextItem ? `<button class="btn btn-success" id="rdNextChap">Siguiente capítulo: ${esc(nextItem.title)} →</button>` : ''}
                <button class="btn btn-secondary" id="rdBack2">Volver a la Biblioteca</button>
              </div>
            ` : `
              <div style="text-align:right;margin-top:16px;">
                <button class="btn btn-primary" id="rdSubmit" ${Object.keys(answers).length < totalQ ? 'disabled' : ''}>✅ Comprobar respuestas</button>
              </div>
            `}
          </div>

          ${item.reflection ? `
            <div class="card">
              <h3 style="margin-bottom:6px;">3. Tu turno (Writing / Speaking libre)</h3>
              <p style="font-size:0.92rem;margin-bottom:10px;">${esc(item.reflection.prompt)}</p>
              <textarea id="rdRefText" class="writing-area" rows="4" placeholder="Escribe 2–4 frases en inglés o usa el botón de micrófono...">${esc(reflectionDraft)}</textarea>
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;">
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${AudioEngine.supportsRecognition() ? `<button class="btn btn-secondary btn-sm" id="rdDictate">🎙️ Dictar con micrófono</button>` : ''}
                  <button class="btn btn-primary btn-sm" id="rdAiEvalBtn" ${countWords(reflectionDraft) < 6 || refAiLoading ? 'disabled' : ''}>${refAiLoading ? '⏳ Corrigiendo...' : '🤖 Corregir con IA'}</button>
                  <button class="btn btn-secondary btn-sm" id="rdShowSample">${showSampleRef ? '🙈 Ocultar ejemplo' : '💡 Ver ejemplo de respuesta'}</button>
                </div>
                <span style="font-size:0.82rem;color:var(--text-muted);">Palabras: <strong id="rdRefCount">${countWords(reflectionDraft)}</strong></span>
              </div>
              <div id="rdAiFeedback" style="margin-top:12px;">
                ${refAiError ? `<div class="ai-eval-card" style="border-color:var(--danger);"><strong style="color:var(--danger);">❌ Error IA:</strong> ${esc(refAiError)}</div>` : ''}
              </div>
              ${showSampleRef ? `
                <div style="margin-top:12px;padding:12px 14px;border-radius:10px;background:var(--success-soft);border:1px solid var(--success);font-size:0.92rem;">
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                    <strong>Ejemplo (${esc(item.cefr)}):</strong>
                    <button class="btn btn-secondary btn-sm" onclick="AudioEngine.speak('${esc(item.reflection.sample).replace(/&#39;/g, "\\'")}', 0.94)">🔊 Escuchar</button>
                  </div>
                  <div>${esc(item.reflection.sample)}</div>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </div>
      `;

      document.getElementById('rdBack').onclick = () => { cleanup(); renderCatalog(container); };
      document.getElementById('rdFontDec').onclick = () => { fontSize = Math.max(0.88, +(fontSize - 0.08).toFixed(2)); draw(); };
      document.getElementById('rdFontInc').onclick = () => { fontSize = Math.min(1.36, +(fontSize + 0.08).toFixed(2)); draw(); };
      document.getElementById('rdSlow').onclick = () => playAudio(0.72);
      document.getElementById('rdPlay').onclick = () => playAudio(0.96);
      document.getElementById('rdFast').onclick = () => playAudio(1.12);
      document.getElementById('rdStop').onclick = () => { cleanup(); draw(); };
      document.getElementById('rdToggleGloss').onclick = () => { showGlossary = !showGlossary; draw(); };

      if (!checked) {
        container.querySelectorAll('[data-rq]').forEach(btn => {
          btn.onclick = () => { answers[Number(btn.dataset.rq)] = Number(btn.dataset.ro); draw(); };
        });
        container.querySelectorAll('[data-rv]').forEach(inp => {
          inp.oninput = () => { vocabVals[Number(inp.dataset.rv)] = inp.value; };
        });
        document.getElementById('rdSubmit').onclick = () => {
          checked = true;
          let ok = 0;
          item.questions.forEach((q, qi) => {
            if (answers[qi] === q.answer) ok++;
            else StorageManager.addMistake(`reading_${item.id}`, 'Lectura', q.q, q.options[q.answer], q.explanation, item.cefr);
          });
          (item.vocabCheck || []).forEach((v, vi) => {
            if (isVocabOk(v, vocabVals[vi])) ok++;
            else StorageManager.addMistake(`reading_${item.id}`, 'Vocabulario lectura', v.prompt, v.answer, `Expresión de la lectura "${item.title}".`, item.cefr);
          });
          const scorePct = totalAll ? Math.round((ok / totalAll) * 100) : 100;
          if (scorePct >= 60) {
            StorageManager.markCompleted('reading', item.id);
            StorageManager.addXP(40, `Lectura ${item.cefr} completada`);
          } else {
            StorageManager.addXP(10, 'Práctica de lectura');
          }
          draw();
        };
      } else {
        document.getElementById('rdRetry').onclick = () => { answers = {}; vocabVals = {}; checked = false; draw(); };
        document.getElementById('rdBack2').onclick = () => { cleanup(); renderCatalog(container); };
        const nxt = document.getElementById('rdNextChap');
        if (nxt && nextItem) nxt.onclick = () => openReading(container, nextItem);
      }

      const refTa = document.getElementById('rdRefText');
      if (refTa) {
        refTa.oninput = (e) => {
          reflectionDraft = e.target.value;
          const cnt = document.getElementById('rdRefCount');
          if (cnt) cnt.textContent = countWords(reflectionDraft);
          const rBtn = document.getElementById('rdAiEvalBtn');
          if (rBtn) rBtn.disabled = countWords(reflectionDraft) < 6 || refAiLoading;
        };
      }
      const rdAiFb = document.getElementById('rdAiFeedback');
      if (refAiResult && rdAiFb && window.AIWritingEvaluator) {
        AIWritingEvaluator.renderFeedback(rdAiFb, refAiResult, item.cefr || 'B1');
      }
      const rdAiBtn = document.getElementById('rdAiEvalBtn');
      if (rdAiBtn) {
        rdAiBtn.onclick = async () => {
          if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
            if (window.AIWritingEvaluator && rdAiFb) AIWritingEvaluator.renderUnconfiguredNotice(rdAiFb);
            return;
          }
          refAiError = '';
          refAiLoading = true;
          draw();
          try {
            refAiResult = await AIWritingEvaluator.evaluateReadingReflection({
              text: reflectionDraft,
              level: item.cefr || 'B1',
              title: item.title || '',
              prompt: item.reflection.prompt || ''
            });
            StorageManager.addXP(10, 'Reflexión de lectura corregida con IA');
            if (StorageManager.recordAiEvaluation && refAiResult) {
              StorageManager.recordAiEvaluation({
                kind: 'reading', cefr: item.cefr || 'B1', title: `Lectura · ${item.title}`,
                score: refAiResult.overallScore, cefrEstimate: refAiResult.cefrEstimate,
                passed: refAiResult.passed, summary: refAiResult.summary,
                improvedVersion: refAiResult.improvedVersion, provider: refAiResult.providerLabel || refAiResult.provider
              });
            }
          } catch (err) {
            refAiError = err.message;
          } finally {
            refAiLoading = false;
            draw();
          }
        };
      }
      const refSampleBtn = document.getElementById('rdShowSample');
      if (refSampleBtn) refSampleBtn.onclick = () => { showSampleRef = !showSampleRef; draw(); };
      const dicBtn = document.getElementById('rdDictate');
      if (dicBtn) {
        dicBtn.onclick = () => {
          activeRec = AudioEngine.listenOnce(
            (txt) => {
              reflectionDraft = reflectionDraft ? `${reflectionDraft} ${txt}` : txt;
              draw();
            },
            (err) => { if (window.showToast) window.showToast(err); }
          );
        };
      }
    }

    draw();
  }

  return { cleanup, renderCatalog, openReading };
})();
