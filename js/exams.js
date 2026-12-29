/* =========================================================
   exams.js - Official Mock Exam Center (Cambridge & EOI)
              Timed Simulator, Official Grading, Full Review
              & Infinite Random A2 Mock Exam Generator
   ========================================================= */
window.ExamCenter = (function () {
  let activeTimer = null;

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

  function cleanup() {
    if (activeTimer) {
      clearInterval(activeTimer);
      activeTimer = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }

  function computeGrade(pct, gradingSystem, cefr = 'A2') {
    if (gradingSystem === 'eoi') {
      if (pct >= 85) return { label: `APTO · Sobresaliente (EOI ${cefr})`, passed: true, color: '#10b981' };
      if (pct >= 65) return { label: `APTO (EOI ${cefr})`, passed: true, color: '#059669' };
      return { label: 'NO APTO (< 65%)', passed: false, color: '#ef4444' };
    }
    const nextMap = { A1: 'A2', A2: 'B1', B1: 'B2', B2: 'C1', C1: 'C2', C2: 'C2+' };
    const certMap = { A1: 'Nivel A1', A2: 'A2 Key (KET)', B1: 'B1 Preliminary (PET)', B2: 'B2 First (FCE)', C1: 'C1 Advanced (CAE)', C2: 'C2 Proficiency (CPE)' };
    const nextLvl = nextMap[cefr] || 'C2';
    const certName = certMap[cefr] || cefr;
    if (pct >= 90) return { label: `Pass with Distinction (Nivel ${nextLvl})`, passed: true, color: '#7c3aed' };
    if (pct >= 80) return { label: `Pass with Merit (${certName})`, passed: true, color: '#10b981' };
    if (pct >= 70) return { label: `Pass (${certName})`, passed: true, color: '#059669' };
    return { label: 'Keep Practicing (< 70%)', passed: false, color: '#ef4444' };
  }

  function generateRandomExam(cefr = 'A2') {
    const units = StorageManager.getUnitsByLevel(cefr);
    if (!units.length) return null;

    const pickedUnits = shuffle(units);
    const quizQs = [];
    pickedUnits.forEach(u => {
      const q = shuffle(u.quiz)[0];
      if (q) quizQs.push({ ...q, q: `[U${u.number}] ${q.q}` });
    });

    const readingUnit = pickedUnits.find(u => u.reading);
    const clozeUnit = pickedUnits.find(u => u.cloze && u.id !== (readingUnit && readingUnit.id));
    const listenUnit = pickedUnits.find(u => u.listeningExam);

    const sections = [
      {
        id: 'rand_quiz',
        type: 'reading',
        title: `Bloque 1 · Gramática y Vocabulario Aleatorio (${cefr})`,
        passage: `Selección dinámica de 8 preguntas extraídas al azar de todas las unidades de ${cefr}.`,
        questions: quizQs.slice(0, 8)
      }
    ];
    if (readingUnit) {
      sections.push({
        id: 'rand_read',
        type: 'reading',
        title: `Bloque 2 · Reading (${readingUnit.reading.title})`,
        passage: readingUnit.reading.text,
        questions: readingUnit.reading.questions
      });
    }
    if (clozeUnit) {
      sections.push({
        id: 'rand_cloze',
        type: clozeUnit.cloze.mode === 'open' ? 'cloze_open' : 'cloze_mc',
        title: `Bloque 3 · Use of English (${clozeUnit.cloze.title})`,
        passage: clozeUnit.cloze.textWithBlanks,
        blanks: clozeUnit.cloze.blanks
      });
    }
    if (listenUnit) {
      sections.push({
        id: 'rand_listen',
        type: 'listening',
        title: `Bloque 4 · Listening (${listenUnit.listeningExam.title})`,
        context: listenUnit.listeningExam.context,
        script: listenUnit.listeningExam.script,
        questions: listenUnit.listeningExam.questions
      });
    }

    return {
      id: `exam_random_${cefr.toLowerCase()}`,
      cefr,
      board: 'Mixto',
      badge: `Generador Aleatorio ${cefr}`,
      title: `Simulacro Aleatorio ${cefr} (Nueva Combinación)`,
      subtitle: 'Examen único generado al instante combinando Reading, Use of English, Gramática y Listening',
      durationMin: 15,
      gradingSystem: 'cambridge',
      sections
    };
  }

  function renderCatalog(container) {
    cleanup();
    const exams = window.OFFICIAL_EXAMS || [];
    const st = StorageManager.getState();
    let boardFilter = 'ALL';
    let levelFilter = 'ALL';

    function draw() {
      const list = exams.filter(e =>
        (boardFilter === 'ALL' || e.board === boardFilter) &&
        (levelFilter === 'ALL' || (e.cefr || 'A2') === levelFilter)
      );
      const passedCount = Object.values(st.examResults || {}).filter(r => r.passed).length;

      container.innerHTML = `
        <div class="hero-card" style="background:linear-gradient(135deg, #1e1b4b 0%, #4f46e5 55%, #059669 100%);">
          <div>
            <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;opacity:0.88;letter-spacing:0.06em;">Centro de Certificación Oficial · A1 → C2</div>
            <h1>🎓 Simulacros Oficiales · Cambridge & EOI</h1>
            <p>Exámenes cronometrados completos con audio multi-voz (0.72x / 1x / 1.15x), Reading, Use of English, Listening con distractores reales y Writing oficial.</p>
            <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
              <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);">📋 ${exams.length} exámenes oficiales</span>
              <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);">✅ ${passedCount} aprobados</span>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${['C2', 'C1', 'B2', 'B1', 'A2', 'A1'].filter(lv => StorageManager.getUnitsByLevel(lv).length > 0).map((lv, idx) => `
              <button class="btn ${idx === 0 ? 'btn-white' : 'btn-secondary'}" ${idx === 0 ? '' : 'style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);"'} data-gen-rand="${lv}">🎲 Examen Aleatorio ${lv}</button>
            `).join('')}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:18px;">
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <strong style="font-size:0.9rem;margin-right:4px;">Nivel:</strong>
            ${['ALL', ...['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].filter(lv => exams.some(e => (e.cefr || 'A2') === lv))].map(l => `
              <button class="btn btn-sm ${levelFilter === l ? 'btn-primary' : 'btn-secondary'}" data-lf="${l}">
                ${l === 'ALL' ? 'Todos' : 'Nivel ' + l}
              </button>
            `).join('')}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${['ALL', 'Cambridge', 'EOI', 'Mixto'].map(b => `
              <button class="btn btn-sm ${boardFilter === b ? 'btn-primary' : 'btn-secondary'}" data-bf="${b}">
                ${b === 'ALL' ? 'Todos' : b}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="grid-units">
          ${list.map(ex => {
            const res = (st.examResults || {})[ex.id];
            const boardColor = ex.board === 'Cambridge' ? '#4f46e5' : (ex.board === 'EOI' ? '#059669' : '#d97706');
            return `
              <div class="unit-card" style="cursor:default;border-top:4px solid ${boardColor};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <span class="pill" style="color:${boardColor};background:color-mix(in srgb, ${boardColor} 12%, var(--surface));border-color:transparent;font-size:0.74rem;">${esc(ex.badge)}</span>
                  <span style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">⏱️ ${ex.durationMin} min</span>
                </div>
                <div class="unit-title">${esc(ex.title)}</div>
                <div class="unit-sub">${esc(ex.subtitle)}</div>
                ${res ? `
                  <div style="padding:8px 10px;border-radius:10px;background:${res.passed ? 'var(--success-soft)' : 'var(--warning-soft)'};font-size:0.82rem;font-weight:700;">
                    Mejor nota: <strong>${res.bestPct}%</strong> · ${esc(res.grade)} (${res.attempts} ${res.attempts === 1 ? 'intento' : 'intentos'})
                  </div>
                ` : ''}
                <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;">
                  <button class="btn btn-primary btn-sm" style="flex:1;" data-start="${ex.id}" data-timed="1">⏱️ Con reloj</button>
                  <button class="btn btn-secondary btn-sm" data-start="${ex.id}" data-timed="0">Sin reloj</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${(st.examHistory && st.examHistory.length > 0) ? `
          <div class="card" style="margin-top:24px;">
            <h3 style="margin-bottom:12px;">📜 Historial Reciente de Exámenes</h3>
            <div style="overflow-x:auto;">
              <table class="grammar-table">
                <thead>
                  <tr><th>Fecha</th><th>Examen</th><th>Modelo</th><th>Nota</th><th>Calificación</th></tr>
                </thead>
                <tbody>
                  ${st.examHistory.slice(0, 10).map(h => `
                    <tr>
                      <td>${esc(h.date)}</td>
                      <td><strong>${esc(h.title)}</strong></td>
                      <td>${esc(h.board)}</td>
                      <td><strong>${h.pct}%</strong></td>
                      <td style="color:${h.passed ? 'var(--success)' : 'var(--danger)'};font-weight:700;">${esc(h.grade)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      `;

      container.querySelectorAll('[data-lf]').forEach(btn => {
        btn.onclick = () => { levelFilter = btn.dataset.lf; draw(); };
      });
      container.querySelectorAll('[data-bf]').forEach(btn => {
        btn.onclick = () => { boardFilter = btn.dataset.bf; draw(); };
      });
      container.querySelectorAll('[data-start]').forEach(btn => {
        btn.onclick = () => {
          const ex = exams.find(e => e.id === btn.dataset.start);
          if (ex) runExam(container, ex, btn.dataset.timed === '1');
        };
      });
      container.querySelectorAll('[data-gen-rand]').forEach(btn => {
        btn.onclick = () => {
          const rand = generateRandomExam(btn.dataset.genRand);
          if (rand) runExam(container, rand, true);
        };
      });
    }

    draw();
  }

  function runExam(container, exam, timed = true) {
    cleanup();
    let secIdx = 0;
    let remainingSec = exam.durationMin * 60;
    let submitted = false;
    const responses = {}; // key -> value

    function formatTime(s) {
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    if (timed) {
      activeTimer = setInterval(() => {
        remainingSec--;
        const el = document.getElementById('examTimer');
        if (el) el.textContent = formatTime(Math.max(0, remainingSec));
        if (remainingSec <= 0) {
          cleanup();
          if (!submitted) {
            if (window.showToast) window.showToast('⏰ Tiempo agotado. Corrigiendo examen...');
            submitExam();
          }
        }
      }, 1000);
    }

    function countWords(t) {
      const m = (t || '').trim().match(/\S+/g);
      return m ? m.length : 0;
    }

    function submitExam() {
      cleanup();
      submitted = true;
      let totalPoints = 0;
      let earnedPoints = 0;
      const reviewItems = [];

      exam.sections.forEach(sec => {
        if (sec.type === 'reading' || sec.type === 'listening') {
          sec.questions.forEach((q, qi) => {
            totalPoints++;
            const key = `${sec.id}_q_${qi}`;
            const userAns = responses[key];
            const ok = userAns === q.answer;
            if (ok) earnedPoints++;
            else StorageManager.addMistake(exam.id, `Examen ${exam.board}`, q.q, q.options[q.answer], q.explanation, exam.cefr);
            reviewItems.push({
              section: sec.title,
              prompt: q.q,
              user: userAns !== undefined ? q.options[userAns] : '(Sin responder)',
              correct: q.options[q.answer],
              ok,
              explanation: q.explanation
            });
          });
        } else if (sec.type === 'cloze_mc' || sec.type === 'cloze_open') {
          sec.blanks.forEach(b => {
            totalPoints++;
            const key = `${sec.id}_b_${b.id}`;
            const userVal = responses[key] || '';
            const ok = sec.type === 'cloze_open'
              ? (b.accepted || [b.answer]).some(a => norm(a) === norm(userVal))
              : norm(userVal) === norm(b.answer);
            if (ok) earnedPoints++;
            else StorageManager.addMistake(exam.id, `Examen ${exam.board}`, `${sec.title} [Hueco ${b.id}]`, b.answer, b.explanation, exam.cefr);
            reviewItems.push({
              section: sec.title,
              prompt: `Hueco [${b.id}]`,
              user: userVal || '(Vacío)',
              correct: b.answer,
              ok,
              explanation: b.explanation
            });
          });
        } else if (sec.type === 'writing') {
          // Writing contributes 3 self-evaluated points if minWords reached
          totalPoints += 3;
          const draft = responses[`${sec.id}_wr`] || '';
          const wc = countWords(draft);
          const ok = wc >= sec.minWords;
          if (ok) earnedPoints += 3;
          reviewItems.push({
            section: sec.title,
            prompt: sec.prompt,
            user: draft ? `${draft} (${wc} palabras)` : '(No redactado)',
            rawDraft: draft,
            isWriting: true,
            checklist: sec.checklist || [],
            minWords: sec.minWords || 40,
            maxWords: sec.maxWords || 260,
            correct: sec.modelAnswer,
            ok,
            explanation: ok ? '¡Cumpliste el mínimo de palabras! Compara tu redacción con el modelo oficial o corrígela con IA.' : `Tu texto tiene ${wc} palabras (mínimo recomendado: ${sec.minWords}).`
          });
        }
      });

      const pct = totalPoints ? Math.round((earnedPoints / totalPoints) * 100) : 0;
      const grade = computeGrade(pct, exam.gradingSystem, exam.cefr || 'A2');
      StorageManager.recordExamResult(exam.id, exam.title, exam.board, pct, grade.label, grade.passed);
      StorageManager.addXP(grade.passed ? 80 : 30, `Simulacro ${pct}%`);

      container.innerHTML = `
        <div class="exercise-shell">
          <div class="card" style="text-align:center;padding:30px;border-top:6px solid ${grade.color};margin-bottom:20px;">
            <span class="pill" style="margin-bottom:8px;">${esc(exam.badge)}</span>
            <div style="font-size:3rem;margin:6px 0;">${grade.passed ? '🎓🏆' : '📘💪'}</div>
            <h1 style="font-size:2rem;color:${grade.color};">${pct}% · ${esc(grade.label)}</h1>
            <p style="color:var(--text-muted);margin:8px 0 18px;">Puntuación total: <strong>${earnedPoints} / ${totalPoints}</strong> puntos. Los fallos se han guardado automáticamente en tu Banco de Fallos.</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-primary" id="exRepeat">🔄 Repetir Simulacro</button>
              <button class="btn btn-secondary" onclick="ExamCenter.renderCatalog(document.getElementById('appMain'))">← Volver al Centro de Exámenes</button>
            </div>
          </div>

          <div class="card">
            <h3 style="margin-bottom:14px;">🔍 Revisión Detallada (${reviewItems.length} ítems)</h3>
            <div style="display:flex;flex-direction:column;gap:12px;">
              ${reviewItems.map((it, idx) => `
                <div style="padding:14px;border-radius:12px;border-left:4px solid ${it.ok ? 'var(--success)' : 'var(--danger)'};background:var(--surface-2);">
                  <div style="font-size:0.76rem;font-weight:800;color:var(--text-muted);text-transform:uppercase;">${esc(it.section)}</div>
                  <div style="font-weight:700;margin:4px 0;">${idx + 1}. ${esc(it.prompt)}</div>
                  <div style="font-size:0.88rem;margin:4px 0;">
                    Tu respuesta: <strong style="color:${it.ok ? 'var(--success)' : 'var(--danger)'};">${esc(it.user)}</strong>
                  </div>
                  ${!it.ok || it.section.includes('Writing') ? `
                    <div style="font-size:0.88rem;color:var(--success);font-weight:700;white-space:pre-line;margin-top:4px;">✓ Respuesta / Modelo: ${esc(it.correct)}</div>
                  ` : ''}
                  <div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">${esc(it.explanation)}</div>
                  ${it.isWriting && it.rawDraft && it.rawDraft.trim().split(/\s+/).length >= 15 ? `
                    <div style="margin-top:10px;">
                      <button class="btn btn-primary btn-sm" data-ex-ai="${idx}">🤖 Evaluar mi redacción con IA (Rúbrica ${esc(exam.cefr || 'B1')})</button>
                      <div id="exAiBox_${idx}" style="margin-top:10px;"></div>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      document.getElementById('exRepeat').onclick = () => runExam(container, exam, timed);
      container.querySelectorAll('[data-ex-ai]').forEach(btn => {
        btn.onclick = async () => {
          const idx = Number(btn.dataset.exAi);
          const it = reviewItems[idx];
          const box = document.getElementById(`exAiBox_${idx}`);
          if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
            if (window.AIWritingEvaluator) AIWritingEvaluator.renderUnconfiguredNotice(box);
            return;
          }
          btn.disabled = true;
          btn.textContent = '⏳ Evaluando con IA...';
          try {
            const res = await AIWritingEvaluator.evaluateWriting({
              text: it.rawDraft,
              level: exam.cefr || 'B1',
              examStyle: exam.badge || `Simulacro ${exam.cefr || 'B1'}`,
              prompt: it.prompt,
              checklist: it.checklist,
              minWords: it.minWords,
              maxWords: it.maxWords
            });
            AIWritingEvaluator.renderFeedback(box, res, exam.cefr || 'B1');
            if (StorageManager.recordAiEvaluation && res) {
              StorageManager.recordAiEvaluation({
                kind: 'writing', cefr: exam.cefr || 'B1', title: `Simulacro · ${exam.title}`,
                score: res.overallScore, cefrEstimate: res.cefrEstimate,
                passed: res.passed, summary: res.summary,
                improvedVersion: res.improvedVersion, provider: res.providerLabel || res.provider
              });
            }
            btn.textContent = '🔄 Volver a evaluar con IA';
            btn.disabled = false;
          } catch (err) {
            box.innerHTML = `<div class="ai-eval-card" style="border-color:var(--danger);"><strong style="color:var(--danger);">❌ Error:</strong> ${esc(err.message)}</div>`;
            btn.textContent = '🤖 Reintentar evaluación IA';
            btn.disabled = false;
          }
        };
      });
    }

    function drawSection() {
      const sec = exam.sections[secIdx];
      let bodyHTML = '';

      if (sec.type === 'reading') {
        bodyHTML = `
          <div class="reading-passage" style="margin-bottom:18px;">${esc(sec.passage).replace(/\n/g, '<br><br>')}</div>
          ${sec.questions.map((q, qi) => {
            const key = `${sec.id}_q_${qi}`;
            return `
              <div style="margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border);">
                <div style="font-weight:800;margin-bottom:8px;">${qi + 1}. ${esc(q.q)}</div>
                <div class="options-list" style="margin:6px 0;">
                  ${q.options.map((opt, oi) => `
                    <button class="option-btn ${responses[key] === oi ? 'selected-opt' : ''}" data-rkey="${key}" data-val="${oi}"><span>${esc(opt)}</span></button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        `;
      } else if (sec.type === 'listening') {
        bodyHTML = `
          <p style="color:var(--text-muted);margin-bottom:12px;">${esc(sec.context)}</p>
          <div style="padding:16px;background:var(--surface-2);border-radius:14px;text-align:center;margin-bottom:18px;">
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" id="exListenSlow">🐢 Lento (0.72x)</button>
              <button class="btn btn-primary btn-sm" id="exListenPlay">🔊 Natural (0.96x)</button>
              <button class="btn btn-secondary btn-sm" id="exListenFast">⚡ Nativo (1.15x)</button>
              <button class="btn btn-secondary btn-sm" onclick="AudioEngine.stop()">⏹ Parar</button>
            </div>
            <div id="exSpeakerStatus" style="font-size:0.82rem;font-weight:700;color:var(--primary);margin-top:8px;min-height:18px;">Audio multi-voz listo · Escucha 2 veces como en el examen real</div>
          </div>
          ${sec.questions.map((q, qi) => {
            const key = `${sec.id}_q_${qi}`;
            return `
              <div style="margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--border);">
                <div style="font-weight:800;margin-bottom:8px;">${qi + 1}. ${esc(q.q)}</div>
                <div class="options-list" style="margin:6px 0;">
                  ${q.options.map((opt, oi) => `
                    <button class="option-btn ${responses[key] === oi ? 'selected-opt' : ''}" data-rkey="${key}" data-val="${oi}"><span>${esc(opt)}</span></button>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        `;
        setTimeout(() => {
          const play = (rate) => AudioEngine.speakDialogue(sec.script, rate, (i, sp) => {
            const stEl = document.getElementById('exSpeakerStatus');
            if (stEl) stEl.textContent = i >= 0 ? `🎙️ Hablando: ${sp}...` : '✅ Audio finalizado';
          });
          const p = document.getElementById('exListenPlay');
          const s = document.getElementById('exListenSlow');
          const f = document.getElementById('exListenFast');
          if (p) p.onclick = () => play(0.96);
          if (s) s.onclick = () => play(0.72);
          if (f) f.onclick = () => play(1.15);
        }, 0);
      } else if (sec.type === 'cloze_mc' || sec.type === 'cloze_open') {
        let htmlText = esc(sec.passage);
        sec.blanks.forEach(b => {
          const key = `${sec.id}_b_${b.id}`;
          const cur = responses[key] || '';
          const field = sec.type === 'cloze_mc'
            ? `<select class="cloze-select" data-ckey="${key}"><option value="">[${b.id}]...</option>${b.options.map(o => `<option value="${esc(o)}" ${cur === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
            : `<input type="text" class="cloze-input" data-ckey="${key}" value="${esc(cur)}" placeholder="[${b.id}]" autocomplete="off" />`;
          htmlText = htmlText.replace(`[${b.id}]`, field);
        });
        bodyHTML = `<div class="cloze-passage">${htmlText}</div>`;
      } else if (sec.type === 'writing') {
        const key = `${sec.id}_wr`;
        const draft = responses[key] || '';
        const wc = countWords(draft);
        bodyHTML = `
          <p style="margin-bottom:12px;">${esc(sec.prompt)}</p>
          <ul style="margin:0 0 14px 20px;font-size:0.9rem;color:var(--text-muted);">
            ${sec.checklist.map(c => `<li style="margin-bottom:4px;">${esc(c)}</li>`).join('')}
          </ul>
          <textarea id="exWrArea" class="writing-area" rows="7" placeholder="Escribe tu texto en inglés aquí...">${esc(draft)}</textarea>
          <div style="margin-top:8px;font-size:0.86rem;font-weight:700;color:var(--text-muted);">
            Palabras escritas: <span id="exWrCount">${wc}</span> (objetivo: ${sec.minWords}–${sec.maxWords})
          </div>
        `;
      }

      container.innerHTML = `
        <div class="exercise-shell">
          <div class="exercise-header">
            <button class="btn btn-secondary btn-sm" id="exExit">✕ Salir del examen</button>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <span class="pill xp">${esc(exam.badge)}</span>
              ${timed ? `<span class="pill streak">⏱️ <span id="examTimer">${formatTime(remainingSec)}</span></span>` : '<span class="pill">Sin reloj</span>'}
            </div>
          </div>

          <div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:14px;padding-bottom:4px;">
            ${exam.sections.map((s, i) => `
              <button class="btn btn-sm ${i === secIdx ? 'btn-primary' : 'btn-secondary'}" data-sec="${i}" style="white-space:nowrap;">
                Parte ${i + 1}
              </button>
            `).join('')}
          </div>

          <div class="card">
            <h2 style="font-size:1.2rem;margin-bottom:14px;">${esc(sec.title)}</h2>
            ${bodyHTML}

            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:22px;padding-top:14px;border-top:1px solid var(--border);flex-wrap:wrap;gap:10px;">
              <button class="btn btn-secondary" id="exPrev" ${secIdx === 0 ? 'disabled' : ''}>← Anterior</button>
              <div style="display:flex;gap:8px;">
                ${secIdx < exam.sections.length - 1
                  ? `<button class="btn btn-primary" id="exNext">Siguiente Parte →</button>`
                  : `<button class="btn btn-success" id="exSubmit">✅ Entregar y Corregir Examen</button>`}
              </div>
            </div>
          </div>
        </div>
      `;

      document.getElementById('exExit').onclick = () => {
        if (confirm('¿Seguro que quieres salir del simulacro sin entregarlo?')) {
          cleanup();
          renderCatalog(container);
        }
      };
      container.querySelectorAll('[data-sec]').forEach(btn => {
        btn.onclick = () => { secIdx = Number(btn.dataset.sec); drawSection(); };
      });
      container.querySelectorAll('[data-rkey]').forEach(btn => {
        btn.onclick = () => { responses[btn.dataset.rkey] = Number(btn.dataset.val); drawSection(); };
      });
      container.querySelectorAll('[data-ckey]').forEach(el => {
        const save = () => { responses[el.dataset.ckey] = el.value; };
        el.onchange = save;
        el.oninput = save;
      });
      const wrArea = document.getElementById('exWrArea');
      if (wrArea) {
        wrArea.oninput = (e) => {
          responses[`${sec.id}_wr`] = e.target.value;
          document.getElementById('exWrCount').textContent = countWords(e.target.value);
        };
      }
      document.getElementById('exPrev').onclick = () => { if (secIdx > 0) { secIdx--; drawSection(); } };
      const nextBtn = document.getElementById('exNext');
      if (nextBtn) nextBtn.onclick = () => { secIdx++; drawSection(); };
      const subBtn = document.getElementById('exSubmit');
      if (subBtn) subBtn.onclick = () => submitExam();
    }

    drawSection();
  }

  return { cleanup, renderCatalog, runExam };
})();
