/* =========================================================
   app.js - Multi-Level CEFR Router (A1 -> C2), Level Selector,
            Global SRS, Mistakes Bank, Achievements & Settings
   ========================================================= */
window.App = (function () {
  const SESSION_KEY = 'english_master_active_profile';
  let currentTab = 'home';
  let currentUnitId = null;
  let pinKeyListener = null;

  const ACTIVITIES = [
    { key: 'grammar', icon: '📘', title: 'Gramática y Teoría', desc: 'Reglas, fórmulas, errores típicos y mini-test' },
    { key: 'quiz', icon: '📝', title: 'Test Inteligente', desc: 'Preguntas clave con explicación' },
    { key: 'sentences', icon: '🧩', title: 'Constructor de Frases', desc: 'Ordena bloques para formar oraciones' },
    { key: 'errors', icon: '🕵️', title: 'Caza el Error', desc: 'Corrige fallos típicos del español' },
    { key: 'flashcards', icon: '🧠', title: 'Flashcards SRS (3D)', desc: 'Repetición espaciada inteligente' },
    { key: 'listening', icon: '🎧', title: 'Oído y Dictado', desc: 'Escucha a velocidad normal o lenta' },
    { key: 'roleplay', icon: '🎭', title: 'Simulador Roleplay', desc: 'Conversación real guiada con audio' },
    { key: 'matching', icon: '⚡', title: 'Contrarreloj Parejas', desc: 'Une inglés y español contra el reloj' },
    { key: 'hangman', icon: '🎮', title: 'Ahorcado Temático', desc: 'Adivina vocabulario con pista' },
    { key: 'speaking', icon: '🎙️', title: 'Pronunciación', desc: 'Escucha y repite con micrófono' }
  ];

  const OFFICIAL_ACTIVITIES = [
    { key: 'reading', icon: '📄', title: 'Reading Oficial', desc: 'Textos auténticos Cambridge / EOI' },
    { key: 'cloze', icon: '✍️', title: 'Use of English (Cloze)', desc: 'Huecos en contexto (MC y Open Cloze)' },
    { key: 'listeningExam', icon: '🎧', title: 'Listening Oficial', desc: 'Diálogos y avisos reales con preguntas' },
    { key: 'writing', icon: '✉️', title: 'Writing Guiado', desc: 'Redacción oficial con checklist y modelo' },
    { key: 'speakingExam', icon: '🗣️', title: 'Laboratorio Oral B1', desc: 'Entrevista + Monólogo con micrófono y grabadora' }
  ];

  function esc(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  window.showToast = function (msg) {
    const wrap = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  };

  window.updateHUD = function () {
    const st = StorageManager.getState();
    const lvl = StorageManager.getLevel();
    document.getElementById('hudXP').textContent = `${st.xp} XP`;
    document.getElementById('hudStreak').textContent = `${st.streak} d`;
    document.getElementById('hudLevel').textContent = `Niv. ${lvl.level}`;
    document.getElementById('brandBadge').textContent = `${st.selectedLevel} · A1–C2`;
    document.getElementById('btnAccent').textContent = st.accent === 'en-US' ? '🇺🇸 US' : '🇬🇧 UK';
    document.getElementById('btnTheme').textContent = st.theme === 'dark' ? '☀️' : '🌙';
    const prof = StorageManager.getActiveProfile();
    const profBtn = document.getElementById('btnProfileSwitch');
    if (profBtn && prof) {
      profBtn.innerHTML = `${prof.avatar} <span>${esc(prof.name)}</span> · 🚪`;
      profBtn.style.borderColor = prof.color;
    }
    document.documentElement.setAttribute('data-theme', st.theme);

    const mBadge = document.getElementById('mistakesBadge');
    if (mBadge) {
      mBadge.textContent = st.mistakes.length;
      mBadge.style.display = st.mistakes.length > 0 ? 'inline-block' : 'none';
    }
    updateCloudHUD();
  };
  function getCloudMeta() {
    if (!window.CloudSync) return { text: '💾 Local', cls: 'local', title: 'Guardado local' };
    const st = CloudSync.getStatus();
    const t = CloudSync.getLastSyncText();
    if (st === 'synced') return { text: '☁️ Nube OK', cls: 'synced', title: t ? `Sincronizado a las ${t}` : 'Sincronizado con Firebase Firestore' };
    if (st === 'syncing' || st === 'connecting') return { text: '🔄 Sync...', cls: 'syncing', title: 'Sincronizando con Firebase Firestore...' };
    if (st === 'offline') return { text: '📴 Offline', cls: 'offline', title: 'Sin conexión (guardado en este dispositivo)' };
    if (st === 'error') return { text: '⚠️ Error Sync', cls: 'error', title: CloudSync.getLastError() || 'Error al sincronizar' };
    return { text: '💾 Solo local', cls: 'local', title: 'Configura js/firebase-config.js para activar la nube' };
  }

  function updateCloudHUD() {
    const el = document.getElementById('hudCloud');
    if (el) {
      const m = getCloudMeta();
      el.textContent = m.text;
      el.className = `pill cloud-pill ${m.cls}`;
      el.title = m.title;
    }
    const gateEl = document.getElementById('gateSyncStatus');
    if (gateEl) {
      const m = getCloudMeta();
      gateEl.textContent = m.cls === 'local'
        ? '💾 Modo local · Configura Firebase en js/firebase-config.js para sincronizar entre dispositivos'
        : `${m.text} · ${m.title}`;
      gateEl.className = `gate-sync-pill ${m.cls}`;
    }
  }

  function handleRemoteUpdate(remoteState, source) {
    updateHUD();
    const safeTabs = ['home', 'progress', 'srs', 'mistakes', 'settings', 'unit'];
    if (safeTabs.includes(currentTab)) {
      render();
    }
    if (source === 'pulled') {
      showToast('☁️ Progreso actualizado desde la nube');
    } else if (source === 'live') {
      showToast('🔄 Progreso sincronizado desde otro dispositivo');
    }
  }


  function selectLevel(cefr) {
    StorageManager.setPref('selectedLevel', cefr);
    updateHUD();
    if (currentTab !== 'home') {
      setTab('home');
    } else {
      render();
    }
  }

  function setTab(tab) {
    if (window.ExerciseEngine) ExerciseEngine.cleanup(); if (window.ExamCenter) ExamCenter.cleanup(); if (window.ReadingLibrary) ReadingLibrary.cleanup(); if (window.ConversationLab) ConversationLab.cleanup();
    currentTab = tab;
    currentUnitId = null;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    render();
  }

  function openUnit(unitId) {
    if (window.ExerciseEngine) ExerciseEngine.cleanup(); if (window.ExamCenter) ExamCenter.cleanup(); if (window.ReadingLibrary) ReadingLibrary.cleanup(); if (window.ConversationLab) ConversationLab.cleanup();
    currentUnitId = unitId;
    currentTab = 'unit';
    render();
  }

  function openUnitCurrent() {
    if (currentUnitId) openUnit(currentUnitId);
    else setTab('home');
  }

  function openGrammarManual(level = 'ALL', subTab = 'topics') {
    if (window.ExerciseEngine) ExerciseEngine.cleanup();
    if (window.ExamCenter) ExamCenter.cleanup();
    if (window.ReadingLibrary) ReadingLibrary.cleanup(); if (window.ConversationLab) ConversationLab.cleanup();
    currentTab = 'home';
    currentUnitId = null;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === 'home'));
    const main = document.getElementById('appMain');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (window.GrammarGuide) GrammarGuide.renderLevelManual(main, level, subTab);
  }

  function openGrammarLesson(unitId) {
    const unit = StorageManager.getAllUnits().find(u => u.id === unitId);
    if (!unit) return;
    currentTab = 'unit';
    currentUnitId = unitId;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === 'home'));
    startActivity(unitId, 'grammar');
  }

  function openConversation(level) {
    if (window.ExerciseEngine) ExerciseEngine.cleanup();
    if (window.ExamCenter) ExamCenter.cleanup();
    if (window.ReadingLibrary) ReadingLibrary.cleanup();
    if (window.ConversationLab) ConversationLab.cleanup();
    if (level) StorageManager.setPref('selectedLevel', level);
    currentTab = 'conversation';
    currentUnitId = null;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === 'conversation'));
    const main = document.getElementById('appMain');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (window.ConversationLab) ConversationLab.renderCatalog(main, level || StorageManager.getState().selectedLevel || 'A1');
  }

  function startActivity(unitId, key) {
    if (window.ExerciseEngine) ExerciseEngine.cleanup(); if (window.ExamCenter) ExamCenter.cleanup(); if (window.ReadingLibrary) ReadingLibrary.cleanup(); if (window.ConversationLab) ConversationLab.cleanup();
    const unit = StorageManager.getAllUnits().find(u => u.id === unitId);
    if (!unit) return;
    currentUnitId = unitId;
    const main = document.getElementById('appMain');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const map = {
      grammar: (window.GrammarGuide ? GrammarGuide.renderUnitLesson : ExerciseEngine.renderGrammar),
      flashcards: ExerciseEngine.renderFlashcards,
      quiz: ExerciseEngine.renderQuiz,
      sentences: ExerciseEngine.renderSentences,
      listening: ExerciseEngine.renderListening,
      roleplay: ExerciseEngine.renderRoleplay,
      errors: ExerciseEngine.renderErrors,
      matching: ExerciseEngine.renderMatching,
      hangman: ExerciseEngine.renderHangman,
      speaking: ExerciseEngine.renderSpeaking,
      reading: ExerciseEngine.renderReading,
      cloze: ExerciseEngine.renderCloze,
      listeningExam: ExerciseEngine.renderListeningExam,
      writing: ExerciseEngine.renderWriting,
      speakingExam: ExerciseEngine.renderSpeakingExam
    };
    if (map[key]) map[key](main, unit);
  }

  function renderLevelSelector(selectedCode) {
    return `
      <div class="level-selector-wrap">
        <div class="level-selector" role="tablist" aria-label="Selector de nivel MCER">
          ${window.CEFR_LEVELS.map(lvl => {
            const units = StorageManager.getUnitsByLevel(lvl.code);
            const hasContent = units.length > 0;
            const pct = StorageManager.getLevelProgress(lvl.code);
            const isActive = lvl.code === selectedCode;
            const statusText = hasContent ? (pct > 0 ? `${pct}% · ${units.length} uds` : `${units.length} uds`) : 'Próximamente';
            return `
              <button
                class="level-pill ${isActive ? 'active' : ''} ${hasContent ? 'has-content' : ''}"
                style="--lvl-color:${lvl.color};"
                role="tab"
                aria-selected="${isActive}"
                onclick="App.selectLevel('${lvl.code}')"
              >
                <span class="level-pill-code">${lvl.icon} ${lvl.code}</span>
                <span class="level-pill-name">${esc(lvl.name)}</span>
                <span class="level-pill-status">${statusText}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderHome(main) {
    const st = StorageManager.getState();
    const userLvl = StorageManager.getLevel();
    const selectedCode = st.selectedLevel || 'A1';
    const cefrMeta = window.CEFR_LEVELS.find(l => l.code === selectedCode) || window.CEFR_LEVELS[0];
    const units = StorageManager.getUnitsByLevel(selectedCode);
    const levelPct = StorageManager.getLevelProgress(selectedCode);
    const dailyPct = Math.min(100, Math.round((st.todayXp / st.dailyGoal) * 100));
    const nextUnit = units.find(u => StorageManager.getUnitProgress(u.id) < 100) || units[0];

    main.innerHTML = `
      ${renderLevelSelector(selectedCode)}

      <div class="hero-card" style="background:${cefrMeta.gradient};">
        <div>
          <div style="font-size:0.8rem;font-weight:700;text-transform:uppercase;opacity:0.88;letter-spacing:0.06em;">${esc(cefrMeta.fullTitle)} · Nivel ${userLvl.level} (${esc(userLvl.title)})</div>
          <h1>${cefrMeta.icon} ¡Hola, ${esc((StorageManager.getActiveProfile() || { name: '' }).name)}! · ${cefrMeta.code} ${esc(cefrMeta.name)}</h1>
          <p>${esc(cefrMeta.description)}</p>
          <div class="hero-progress">
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:700;margin-bottom:5px;">
              <span>Meta diaria: ${st.todayXp} / ${st.dailyGoal} XP</span>
              <span>Dominio ${cefrMeta.code}: ${levelPct}%</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${dailyPct}%"></div></div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${nextUnit
            ? `<button class="btn btn-white" onclick="App.openUnit('${nextUnit.id}')">▶ Continuar ${cefrMeta.code} · Unidad ${nextUnit.number}</button>`
            : `<button class="btn btn-white" onclick="App.selectLevel('A1')">🌱 Practicar Nivel A1</button>`}
          <button class="btn btn-secondary" style="background:rgba(255,255,255,0.2);color:#fff;border-color:rgba(255,255,255,0.35);font-weight:700;" onclick="App.openConversation('${cefrMeta.code}')">💬 Conversación y Debates IA ${cefrMeta.code}</button>
          ${units.length > 0 ? `<button class="btn btn-secondary" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);" onclick="App.openGrammarManual('${cefrMeta.code}', 'topics')">📘 Guía gramatical ${cefrMeta.code}</button>` : ''}
          <button class="btn btn-secondary" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.28);" onclick="App.setTab('exams')">🎓 Simulacros Cambridge / EOI</button>
        </div>
      </div>

      ${units.length > 0 ? `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
          <h2 style="font-size:1.25rem;">Mapa de Situaciones Reales · Nivel ${cefrMeta.code} (${units.length} Unidades) · Gramática y Práctica</h2>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" onclick="App.openConversation('${cefrMeta.code}')">💬 Conversación IA ${cefrMeta.code}</button>
            <button class="btn btn-secondary btn-sm" onclick="App.openGrammarManual('${cefrMeta.code}', 'topics')">📘 Ver temario ${cefrMeta.code}</button>
            <button class="btn btn-secondary btn-sm" onclick="App.openGrammarManual('${cefrMeta.code}', 'verbs')">⚡ Verbos irregulares</button>
          </div>
        </div>
        <div class="grid-units">
          ${units.map(u => {
            const pct = StorageManager.getUnitProgress(u.id);
            return `
              <div class="unit-card" onclick="App.openUnit('${u.id}')">
                <div class="unit-top">
                  <div>
                    <div class="unit-num">Unidad ${u.number} · ${esc(u.cefr)}</div>
                    <div class="unit-title">${esc(u.title)}</div>
                  </div>
                  <div class="unit-icon" style="background:${u.color};">${u.icon}</div>
                </div>
                <div class="unit-sub">${esc(u.subtitle)}</div>
                <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${u.color};"></div></div>
                <div class="unit-meta">
                  <span>${u.vocab.length} palabras · ${StorageManager.getUnitActivityKeys(u).length} actividades</span>
                  <span style="color:${pct === 100 ? 'var(--success)' : 'var(--primary)'};">${pct}%</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <h2 style="margin-bottom:4px;">${cefrMeta.icon} Plan de Estudios Preparado · Nivel ${cefrMeta.code}</h2>
              <p style="color:var(--text-muted);font-size:0.92rem;">La arquitectura ya está lista para cargar las unidades de este nivel en <code>data/${cefrMeta.code.toLowerCase()}/</code> y enlazarlas en <code>index.html</code>.</p>
            </div>
            <span class="pill" style="color:${cefrMeta.color};border-color:${cefrMeta.color};">📦 Listo para enchufar</span>
          </div>
          <div class="roadmap-grid">
            ${(cefrMeta.plannedUnits || []).map((pu, idx) => `
              <div class="roadmap-card">
                <div class="roadmap-num" style="background:${cefrMeta.color};">${idx + 1}</div>
                <div>
                  <div style="font-weight:800;font-size:0.96rem;">${esc(pu.title)}</div>
                  <div style="font-size:0.82rem;color:var(--text-muted);margin-top:2px;">${esc(pu.desc)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `}
    `;
  }

  function renderUnit(main) {
    const unit = StorageManager.getAllUnits().find(u => u.id === currentUnitId);
    if (!unit) return setTab('home');
    const pct = StorageManager.getUnitProgress(unit.id);
    const grammarDone = StorageManager.isCompleted(unit.id, 'grammar');
    const manual = (window.GRAMMAR_MANUAL && window.GRAMMAR_MANUAL[unit.id]) || null;
    const practiceActivities = ACTIVITIES.filter(a => a.key !== 'grammar');
    const officialList = OFFICIAL_ACTIVITIES.filter(a => unit[a.key]);

    main.innerHTML = `
      <div style="margin-bottom:16px;">
        <button class="btn btn-secondary btn-sm" onclick="App.setTab('home')">← Volver a la Ruta ${esc(unit.cefr)}</button>
      </div>
      <div class="card" style="border-top:5px solid ${unit.color};">
        <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
          <div class="unit-icon" style="background:${unit.color};width:60px;height:60px;font-size:2rem;">${unit.icon}</div>
          <div style="flex:1;min-width:220px;">
            <div class="unit-num">Unidad ${unit.number} · Nivel ${esc(unit.cefr)}</div>
            <h1 style="font-size:1.55rem;">${esc(unit.title)}</h1>
            <p style="color:var(--text-muted);">${esc(unit.subtitle)}</p>
          </div>
          <div style="text-align:right;min-width:120px;">
            <div style="font-size:1.4rem;font-weight:800;color:${unit.color};">${pct}%</div>
            <div style="font-size:0.8rem;color:var(--text-muted);">Dominio</div>
          </div>
        </div>
        <div class="progress-bar" style="margin-top:14px;"><div class="progress-fill" style="width:${pct}%;background:${unit.color};"></div></div>
      </div>

      <div class="activity-section-label">Paso 1 · 📘 Gramática y Teoría (Empieza aquí)</div>
      <div class="card grammar-step-card ${grammarDone ? 'done' : ''}" style="border-left:5px solid ${grammarDone ? 'var(--success)' : unit.color};margin-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;">
          <div style="flex:1;min-width:240px;">
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:6px;">
              <strong style="font-size:1.1rem;">Lección gramatical de la Unidad ${unit.number}</strong>
              ${grammarDone ? '<span class="activity-done-badge" style="position:static;">✓ Dominada</span>' : ''}
            </div>
            <p style="font-size:0.92rem;color:var(--text-muted);margin-bottom:10px;">
              ${manual ? esc(manual.overview) : 'Reglas claras con tablas, audio y ejemplos.'}
            </p>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${unit.grammar.map(g => `<span class="pill" style="font-size:0.76rem;padding:3px 9px;">📘 ${esc(g.title)}</span>`).join('')}
              ${manual ? `<span class="pill" style="font-size:0.76rem;padding:3px 9px;">Ojo desde el español</span>` : ''}
              ${manual && manual.quickCheck ? `<span class="pill" style="font-size:0.76rem;padding:3px 9px;">Mini-check rápido</span>` : ''}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;min-width:210px;">
            <button class="btn btn-primary" onclick="App.startActivity('${unit.id}','grammar')">📖 Estudiar teoría + mini-check</button>
            <button class="btn btn-secondary btn-sm" onclick="App.openGrammarManual('${esc(unit.cefr)}', 'verbs')">⚡ Tabla de verbos irregulares</button>
          </div>
        </div>
      </div>

      <div class="activity-section-label">Paso 2 · 🎮 Práctica Guiada y Juegos (${practiceActivities.length} Modos)</div>
      <div class="activity-grid" style="margin-top:10px;">
        ${practiceActivities.map(a => {
          const done = StorageManager.isCompleted(unit.id, a.key);
          return `
            <div class="activity-card ${done ? 'done' : ''}" onclick="App.startActivity('${unit.id}','${a.key}')">
              ${done ? '<span class="activity-done-badge">✓ Hecho</span>' : ''}
              <div class="activity-icon">${a.icon}</div>
              <div class="activity-title">${a.title}</div>
              <div class="activity-desc">${a.desc}</div>
            </div>
          `;
        }).join('')}
      </div>

      ${officialList.length > 0 ? `
        <div class="activity-section-label">Paso 3 · 🎓 Práctica de Examen Oficial Cambridge & EOI (${officialList.length} Pruebas)</div>
        <div class="activity-grid" style="margin-top:10px;">
          ${officialList.map(a => {
            const done = StorageManager.isCompleted(unit.id, a.key);
            return `
              <div class="activity-card ${done ? 'done' : ''}" style="border-top:3px solid ${unit.color};" onclick="App.startActivity('${unit.id}','${a.key}')">
                ${done ? '<span class="activity-done-badge">✓ Hecho</span>' : ''}
                <div class="activity-icon">${a.icon}</div>
                <div class="activity-title">${a.title}</div>
                <div class="activity-desc">${a.desc}</div>
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}
    `;
  }

  function renderSRS(main) {
    const now = Date.now();
    const allUnits = StorageManager.getAllUnits();
    let filterLevel = 'ALL';

    function buildVocab() {
      const list = [];
      allUnits.forEach(u => {
        if (filterLevel !== 'ALL' && u.cefr !== filterLevel) return;
        u.vocab.forEach(v => {
          const srs = StorageManager.getSRS(u.id, v.en);
          list.push({ ...v, _unitId: u.id, _cefr: u.cefr, _unitTitle: u.title, _srs: srs });
        });
      });
      return list;
    }

    const availableLevels = [...new Set(allUnits.map(u => u.cefr))];

    function draw() {
      const allVocab = buildVocab();
      const due = allVocab.filter(v => !v._srs || v._srs.nextReview <= now);
      const mastered = allVocab.filter(v => v._srs && v._srs.level >= 3).length;

      main.innerHTML = `
        <div class="card" style="margin-bottom:20px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
            <div>
              <h2>🧠 Repaso Espaciado Global (SRS)</h2>
              <p style="color:var(--text-muted);">Tienes <strong>${due.length}</strong> tarjetas listas para repasar hoy de un total de <strong>${allVocab.length}</strong> (${mastered} dominadas).</p>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <select id="srsLevelFilter">
                <option value="ALL" ${filterLevel === 'ALL' ? 'selected' : ''}>Todos los niveles</option>
                ${availableLevels.map(c => `<option value="${c}" ${filterLevel === c ? 'selected' : ''}>Nivel ${c}</option>`).join('')}
              </select>
              <button class="btn btn-primary" id="btnStartGlobalSRS" ${due.length === 0 ? 'disabled' : ''}>▶ Repasar 15 tarjetas</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
            <h3>📖 Diccionario Interactivo (${allVocab.length} palabras)</h3>
            <input type="text" id="vocabSearch" placeholder="Buscar en inglés o español..." style="min-width:240px;" />
          </div>
          <div style="overflow-x:auto;">
            <table class="grammar-table">
              <thead>
                <tr><th>Nivel</th><th>Inglés</th><th>Español</th><th>Pronunciación</th><th>Unidad</th><th>Audio</th></tr>
              </thead>
              <tbody id="vocabTableBody"></tbody>
            </table>
          </div>
        </div>
      `;

      function renderRows(filter = '') {
        const f = filter.toLowerCase().trim();
        const filtered = f ? allVocab.filter(v => v.en.toLowerCase().includes(f) || v.es.toLowerCase().includes(f)) : allVocab;
        document.getElementById('vocabTableBody').innerHTML = filtered.slice(0, 100).map(v => `
          <tr>
            <td><span class="pill" style="font-size:0.72rem;padding:2px 8px;">${esc(v._cefr)}</span></td>
            <td><strong>${esc(v.en)}</strong></td>
            <td>${esc(v.es)}</td>
            <td style="font-family:monospace;color:var(--text-muted);">/${esc(v.pron)}/</td>
            <td style="font-size:0.82rem;color:var(--text-muted);">${esc(v._unitTitle)}</td>
            <td><button class="icon-btn" onclick="AudioEngine.speak('${esc(v.en).replace(/'/g, "\\'")}')">🔊</button></td>
          </tr>
        `).join('');
      }
      renderRows();
      document.getElementById('vocabSearch').oninput = (e) => renderRows(e.target.value);
      document.getElementById('srsLevelFilter').onchange = (e) => { filterLevel = e.target.value; draw(); };
      document.getElementById('btnStartGlobalSRS').onclick = () => {
        const batch = due.sort(() => Math.random() - 0.5).slice(0, 15);
        ExerciseEngine.renderFlashcards(main, allUnits[0], batch, "App.setTab('srs')");
      };
    }

    draw();
  }

  function renderMistakes(main) {
    const mistakes = StorageManager.getState().mistakes;
    if (mistakes.length === 0) {
      main.innerHTML = `
        <div class="card" style="text-align:center;padding:42px;">
          <div style="font-size:3rem;">✨🛡️</div>
          <h2 style="margin:10px 0;">¡Tu Banco de Fallos está limpio!</h2>
          <p style="color:var(--text-muted);max-width:480px;margin:0 auto 18px;">Cuando falles alguna pregunta en cualquier nivel (A1–C2), aparecerá aquí automáticamente para que la domines.</p>
          <button class="btn btn-primary" onclick="App.setTab('home')">Ir a practicar</button>
        </div>
      `;
      return;
    }

    main.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
        <div>
          <h2>🎯 Banco de Fallos (${mistakes.length})</h2>
          <p style="color:var(--text-muted);">Repasa tus puntos débiles y márcalos como dominados cuando los tengas claros.</p>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${mistakes.map(m => `
          <div class="card" style="border-left:4px solid var(--danger);">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
              <div style="flex:1;">
                <span class="pill" style="font-size:0.75rem;margin-bottom:6px;">${esc(m.cefr || 'A1')} · ${esc(m.type)}</span>
                <div style="font-weight:700;margin:4px 0;">${esc(m.prompt)}</div>
                <div style="color:var(--success);font-weight:800;margin:4px 0;">✓ Respuesta correcta: ${esc(m.correct)}</div>
                <div style="font-size:0.86rem;color:var(--text-muted);">${esc(m.explanation || '')}</div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <button class="icon-btn" title="Escuchar" onclick="AudioEngine.speak('${esc(m.correct).replace(/'/g, "\\'")}')">🔊</button>
                ${StorageManager.getAllUnits().some(u => u.id === m.unitId) ? `<button class="btn btn-secondary btn-sm" onclick="App.openGrammarLesson('${esc(m.unitId)}')">📘 Repasar regla</button>` : ''}
                <button class="btn btn-primary btn-sm" data-ai-mistake="${esc(m.id)}">💡 Explicar con IA</button>
                <button class="btn btn-success btn-sm" onclick="App.clearMistake('${esc(m.id)}')">✓ Ya lo domino</button>
              </div>
            </div>
            <div class="ai-mistake-box" id="aiMistake_${esc(m.id)}"></div>
          </div>
        `).join('')}
      </div>
    `;
    main.querySelectorAll('[data-ai-mistake]').forEach(btn => {
      btn.onclick = async () => {
        const mid = btn.dataset.aiMistake;
        const m = mistakes.find(x => x.id === mid);
        const box = document.getElementById(`aiMistake_${mid}`);
        if (!m || !box) return;
        if (!window.AIWritingEvaluator || !AIWritingEvaluator.isConfigured()) {
          if (window.AIWritingEvaluator) AIWritingEvaluator.renderUnconfiguredNotice(box);
          return;
        }
        btn.disabled = true;
        btn.textContent = '⏳ Explicando...';
        try {
          const data = await AIWritingEvaluator.explainMistake({
            prompt: m.prompt,
            correct: m.correct,
            level: m.cefr || 'B1',
            explanation: m.explanation || ''
          });
          AIWritingEvaluator.renderMistakeExplanation(box, data);
          btn.textContent = '🔄 Reexplicar';
          btn.disabled = false;
        } catch (err) {
          box.innerHTML = `<div class="ai-eval-card" style="margin-top:8px;border-color:var(--danger);"><strong style="color:var(--danger);">❌ Error IA:</strong> ${esc(err.message)}</div>`;
          btn.textContent = '💡 Explicar con IA';
          btn.disabled = false;
        }
      };
    });
  }

  function clearMistake(id) {
    StorageManager.removeMistake(id);
    StorageManager.addXP(5, 'Fallo superado');
    render();
  }

  function renderProgress(main) {
    const st = StorageManager.getState();
    const lvl = StorageManager.getLevel();
    const selectedCode = st.selectedLevel || 'A1';
    const units = StorageManager.getUnitsByLevel(selectedCode);

    main.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-bottom:22px;">
        <div class="card" style="text-align:center;">
          <div style="font-size:1.8rem;">⭐</div>
          <div style="font-size:1.6rem;font-weight:800;">${st.xp}</div>
          <div style="font-size:0.84rem;color:var(--text-muted);">XP Totales (Nivel ${lvl.level})</div>
        </div>
        <div class="card" style="text-align:center;">
          <div style="font-size:1.8rem;">🔥</div>
          <div style="font-size:1.6rem;font-weight:800;">${st.streak} días</div>
          <div style="font-size:0.84rem;color:var(--text-muted);">Racha actual</div>
        </div>
        <div class="card" style="text-align:center;">
          <div style="font-size:1.8rem;">🧠</div>
          <div style="font-size:1.6rem;font-weight:800;">${st.stats.cardsReviewed}</div>
          <div style="font-size:0.84rem;color:var(--text-muted);">Tarjetas SRS repasadas</div>
        </div>
        <div class="card" style="text-align:center;">
          <div style="font-size:1.8rem;">🎭</div>
          <div style="font-size:1.6rem;font-weight:800;">${st.stats.roleplaysDone}</div>
          <div style="font-size:0.84rem;color:var(--text-muted);">Roleplays completados</div>
        </div>
      </div>

      <div class="card" style="margin-bottom:22px;">
        <h3 style="margin-bottom:14px;">🎓 Progreso Global por Nivel MCER (A1 → C2)</h3>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${window.CEFR_LEVELS.map(c => {
            const us = StorageManager.getUnitsByLevel(c.code);
            const pct = StorageManager.getLevelProgress(c.code);
            return `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:4px;">
                  <span>${c.icon} ${c.code} · ${esc(c.name)} ${us.length ? `(${us.length} unidades)` : '(Próximamente)'}</span>
                  <span>${us.length ? `${pct}%` : '—'}</span>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${c.color};"></div></div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      ${units.length ? `
        <div class="card" style="margin-bottom:22px;">
          <h3 style="margin-bottom:14px;">📊 Detalle de Unidades · Nivel ${selectedCode}</h3>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${units.map(u => {
              const pct = StorageManager.getUnitProgress(u.id);
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:4px;">
                    <span>${u.icon} Unidad ${u.number}: ${esc(u.title)}</span>
                    <span>${pct}%</span>
                  </div>
                  <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:${u.color};"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <div class="card">
        <h3>🏆 Logros y Medallas (${st.achievements.length} / ${StorageManager.ACHIEVEMENTS.length})</h3>
        <div class="badge-grid">
          ${StorageManager.ACHIEVEMENTS.map(a => {
            const ok = st.achievements.includes(a.id);
            return `
              <div class="badge-card ${ok ? 'unlocked' : ''}">
                <div class="badge-icon">${a.icon}</div>
                <div style="font-weight:800;">${esc(a.title)}</div>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">${esc(a.desc)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card" style="margin-top:18px;">
        <h3 style="margin-bottom:12px;">🤖 Historial de Evaluaciones IA (${(st.aiHistory || []).length})</h3>
        ${(st.aiHistory && st.aiHistory.length) ? `
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${st.aiHistory.slice(0, 15).map(h => {
              const kMap = { writing: '✉️ Writing', speaking: '🗣️ Speaking', reading: '📖 Lectura', conversation: '💬 Conversación' };
              const kLabel = kMap[h.kind] || '🤖 IA';
              return `
                <div style="padding:12px 14px;border-radius:12px;background:var(--surface-2);border-left:4px solid ${h.passed ? 'var(--success)' : 'var(--warning)'};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                    <div>
                      <span class="pill" style="font-size:0.72rem;margin-right:6px;">${kLabel} · ${esc(h.cefr)}</span>
                      <strong>${esc(h.title)}</strong>
                    </div>
                    <span class="pill" style="font-weight:800;color:${h.passed ? 'var(--success)' : 'var(--warning)'};">${h.score}% · Est. ${esc(h.cefrEstimate || h.cefr)} · ${esc(h.date || '')}</span>
                  </div>
                  <div style="font-size:0.85rem;color:var(--text-muted);margin-bottom:4px;">${esc(h.summary || '')}</div>
                  ${h.improvedVersion ? `
                    <details style="margin-top:6px;font-size:0.84rem;">
                      <summary style="cursor:pointer;font-weight:700;color:var(--primary);">✨ Ver versión mejorada</summary>
                      <div style="margin-top:6px;padding:10px;border-radius:8px;background:var(--surface);white-space:pre-line;line-height:1.5;">${esc(h.improvedVersion)}</div>
                    </details>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        ` : `<p style="font-size:0.88rem;color:var(--text-muted);">Aún no tienes informes guardados. Corrige un Writing, Speaking, Reflexión o Conversación IA y se guardará automáticamente aquí (y en la nube con Firebase).</p>`}
      </div>
    `;
  }

  function renderSettings(main) {
    const st = StorageManager.getState();
    main.innerHTML = `
      <div class="exercise-shell">
        <div class="card" style="margin-bottom:18px;">
          <h2 style="margin-bottom:16px;">⚙️ Preferencias de Aprendizaje</h2>
          <div style="display:grid;gap:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div><strong>Acento de audio (Web Speech API)</strong><div style="font-size:0.84rem;color:var(--text-muted);">Elige pronunciación americana o británica</div></div>
              <select id="setAccent">
                <option value="en-US" ${st.accent === 'en-US' ? 'selected' : ''}>🇺🇸 Inglés Americano (en-US)</option>
                <option value="en-GB" ${st.accent === 'en-GB' ? 'selected' : ''}>🇬🇧 Inglés Británico (en-GB)</option>
              </select>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <div><strong>Meta diaria de experiencia (XP)</strong><div style="font-size:0.84rem;color:var(--text-muted);">Objetivo recomendado: 60 XP/día</div></div>
              <select id="setGoal">
                <option value="30" ${st.dailyGoal === 30 ? 'selected' : ''}>30 XP (Relajado)</option>
                <option value="60" ${st.dailyGoal === 60 ? 'selected' : ''}>60 XP (Constante)</option>
                <option value="120" ${st.dailyGoal === 120 ? 'selected' : ''}>120 XP (Intensivo)</option>
              </select>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom:18px;" id="pwaSettingsCard">
          <h2 style="margin-bottom:8px;">📲 Instalar App en el Móvil (PWA)</h2>
          <div id="pwaSettingsBody"></div>
        </div>

        <div class="card" style="margin-bottom:18px;" id="cloudSettingsCard">
          <h2 style="margin-bottom:8px;">☁️ Sincronización en la Nube (Firebase Firestore)</h2>
          <div id="cloudSettingsBody"></div>
        </div>

        <div class="card" style="margin-bottom:18px;" id="aiSettingsCard">
          <h2 style="margin-bottom:8px;">🤖 Corrector IA de Writings (Cloudflare Worker)</h2>
          <div id="aiSettingsBody"></div>
        </div>

        <div class="card" style="margin-bottom:18px;">
          <h2 style="margin-bottom:10px;">👤 Perfil Activo: ${esc((StorageManager.getActiveProfile() || { name: '' }).name)}</h2>
          <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:12px;">Tu progreso, XP, racha, SRS y exámenes se guardan de forma independiente para tu perfil.</p>
          <button class="btn btn-secondary btn-sm" style="margin-bottom:20px;" onclick="App.logoutProfile()">🚪 Cambiar de perfil</button>
          <hr style="border:none;border-top:1px solid var(--border);margin-bottom:18px;" />
          <h2 style="margin-bottom:10px;">💾 Copia de Seguridad Portátil</h2>
          <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:16px;">Tu progreso de todos los niveles (A1–C2) se guarda automáticamente en este navegador. Exporta un archivo JSON para llevar tu avance entre PC y móvil.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-primary" id="btnExport">⬇️ Exportar progreso (.json)</button>
            <label class="btn btn-secondary" style="cursor:pointer;">
              ⬆️ Importar progreso (.json)
              <input type="file" id="fileImport" accept=".json" style="display:none;" />
            </label>
          </div>
        </div>

        <div class="card" style="border-color:var(--danger);">
          <h3 style="color:var(--danger);margin-bottom:8px;">⚠️ Zona de reinicio</h3>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:12px;">Borra todo el historial local y empieza desde 0 XP.</p>
          <button class="btn btn-danger btn-sm" id="btnReset">Reiniciar todo el progreso</button>
        </div>
      </div>
    `;

    function drawCloudSettings() {
      const box = document.getElementById('cloudSettingsBody');
      if (!box) return;
      const meta = getCloudMeta();
      const configured = window.CloudSync && CloudSync.isConfigured();
      const prof = StorageManager.getActiveProfile();
      const lastTxt = window.CloudSync ? CloudSync.getLastSyncText() : '';
      const errTxt = window.CloudSync ? CloudSync.getLastError() : '';

      if (!configured) {
        box.innerHTML = `
          <div class="cloud-status-box local" style="margin-bottom:10px;">
            <strong>${meta.text}</strong> · Aún no has pegado tu configuración de Firebase.
          </div>
          <p style="font-size:0.88rem;color:var(--text-muted);">
            Mientras tanto, tu progreso se guarda en este navegador. Para sincronizar móvil y PC automáticamente, rellena tus claves en <code>js/firebase-config.js</code> y vuelve a subir a GitHub.
          </p>
        `;
        return;
      }

      box.innerHTML = `
        <div class="cloud-status-box ${meta.cls}" style="margin-bottom:12px;">
          <strong>${meta.text}</strong> · ${esc(lastTxt ? `Última sincronización: ${lastTxt}` : meta.title)}
          ${errTxt ? `<div style="margin-top:4px;font-size:0.82rem;">Detalle: ${esc(errTxt)}</div>` : ''}
        </div>
        <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:12px;">
          Tu perfil <strong>${esc(prof ? prof.name : '')}</strong> se sincroniza automáticamente al entrar y al ganar XP o completar actividades (colección <code>en_progress</code> · perfiles compartidos en <code>profiles</code>).
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="btnCloudSyncNow">🔄 Sincronizar ahora</button>
          <button class="btn btn-secondary btn-sm" id="btnCloudPush">⬆️ Subir este dispositivo → Nube</button>
          <button class="btn btn-secondary btn-sm" id="btnCloudPull">⬇️ Descargar Nube → aquí</button>
        </div>
      `;

      document.getElementById('btnCloudSyncNow').onclick = async () => {
        if (!prof) return;
        const res = await CloudSync.syncProfileOnEnter(prof.id, handleRemoteUpdate);
        if (res.action === 'in_sync' || res.action === 'both_empty') showToast('☁️ Ya está sincronizado');
        else if (res.action === 'pushed' || res.action === 'uploaded_initial') showToast('⬆️ Progreso subido a la nube');
        drawCloudSettings();
      };
      document.getElementById('btnCloudPush').onclick = async () => {
        if (!prof) return;
        if (confirm('¿Subir el progreso de este dispositivo a la nube? Reemplazará la copia guardada en Firestore para tu perfil.')) {
          const ok = await CloudSync.forcePush(prof.id);
          if (ok) showToast('✅ Progreso subido a Firebase Firestore');
          drawCloudSettings();
        }
      };
      document.getElementById('btnCloudPull').onclick = async () => {
        if (!prof) return;
        if (confirm('¿Descargar el progreso guardado en la nube a este dispositivo? Reemplazará el progreso local actual de tu perfil.')) {
          const res = await CloudSync.forcePull(prof.id, handleRemoteUpdate);
          if (!res.ok && res.reason === 'empty') showToast('ℹ️ No hay progreso guardado en la nube aún para este perfil');
          drawCloudSettings();
        }
      };
    }
    drawCloudSettings();
    if (window.PWAManager) PWAManager.renderSettingsCard(document.getElementById('pwaSettingsBody'));
    if (window.AIWritingEvaluator) AIWritingEvaluator.renderSettingsCard(document.getElementById('aiSettingsBody'));

    document.getElementById('setAccent').onchange = (e) => {
      StorageManager.setPref('accent', e.target.value);
      updateHUD();
      AudioEngine.speak('Hello! Your accent is ready.');
    };
    document.getElementById('setGoal').onchange = (e) => {
      StorageManager.setPref('dailyGoal', Number(e.target.value));
      showToast('Meta diaria actualizada');
    };
    document.getElementById('btnExport').onclick = () => {
      StorageManager.exportJSON();
      showToast('Copia de seguridad descargada');
    };
    document.getElementById('fileImport').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          StorageManager.importJSON(reader.result);
          updateHUD();
          showToast('✅ Progreso restaurado con éxito');
          setTab('home');
        } catch (err) {
          showToast('❌ ' + err.message);
        }
      };
      reader.readAsText(file);
    };
    document.getElementById('btnReset').onclick = () => {
      if (confirm('¿Seguro que quieres borrar todo tu progreso local? Esta acción no se puede deshacer.')) {
        StorageManager.resetAll();
        updateHUD();
        showToast('Progreso reiniciado');
        setTab('home');
      }
    };
  }


  function detachPinKeyboard() {
    if (pinKeyListener) {
      document.removeEventListener('keydown', pinKeyListener);
      pinKeyListener = null;
    }
  }

  function logoutProfile() {
    if (window.ExerciseEngine) ExerciseEngine.cleanup();
    if (window.ExamCenter) ExamCenter.cleanup();
    if (window.AudioEngine) AudioEngine.stop();
    if (window.CloudSync) {
      CloudSync.flushPending();
      CloudSync.unsubscribeProfile();
    }
    sessionStorage.removeItem(SESSION_KEY);
    renderProfileGate();
  }

  function enterProfile(profile) {
    detachPinKeyboard();
    StorageManager.setActiveProfile(profile.id);
    sessionStorage.setItem(SESSION_KEY, profile.id);
    const topbar = document.getElementById('appTopbar');
    if (topbar) topbar.style.display = '';
    currentTab = 'home';
    currentUnitId = null;
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.toggle('active', b.dataset.tab === 'home'));
    updateHUD();
    showToast(`👋 ¡Bienvenido/a, ${profile.name}!`);
    render();
    if (window.CloudSync && CloudSync.isConfigured()) {
      CloudSync.syncProfileOnEnter(profile.id, handleRemoteUpdate).then(() => {
        CloudSync.subscribeProfile(profile.id, handleRemoteUpdate);
      });
    }
  }

  function renderProfileGate() {
    detachPinKeyboard();
    const topbar = document.getElementById('appTopbar');
    if (topbar) topbar.style.display = 'none';
    document.documentElement.setAttribute('data-theme', 'light');

    const main = document.getElementById('appMain');
    let view = 'select'; // 'select' | 'pin' | 'add'
    let selectedProfile = null;
    let enteredPin = '';
    let errorMsg = '';

    // State for 'add' view
    let newName = '';
    let newPin = '';
    let newAvatar = ProfileManager.AVATAR_OPTIONS[0];
    let newColorIdx = 0;
    let addError = '';
    let cloudSummaries = {};
    let gateAlive = true;

    function pickBestSummary(pid) {
      const local = StorageManager.getProfileSummary(pid);
      const cloud = cloudSummaries[pid];
      if (!cloud) return local;
      const cloudHas = cloud.xp > 0;
      if (cloud.explicitReset && cloud.updatedAt > local.updatedAt) return cloud;
      if (cloudHas && !local.hasData) return cloud;
      if (cloud.updatedAt > local.updatedAt) return cloud;
      if (cloud.xp > local.xp) return cloud;
      return local;
    }

    function drawGate() {
      const profiles = ProfileManager.getAll();

      if (view === 'select') {
        detachPinKeyboard();
        main.innerHTML = `
          <div class="profile-gate">
            <div class="profile-gate-header">
              <div style="font-size:2.6rem;margin-bottom:6px;">🇬🇧</div>
              <h1>English Master · Academia Familiar</h1>
              <p>Selecciona tu perfil e introduce tu PIN para entrar a tu curso personal (A1 → C2).</p>
              <div id="gateSyncStatus" class="gate-sync-pill local"></div>
            </div>
            <div class="profile-grid">
              ${profiles.map(p => {
                const sum = pickBestSummary(p.id);
                return `
                  <button class="profile-card" data-pid="${esc(p.id)}" style="--p-color:${p.color};">
                    <div class="profile-avatar" style="background:${p.gradient};">${p.avatar}</div>
                    <div class="profile-name">${esc(p.name)}</div>
                    <div class="profile-meta">
                      <span>Nivel ${esc(sum.selectedLevel)}</span> · <span>⭐ ${sum.xp} XP</span>
                    </div>
                    <div class="profile-lock">🔒 Introducir PIN</div>
                  </button>
                `;
              }).join('')}
              <button class="profile-card profile-card-add" id="btnAddProfile">
                <div class="profile-avatar profile-avatar-add">➕</div>
                <div class="profile-name">Nuevo perfil</div>
                <div class="profile-meta">Progreso independiente</div>
                <div class="profile-lock">✨ Crear usuario</div>
              </button>
            </div>
          </div>
        `;
        main.querySelectorAll('.profile-card[data-pid]').forEach(btn => {
          btn.onclick = () => {
            selectedProfile = ProfileManager.getById(btn.dataset.pid);
            enteredPin = '';
            errorMsg = '';
            view = 'pin';
            drawGate();
          };
        });
        updateCloudHUD();
        document.getElementById('btnAddProfile').onclick = () => {
          newName = '';
          newPin = '';
          newAvatar = ProfileManager.AVATAR_OPTIONS[0];
          newColorIdx = 0;
          addError = '';
          view = 'add';
          drawGate();
        };
        return;
      }

      if (view === 'add') {
        detachPinKeyboard();
        main.innerHTML = `
          <div class="profile-gate">
            <div class="pin-card" style="max-width:440px;">
              <button class="btn btn-secondary btn-sm" id="addBackBtn" style="align-self:flex-start;margin-bottom:12px;">← Volver a perfiles</button>
              <div class="profile-avatar" style="background:${ProfileManager.COLOR_OPTIONS[newColorIdx].gradient};margin:0 auto 10px;">${newAvatar}</div>
              <h2 style="margin-bottom:4px;">Añadir nuevo perfil</h2>
              <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:16px;">El progreso de los perfiles existentes se mantiene intacto.</p>

              <div style="width:100%;text-align:left;display:flex;flex-direction:column;gap:12px;">
                <div>
                  <label style="display:block;font-size:0.82rem;font-weight:800;margin-bottom:4px;">Nombre</label>
                  <input type="text" id="newProfName" value="${esc(newName)}" placeholder="Ej. Sofía" maxlength="20" style="width:100%;" autocomplete="off" />
                </div>
                <div>
                  <label style="display:block;font-size:0.82rem;font-weight:800;margin-bottom:4px;">PIN secreto (4 números)</label>
                  <input type="password" inputmode="numeric" pattern="[0-9]*" id="newProfPin" value="${esc(newPin)}" placeholder="Ej. 1234" maxlength="4" style="width:100%;letter-spacing:0.25em;font-weight:800;" autocomplete="off" />
                </div>
                <div>
                  <label style="display:block;font-size:0.82rem;font-weight:800;margin-bottom:6px;">Elige un avatar</label>
                  <div class="picker-grid">
                    ${ProfileManager.AVATAR_OPTIONS.map(av => `
                      <button type="button" class="picker-btn ${av === newAvatar ? 'active' : ''}" data-av="${av}">${av}</button>
                    `).join('')}
                  </div>
                </div>
                <div>
                  <label style="display:block;font-size:0.82rem;font-weight:800;margin-bottom:6px;">Elige un color</label>
                  <div class="color-picker-row">
                    ${ProfileManager.COLOR_OPTIONS.map((c, idx) => `
                      <button type="button" class="color-dot ${idx === newColorIdx ? 'active' : ''}" data-ci="${idx}" style="background:${c.gradient};"></button>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="pin-error" style="margin-top:10px;">${esc(addError)}</div>

              <button class="btn btn-primary" id="saveNewProfBtn" style="width:100%;margin-top:4px;">✅ Crear perfil y entrar</button>
            </div>
          </div>
        `;

        const nameInput = document.getElementById('newProfName');
        const pinInput = document.getElementById('newProfPin');
        nameInput.oninput = (e) => { newName = e.target.value; };
        pinInput.oninput = (e) => {
          e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
          newPin = e.target.value;
        };
        document.getElementById('addBackBtn').onclick = () => { view = 'select'; drawGate(); };
        main.querySelectorAll('[data-av]').forEach(b => {
          b.onclick = () => { newAvatar = b.dataset.av; drawGate(); };
        });
        main.querySelectorAll('[data-ci]').forEach(b => {
          b.onclick = () => { newColorIdx = Number(b.dataset.ci); drawGate(); };
        });
        document.getElementById('saveNewProfBtn').onclick = () => {
          try {
            const created = ProfileManager.addProfile({
              name: nameInput.value,
              pin: pinInput.value,
              avatar: newAvatar,
              colorIdx: newColorIdx
            });
            enterProfile(created);
          } catch (err) {
            addError = '❌ ' + err.message;
            drawGate();
          }
        };
        return;
      }

      // PIN entry view for selectedProfile
      main.innerHTML = `
        <div class="profile-gate">
          <div class="pin-card">
            <button class="btn btn-secondary btn-sm" id="pinBackBtn" style="align-self:flex-start;margin-bottom:10px;">← Cambiar perfil</button>
            <div class="profile-avatar" style="background:${selectedProfile.gradient};margin:0 auto 10px;">${selectedProfile.avatar}</div>
            <h2 style="margin-bottom:4px;">Hola, ${esc(selectedProfile.name)}</h2>
            <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:18px;">Introduce tu PIN de 4 dígitos para acceder a tu progreso</p>

            <div class="pin-dots ${errorMsg ? 'shake' : ''}" id="pinDots">
              ${[0, 1, 2, 3].map(i => `<span class="pin-dot ${i < enteredPin.length ? 'filled' : ''}" style="${i < enteredPin.length ? `background:${selectedProfile.color};border-color:${selectedProfile.color};` : ''}"></span>`).join('')}
            </div>

            <div class="pin-error" id="pinError">${esc(errorMsg)}</div>

            <div class="pin-keypad">
              ${['1','2','3','4','5','6','7','8','9','C','0','⌫'].map(k => `
                <button class="pin-key ${k === 'C' || k === '⌫' ? 'pin-key-fn' : ''}" data-k="${k}">${k}</button>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      function handleDigit(k) {
        errorMsg = '';
        if (k === 'C') {
          enteredPin = '';
          drawGate();
          return;
        }
        if (k === '⌫') {
          enteredPin = enteredPin.slice(0, -1);
          drawGate();
          return;
        }
        if (/^[0-9]$/.test(k) && enteredPin.length < 4) {
          enteredPin += k;
          if (enteredPin.length === 4) {
            if (enteredPin === selectedProfile.pin) {
              enterProfile(selectedProfile);
              return;
            } else {
              errorMsg = '❌ PIN incorrecto. Inténtalo de nuevo.';
              enteredPin = '';
              drawGate();
              return;
            }
          }
          drawGate();
        }
      }

      document.getElementById('pinBackBtn').onclick = () => {
        selectedProfile = null;
        enteredPin = '';
        errorMsg = '';
        view = 'select';
        drawGate();
      };
      main.querySelectorAll('.pin-key').forEach(btn => {
        btn.onclick = () => handleDigit(btn.dataset.k);
      });

      detachPinKeyboard();
      pinKeyListener = (e) => {
        if (e.key >= '0' && e.key <= '9') {
          e.preventDefault();
          handleDigit(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          handleDigit('⌫');
        } else if (e.key === 'Escape') {
          e.preventDefault();
          selectedProfile = null;
          enteredPin = '';
          errorMsg = '';
          view = 'select';
          drawGate();
        }
      };
      document.addEventListener('keydown', pinKeyListener);
    }

    drawGate();

    if (window.CloudSync && CloudSync.isConfigured()) {
      Promise.all([
        CloudSync.syncCustomProfiles(),
        CloudSync.pullAllSummaries()
      ]).then(([profilesChanged, summaries]) => {
        if (!gateAlive || sessionStorage.getItem(SESSION_KEY)) return;
        cloudSummaries = summaries || {};
        if (view === 'select') {
          drawGate();
        }
      });
    }
  }

  function render() {
    const main = document.getElementById('appMain');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (currentTab === 'home') renderHome(main);
    else if (currentTab === 'unit') renderUnit(main);
    else if (currentTab === 'conversation') ConversationLab.renderCatalog(main, StorageManager.getState().selectedLevel || 'A1');
    else if (currentTab === 'readings') ReadingLibrary.renderCatalog(main);
    else if (currentTab === 'exams') ExamCenter.renderCatalog(main);
    else if (currentTab === 'srs') renderSRS(main);
    else if (currentTab === 'mistakes') renderMistakes(main);
    else if (currentTab === 'progress') renderProgress(main);
    else if (currentTab === 'settings') renderSettings(main);
  }

  function init() {
    if (window.CloudSync) {
      CloudSync.init();
      CloudSync.onStatusChange(() => updateCloudHUD());
    }
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.onclick = () => setTab(btn.dataset.tab);
    });
    document.getElementById('brandHome').onclick = () => setTab('home');
    const profBtn = document.getElementById('btnProfileSwitch');
    if (profBtn) profBtn.onclick = () => logoutProfile();
    const cloudBtn = document.getElementById('hudCloud');
    if (cloudBtn) cloudBtn.onclick = () => setTab('settings');
    document.getElementById('btnAccent').onclick = () => {
      const cur = StorageManager.getState().accent;
      StorageManager.setPref('accent', cur === 'en-US' ? 'en-GB' : 'en-US');
      updateHUD();
      AudioEngine.speak('Accent changed!');
    };
    document.getElementById('btnTheme').onclick = () => {
      const cur = StorageManager.getState().theme;
      StorageManager.setPref('theme', cur === 'dark' ? 'light' : 'dark');
      updateHUD();
    };

    const savedSessionId = sessionStorage.getItem(SESSION_KEY);
    const savedProfile = window.ProfileManager ? ProfileManager.getById(savedSessionId) : null;
    if (savedProfile) {
      StorageManager.setActiveProfile(savedProfile.id);
      const topbar = document.getElementById('appTopbar');
      if (topbar) topbar.style.display = '';
      updateHUD();
      render();
      if (window.CloudSync && CloudSync.isConfigured()) {
        CloudSync.syncProfileOnEnter(savedProfile.id, handleRemoteUpdate).then(() => {
          CloudSync.subscribeProfile(savedProfile.id, handleRemoteUpdate);
        });
      }
    } else {
      renderProfileGate();
    }
  }

  return { init, selectLevel, setTab, openUnit, openUnitCurrent, openGrammarManual, openGrammarLesson, openConversation, startActivity, clearMistake, logoutProfile };
})();

document.addEventListener('DOMContentLoaded', () => App.init());
