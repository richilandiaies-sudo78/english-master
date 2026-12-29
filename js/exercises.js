/* =========================================================
   exercises.js - All 10 Interactive Exercise & Game Engines
   ========================================================= */
window.ExerciseEngine = (function () {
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

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function headerHTML(unit, title, onBackExpr = 'App.openUnitCurrent()') {
    return `
      <div class="exercise-header">
        <button class="btn btn-secondary btn-sm" onclick="${onBackExpr}">← Volver a ${esc(unit.cefr || 'A1')} · Unidad ${unit.number}</button>
        <div style="font-weight:800;font-size:1.05rem;">${unit.icon} ${esc(title)}</div>
      </div>
    `;
  }

  /* ---------------------------------------------------------
     1. PÍLDORA DE GRAMÁTICA VISUAL
     --------------------------------------------------------- */
  function renderGrammar(container, unit) {
    const pills = unit.grammar.map((g, idx) => `
      <div class="card" style="margin-bottom:16px;">
        <h3 style="margin-bottom:6px;">📘 ${idx + 1}. ${esc(g.title)}</h3>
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
                    <td><button class="icon-btn" title="Escuchar" onclick="AudioEngine.speak('${esc(speakText).replace(/&#39;/g, "\\'")}')">🔊</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `).join('');

    container.innerHTML = `
      <div class="exercise-shell">
        ${headerHTML(unit, 'Píldora de Gramática')}
        ${pills}
        <div style="text-align:center;margin-top:20px;">
          <button class="btn btn-success" id="btnGrammarDone">✅ ¡Entendido! Marcar como completada (+15 XP)</button>
        </div>
      </div>
    `;
    document.getElementById('btnGrammarDone').onclick = () => {
      StorageManager.markCompleted(unit.id, 'grammar');
      StorageManager.addXP(15, 'Gramática dominada');
      App.openUnit(unit.id);
    };
  }

  /* ---------------------------------------------------------
     2. FLASHCARDS INTELIGENTES (SRS 3D)
     --------------------------------------------------------- */
  function renderFlashcards(container, unit, customList = null, onBackExpr = 'App.openUnitCurrent()') {
    const cards = customList || unit.vocab;
    let idx = 0;
    let flipped = false;

    function draw() {
      if (idx >= cards.length) {
        if (!customList) {
          StorageManager.markCompleted(unit.id, 'flashcards');
        }
        StorageManager.addXP(25, 'Sesión SRS completada');
        container.innerHTML = `
          <div class="exercise-shell card" style="text-align:center;padding:36px;">
            <div style="font-size:3rem;">🧠✨</div>
            <h2 style="margin:10px 0;">¡Sesión de Flashcards completada!</h2>
            <p style="color:var(--text-muted);margin-bottom:20px;">Has repasado ${cards.length} tarjetas con repetición espaciada.</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-primary" id="fcAgain">🔄 Repasar de nuevo</button>
              <button class="btn btn-secondary" onclick="${onBackExpr}">Volver</button>
            </div>
          </div>
        `;
        document.getElementById('fcAgain').onclick = () => { idx = 0; flipped = false; draw(); };
        return;
      }

      const item = cards[idx];
      const uId = item._unitId || unit.id;
      const srs = StorageManager.getSRS(uId, item.en);
      const badge = srs ? `Nivel SRS ${srs.level}/5` : 'Nueva';
      const pct = Math.round(((idx) / cards.length) * 100);

      container.innerHTML = `
        <div class="exercise-shell">
          ${customList
            ? `<div class="exercise-header"><button class="btn btn-secondary btn-sm" onclick="${onBackExpr}">← Volver</button><div style="font-weight:800;">🧠 Repaso Global SRS</div></div>`
            : headerHTML(unit, 'Flashcards SRS (3D)', onBackExpr)}
          <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-muted);margin-bottom:6px;">
            <span>Tarjeta ${idx + 1} de ${cards.length}</span>
            <span>${badge}</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>

          <div class="flashcard-scene" id="fcScene">
            <div class="flashcard-inner ${flipped ? 'flipped' : ''}" id="fcInner">
              <div class="flashcard-face">
                <div style="font-size:0.78rem;text-transform:uppercase;color:var(--text-muted);font-weight:700;">Inglés · Toca para girar</div>
                <div class="fc-word">${esc(item.en)}</div>
                <div class="fc-pron">/${esc(item.pron)}/</div>
                <div style="display:flex;gap:8px;margin-top:8px;">
                  <button class="btn btn-secondary btn-sm" id="fcSpeak">🔊 Normal</button>
                  <button class="btn btn-secondary btn-sm" id="fcSlow">🐢 Lento</button>
                </div>
              </div>
              <div class="flashcard-face flashcard-back">
                <div style="font-size:0.78rem;text-transform:uppercase;color:var(--primary);font-weight:700;">Español y Ejemplo</div>
                <div class="fc-word" style="color:var(--primary);">${esc(item.es)}</div>
                <div class="fc-example">"${esc(item.ex)}"</div>
                <div class="fc-example-es">${esc(item.exEs)}</div>
                <button class="btn btn-primary btn-sm" id="fcSpeakEx" style="margin-top:8px;">🔊 Escuchar ejemplo</button>
              </div>
            </div>
          </div>

          <div class="srs-buttons">
            <button class="btn btn-danger btn-sm" id="srsHard">😓 Difícil (10 min)</button>
            <button class="btn btn-warning btn-sm" id="srsMed">🤔 Dudosa (1 día)</button>
            <button class="btn btn-success btn-sm" id="srsEasy">😎 Fácil (3+ días)</button>
          </div>
        </div>
      `;

      document.getElementById('fcScene').onclick = (e) => {
        if (e.target.tagName === 'BUTTON') return;
        flipped = !flipped;
        document.getElementById('fcInner').classList.toggle('flipped', flipped);
      };
      document.getElementById('fcSpeak').onclick = (e) => { e.stopPropagation(); AudioEngine.speak(item.en, 1.0); };
      document.getElementById('fcSlow').onclick = (e) => { e.stopPropagation(); AudioEngine.speak(item.en, 0.68); };
      document.getElementById('fcSpeakEx').onclick = (e) => { e.stopPropagation(); AudioEngine.speak(item.ex, 0.95); };

      const rate = (r) => {
        StorageManager.recordSRS(uId, item.en, r);
        idx++;
        flipped = false;
        draw();
      };
      document.getElementById('srsHard').onclick = () => rate('hard');
      document.getElementById('srsMed').onclick = () => rate('medium');
      document.getElementById('srsEasy').onclick = () => rate('easy');
    }

    draw();
  }

  /* ---------------------------------------------------------
     3. TEST INTELIGENTE (MULTIPLE CHOICE)
     --------------------------------------------------------- */
  function renderQuiz(container, unit) {
    const questions = unit.quiz;
    let idx = 0;
    let score = 0;
    let answered = false;

    function draw() {
      if (idx >= questions.length) {
        const pct = Math.round((score / questions.length) * 100);
        if (pct >= 60) StorageManager.markCompleted(unit.id, 'quiz');
        StorageManager.incStat('quizzesDone');
        StorageManager.addXP(score * 10 + 10, `Test ${pct}%`);
        container.innerHTML = `
          <div class="exercise-shell card" style="text-align:center;padding:36px;">
            <div style="font-size:3rem;">${pct >= 80 ? '🏆' : '👍'}</div>
            <h2 style="margin:10px 0;">Resultado: ${score} / ${questions.length} (${pct}%)</h2>
            <p style="color:var(--text-muted);margin-bottom:20px;">${pct >= 60 ? '¡Excelente trabajo! Los fallos (si hubo) se guardaron en tu Banco de Fallos.' : 'Repasa la píldora de gramática e inténtalo de nuevo.'}</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-primary" id="qRetry">🔄 Repetir Test</button>
              <button class="btn btn-secondary" onclick="App.openUnitCurrent()">Volver a la unidad</button>
            </div>
          </div>
        `;
        document.getElementById('qRetry').onclick = () => { idx = 0; score = 0; answered = false; draw(); };
        return;
      }

      const q = questions[idx];
      const pct = Math.round((idx / questions.length) * 100);

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Test Inteligente')}
          <div class="card">
            <div style="display:flex;justify-content:space-between;font-size:0.85rem;color:var(--text-muted);margin-bottom:6px;">
              <span>Pregunta ${idx + 1} de ${questions.length}</span>
              <span>Aciertos: ${score}</span>
            </div>
            <div class="progress-bar" style="margin-bottom:18px;"><div class="progress-fill" style="width:${pct}%"></div></div>
            <h3 style="font-size:1.15rem;margin-bottom:8px;">${esc(q.q)}</h3>
            <div class="options-list" id="qOpts">
              ${q.options.map((opt, i) => `
                <button class="option-btn" data-i="${i}"><span>${esc(opt)}</span></button>
              `).join('')}
            </div>
            <div id="qFeedback"></div>
            <div style="margin-top:14px;text-align:right;display:none;" id="qNextWrap">
              <button class="btn btn-primary" id="qNext">Siguiente →</button>
            </div>
          </div>
        </div>
      `;

      document.querySelectorAll('#qOpts .option-btn').forEach(btn => {
        btn.onclick = () => {
          if (answered) return;
          answered = true;
          const chosen = Number(btn.dataset.i);
          const isOk = chosen === q.answer;
          document.querySelectorAll('#qOpts .option-btn').forEach((b, bi) => {
            b.disabled = true;
            if (bi === q.answer) b.classList.add('correct');
            else if (bi === chosen && !isOk) b.classList.add('wrong');
          });
          if (isOk) {
            score++;
            AudioEngine.speak(q.options[q.answer]);
          } else {
            StorageManager.addMistake(unit.id, 'Test', q.q, q.options[q.answer], q.explanation, unit.cefr);
          }
          document.getElementById('qFeedback').innerHTML = `
            <div class="feedback-box ${isOk ? 'ok' : 'err'}">
              ${isOk ? '✅ ¡Correcto!' : '❌ Casi. Guardado en tu Banco de Fallos.'} ${esc(q.explanation)}
            </div>
          `;
          document.getElementById('qNextWrap').style.display = 'block';
        };
      });

      document.getElementById('qNext').onclick = () => {
        idx++;
        answered = false;
        draw();
      };
    }

    draw();
  }

  /* ---------------------------------------------------------
     4. CONSTRUCTOR DE FRASES
     --------------------------------------------------------- */
  function renderSentences(container, unit) {
    const items = unit.sentences;
    let idx = 0;
    let score = 0;

    function draw() {
      if (idx >= items.length) {
        StorageManager.markCompleted(unit.id, 'sentences');
        StorageManager.addXP(score * 10 + 15, 'Constructor completado');
        container.innerHTML = `
          <div class="exercise-shell card" style="text-align:center;padding:36px;">
            <div style="font-size:3rem;">🧩🎉</div>
            <h2 style="margin:10px 0;">¡Frases construidas: ${score} / ${items.length}!</h2>
            <p style="color:var(--text-muted);margin-bottom:20px;">Tu orden sintáctico en inglés mejora cada vez más.</p>
            <button class="btn btn-primary" onclick="App.openUnitCurrent()">Volver a la unidad</button>
          </div>
        `;
        return;
      }

      const item = items[idx];
      const tokens = item.en.split(' ');
      let bank = shuffle(tokens.map((w, i) => ({ id: i, text: w })));
      let chosen = [];
      let checked = false;

      function renderInner() {
        container.innerHTML = `
          <div class="exercise-shell">
            ${headerHTML(unit, 'Constructor de Frases')}
            <div class="card">
              <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:6px;">Frase ${idx + 1} de ${items.length}</div>
              <div class="progress-bar" style="margin-bottom:18px;"><div class="progress-fill" style="width:${Math.round((idx / items.length) * 100)}%"></div></div>
              <p style="font-size:0.85rem;color:var(--text-muted);font-weight:700;text-transform:uppercase;">Traduce al inglés ordenando los bloques:</p>
              <h3 style="font-size:1.22rem;margin:6px 0 10px;">"${esc(item.es)}"</h3>
              <button class="btn btn-secondary btn-sm" id="sHintBtn">💡 Ver pista</button>
              <span id="sHintTxt" style="margin-left:8px;font-size:0.85rem;color:var(--text-muted);display:none;">${esc(item.hint)}</span>

              <div class="dropzone" id="sDrop">
                ${chosen.length === 0 ? '<span style="color:var(--text-muted);font-size:0.88rem;">Pulsa las palabras de abajo en orden...</span>' : chosen.map((c, ci) => `<button class="word-chip selected" data-ci="${ci}">${esc(c.text)}</button>`).join('')}
              </div>

              <div class="word-bank" id="sBank">
                ${bank.map((b, bi) => `<button class="word-chip" data-bi="${bi}">${esc(b.text)}</button>`).join('')}
              </div>

              <div id="sFeedback"></div>

              <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap;">
                <button class="btn btn-secondary" id="sClear" ${checked ? 'disabled' : ''}>Limpiar</button>
                <button class="btn btn-primary" id="sCheck" ${checked || chosen.length === 0 ? 'disabled' : ''}>Comprobar</button>
                <button class="btn btn-success" id="sNext" style="display:${checked ? 'inline-flex' : 'none'};">Siguiente →</button>
              </div>
            </div>
          </div>
        `;

        document.getElementById('sHintBtn').onclick = () => {
          document.getElementById('sHintTxt').style.display = 'inline';
        };
        document.querySelectorAll('#sBank .word-chip').forEach(btn => {
          btn.onclick = () => {
            if (checked) return;
            const bi = Number(btn.dataset.bi);
            chosen.push(bank.splice(bi, 1)[0]);
            renderInner();
          };
        });
        document.querySelectorAll('#sDrop .word-chip').forEach(btn => {
          btn.onclick = () => {
            if (checked) return;
            const ci = Number(btn.dataset.ci);
            bank.push(chosen.splice(ci, 1)[0]);
            renderInner();
          };
        });
        document.getElementById('sClear').onclick = () => {
          bank = bank.concat(chosen);
          chosen = [];
          renderInner();
        };
        document.getElementById('sCheck').onclick = () => {
          checked = true;
          const built = chosen.map(c => c.text).join(' ');
          const isOk = norm(built) === norm(item.en);
          if (isOk) {
            score++;
            AudioEngine.speak(item.en);
          } else {
            StorageManager.addMistake(unit.id, 'Frase', item.es, item.en, item.hint, unit.cefr);
          }
          document.getElementById('sFeedback').innerHTML = `
            <div class="feedback-box ${isOk ? 'ok' : 'err'}">
              ${isOk ? '✅ ¡Exacto!' : `❌ Respuesta correcta: <strong>${esc(item.en)}</strong>`}
              <button class="btn btn-secondary btn-sm" style="margin-left:8px;" onclick="AudioEngine.speak('${esc(item.en).replace(/&#39;/g, "\\'")}')">🔊 Escuchar</button>
            </div>
          `;
          document.getElementById('sCheck').disabled = true;
          document.getElementById('sClear').disabled = true;
          document.getElementById('sNext').style.display = 'inline-flex';
        };
        document.getElementById('sNext').onclick = () => { idx++; draw(); };
      }

      renderInner();
    }

    draw();
  }

  /* ---------------------------------------------------------
     5. OÍDO Y DICTADO (LISTENING)
     --------------------------------------------------------- */
  function renderListening(container, unit) {
    const items = unit.listening;
    let idx = 0;
    let score = 0;
    let mode = 'dictation'; // 'dictation' or 'choice'

    function draw() {
      if (idx >= items.length) {
        StorageManager.markCompleted(unit.id, 'listening');
        StorageManager.addXP(score * 10 + 15, 'Práctica de Oído');
        container.innerHTML = `
          <div class="exercise-shell card" style="text-align:center;padding:36px;">
            <div style="font-size:3rem;">🎧🌟</div>
            <h2 style="margin:10px 0;">¡Oído entrenado: ${score} / ${items.length}!</h2>
            <p style="color:var(--text-muted);margin-bottom:20px;">Escuchar a velocidad normal y lenta afina tu comprensión real.</p>
            <button class="btn btn-primary" onclick="App.openUnitCurrent()">Volver a la unidad</button>
          </div>
        `;
        return;
      }

      const item = items[idx];
      const others = shuffle(items.filter((_, i) => i !== idx)).slice(0, 2);
      const choicePool = shuffle([item, ...others]);

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Oído y Dictado')}
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
              <span style="font-size:0.85rem;color:var(--text-muted);">Audio ${idx + 1} de ${items.length}</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm ${mode === 'dictation' ? 'btn-primary' : 'btn-secondary'}" id="mDict">✍️ Escribir</button>
                <button class="btn btn-sm ${mode === 'choice' ? 'btn-primary' : 'btn-secondary'}" id="mChoice">☑️ Elegir</button>
              </div>
            </div>
            <div class="progress-bar" style="margin-bottom:18px;"><div class="progress-fill" style="width:${Math.round((idx / items.length) * 100)}%"></div></div>

            <div style="text-align:center;padding:18px;background:var(--surface-2);border-radius:14px;margin-bottom:16px;">
              <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:12px;">Escucha atentamente la frase en inglés:</p>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button class="btn btn-primary" id="lPlay">🔊 Escuchar (1x)</button>
                <button class="btn btn-secondary" id="lSlow">🐢 Lento (0.7x)</button>
              </div>
            </div>

            ${mode === 'dictation' ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <input type="text" id="lInput" placeholder="Escribe lo que escuchas en inglés..." style="flex:1;min-width:220px;" autocomplete="off" />
                <button class="btn btn-primary" id="lCheck">Comprobar</button>
              </div>
            ` : `
              <div class="options-list" id="lOpts">
                ${choicePool.map((c, i) => `<button class="option-btn" data-ok="${c.en === item.en ? '1' : '0'}">${esc(c.en)}</button>`).join('')}
              </div>
            `}

            <div id="lFeedback"></div>
            <div style="text-align:right;margin-top:14px;display:none;" id="lNextWrap">
              <button class="btn btn-success" id="lNext">Siguiente →</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('mDict').onclick = () => { mode = 'dictation'; draw(); };
      document.getElementById('mChoice').onclick = () => { mode = 'choice'; draw(); };
      document.getElementById('lPlay').onclick = () => AudioEngine.speak(item.en, 1.0);
      document.getElementById('lSlow').onclick = () => AudioEngine.speak(item.en, 0.68);

      // Auto-play gently on render
      AudioEngine.speak(item.en, 1.0);

      function finishTurn(isOk) {
        if (isOk) score++;
        else StorageManager.addMistake(unit.id, 'Listening', `Audio: "${item.es}"`, item.en, 'Escucha de nuevo en modo lento.', unit.cefr);
        document.getElementById('lFeedback').innerHTML = `
          <div class="feedback-box ${isOk ? 'ok' : 'err'}">
            ${isOk ? '✅ ¡Oído perfecto!' : '❌ Texto exacto:'} <strong>${esc(item.en)}</strong><br>
            <span style="opacity:0.85;">Traducción: ${esc(item.es)}</span>
          </div>
        `;
        document.getElementById('lNextWrap').style.display = 'block';
      }

      if (mode === 'dictation') {
        const check = () => {
          const val = document.getElementById('lInput').value;
          if (!val.trim()) return;
          document.getElementById('lInput').disabled = true;
          document.getElementById('lCheck').disabled = true;
          finishTurn(norm(val) === norm(item.en));
        };
        document.getElementById('lCheck').onclick = check;
        document.getElementById('lInput').onkeydown = (e) => { if (e.key === 'Enter') check(); };
      } else {
        let locked = false;
        document.querySelectorAll('#lOpts .option-btn').forEach(btn => {
          btn.onclick = () => {
            if (locked) return;
            locked = true;
            const ok = btn.dataset.ok === '1';
            document.querySelectorAll('#lOpts .option-btn').forEach(b => {
              b.disabled = true;
              if (b.dataset.ok === '1') b.classList.add('correct');
              else if (b === btn && !ok) b.classList.add('wrong');
            });
            finishTurn(ok);
          };
        });
      }

      document.getElementById('lNext').onclick = () => { idx++; draw(); };
    }

    draw();
  }

  /* ---------------------------------------------------------
     6. SIMULADOR DE CONVERSACIONES CON VOZ (ROLEPLAY PRO - A1/A2/B1)
     --------------------------------------------------------- */
  function renderRoleplay(container, unit) {
    const rp = unit.roleplay[0];
    let turnIdx = 0;
    let history = [];
    let showTrans = false;
    let blindMode = false;
    let speed = 0.96;
    let feedbackHtml = '';
    let isListening = false;
    let activeRec = null;
    const canSpeak = AudioEngine.supportsRecognition();

    function stopAll() {
      AudioEngine.stop();
      if (activeRec) { try { activeRec.stop(); } catch (e) {} activeRec = null; }
      isListening = false;
    }

    function pushNpc() {
      const t = rp.turns[turnIdx];
      history.push({ who: 'npc', en: t.npcEn, es: t.npcEs });
      AudioEngine.speak(t.npcEn, speed, 0);
    }
    pushNpc();

    function similarity(a, b) {
      const wa = norm(a).split(' ').filter(Boolean);
      const wb = norm(b).split(' ').filter(Boolean);
      if (!wa.length || !wb.length) return 0;
      const hits = wa.filter(w => wb.includes(w)).length;
      return hits / Math.max(wa.length, wb.length);
    }

    function selectOption(opt) {
      if (opt.correct) {
        history.push({ who: 'user', en: opt.en, es: opt.es });
        feedbackHtml = `<div class="feedback-box ok" style="margin-bottom:12px;">✅ ${esc(opt.feedback)}</div>`;
        turnIdx++;
        if (turnIdx < rp.turns.length) {
          pushNpc();
        } else {
          StorageManager.markCompleted(unit.id, 'roleplay');
          StorageManager.incStat('roleplaysDone');
          StorageManager.addXP(40, 'Conversación Roleplay superada');
        }
        draw();
      } else {
        feedbackHtml = `<div class="feedback-box err" style="margin-bottom:12px;">❌ ${esc(opt.feedback)} Intenta otra respuesta.</div>`;
        draw();
      }
    }

    function draw() {
      const done = turnIdx >= rp.turns.length;
      const currentTurn = !done ? rp.turns[turnIdx] : null;

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Conversación Roleplay (Voz)', 'ExerciseEngine.cleanup(); App.openUnitCurrent()')}
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
              <div>
                <h3>🎭 ${esc(rp.title)}</h3>
                <p style="font-size:0.86rem;color:var(--text-muted);">${esc(rp.scenario)}</p>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn btn-sm ${speed < 0.8 ? 'btn-primary' : 'btn-secondary'}" data-spd="0.72">🐢 0.7x</button>
                <button class="btn btn-sm ${speed >= 0.8 && speed <= 1.02 ? 'btn-primary' : 'btn-secondary'}" data-spd="0.96">🔊 1x</button>
                <button class="btn btn-sm ${speed > 1.02 ? 'btn-primary' : 'btn-secondary'}" data-spd="1.12">⚡ 1.1x</button>
                <button class="btn btn-secondary btn-sm" id="rpBlind">${blindMode ? '👁️ Mostrar texto' : '🎧 Modo Oído'}</button>
                <button class="btn btn-secondary btn-sm" id="rpTrans">${showTrans ? '🙈 Sin español' : '🇪🇸 Traducción'}</button>
              </div>
            </div>

            <div class="chat-box" id="rpChat">
              ${history.map(m => `
                <div class="chat-msg ${m.who}">
                  <div class="chat-avatar">${m.who === 'npc' ? rp.npcAvatar : '🙋'}</div>
                  <div class="chat-bubble">
                    <div style="display:flex;align-items:center;gap:8px;justify-content:space-between;">
                      <strong>${blindMode && m.who === 'npc' ? '<em>🎧 Escucha el audio del interlocutor...</em>' : esc(m.en)}</strong>
                      <button class="icon-btn" style="width:28px;height:28px;font-size:0.8rem;" onclick="AudioEngine.speak('${esc(m.en).replace(/&#39;/g, "\\'")}', ${speed})">🔊</button>
                    </div>
                    ${showTrans ? `<div class="chat-es">${esc(m.es)}</div>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>

            ${feedbackHtml}

            ${done ? `
              <div class="feedback-box ok" style="text-align:center;">
                🎉 ¡Conversación completada con éxito! Has superado la situación real.
                <div style="margin-top:12px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                  <button class="btn btn-primary btn-sm" id="rpRestart">🔄 Repetir conversación</button>
                  <button class="btn btn-secondary btn-sm" onclick="ExerciseEngine.cleanup(); App.openUnitCurrent()">Volver</button>
                </div>
              </div>
            ` : `
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                <p style="font-size:0.85rem;font-weight:700;color:var(--text-muted);">Elige tu respuesta o respóndela en voz alta para ${esc(rp.npcName)}:</p>
                ${canSpeak ? `
                  <button class="btn btn-sm ${isListening ? 'btn-danger' : 'btn-primary'}" id="rpVoiceBtn">
                    ${isListening ? '🔴 Escuchando tu respuesta...' : '🎙️ Responder hablando'}
                  </button>
                ` : ''}
              </div>
              <div class="options-list" id="rpOpts">
                ${currentTurn.options.map((o, i) => `
                  <button class="option-btn" data-i="${i}">
                    <div style="flex:1;">
                      <div>${esc(o.en)}</div>
                      ${showTrans ? `<div style="font-size:0.8rem;color:var(--text-muted);font-weight:500;">${esc(o.es)}</div>` : ''}
                    </div>
                    <span class="icon-btn" style="width:30px;height:30px;font-size:0.78rem;" title="Escuchar opción" onclick="event.stopPropagation(); AudioEngine.speak('${esc(o.en).replace(/&#39;/g, "\\'")}', ${speed})">🔊</span>
                  </button>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      `;

      const chat = document.getElementById('rpChat');
      if (chat) chat.scrollTop = chat.scrollHeight;

      container.querySelectorAll('[data-spd]').forEach(b => {
        b.onclick = () => { speed = Number(b.dataset.spd); draw(); };
      });
      document.getElementById('rpTrans').onclick = () => { showTrans = !showTrans; draw(); };
      document.getElementById('rpBlind').onclick = () => { blindMode = !blindMode; draw(); };

      if (done) {
        document.getElementById('rpRestart').onclick = () => {
          stopAll(); turnIdx = 0; history = []; feedbackHtml = ''; pushNpc(); draw();
        };
      } else {
        document.querySelectorAll('#rpOpts .option-btn').forEach(btn => {
          btn.onclick = () => selectOption(currentTurn.options[Number(btn.dataset.i)]);
        });
        const vBtn = document.getElementById('rpVoiceBtn');
        if (vBtn) {
          vBtn.onclick = () => {
            if (isListening) { stopAll(); draw(); return; }
            isListening = true;
            draw();
            activeRec = AudioEngine.listenOnce(
              (transcript) => {
                isListening = false;
                activeRec = null;
                let bestOpt = null;
                let bestScore = 0;
                currentTurn.options.forEach(o => {
                  const sc = similarity(transcript, o.en);
                  if (sc > bestScore) { bestScore = sc; bestOpt = o; }
                });
                if (bestOpt && bestScore >= 0.42) {
                  feedbackHtml = `<div class="feedback-box ok" style="margin-bottom:10px;">🎙️ Escuché: "<strong>${esc(transcript)}</strong>" (${Math.round(bestScore * 100)}% coincidencia)</div>`;
                  selectOption(bestOpt);
                } else {
                  feedbackHtml = `<div class="feedback-box err" style="margin-bottom:10px;">🎙️ Escuché: "<strong>${esc(transcript)}</strong>". Intenta leer en voz alta una de las respuestas de abajo (puedes escucharla primero con 🔊).</div>`;
                  draw();
                }
              },
              (err) => {
                isListening = false;
                activeRec = null;
                feedbackHtml = `<div class="feedback-box err" style="margin-bottom:10px;">⚠️ ${esc(err)}</div>`;
                draw();
              },
              () => { isListening = false; }
            );
          };
        }
      }
    }

    window.ExerciseEngine._activeCleanup = stopAll;
    draw();
  }

  /* ---------------------------------------------------------
     7. CAZA EL ERROR (ERRORES TÍPICOS DE HISPANOHABLANTES)
     --------------------------------------------------------- */
  function renderErrors(container, unit) {
    const items = unit.errors;
    let idx = 0;
    let score = 0;

    function draw() {
      if (idx >= items.length) {
        StorageManager.markCompleted(unit.id, 'errors');
        StorageManager.addXP(score * 10 + 15, 'Caza el Error');
        container.innerHTML = `
          <div class="exercise-shell card" style="text-align:center;padding:36px;">
            <div style="font-size:3rem;">🕵️‍♂️✨</div>
            <h2 style="margin:10px 0;">¡Errores cazados: ${score} / ${items.length}!</h2>
            <p style="color:var(--text-muted);margin-bottom:20px;">Detectar estos fallos clásicos evita los tropiezos más comunes del español al inglés.</p>
            <button class="btn btn-primary" onclick="App.openUnitCurrent()">Volver a la unidad</button>
          </div>
        `;
        return;
      }

      const item = items[idx];
      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Caza el Error')}
          <div class="card">
            <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:6px;">Caso ${idx + 1} de ${items.length}</div>
            <div class="progress-bar" style="margin-bottom:18px;"><div class="progress-fill" style="width:${Math.round((idx / items.length) * 100)}%"></div></div>

            <p style="font-size:0.85rem;font-weight:700;color:var(--danger);text-transform:uppercase;">⚠️ Esta frase tiene un error típico:</p>
            <div style="padding:16px;border-radius:12px;background:var(--danger-soft);border:1.5px solid var(--danger);font-size:1.18rem;font-weight:800;margin:10px 0 16px;text-decoration:line-through;text-decoration-color:rgba(239,68,68,0.5);">
              ${esc(item.wrong)}
            </div>

            <label style="display:block;font-size:0.88rem;font-weight:700;margin-bottom:6px;">Escribe la frase corregida:</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input type="text" id="eInput" value="${esc(item.wrong)}" style="flex:1;min-width:240px;" autocomplete="off" />
              <button class="btn btn-primary" id="eCheck">Corregir</button>
            </div>
            <div id="eFeedback"></div>
            <div style="text-align:right;margin-top:14px;display:none;" id="eNextWrap">
              <button class="btn btn-success" id="eNext">Siguiente →</button>
            </div>
          </div>
        </div>
      `;

      const check = () => {
        const val = document.getElementById('eInput').value;
        const isOk = norm(val) === norm(item.correct);
        document.getElementById('eInput').disabled = true;
        document.getElementById('eCheck').disabled = true;
        if (isOk) {
          score++;
          StorageManager.incStat('errorsHunted');
          AudioEngine.speak(item.correct);
        } else {
          StorageManager.addMistake(unit.id, 'Error típico', `Corrige: "${item.wrong}"`, item.correct, item.explanation, unit.cefr);
        }
        document.getElementById('eFeedback').innerHTML = `
          <div class="feedback-box ${isOk ? 'ok' : 'err'}">
            ${isOk ? '✅ ¡Error cazado!' : `❌ Corrección: <strong>${esc(item.correct)}</strong>`}<br>
            <span>${esc(item.explanation)}</span>
          </div>
        `;
        document.getElementById('eNextWrap').style.display = 'block';
      };

      document.getElementById('eCheck').onclick = check;
      document.getElementById('eInput').onkeydown = (e) => { if (e.key === 'Enter') check(); };
      document.getElementById('eNext').onclick = () => { idx++; draw(); };
    }

    draw();
  }

  /* ---------------------------------------------------------
     8. CONTRARRELOJ DE PAREJAS (SPEED MATCHING)
     --------------------------------------------------------- */
  function renderMatching(container, unit) {
    const pairs = shuffle(unit.vocab).slice(0, 6);
    const leftCards = shuffle(pairs.map((p, i) => ({ id: i, text: p.en, side: 'en' })));
    const rightCards = shuffle(pairs.map((p, i) => ({ id: i, text: p.es, side: 'es' })));

    let selectedLeft = null;
    let selectedRight = null;
    let matchedIds = new Set();
    let startTime = Date.now();
    let timerId = null;

    function stopTimer() { if (timerId) clearInterval(timerId); }

    function draw() {
      const best = StorageManager.getState().bestTimes[unit.id];
      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Contrarreloj de Parejas', 'ExerciseEngine.cleanup(); App.openUnitCurrent()')}
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
              <div><strong>Une cada palabra en inglés con su traducción</strong></div>
              <div style="display:flex;gap:10px;align-items:center;">
                <span class="pill">⏱️ <span id="mTimer">0.0</span> s</span>
                ${best ? `<span class="pill xp">🏅 Récord: ${best.toFixed(1)} s</span>` : ''}
              </div>
            </div>

            <div class="match-grid">
              <div style="display:flex;flex-direction:column;gap:10px;" id="mLeft">
                ${leftCards.map(c => `<button class="match-card ${matchedIds.has(c.id) ? 'matched' : ''}" data-id="${c.id}" ${matchedIds.has(c.id) ? 'disabled' : ''}>${esc(c.text)}</button>`).join('')}
              </div>
              <div style="display:flex;flex-direction:column;gap:10px;" id="mRight">
                ${rightCards.map(c => `<button class="match-card ${matchedIds.has(c.id) ? 'matched' : ''}" data-id="${c.id}" ${matchedIds.has(c.id) ? 'disabled' : ''}>${esc(c.text)}</button>`).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      timerId = setInterval(() => {
        const el = document.getElementById('mTimer');
        if (!el) { stopTimer(); return; }
        el.textContent = ((Date.now() - startTime) / 1000).toFixed(1);
      }, 100);

      function checkPair() {
        if (!selectedLeft || !selectedRight) return;
        const lId = Number(selectedLeft.dataset.id);
        const rId = Number(selectedRight.dataset.id);
        if (lId === rId) {
          matchedIds.add(lId);
          AudioEngine.speak(selectedLeft.textContent);
          selectedLeft.classList.remove('selected');
          selectedRight.classList.remove('selected');
          selectedLeft.classList.add('matched');
          selectedRight.classList.add('matched');
          selectedLeft.disabled = true;
          selectedRight.disabled = true;
          selectedLeft = null;
          selectedRight = null;

          if (matchedIds.size === pairs.length) {
            stopTimer();
            const elapsed = (Date.now() - startTime) / 1000;
            StorageManager.markCompleted(unit.id, 'matching');
            StorageManager.recordBestTime(unit.id, elapsed);
            StorageManager.addXP(30, `Parejas en ${elapsed.toFixed(1)}s`);
            setTimeout(() => {
              container.innerHTML = `
                <div class="exercise-shell card" style="text-align:center;padding:36px;">
                  <div style="font-size:3rem;">⚡🏆</div>
                  <h2 style="margin:10px 0;">¡Completado en ${elapsed.toFixed(1)} segundos!</h2>
                  <p style="color:var(--text-muted);margin-bottom:20px;">${elapsed < 25 ? '¡Velocidad relámpago!' : '¡Gran agilidad mental!'}</p>
                  <div style="display:flex;gap:10px;justify-content:center;">
                    <button class="btn btn-primary" id="mAgain">🔄 Jugar otra ronda</button>
                    <button class="btn btn-secondary" onclick="App.openUnitCurrent()">Volver</button>
                  </div>
                </div>
              `;
              document.getElementById('mAgain').onclick = () => renderMatching(container, unit);
            }, 400);
          }
        } else {
          const a = selectedLeft, b = selectedRight;
          a.classList.add('shake');
          b.classList.add('shake');
          selectedLeft = null;
          selectedRight = null;
          setTimeout(() => {
            a.classList.remove('shake', 'selected');
            b.classList.remove('shake', 'selected');
          }, 360);
        }
      }

      document.querySelectorAll('#mLeft .match-card').forEach(btn => {
        btn.onclick = () => {
          document.querySelectorAll('#mLeft .match-card').forEach(x => x.classList.remove('selected'));
          btn.classList.add('selected');
          selectedLeft = btn;
          checkPair();
        };
      });
      document.querySelectorAll('#mRight .match-card').forEach(btn => {
        btn.onclick = () => {
          document.querySelectorAll('#mRight .match-card').forEach(x => x.classList.remove('selected'));
          btn.classList.add('selected');
          selectedRight = btn;
          checkPair();
        };
      });
    }

    window.ExerciseEngine._activeCleanup = stopTimer;
    draw();
  }

  /* ---------------------------------------------------------
     9. AHORCADO TEMÁTICO (HANGMAN)
     --------------------------------------------------------- */
  function renderHangman(container, unit) {
    const item = shuffle(unit.vocab)[0];
    const target = item.en.toUpperCase();
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    let guessed = new Set();
    let wrongCount = 0;
    const maxWrong = 6;

    function isLetter(ch) { return /^[A-Z]$/.test(ch); }

    function isWon() {
      return [...target].every(ch => !isLetter(ch) || guessed.has(ch));
    }

    function drawSvg(w) {
      return `
        <svg viewBox="0 0 180 160" width="160" height="142" style="display:block;margin:0 auto;">
          <line x1="20" y1="150" x2="100" y2="150" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          <line x1="50" y1="150" x2="50" y2="15" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          <line x1="50" y1="15" x2="120" y2="15" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          <line x1="120" y1="15" x2="120" y2="35" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
          ${w >= 1 ? '<circle cx="120" cy="50" r="15" fill="none" stroke="#ef4444" stroke-width="3.5"/>' : ''}
          ${w >= 2 ? '<line x1="120" y1="65" x2="120" y2="105" stroke="#ef4444" stroke-width="3.5"/>' : ''}
          ${w >= 3 ? '<line x1="120" y1="75" x2="98" y2="92" stroke="#ef4444" stroke-width="3.5"/>' : ''}
          ${w >= 4 ? '<line x1="120" y1="75" x2="142" y2="92" stroke="#ef4444" stroke-width="3.5"/>' : ''}
          ${w >= 5 ? '<line x1="120" y1="105" x2="102" y2="132" stroke="#ef4444" stroke-width="3.5"/>' : ''}
          ${w >= 6 ? '<line x1="120" y1="105" x2="138" y2="132" stroke="#ef4444" stroke-width="3.5"/>' : ''}
        </svg>
      `;
    }

    function draw() {
      const won = isWon();
      const lost = wrongCount >= maxWrong;
      const ended = won || lost;

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Ahorcado Temático')}
          <div class="card" style="text-align:center;">
            <p style="font-size:0.88rem;color:var(--text-muted);">Pista en español:</p>
            <h3 style="font-size:1.3rem;color:var(--primary);margin-bottom:12px;">"${esc(item.es)}"</h3>
            ${drawSvg(wrongCount)}
            <div style="font-size:0.85rem;color:var(--text-muted);margin-top:6px;">Fallos: ${wrongCount} / ${maxWrong}</div>

            <div class="hangman-word">
              ${[...target].map(ch => {
                if (!isLetter(ch)) return `<div class="hangman-slot space">${ch === ' ' ? '' : esc(ch)}</div>`;
                const show = guessed.has(ch) || lost;
                return `<div class="hangman-slot">${show ? esc(ch) : ''}</div>`;
              }).join('')}
            </div>

            ${ended ? `
              <div class="feedback-box ${won ? 'ok' : 'err'}" style="margin:14px 0;">
                ${won ? '🎉 ¡Lo adivinaste!' : `😅 La palabra era: <strong>${esc(item.en)}</strong>`}
                <div style="margin-top:6px;font-size:0.88rem;">Ejemplo: "${esc(item.ex)}"</div>
              </div>
              <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                <button class="btn btn-secondary" onclick="AudioEngine.speak('${esc(item.en).replace(/&#39;/g, "\\'")}')">🔊 Escuchar</button>
                <button class="btn btn-primary" id="hNext">🔄 Otra palabra</button>
              </div>
            ` : `
              <div class="keyboard" id="hKeys">
                ${letters.map(l => {
                  const used = guessed.has(l);
                  const cls = used ? (target.includes(l) ? 'ok' : 'no') : '';
                  return `<button class="key-btn ${cls}" data-l="${l}" ${used ? 'disabled' : ''}>${l}</button>`;
                }).join('')}
              </div>
            `}
          </div>
        </div>
      `;

      if (ended) {
        if (won) {
          AudioEngine.speak(item.en);
          StorageManager.markCompleted(unit.id, 'hangman');
          StorageManager.incStat('hangmanWon');
          StorageManager.addXP(20, 'Ahorcado superado');
        }
        document.getElementById('hNext').onclick = () => renderHangman(container, unit);
      } else {
        document.querySelectorAll('#hKeys .key-btn').forEach(btn => {
          btn.onclick = () => {
            const l = btn.dataset.l;
            guessed.add(l);
            if (!target.includes(l)) wrongCount++;
            draw();
          };
        });
      }
    }

    draw();
  }

  /* ---------------------------------------------------------
     10. SHADOWING PRO Y PRONUNCIACIÓN (GRABADORA + DIFF PALABRA A PALABRA)
     --------------------------------------------------------- */
  function renderSpeaking(container, unit) {
    const items = unit.listening;
    let idx = 0;
    let passed = 0;
    let isListening = false;
    let isRecording = false;
    let recorder = null;
    let myAudioUrl = null;
    const supported = AudioEngine.supportsRecognition();
    const canRecord = AudioEngine.supportsRecording();

    function stopAll() {
      AudioEngine.stop();
      if (recorder && recorder.state !== 'inactive') { try { recorder.stop(); } catch (e) {} }
      isListening = false;
      isRecording = false;
    }

    function wordDiffHTML(targetStr, spokenStr) {
      const spokenSet = new Set(norm(spokenStr).split(' ').filter(Boolean));
      const words = targetStr.split(' ');
      let hits = 0;
      const html = words.map(w => {
        const clean = norm(w);
        const ok = !clean || spokenSet.has(clean);
        if (ok && clean) hits++;
        return `<span class="word-diff ${ok ? 'ok' : 'miss'}">${esc(w)}</span>`;
      }).join(' ');
      const totalClean = words.filter(w => norm(w)).length || 1;
      return { html, pct: Math.round((hits / totalClean) * 100) };
    }

    function draw(statusHTML = '', statusType = '') {
      if (idx >= items.length) {
        StorageManager.markCompleted(unit.id, 'speaking');
        StorageManager.addXP(35, 'Shadowing y Pronunciación');
        container.innerHTML = `
          <div class="exercise-shell card" style="text-align:center;padding:36px;">
            <div style="font-size:3rem;">🎙️🌟</div>
            <h2 style="margin:10px 0;">¡Sesión de Shadowing completada!</h2>
            <p style="color:var(--text-muted);margin-bottom:20px;">Repetir en voz alta y escucharte a ti mismo es el método más rápido para soltarte al hablar.</p>
            <button class="btn btn-primary" onclick="App.openUnitCurrent()">Volver a la unidad</button>
          </div>
        `;
        return;
      }

      const item = items[idx];
      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Shadowing Pro y Pronunciación', 'ExerciseEngine.cleanup(); App.openUnitCurrent()')}
          <div class="card" style="text-align:center;">
            <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:6px;">Frase ${idx + 1} de ${items.length}</div>
            <div class="progress-bar" style="margin-bottom:18px;"><div class="progress-fill" style="width:${Math.round((idx / items.length) * 100)}%"></div></div>

            <p style="font-size:0.86rem;color:var(--text-muted);">1. Escucha el modelo · 2. Repite con el micrófono o grábate para compararte:</p>
            <h2 style="font-size:1.42rem;margin:12px 0 6px;">"${esc(item.en)}"</h2>
            <p style="color:var(--text-muted);margin-bottom:18px;">${esc(item.es)}</p>

            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:18px;">
              <button class="btn btn-secondary btn-sm" id="spSlow">🐢 Lento (0.7x)</button>
              <button class="btn btn-secondary btn-sm" id="spListen">🔊 Natural (1x)</button>
              <button class="btn btn-secondary btn-sm" id="spFast">⚡ Nativo (1.15x)</button>
            </div>

            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:14px;">
              ${supported ? `
                <button class="btn ${isListening ? 'btn-danger' : 'btn-primary'}" id="spMic" style="padding:12px 22px;">
                  ${isListening ? '🔴 Escuchando... habla ahora' : '🎙️ Evaluar pronunciación'}
                </button>
              ` : ''}
              ${canRecord ? `
                <button class="btn ${isRecording ? 'btn-danger' : 'btn-secondary'}" id="spRec">
                  ${isRecording ? '⏹ Detener grabación' : '⏺ Grabar mi voz'}
                </button>
              ` : ''}
            </div>

            ${!supported ? `
              <div class="feedback-box err" style="margin-bottom:12px;">
                Tu navegador actual no soporta reconocimiento automático (usa Chrome o Edge), pero puedes usar la grabadora local y escuchar el modelo.
              </div>
            ` : ''}

            ${myAudioUrl ? `
              <div style="margin:12px auto;max-width:420px;padding:10px 14px;background:var(--surface-2);border-radius:12px;">
                <div style="font-size:0.8rem;font-weight:700;color:var(--text-muted);margin-bottom:6px;">🎧 Tu grabación (compárala con el modelo 🔊):</div>
                <audio controls src="${myAudioUrl}" style="width:100%;height:36px;"></audio>
              </div>
            ` : ''}

            ${statusHTML ? `<div class="feedback-box ${statusType}" style="margin-top:14px;">${statusHTML}</div>` : ''}

            <div style="margin-top:18px;">
              <button class="btn btn-success btn-sm" id="spNext">Siguiente frase →</button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('spSlow').onclick = () => AudioEngine.speak(item.en, 0.72);
      document.getElementById('spListen').onclick = () => AudioEngine.speak(item.en, 0.98);
      document.getElementById('spFast').onclick = () => AudioEngine.speak(item.en, 1.15);
      document.getElementById('spNext').onclick = () => {
        stopAll();
        if (myAudioUrl) { URL.revokeObjectURL(myAudioUrl); myAudioUrl = null; }
        idx++;
        draw();
      };

      if (canRecord) {
        document.getElementById('spRec').onclick = async () => {
          if (isRecording && recorder) {
            recorder.stop();
            isRecording = false;
            return;
          }
          isRecording = true;
          draw(statusHTML, statusType);
          recorder = await AudioEngine.startRecording(
            (url) => {
              if (myAudioUrl) URL.revokeObjectURL(myAudioUrl);
              myAudioUrl = url;
              isRecording = false;
              draw(statusHTML, statusType);
            },
            (err) => { isRecording = false; draw(`⚠️ ${esc(err)}`, 'err'); }
          );
        };
      }

      if (supported) {
        document.getElementById('spMic').onclick = () => {
          if (isListening) return;
          isListening = true;
          draw();
          AudioEngine.listenOnce(
            (transcript) => {
              isListening = false;
              const diff = wordDiffHTML(item.en, transcript);
              const detail = `
                <div style="margin-bottom:8px;">${diff.pct >= 70 ? '✅ ¡Gran pronunciación!' : '🔄 Sigue afinando las palabras en rojo:'} <strong>${diff.pct}%</strong></div>
                <div style="margin-bottom:8px;line-height:2;">${diff.html}</div>
                <div style="font-size:0.82rem;opacity:0.85;">Lo que captó el micrófono: "${esc(transcript)}"</div>
              `;
              if (diff.pct >= 70) passed++;
              draw(detail, diff.pct >= 70 ? 'ok' : 'err');
            },
            (err) => { isListening = false; draw(`⚠️ ${esc(err)}`, 'err'); },
            () => { isListening = false; }
          );
        };
      }
    }

    window.ExerciseEngine._activeCleanup = stopAll;
    draw();
  }

  /* ---------------------------------------------------------
     11. READING OFICIAL (CAMBRIDGE / EOI)
     --------------------------------------------------------- */
  function renderReading(container, unit) {
    const rd = unit.reading;
    if (!rd) return App.openUnitCurrent();
    let answers = {};
    let checked = false;

    function draw() {
      const total = rd.questions.length;
      const correctCount = checked
        ? rd.questions.filter((q, i) => answers[i] === q.answer).length
        : 0;

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Reading Oficial')}
          <div class="card" style="margin-bottom:16px;">
            <span class="pill xp" style="margin-bottom:8px;">📄 ${esc(rd.examStyle)}</span>
            <h2 style="margin-bottom:10px;">${esc(rd.title)}</h2>
            <div class="reading-passage">${esc(rd.text).replace(/\n/g, '<br><br>')}</div>
            <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" id="rdSpeak">🔊 Escuchar texto</button>
              <button class="btn btn-secondary btn-sm" id="rdSlow">🐢 Lento</button>
              <button class="btn btn-secondary btn-sm" onclick="window.speechSynthesis && window.speechSynthesis.cancel()">⏹ Parar</button>
            </div>
          </div>

          <div class="card">
            <h3 style="margin-bottom:14px;">Preguntas de comprensión (${total})</h3>
            ${rd.questions.map((q, qi) => `
              <div style="margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border);">
                <div style="font-weight:800;margin-bottom:8px;">${qi + 1}. ${esc(q.q)}</div>
                <div class="options-list" style="margin:8px 0;">
                  ${q.options.map((opt, oi) => {
                    let cls = '';
                    if (checked) {
                      if (oi === q.answer) cls = 'correct';
                      else if (answers[qi] === oi && oi !== q.answer) cls = 'wrong';
                    } else if (answers[qi] === oi) {
                      cls = 'selected-opt';
                    }
                    return `<button class="option-btn ${cls}" data-q="${qi}" data-o="${oi}" ${checked ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
                  }).join('')}
                </div>
                ${checked ? `<div class="feedback-box ${answers[qi] === q.answer ? 'ok' : 'err'}" style="margin-top:8px;">${answers[qi] === q.answer ? '✅' : '❌'} ${esc(q.explanation)}</div>` : ''}
              </div>
            `).join('')}

            ${checked ? `
              <div class="feedback-box ${correctCount >= Math.ceil(total * 0.6) ? 'ok' : 'err'}" style="text-align:center;">
                Resultado Reading: <strong>${correctCount} / ${total}</strong> (${Math.round((correctCount / total) * 100)}%)
              </div>
              <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap;">
                <button class="btn btn-primary" id="rdRetry">🔄 Repetir</button>
                <button class="btn btn-secondary" onclick="App.openUnitCurrent()">Volver a la unidad</button>
              </div>
            ` : `
              <div style="text-align:right;">
                <button class="btn btn-primary" id="rdCheck" ${Object.keys(answers).length < total ? 'disabled' : ''}>Comprobar respuestas</button>
              </div>
            `}
          </div>
        </div>
      `;

      document.getElementById('rdSpeak').onclick = () => AudioEngine.speak(rd.text, 0.96);
      document.getElementById('rdSlow').onclick = () => AudioEngine.speak(rd.text, 0.72);

      if (!checked) {
        document.querySelectorAll('.option-btn[data-q]').forEach(btn => {
          btn.onclick = () => {
            answers[Number(btn.dataset.q)] = Number(btn.dataset.o);
            draw();
          };
        });
        document.getElementById('rdCheck').onclick = () => {
          checked = true;
          let ok = 0;
          rd.questions.forEach((q, qi) => {
            if (answers[qi] === q.answer) ok++;
            else StorageManager.addMistake(unit.id, 'Reading', q.q, q.options[q.answer], q.explanation, unit.cefr);
          });
          if (ok >= Math.ceil(total * 0.6)) StorageManager.markCompleted(unit.id, 'reading');
          StorageManager.addXP(ok * 12 + 10, `Reading ${ok}/${total}`);
          draw();
        };
      } else {
        document.getElementById('rdRetry').onclick = () => { answers = {}; checked = false; draw(); };
      }
    }

    draw();
  }

  /* ---------------------------------------------------------
     12. USE OF ENGLISH · CLOZE (MC & OPEN CLOZE)
     --------------------------------------------------------- */
  function renderCloze(container, unit) {
    const cl = unit.cloze;
    if (!cl) return App.openUnitCurrent();
    let vals = {};
    let checked = false;

    function isBlankCorrect(b, userVal) {
      const v = norm(userVal || '');
      if (cl.mode === 'open') {
        return (b.accepted || [b.answer]).some(a => norm(a) === v);
      }
      return v === norm(b.answer);
    }

    function draw() {
      let htmlText = esc(cl.textWithBlanks);
      cl.blanks.forEach(b => {
        const cur = vals[b.id] || '';
        const ok = checked && isBlankCorrect(b, cur);
        const cls = checked ? (ok ? 'cloze-ok' : 'cloze-err') : '';
        let field = '';
        if (cl.mode === 'mc') {
          field = `
            <select class="cloze-select ${cls}" data-bid="${b.id}" ${checked ? 'disabled' : ''}>
              <option value="">[${b.id}] Elegir...</option>
              ${b.options.map(o => `<option value="${esc(o)}" ${cur === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
            </select>
          `;
        } else {
          field = `<input type="text" class="cloze-input ${cls}" data-bid="${b.id}" value="${esc(cur)}" placeholder="[${b.id}]" ${checked ? 'disabled' : ''} autocomplete="off" />`;
        }
        htmlText = htmlText.replace(`[${b.id}]`, field);
      });

      const correctCount = checked ? cl.blanks.filter(b => isBlankCorrect(b, vals[b.id])).length : 0;

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Use of English · Cloze')}
          <div class="card">
            <span class="pill xp" style="margin-bottom:8px;">✍️ ${esc(cl.examStyle)}</span>
            <h2 style="margin-bottom:6px;">${esc(cl.title)}</h2>
            <p style="color:var(--text-muted);font-size:0.9rem;margin-bottom:16px;">${esc(cl.instruction)}</p>

            <div class="cloze-passage">${htmlText}</div>

            ${checked ? `
              <div class="feedback-box ${correctCount >= 4 ? 'ok' : 'err'}" style="margin-top:16px;">
                Resultado Cloze: <strong>${correctCount} / ${cl.blanks.length}</strong> (${Math.round((correctCount / cl.blanks.length) * 100)}%)
              </div>
              <div style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">
                ${cl.blanks.map(b => {
                  const ok = isBlankCorrect(b, vals[b.id]);
                  return `
                    <div style="font-size:0.88rem;padding:8px 12px;border-radius:8px;background:var(--surface-2);">
                      <strong>[${b.id}] ${ok ? '✅' : '❌'} Respuesta: ${esc(b.answer)}</strong> · <span style="color:var(--text-muted);">${esc(b.explanation)}</span>
                    </div>
                  `;
                }).join('')}
              </div>
              <div style="display:flex;gap:10px;justify-content:center;margin-top:16px;flex-wrap:wrap;">
                <button class="btn btn-primary" id="clRetry">🔄 Repetir Cloze</button>
                <button class="btn btn-secondary" onclick="App.openUnitCurrent()">Volver a la unidad</button>
              </div>
            ` : `
              <div style="text-align:right;margin-top:18px;">
                <button class="btn btn-primary" id="clCheck">Comprobar huecos</button>
              </div>
            `}
          </div>
        </div>
      `;

      if (!checked) {
        container.querySelectorAll('[data-bid]').forEach(el => {
          const handler = () => { vals[Number(el.dataset.bid)] = el.value; };
          el.onchange = handler;
          el.oninput = handler;
        });
        document.getElementById('clCheck').onclick = () => {
          checked = true;
          let ok = 0;
          cl.blanks.forEach(b => {
            if (isBlankCorrect(b, vals[b.id])) ok++;
            else StorageManager.addMistake(unit.id, 'Use of English', `${cl.title} [Hueco ${b.id}]`, b.answer, b.explanation, unit.cefr);
          });
          if (ok >= 4) StorageManager.markCompleted(unit.id, 'cloze');
          StorageManager.addXP(ok * 8 + 10, `Cloze ${ok}/${cl.blanks.length}`);
          draw();
        };
      } else {
        document.getElementById('clRetry').onclick = () => { vals = {}; checked = false; draw(); };
      }
    }

    draw();
  }

  /* ---------------------------------------------------------
     13. LISTENING SITUACIONAL OFICIAL (MULTI-VOZ + 3 VELOCIDADES)
     --------------------------------------------------------- */
  function renderListeningExam(container, unit) {
    const le = unit.listeningExam;
    if (!le) return App.openUnitCurrent();
    let answers = {};
    let checked = false;
    let showScript = false;
    let activeLine = -1;
    let activeSpeaker = '';

    function stopAudio() {
      AudioEngine.stop();
      activeLine = -1;
      activeSpeaker = '';
    }

    function playDialogue(rate) {
      AudioEngine.speakDialogue(
        le.script,
        rate,
        (lineIdx, speaker) => {
          activeLine = lineIdx;
          activeSpeaker = speaker || '';
          const statusEl = document.getElementById('leSpeakerStatus');
          if (statusEl) {
            statusEl.textContent = lineIdx >= 0 ? `🎙️ Hablando: ${speaker}...` : '✅ Audio finalizado';
          }
          container.querySelectorAll('.script-line').forEach((el, i) => {
            el.classList.toggle('active-line', i === lineIdx);
          });
        }
      );
    }

    function draw() {
      const total = le.questions.length;
      const correctCount = checked ? le.questions.filter((q, i) => answers[i] === q.answer).length : 0;

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Listening Oficial (Multi-Voz)', 'ExerciseEngine.cleanup(); App.openUnitCurrent()')}
          <div class="card" style="margin-bottom:16px;">
            <span class="pill xp" style="margin-bottom:8px;">🎧 ${esc(le.examStyle)}</span>
            <h2 style="margin-bottom:6px;">${esc(le.title)}</h2>
            <p style="color:var(--text-muted);font-size:0.92rem;margin-bottom:14px;">${esc(le.context)}</p>

            <div style="padding:18px;background:var(--surface-2);border-radius:14px;text-align:center;">
              <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" id="leSlow">🐢 Lento (0.72x)</button>
                <button class="btn btn-primary btn-sm" id="lePlay">🔊 Natural (0.96x)</button>
                <button class="btn btn-secondary btn-sm" id="leFast">⚡ Nativo (1.15x)</button>
                <button class="btn btn-secondary btn-sm" id="leStop">⏹ Parar</button>
              </div>
              <div id="leSpeakerStatus" style="font-size:0.84rem;font-weight:700;color:var(--primary);margin-top:10px;min-height:20px;">
                ${activeLine >= 0 ? `🎙️ Hablando: ${esc(activeSpeaker)}...` : 'Pulsa reproducir (escucha 2 veces como en el examen oficial)'}
              </div>
              <div style="margin-top:8px;">
                <button class="btn btn-secondary btn-sm" id="leToggleScript">${showScript ? '🙈 Ocultar transcripción' : '📜 Ver transcripción (apoyo)'}</button>
              </div>
              ${showScript ? `
                <div style="text-align:left;margin-top:14px;padding:12px;background:var(--surface);border-radius:10px;border:1px solid var(--border);font-size:0.9rem;">
                  ${le.script.map((l, i) => `
                    <div class="script-line ${i === activeLine ? 'active-line' : ''}" style="padding:6px 8px;border-radius:8px;margin-bottom:4px;display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
                      <div><strong>${esc(l.speaker)}:</strong> ${esc(l.text)}</div>
                      <button class="icon-btn" style="width:28px;height:28px;font-size:0.78rem;flex-shrink:0;" onclick="AudioEngine.speak('${esc(l.text).replace(/&#39;/g, "\\'")}', 0.92, ${i})">🔊</button>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>

          <div class="card">
            <h3 style="margin-bottom:14px;">Preguntas de Listening (${total})</h3>
            ${le.questions.map((q, qi) => `
              <div style="margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border);">
                <div style="font-weight:800;margin-bottom:8px;">${qi + 1}. ${esc(q.q)}</div>
                <div class="options-list" style="margin:8px 0;">
                  ${q.options.map((opt, oi) => {
                    let cls = '';
                    if (checked) {
                      if (oi === q.answer) cls = 'correct';
                      else if (answers[qi] === oi && oi !== q.answer) cls = 'wrong';
                    } else if (answers[qi] === oi) {
                      cls = 'selected-opt';
                    }
                    return `<button class="option-btn ${cls}" data-q="${qi}" data-o="${oi}" ${checked ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
                  }).join('')}
                </div>
                ${checked ? `<div class="feedback-box ${answers[qi] === q.answer ? 'ok' : 'err'}" style="margin-top:8px;">${answers[qi] === q.answer ? '✅' : '❌'} ${esc(q.explanation)}</div>` : ''}
              </div>
            `).join('')}

            ${checked ? `
              <div class="feedback-box ${correctCount >= Math.ceil(total * 0.6) ? 'ok' : 'err'}" style="text-align:center;">
                Resultado Listening: <strong>${correctCount} / ${total}</strong> (${Math.round((correctCount / total) * 100)}%)
              </div>
              <div style="display:flex;gap:10px;justify-content:center;margin-top:14px;flex-wrap:wrap;">
                <button class="btn btn-primary" id="leRetry">🔄 Repetir</button>
                <button class="btn btn-secondary" onclick="ExerciseEngine.cleanup(); App.openUnitCurrent()">Volver a la unidad</button>
              </div>
            ` : `
              <div style="text-align:right;">
                <button class="btn btn-primary" id="leCheck" ${Object.keys(answers).length < total ? 'disabled' : ''}>Comprobar Listening</button>
              </div>
            `}
          </div>
        </div>
      `;

      document.getElementById('leSlow').onclick = () => playDialogue(0.72);
      document.getElementById('lePlay').onclick = () => playDialogue(0.96);
      document.getElementById('leFast').onclick = () => playDialogue(1.15);
      document.getElementById('leStop').onclick = () => { stopAudio(); draw(); };
      document.getElementById('leToggleScript').onclick = () => { showScript = !showScript; draw(); };

      if (!checked) {
        document.querySelectorAll('.option-btn[data-q]').forEach(btn => {
          btn.onclick = () => { answers[Number(btn.dataset.q)] = Number(btn.dataset.o); draw(); };
        });
        document.getElementById('leCheck').onclick = () => {
          stopAudio();
          checked = true;
          showScript = true;
          let ok = 0;
          le.questions.forEach((q, qi) => {
            if (answers[qi] === q.answer) ok++;
            else StorageManager.addMistake(unit.id, 'Listening Oficial', q.q, q.options[q.answer], q.explanation, unit.cefr);
          });
          if (ok >= Math.ceil(total * 0.6)) StorageManager.markCompleted(unit.id, 'listeningExam');
          StorageManager.addXP(ok * 12 + 10, `Listening ${ok}/${total}`);
          draw();
        };
      } else {
        document.getElementById('leRetry').onclick = () => { stopAudio(); answers = {}; checked = false; showScript = false; draw(); };
      }
    }

    window.ExerciseEngine._activeCleanup = stopAudio;
    draw();
  }

  /* ---------------------------------------------------------
     14. WRITING GUIADO OFICIAL (CONTADOR + CHECKLIST + MODELO)
     --------------------------------------------------------- */
  function renderWriting(container, unit) {
    const wr = unit.writing;
    if (!wr) return App.openUnitCurrent();
    let draft = '';
    let checks = wr.checklist.map(() => false);
    let showModel = false;
    let aiResult = null;
    let aiLoading = false;
    let aiError = '';
    let aiUnconfigured = false;

    function countWords(t) {
      const m = t.trim().match(/\S+/g);
      return m ? m.length : 0;
    }

    function draw() {
      const wc = countWords(draft);
      const inRange = wc >= wr.minWords && wc <= wr.maxWords;
      const allChecked = checks.every(Boolean);

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, 'Writing Guiado Oficial')}
          <div class="card">
            <span class="pill xp" style="margin-bottom:8px;">✉️ ${esc(wr.examStyle)}</span>
            <h2 style="margin-bottom:6px;">${esc(wr.title)}</h2>
            <p style="margin-bottom:12px;">${esc(wr.prompt)}</p>
            <div style="padding:12px 14px;background:var(--primary-soft);border-radius:12px;font-size:0.88rem;margin-bottom:14px;">
              <strong>💡 Consejo de examen:</strong> ${esc(wr.tips)}
            </div>

            <div style="margin-bottom:14px;">
              <strong style="font-size:0.88rem;">Lista de comprobación obligatoria (marca al incluir cada punto):</strong>
              <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
                ${wr.checklist.map((item, i) => `
                  <label style="display:flex;align-items:center;gap:8px;font-size:0.9rem;cursor:pointer;">
                    <input type="checkbox" data-chk="${i}" ${checks[i] ? 'checked' : ''} style="width:18px;height:18px;" />
                    <span>${esc(item)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <textarea id="wrText" class="writing-area" rows="7" placeholder="Escribe tu respuesta en inglés aquí...">${esc(draft)}</textarea>

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:10px;">
              <span class="pill" style="color:${inRange ? 'var(--success)' : 'var(--warning)'};">
                📝 Palabras: <strong id="wrCount">${wc}</strong> (objetivo: ${wr.minWords}–${wr.maxWords})
              </span>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-primary btn-sm" id="wrAiBtn" title="Escribe al menos 15 palabras para corregir con IA" ${wc < 15 || aiLoading ? 'disabled' : ''}>
                  ${aiLoading ? '⏳ Corrigiendo con IA...' : '🤖 Corregir con IA'}
                </button>
                <button class="btn btn-secondary btn-sm" id="wrModelBtn">${showModel ? '🙈 Ocultar modelo' : '👁️ Ver respuesta modelo'}</button>
                <button class="btn btn-success btn-sm" id="wrComplete" ${wc < wr.minWords ? 'disabled' : ''}>✅ Completar Writing (+35 XP)</button>
              </div>
            </div>

            <div id="wrAiFeedback" style="margin-top:14px;">
              ${aiError ? `<div class="ai-eval-card" style="border-color:var(--danger);"><strong style="color:var(--danger);">❌ Error al corregir con IA</strong><div style="font-size:0.86rem;color:var(--text-muted);margin-top:4px;">${esc(aiError)}</div></div>` : ''}
            </div>

            ${showModel ? `
              <div style="margin-top:16px;padding:16px;border-radius:12px;background:var(--success-soft);border:1.5px solid var(--success);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong>⭐ Respuesta Modelo Oficial (Nivel ${esc(unit.cefr)})</strong>
                  <button class="btn btn-secondary btn-sm" id="wrSpeakModel">🔊 Escuchar modelo</button>
                </div>
                <div style="white-space:pre-line;font-weight:600;margin-bottom:10px;">${esc(wr.modelAnswer)}</div>
                <div style="font-size:0.84rem;color:var(--text-muted);"><em>Traducción orientativa:</em> ${esc(wr.modelEs)}</div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      const ta = document.getElementById('wrText');
      ta.oninput = (e) => {
        draft = e.target.value;
        const c = countWords(draft);
        document.getElementById('wrCount').textContent = c;
        document.getElementById('wrComplete').disabled = c < wr.minWords;
        const aiBtn = document.getElementById('wrAiBtn');
        if (aiBtn) aiBtn.disabled = c < 15 || aiLoading;
      };
      container.querySelectorAll('[data-chk]').forEach(cb => {
        cb.onchange = () => { checks[Number(cb.dataset.chk)] = cb.checked; };
      });
      const aiFbBox = document.getElementById('wrAiFeedback');
      if (aiResult && window.AIWritingEvaluator) {
        AIWritingEvaluator.renderFeedback(aiFbBox, aiResult, unit.cefr);
      } else if (aiUnconfigured && window.AIWritingEvaluator) {
        AIWritingEvaluator.renderUnconfiguredNotice(aiFbBox);
      }
      const aiBtn = document.getElementById('wrAiBtn');
      if (aiBtn) {
        aiBtn.onclick = async () => {
          if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
            aiUnconfigured = true;
            aiError = '';
            aiResult = null;
            draw();
            return;
          }
          aiUnconfigured = false;
          aiError = '';
          aiLoading = true;
          draw();
          try {
            aiResult = await AIWritingEvaluator.evaluateWriting({
              text: draft,
              level: unit.cefr || 'B1',
              examStyle: wr.examStyle || `Nivel ${unit.cefr || 'B1'}`,
              prompt: wr.prompt || '',
              checklist: wr.checklist || [],
              minWords: wr.minWords || 40,
              maxWords: wr.maxWords || 260
            });
            StorageManager.addXP(15, 'Corrección IA de Writing');
            if (StorageManager.recordAiEvaluation && aiResult) {
              StorageManager.recordAiEvaluation({
                kind: 'writing', cefr: unit.cefr || 'B1', title: wr.title || unit.title,
                score: aiResult.overallScore, cefrEstimate: aiResult.cefrEstimate,
                passed: aiResult.passed, summary: aiResult.summary,
                improvedVersion: aiResult.improvedVersion, provider: aiResult.providerLabel || aiResult.provider
              });
            }
          } catch (err) {
            aiError = err.message === 'UNCONFIGURED' ? 'Configura tu Cloudflare Worker en Ajustes.' : err.message;
          } finally {
            aiLoading = false;
            draw();
          }
        };
      }
      document.getElementById('wrModelBtn').onclick = () => { showModel = !showModel; draw(); };
      if (showModel) {
        document.getElementById('wrSpeakModel').onclick = () => AudioEngine.speak(wr.modelAnswer, 0.94);
      }
      document.getElementById('wrComplete').onclick = () => {
        StorageManager.markCompleted(unit.id, 'writing');
        StorageManager.addXP(35, 'Writing oficial completado');
        if (!showModel) {
          showModel = true;
          draw();
        } else {
          App.openUnit(unit.id);
        }
      };
    }

    draw();
  }


  /* ---------------------------------------------------------
     15. LABORATORIO ORAL OFICIAL B1 (ENTREVISTA + MONÓLOGO CRONOMETRADO)
     --------------------------------------------------------- */
  function renderSpeakingExam(container, unit) {
    const sp = unit.speakingExam;
    if (!sp) return App.openUnitCurrent();
    let mode = 'interview';
    let qIdx = 0;
    let isRecording = false;
    let transcript = '';
    let audioUrl = null;
    let activeRec = null;
    let mediaRec = null;
    let monoTimer = null;
    let monoLeft = sp.monologue ? sp.monologue.durationSec : 60;
    let showModel = false;
    let spAiResult = null;
    let spAiLoading = false;
    let spAiError = '';

    const canSR = AudioEngine.supportsRecognition();
    const canRec = AudioEngine.supportsRecording();

    function stopAll() {
      AudioEngine.stop();
      if (activeRec) { try { activeRec.stop(); } catch (e) {} activeRec = null; }
      if (mediaRec && mediaRec.state !== 'inactive') { try { mediaRec.stop(); } catch (e) {} }
      if (monoTimer) { clearInterval(monoTimer); monoTimer = null; }
      isRecording = false;
    }

    function countWords(t) {
      const m = (t || '').trim().match(/\S+/g);
      return m ? m.length : 0;
    }

    async function toggleSpeak(isMonologue) {
      if (isRecording) {
        stopAll();
        draw();
        return;
      }
      transcript = '';
      if (audioUrl) { URL.revokeObjectURL(audioUrl); audioUrl = null; }
      isRecording = true;

      if (isMonologue && sp.monologue) {
        monoLeft = sp.monologue.durationSec;
        monoTimer = setInterval(() => {
          monoLeft--;
          const tEl = document.getElementById('spMonoTimer');
          if (tEl) tEl.textContent = `${Math.max(0, monoLeft)} s`;
          if (monoLeft <= 0) {
            stopAll();
            if (window.showToast) window.showToast('⏰ ¡Tiempo de monólogo completado!');
            draw();
          }
        }, 1000);
      }

      if (canRec) {
        mediaRec = await AudioEngine.startRecording((url) => {
          audioUrl = url;
          draw();
        });
      }

      if (canSR) {
        activeRec = AudioEngine.listenContinuous(
          (liveText) => {
            transcript = liveText;
            const liveBox = document.getElementById('spLiveTranscript');
            if (liveBox) liveBox.textContent = liveText || 'Escuchando...';
            const wcEl = document.getElementById('spLiveWords');
            if (wcEl) wcEl.textContent = countWords(liveText);
          },
          (err) => { if (window.showToast) window.showToast(err); },
          () => { isRecording = false; }
        );
      }

      draw();
    }

    function draw() {
      const wc = countWords(transcript);
      const q = sp.interview[qIdx] || sp.interview[0];
      const mono = sp.monologue;

      let analyzerHTML = '';
      if (transcript && !isRecording) {
        const targetWords = mode === 'interview' ? (q.keywords || []) : (mono.connectors || []);
        const low = transcript.toLowerCase();
        const used = targetWords.filter(k => low.includes(k.toLowerCase()));
        const minTarget = mode === 'interview' ? 18 : 45;
        analyzerHTML = `
          <div class="feedback-box ${wc >= minTarget ? 'ok' : 'err'}" style="text-align:left;margin-top:14px;">
            <div style="font-weight:800;margin-bottom:6px;">
              📊 Análisis ${esc(unit.cefr || 'B1')} de tu intervención: <strong>${wc} palabras</strong> ${wc >= minTarget ? '✅ (Buena extensión)' : `(intenta hablar al menos ${minTarget} palabras)`}
            </div>
            <div style="font-size:0.86rem;">
              Conectores / palabras clave usadas (${used.length}/${targetWords.length}):
              ${targetWords.map(k => `<span class="word-diff ${low.includes(k.toLowerCase()) ? 'ok' : 'neutral'}">${esc(k)}</span>`).join(' ')}
            </div>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="exercise-shell">
          ${headerHTML(unit, `Laboratorio Oral Oficial ${unit.cefr || 'B1'}`, 'ExerciseEngine.cleanup(); App.openUnitCurrent()')}
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
              <span class="pill xp">🗣️ ${esc(sp.examStyle)}</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm ${mode === 'interview' ? 'btn-primary' : 'btn-secondary'}" id="spTabInt">🎤 Parte 1: Entrevista</button>
                <button class="btn btn-sm ${mode === 'monologue' ? 'btn-primary' : 'btn-secondary'}" id="spTabMono">⏱️ Parte 2: Monólogo</button>
              </div>
            </div>

            ${mode === 'interview' ? `
              <div style="font-size:0.84rem;color:var(--text-muted);margin-bottom:6px;">Pregunta del examinador ${qIdx + 1} de ${sp.interview.length}</div>
              <div style="padding:18px;background:var(--surface-2);border-radius:14px;margin-bottom:16px;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
                  <div>
                    <div style="font-size:1.15rem;font-weight:800;margin-bottom:6px;">"${esc(q.q)}"</div>
                    <div style="font-size:0.86rem;color:var(--text-muted);">${esc(q.es)}</div>
                  </div>
                  <button class="btn btn-primary btn-sm" id="spAskAudio">🔊 Escuchar pregunta</button>
                </div>
                <div style="margin-top:10px;font-size:0.82rem;color:var(--text-muted);">
                  <strong>Ideas / conectores ${esc(unit.cefr || 'B1')} recomendados:</strong> ${q.keywords.map(k => `<span class="pill" style="font-size:0.74rem;padding:2px 8px;margin:2px;">${esc(k)}</span>`).join('')}
                </div>
              </div>
            ` : `
              <div style="padding:18px;background:var(--surface-2);border-radius:14px;margin-bottom:16px;">
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
                  <h3>${esc(mono.title)}</h3>
                  <span class="pill streak">⏱️ <span id="spMonoTimer">${monoLeft} s</span></span>
                </div>
                <p style="font-size:0.92rem;margin-bottom:10px;">${esc(mono.prompt)}</p>
                <ul style="margin:0 0 10px 20px;font-size:0.88rem;color:var(--text-muted);">
                  ${mono.points.map(pt => `<li style="margin-bottom:4px;">${esc(pt)}</li>`).join('')}
                </ul>
                <div style="font-size:0.82rem;color:var(--text-muted);">
                  <strong>Conectores ${esc(unit.cefr || 'B1')} objetivo:</strong> ${mono.connectors.map(c => `<span class="pill" style="font-size:0.74rem;padding:2px 8px;margin:2px;">${esc(c)}</span>`).join('')}
                </div>
              </div>
            `}

            <div style="text-align:center;margin:16px 0;">
              <button class="btn ${isRecording ? 'btn-danger' : 'btn-primary'}" id="spStartStop" style="padding:14px 28px;font-size:1rem;">
                ${isRecording ? '⏹ Detener y analizar respuesta' : (mode === 'interview' ? '🎙️ Responder al examinador' : '🎙️ Empezar monólogo cronometrado')}
              </button>
            </div>

            <div style="padding:14px;border-radius:12px;border:1.5px dashed var(--border);background:var(--surface-2);min-height:74px;">
              <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:700;color:var(--text-muted);margin-bottom:4px;">
                <span>Transcripción en vivo de tu respuesta:</span>
                <span>Palabras: <strong id="spLiveWords">${wc}</strong></span>
              </div>
              <div id="spLiveTranscript" style="font-size:0.96rem;">${transcript ? esc(transcript) : '<span style="color:var(--text-muted);">Pulsa el micrófono y habla en inglés con naturalidad...</span>'}</div>
            </div>

            ${audioUrl ? `
              <div style="margin-top:14px;padding:12px 14px;background:var(--primary-soft);border-radius:12px;">
                <div style="font-size:0.82rem;font-weight:800;color:var(--primary);margin-bottom:6px;">🎧 Escucha tu propia grabación:</div>
                <audio controls src="${audioUrl}" style="width:100%;height:38px;"></audio>
              </div>
            ` : ''}

            ${analyzerHTML}

            ${transcript && !isRecording && wc >= 6 ? `
              <div style="margin-top:12px;text-align:left;">
                <button class="btn btn-primary btn-sm" id="spAiEvalBtn" ${spAiLoading ? 'disabled' : ''}>
                  ${spAiLoading ? '⏳ Evaluando tu Speaking con IA...' : '🤖 Evaluar mi Speaking con IA'}
                </button>
                <div id="spAiFeedback" style="margin-top:10px;">
                  ${spAiError ? `<div class="ai-eval-card" style="border-color:var(--danger);"><strong style="color:var(--danger);">❌ Error IA:</strong> ${esc(spAiError)}</div>` : ''}
                </div>
              </div>
            ` : ''}

            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:16px;">
              <button class="btn btn-secondary btn-sm" id="spShowModel">${showModel ? '🙈 Ocultar respuesta modelo' : `⭐ Ver y escuchar respuesta modelo ${esc(unit.cefr || 'B1')}`}</button>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                ${mode === 'interview' && qIdx < sp.interview.length - 1 ? `<button class="btn btn-primary btn-sm" id="spNextQ">Siguiente pregunta →</button>` : ''}
                <button class="btn btn-success btn-sm" id="spDoneBtn">✅ Completar Speaking Lab (+45 XP)</button>
              </div>
            </div>

            ${showModel ? `
              <div style="margin-top:14px;padding:16px;border-radius:12px;background:var(--success-soft);border:1.5px solid var(--success);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong>⭐ Respuesta Modelo ${esc(unit.cefr || 'B1')}</strong>
                  <button class="btn btn-secondary btn-sm" id="spModelAudio">🔊 Escuchar modelo</button>
                </div>
                <div style="font-weight:600;line-height:1.6;">${esc(mode === 'interview' ? q.model : mono.model)}</div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      document.getElementById('spTabInt').onclick = () => { stopAll(); mode = 'interview'; showModel = false; transcript = ''; spAiResult = null; spAiError = ''; draw(); };
      document.getElementById('spTabMono').onclick = () => { stopAll(); mode = 'monologue'; showModel = false; transcript = ''; spAiResult = null; spAiError = ''; monoLeft = mono.durationSec; draw(); };
      const askBtn = document.getElementById('spAskAudio');
      if (askBtn) askBtn.onclick = () => AudioEngine.speak(q.q, 0.94);
      document.getElementById('spStartStop').onclick = () => toggleSpeak(mode === 'monologue');
      const spAiFb = document.getElementById('spAiFeedback');
      if (spAiResult && spAiFb && window.AIWritingEvaluator) {
        AIWritingEvaluator.renderFeedback(spAiFb, spAiResult, unit.cefr || 'B1');
      }
      const spAiBtn = document.getElementById('spAiEvalBtn');
      if (spAiBtn) {
        spAiBtn.onclick = async () => {
          if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
            if (window.AIWritingEvaluator && spAiFb) AIWritingEvaluator.renderUnconfiguredNotice(spAiFb);
            return;
          }
          spAiError = '';
          spAiLoading = true;
          draw();
          try {
            spAiResult = await AIWritingEvaluator.evaluateSpeaking({
              transcript,
              level: unit.cefr || 'B1',
              mode,
              prompt: mode === 'interview' ? q.q : mono.prompt,
              keywords: mode === 'interview' ? (q.keywords || []) : (mono.connectors || [])
            });
            StorageManager.addXP(20, 'Evaluación IA de Speaking');
            if (StorageManager.recordAiEvaluation && spAiResult) {
              StorageManager.recordAiEvaluation({
                kind: 'speaking', cefr: unit.cefr || 'B1', title: `${unit.title} (${mode === 'monologue' ? 'Monólogo' : 'Entrevista'})`,
                score: spAiResult.overallScore, cefrEstimate: spAiResult.cefrEstimate,
                passed: spAiResult.passed, summary: spAiResult.summary,
                improvedVersion: spAiResult.improvedVersion, provider: spAiResult.providerLabel || spAiResult.provider
              });
            }
          } catch (err) {
            spAiError = err.message;
          } finally {
            spAiLoading = false;
            draw();
          }
        };
      }
      document.getElementById('spShowModel').onclick = () => { showModel = !showModel; draw(); };
      if (showModel) {
        document.getElementById('spModelAudio').onclick = () => AudioEngine.speak(mode === 'interview' ? q.model : mono.model, 0.94);
      }
      const nq = document.getElementById('spNextQ');
      if (nq) nq.onclick = () => { stopAll(); qIdx++; transcript = ''; showModel = false; if (audioUrl) { URL.revokeObjectURL(audioUrl); audioUrl = null; } draw(); };
      document.getElementById('spDoneBtn').onclick = () => {
        stopAll();
        StorageManager.markCompleted(unit.id, 'speakingExam');
        StorageManager.addXP(45, 'Laboratorio Oral B1 completado');
        App.openUnit(unit.id);
      };
    }

    window.ExerciseEngine._activeCleanup = stopAll;
    draw();
  }

  return {
    _activeCleanup: null,
    cleanup() {
      if (this._activeCleanup) {
        this._activeCleanup();
        this._activeCleanup = null;
      }
    },
    renderGrammar,
    renderFlashcards,
    renderQuiz,
    renderSentences,
    renderListening,
    renderRoleplay,
    renderErrors,
    renderMatching,
    renderHangman,
    renderSpeaking,
    renderReading,
    renderCloze,
    renderListeningExam,
    renderWriting,
    renderSpeakingExam
  };
})();
