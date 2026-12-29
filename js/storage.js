/* =========================================================
   storage.js - Per-Profile Persistent localStorage (A1 -> C2),
                XP, Streaks, SRS, Mistakes Bank, Exams & Backup
   ========================================================= */
window.StorageManager = (function () {
  const BASE_KEY = 'english_master_cefr_v2';
  const LEGACY_V1_KEY = 'english_a1_master_v1';

  let activeProfileId = null;

  const DEFAULT_STATE = {
    selectedLevel: 'A1',
    updatedAt: 0,
    explicitReset: false,
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    todayDate: null,
    todayXp: 0,
    dailyGoal: 60,
    accent: 'en-US',
    theme: 'light',
    completed: {},      // { "a1_unit01:quiz": true, ... }
    srs: {},            // { "a1_unit01::Good morning": { level: 1, nextReview: 123456 } }
    mistakes: [],       // [{ id, unitId, cefr, type, prompt, correct, explanation, ts }]
    bestTimes: {},      // { "a1_unit01": 18.4 }
    examResults: {},    // { "exam_ket_01": { bestPct: 88, grade: 'Merit', attempts: 2, lastDate: '...' } }
    examHistory: [],    // [{ examId, title, board, pct, grade, date }]
    aiHistory: [],      // [{ id, kind, cefr, title, score, cefrEstimate, passed, summary, improvedVersion, provider, date }]
    achievements: [],   // ['first_xp', ...]
    stats: {
      quizzesDone: 0,
      roleplaysDone: 0,
      errorsHunted: 0,
      matchesWon: 0,
      hangmanWon: 0,
      cardsReviewed: 0,
      examsPassed: 0,
      conversationsDone: 0
    }
  };

  const ACHIEVEMENTS = [
    { id: 'first_xp', icon: '🌱', title: 'Primer Paso', desc: 'Gana tus primeros XP en la academia' },
    { id: 'daily_goal', icon: '🎯', title: 'Meta Diaria', desc: 'Completa tu objetivo diario de XP' },
    { id: 'streak_3', icon: '🔥', title: 'Constancia', desc: 'Alcanza una racha de 3 días' },
    { id: 'srs_20', icon: '🧠', title: 'Memoria Pro', desc: 'Repasa 20 tarjetas SRS' },
    { id: 'roleplay_3', icon: '🎭', title: 'Actor Bilingüe', desc: 'Completa 3 simulaciones Roleplay' },
    { id: 'error_hunter', icon: '🕵️', title: 'Cazador de Errores', desc: 'Corrige 10 errores típicos' },
    { id: 'speed_demon', icon: '⚡', title: 'Reflejos Rápidos', desc: 'Gana Parejas en menos de 25 s' },
    { id: 'unit_master', icon: '🏅', title: 'Unidad Dominada', desc: 'Completa al 100% una unidad' },
    { id: 'first_exam', icon: '🎓', title: 'Apto Oficial', desc: 'Aprueba tu primer simulacro Cambridge o EOI' },
    { id: 'exam_distinction', icon: '💎', title: 'Sobresaliente', desc: 'Obtén 90%+ (Distinction) en un simulacro oficial' },
    { id: 'level_master', icon: '🏆', title: 'Nivel Superado', desc: 'Completa al 100% todas las unidades de un nivel' },
    { id: 'polyglot_xp', icon: '👑', title: 'Camino al C2', desc: 'Acumula 1500 XP totales' }
  ];

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function storageKeyFor(profileId) {
    return profileId ? `${BASE_KEY}_${profileId}` : BASE_KEY;
  }

  function normalizeState(parsed) {
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      updatedAt: Number(parsed && parsed.updatedAt) || 0,
      explicitReset: !!(parsed && parsed.explicitReset),
      examResults: (parsed && parsed.examResults) || {},
      examHistory: (parsed && parsed.examHistory) || [],
      aiHistory: (parsed && parsed.aiHistory) || [],
      stats: { ...DEFAULT_STATE.stats, ...((parsed && parsed.stats) || {}) }
    };
  }

  function hasMeaningfulProgress(st) {
    if (!st || typeof st !== 'object') return false;
    return (
      (Number(st.xp) || 0) > 0 ||
      Object.keys(st.completed || {}).length > 0 ||
      Object.keys(st.srs || {}).length > 0 ||
      Object.keys(st.examResults || {}).length > 0 ||
      (st.examHistory || []).length > 0 ||
      (st.aiHistory || []).length > 0 ||
      (st.mistakes || []).length > 0
    );
  }

  function loadForProfile(profileId) {
    try {
      const key = storageKeyFor(profileId);
      let raw = localStorage.getItem(key);

      // Migrate previous single-user progress into Ricardo automatically if Ricardo is fresh
      if (!raw && profileId === 'ricardo') {
        const legacyV2 = localStorage.getItem(BASE_KEY);
        if (legacyV2) {
          const parsedV2 = normalizeState(JSON.parse(legacyV2));
          localStorage.setItem(key, JSON.stringify(parsedV2));
          return parsedV2;
        }
        const legacyV1 = localStorage.getItem(LEGACY_V1_KEY);
        if (legacyV1) {
          const parsedOld = JSON.parse(legacyV1);
          const migratedCompleted = {};
          Object.keys(parsedOld.completed || {}).forEach(k => {
            const nk = k.startsWith('unit') ? 'a1_' + k : k;
            migratedCompleted[nk] = parsedOld.completed[k];
          });
          const migratedSrs = {};
          Object.keys(parsedOld.srs || {}).forEach(k => {
            const nk = k.startsWith('unit') ? 'a1_' + k : k;
            migratedSrs[nk] = parsedOld.srs[k];
          });
          const migrated = normalizeState({
            ...parsedOld,
            completed: migratedCompleted,
            srs: migratedSrs
          });
          localStorage.setItem(key, JSON.stringify(migrated));
          return migrated;
        }
      }

      if (!raw) return structuredClone(DEFAULT_STATE);
      return normalizeState(JSON.parse(raw));
    } catch (e) {
      console.warn('Error loading state:', e);
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = structuredClone(DEFAULT_STATE);

  function writeLocal() {
    if (!activeProfileId) return;
    try {
      localStorage.setItem(storageKeyFor(activeProfileId), JSON.stringify(state));
    } catch (e) {
      console.warn('Error saving state:', e);
    }
  }

  function save(opts = {}) {
    if (!activeProfileId) return;
    state.updatedAt = Date.now();
    if (!opts.keepResetFlag) state.explicitReset = false;
    writeLocal();
    if (window.CloudSync && CloudSync.isReady()) {
      CloudSync.schedulePush(activeProfileId, state, opts);
    }
  }

  function applyRemoteState(remoteState) {
    state = normalizeState(remoteState);
    writeLocal();
    return state;
  }

  function setActiveProfile(profileId) {
    activeProfileId = profileId;
    state = loadForProfile(profileId);
    return state;
  }

  function getActiveProfile() {
    if (!activeProfileId || !window.ProfileManager) return null;
    return window.ProfileManager.getById(activeProfileId);
  }

  function getProfileSummary(profileId) {
    const s = loadForProfile(profileId);
    return {
      xp: s.xp || 0,
      streak: s.streak || 0,
      selectedLevel: s.selectedLevel || 'A1',
      updatedAt: Number(s.updatedAt) || 0,
      hasData: hasMeaningfulProgress(s)
    };
  }

  function getAllUnits() {
    return window.ENGLISH_UNITS || [];
  }

  function getUnitsByLevel(cefr) {
    return getAllUnits()
      .filter(u => (u.cefr || 'A1').toUpperCase() === cefr.toUpperCase())
      .sort((a, b) => a.number - b.number);
  }

  const BASE_ACTIVITIES = ['grammar', 'flashcards', 'quiz', 'sentences', 'listening', 'roleplay', 'errors', 'matching', 'hangman', 'speaking'];

  function getUnitActivityKeys(unitOrId) {
    const unit = typeof unitOrId === 'string'
      ? getAllUnits().find(u => u.id === unitOrId)
      : unitOrId;
    const keys = BASE_ACTIVITIES.slice();
    if (unit) {
      if (unit.reading) keys.push('reading');
      if (unit.cloze) keys.push('cloze');
      if (unit.listeningExam) keys.push('listeningExam');
      if (unit.writing) keys.push('writing');
      if (unit.speakingExam) keys.push('speakingExam');
    }
    return keys;
  }

  function getUnitProgress(unitId) {
    const keys = getUnitActivityKeys(unitId);
    const done = keys.filter(k => state.completed[`${unitId}:${k}`]).length;
    return Math.round((done / keys.length) * 100);
  }

  function getLevelProgress(cefr) {
    const units = getUnitsByLevel(cefr);
    if (!units.length) return 0;
    return Math.round(units.reduce((acc, u) => acc + getUnitProgress(u.id), 0) / units.length);
  }

  function touchDaily() {
    const today = todayStr();
    if (state.todayDate !== today) {
      state.todayDate = today;
      state.todayXp = 0;
    }
    if (state.lastActiveDate !== today) {
      if (state.lastActiveDate) {
        const prev = new Date(state.lastActiveDate + 'T00:00:00');
        const curr = new Date(today + 'T00:00:00');
        const diffDays = Math.round((curr - prev) / 86400000);
        state.streak = diffDays === 1 ? state.streak + 1 : 1;
      } else {
        state.streak = 1;
      }
      state.lastActiveDate = today;
    }
  }

  function unlockAchievement(id) {
    if (!state.achievements.includes(id)) {
      state.achievements.push(id);
      const meta = ACHIEVEMENTS.find(a => a.id === id);
      if (meta && window.showToast) {
        window.showToast(`🏆 Logro desbloqueado: ${meta.icon} ${meta.title}`);
      }
    }
  }

  function checkAchievements() {
    if (state.xp > 0) unlockAchievement('first_xp');
    if (state.todayXp >= state.dailyGoal) unlockAchievement('daily_goal');
    if (state.streak >= 3) unlockAchievement('streak_3');
    if (state.stats.cardsReviewed >= 20) unlockAchievement('srs_20');
    if (state.stats.roleplaysDone >= 3) unlockAchievement('roleplay_3');
    if (state.stats.errorsHunted >= 10) unlockAchievement('error_hunter');
    if (state.stats.examsPassed >= 1) unlockAchievement('first_exam');
    if (state.xp >= 1500) unlockAchievement('polyglot_xp');

    const all = getAllUnits();
    if (all.some(u => getUnitProgress(u.id) === 100)) unlockAchievement('unit_master');
    if (window.CEFR_LEVELS) {
      const anyFullLevel = window.CEFR_LEVELS.some(l => {
        const us = getUnitsByLevel(l.code);
        return us.length > 0 && us.every(u => getUnitProgress(u.id) === 100);
      });
      if (anyFullLevel) unlockAchievement('level_master');
    }
  }

  function addXP(amount, reason) {
    touchDaily();
    state.xp += amount;
    state.todayXp += amount;
    checkAchievements();
    save();
    if (window.showToast && reason) {
      window.showToast(`+${amount} XP · ${reason}`);
    }
    if (window.updateHUD) window.updateHUD();
  }

  function markCompleted(unitId, activityKey) {
    state.completed[`${unitId}:${activityKey}`] = true;
    checkAchievements();
    save();
  }

  function isCompleted(unitId, activityKey) {
    return !!state.completed[`${unitId}:${activityKey}`];
  }

  function recordExamResult(examId, title, board, pct, grade, passed) {
    const prev = state.examResults[examId] || { bestPct: 0, grade: '', attempts: 0 };
    const bestPct = Math.max(prev.bestPct, pct);
    const bestGrade = pct >= prev.bestPct ? grade : prev.grade;
    state.examResults[examId] = {
      bestPct,
      grade: bestGrade,
      passed: prev.passed || passed,
      attempts: prev.attempts + 1,
      lastDate: todayStr()
    };
    state.examHistory.unshift({ examId, title, board, pct, grade, passed, date: todayStr() });
    if (state.examHistory.length > 40) state.examHistory.pop();
    if (passed) state.stats.examsPassed = (state.stats.examsPassed || 0) + 1;
    if (pct >= 90) unlockAchievement('exam_distinction');
    checkAchievements();
    save();
  }

  function recordSRS(unitId, wordEn, rating) {
    const key = `${unitId}::${wordEn}`;
    const prev = state.srs[key] || { level: 0, nextReview: 0 };
    const now = Date.now();
    let level = prev.level;
    let deltaMs = 0;

    if (rating === 'hard') {
      level = 0;
      deltaMs = 10 * 60 * 1000;
    } else if (rating === 'medium') {
      level = Math.min(4, Math.max(1, level));
      deltaMs = 24 * 60 * 60 * 1000;
    } else {
      level = Math.min(5, level + 1);
      deltaMs = level * 3 * 24 * 60 * 60 * 1000;
    }

    state.srs[key] = { level, rating, nextReview: now + deltaMs, lastSeen: now };
    state.stats.cardsReviewed += 1;
    checkAchievements();
    save();
  }

  function getSRS(unitId, wordEn) {
    return state.srs[`${unitId}::${wordEn}`] || null;
  }

  function addMistake(unitId, type, prompt, correct, explanation, cefr = 'A1') {
    const id = `${unitId}:${type}:${correct}`;
    if (!state.mistakes.some(m => m.id === id)) {
      state.mistakes.unshift({ id, unitId, cefr, type, prompt, correct, explanation, ts: Date.now() });
      if (state.mistakes.length > 200) state.mistakes.pop();
      save();
      if (window.updateHUD) window.updateHUD();
    }
  }

  function removeMistake(id) {
    state.mistakes = state.mistakes.filter(m => m.id !== id);
    save();
    if (window.updateHUD) window.updateHUD();
  }

  function recordBestTime(unitId, seconds) {
    if (!state.bestTimes[unitId] || seconds < state.bestTimes[unitId]) {
      state.bestTimes[unitId] = seconds;
    }
    state.stats.matchesWon += 1;
    if (seconds < 25) unlockAchievement('speed_demon');
    save();
  }

  function incStat(field, by = 1) {
    state.stats[field] = (state.stats[field] || 0) + by;
    checkAchievements();
    save();
  }

  function setPref(key, value) {
    state[key] = value;
    save();
  }

  function getLevel() {
    const lvl = Math.floor(state.xp / 150) + 1;
    const titles = [
      'Explorador Inicial', 'Viajero Curioso', 'Conversador Activo',
      'Hablante Seguro', 'Estudiante Constante', 'Aventurero Bilingüe',
      'Ciudadano Global', 'Comunicador Fluido', 'Estratega del Inglés', 'Maestro Políglota'
    ];
    return { level: lvl, title: titles[Math.min(lvl - 1, titles.length - 1)] };
  }

  function exportJSON() {
    const prof = getActiveProfile();
    const slug = prof ? prof.id : 'usuario';
    const payload = { profileId: slug, profileName: prof ? prof.name : '', ...state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-master-${slug}-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (typeof parsed.xp !== 'number' || typeof parsed.completed !== 'object') {
      throw new Error('Archivo de progreso no válido.');
    }
    state = normalizeState(parsed);
    save({ force: true });
    return state;
  }


  function recordAiEvaluation(entry) {
    if (!entry) return;
    if (!Array.isArray(state.aiHistory)) state.aiHistory = [];
    state.aiHistory.unshift({
      id: 'ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      kind: String(entry.kind || 'writing'),
      cefr: String(entry.cefr || 'B1'),
      title: String(entry.title || 'Evaluación IA'),
      score: Number(entry.score) || 0,
      cefrEstimate: String(entry.cefrEstimate || entry.cefr || ''),
      passed: Boolean(entry.passed),
      summary: String(entry.summary || ''),
      improvedVersion: String(entry.improvedVersion || ''),
      provider: String(entry.provider || ''),
      date: new Date().toLocaleDateString('es-ES')
    });
    if (state.aiHistory.length > 40) state.aiHistory = state.aiHistory.slice(0, 40);
    if (entry.kind === 'conversation') {
      state.stats.conversationsDone = (state.stats.conversationsDone || 0) + 1;
    }
    save();
  }

  function getAiHistory() {
    return Array.isArray(state.aiHistory) ? state.aiHistory : [];
  }

  function resetAll() {
    state = structuredClone(DEFAULT_STATE);
    state.explicitReset = true;
    save({ force: true, keepResetFlag: true });
  }

  return {
    getState: () => state,
    ACHIEVEMENTS,
    hasMeaningfulProgress,
    applyRemoteState,
    setActiveProfile,
    getActiveProfile,
    getProfileSummary,
    getAllUnits,
    getUnitsByLevel,
    getUnitActivityKeys,
    getUnitProgress,
    getLevelProgress,
    addXP,
    markCompleted,
    isCompleted,
    recordExamResult,
    recordAiEvaluation,
    getAiHistory,
    recordSRS,
    getSRS,
    addMistake,
    removeMistake,
    recordBestTime,
    incStat,
    setPref,
    getLevel,
    exportJSON,
    importJSON,
    resetAll
  };
})();
