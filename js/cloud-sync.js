/* =========================================================
   cloud-sync.js - Sincronización automática con Firebase Firestore
   - Mantiene localStorage como caché rápida y respaldo offline.
   - Sincroniza progreso de inglés por perfil (colección: en_progress)
     y perfiles personalizados compartidos (colección: profiles).
   - Pensado para convivir con otros idiomas (fr_progress, de_progress, etc.)
     dentro del mismo proyecto Firebase 'idiomas'.
   - Evita que un navegador vacío sobrescriba progreso real.
   ========================================================= */
window.CloudSync = (function () {
  const COL_PROGRESS = 'en_progress';
  const COL_PROFILES = 'profiles';

  let db = null;
  let initialized = false;
  let status = 'unconfigured'; // 'unconfigured' | 'connecting' | 'synced' | 'syncing' | 'offline' | 'error'
  let lastSyncAt = null;
  let lastError = '';
  let statusListeners = [];
  let unsubscribeFn = null;
  let subscribedProfileId = null;

  let pendingTimer = null;
  let pendingProfileId = null;
  let pendingState = null;

  function emitStatus() {
    statusListeners.forEach(fn => {
      try { fn(status, lastSyncAt, lastError); } catch (e) {}
    });
  }

  function setStatus(next, errMsg) {
    status = next;
    if (errMsg !== undefined) lastError = errMsg;
    if (next === 'synced') {
      lastSyncAt = Date.now();
      lastError = '';
    }
    emitStatus();
  }

  function sanitize(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isConfigured() {
    const cfg = window.FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return false;
    const pid = String(cfg.projectId || '').trim();
    const key = String(cfg.apiKey || '').trim();
    if (!pid || !key) return false;
    if (pid.startsWith('PEGA_AQUI') || key.startsWith('PEGA_AQUI')) return false;
    return true;
  }

  function init() {
    if (initialized) return !!db;
    initialized = true;

    if (!isConfigured()) {
      setStatus('unconfigured', '');
      return false;
    }

    if (typeof window.firebase === 'undefined' || !window.firebase.firestore) {
      setStatus(navigator.onLine === false ? 'offline' : 'error', 'SDK de Firebase no disponible');
      return false;
    }

    try {
      const app = window.firebase.apps && window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(window.FIREBASE_CONFIG);
      db = app.firestore();
      setStatus(navigator.onLine === false ? 'offline' : 'connecting', '');

      window.addEventListener('online', () => {
        flushPending();
      });
      window.addEventListener('offline', () => {
        setStatus('offline', 'Sin conexión a internet');
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flushPending();
      });
      window.addEventListener('pagehide', () => {
        flushPending();
      });

      return true;
    } catch (e) {
      console.warn('CloudSync init error:', e);
      setStatus('error', e.message || 'Error al iniciar Firebase');
      return false;
    }
  }

  function formatErr(e) {
    if (!e) return 'Error desconocido';
    if (e.code === 'permission-denied') return 'Permiso denegado (revisa las Reglas de Firestore)';
    if (e.code === 'unavailable' || navigator.onLine === false) return 'Sin conexión a internet';
    return e.message || String(e);
  }

  function isMeaningful(st) {
    if (!window.StorageManager || !StorageManager.hasMeaningfulProgress) {
      return !!(st && st.xp > 0);
    }
    return StorageManager.hasMeaningfulProgress(st);
  }

  function getLastSyncText() {
    if (!lastSyncAt) return '';
    const d = new Date(lastSyncAt);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  }

  function cancelPending() {
    if (pendingTimer) {
      clearTimeout(pendingTimer);
      pendingTimer = null;
    }
    pendingProfileId = null;
    pendingState = null;
  }

  async function pushNow(profileId, stateObj) {
    if (!db || !profileId || !stateObj) return false;
    setStatus('syncing');
    try {
      const cleanState = sanitize(stateObj);
      const updatedAt = Number(cleanState.updatedAt) || Date.now();
      cleanState.updatedAt = updatedAt;

      await db.collection(COL_PROGRESS).doc(profileId).set({
        profileId,
        xp: Number(cleanState.xp) || 0,
        streak: Number(cleanState.streak) || 0,
        selectedLevel: cleanState.selectedLevel || 'A1',
        updatedAt,
        explicitReset: !!cleanState.explicitReset,
        state: cleanState
      });

      setStatus('synced');
      return true;
    } catch (e) {
      console.warn('CloudSync push error:', e);
      setStatus(navigator.onLine === false ? 'offline' : 'error', formatErr(e));
      return false;
    }
  }

  function schedulePush(profileId, stateObj, opts = {}) {
    if (!db || !profileId || !stateObj) return;
    if (opts.force) {
      cancelPending();
      pushNow(profileId, stateObj);
      return;
    }
    pendingProfileId = profileId;
    pendingState = sanitize(stateObj);
    if (pendingTimer) clearTimeout(pendingTimer);
    setStatus('syncing');
    pendingTimer = setTimeout(() => {
      const pid = pendingProfileId;
      const st = pendingState;
      cancelPending();
      if (pid && st) pushNow(pid, st);
    }, 800);
  }

  function flushPending() {
    if (!db || !pendingProfileId || !pendingState) return;
    const pid = pendingProfileId;
    const st = pendingState;
    cancelPending();
    pushNow(pid, st);
  }

  async function forcePush(profileId, stateObj) {
    if (!init()) return false;
    cancelPending();
    const st = stateObj || StorageManager.getState();
    st.updatedAt = Date.now();
    StorageManager.applyRemoteState(st);
    return pushNow(profileId, st);
  }

  async function forcePull(profileId, onApplied) {
    if (!init() || !profileId) return { ok: false, reason: 'unconfigured' };
    cancelPending();
    setStatus('syncing');
    try {
      const snap = await db.collection(COL_PROGRESS).doc(profileId).get();
      if (!snap.exists) {
        setStatus('synced');
        return { ok: false, reason: 'empty' };
      }
      const data = snap.data();
      if (!data || !data.state) {
        setStatus('synced');
        return { ok: false, reason: 'empty' };
      }
      const remoteState = { ...data.state, updatedAt: Number(data.updatedAt || data.state.updatedAt || 0) };
      StorageManager.applyRemoteState(remoteState);
      setStatus('synced');
      if (onApplied) onApplied(remoteState, 'pulled');
      return { ok: true, state: remoteState };
    } catch (e) {
      console.warn('CloudSync forcePull error:', e);
      setStatus(navigator.onLine === false ? 'offline' : 'error', formatErr(e));
      return { ok: false, reason: formatErr(e) };
    }
  }

  async function syncProfileOnEnter(profileId, onApplied) {
    if (!init() || !profileId) return { action: 'local' };
    setStatus('syncing');
    try {
      const local = sanitize(StorageManager.getState());
      const localTs = Number(local.updatedAt) || 0;
      const localHasData = isMeaningful(local);

      const snap = await db.collection(COL_PROGRESS).doc(profileId).get();
      if (!snap.exists) {
        if (localHasData) {
          local.updatedAt = localTs || Date.now();
          StorageManager.applyRemoteState(local);
          await pushNow(profileId, local);
          return { action: 'uploaded_initial' };
        }
        setStatus('synced');
        return { action: 'both_empty' };
      }

      const data = snap.data() || {};
      const cloudState = data.state ? sanitize(data.state) : null;
      if (!cloudState) {
        setStatus('synced');
        return { action: 'invalid_cloud' };
      }
      const cloudTs = Number(data.updatedAt || cloudState.updatedAt || 0);
      cloudState.updatedAt = cloudTs;
      const cloudHasData = isMeaningful(cloudState);
      const cloudReset = !!(data.explicitReset || cloudState.explicitReset);
      const localReset = !!local.explicitReset;

      // Smart resolution so an empty device never wipes out real progress
      let winner = 'equal';
      if (cloudReset && cloudTs > localTs) winner = 'cloud';
      else if (localReset && localTs > cloudTs) winner = 'local';
      else if (!cloudHasData && localHasData && !cloudReset) winner = 'local';
      else if (cloudHasData && !localHasData && !localReset) winner = 'cloud';
      else if (cloudTs > localTs) winner = 'cloud';
      else if (localTs > cloudTs) winner = 'local';
      else if ((cloudState.xp || 0) > (local.xp || 0)) winner = 'cloud';
      else if ((local.xp || 0) > (cloudState.xp || 0)) winner = 'local';

      if (winner === 'cloud') {
        StorageManager.applyRemoteState(cloudState);
        setStatus('synced');
        if (onApplied) onApplied(cloudState, 'pulled');
        return { action: 'pulled' };
      } else if (winner === 'local') {
        local.updatedAt = Math.max(localTs, Date.now());
        StorageManager.applyRemoteState(local);
        await pushNow(profileId, local);
        return { action: 'pushed' };
      }

      setStatus('synced');
      return { action: 'in_sync' };
    } catch (e) {
      console.warn('CloudSync syncProfileOnEnter error:', e);
      setStatus(navigator.onLine === false ? 'offline' : 'error', formatErr(e));
      return { action: 'error', error: formatErr(e) };
    }
  }

  function unsubscribeProfile() {
    if (unsubscribeFn) {
      try { unsubscribeFn(); } catch (e) {}
      unsubscribeFn = null;
    }
    subscribedProfileId = null;
  }

  function subscribeProfile(profileId, onRemoteApplied) {
    if (!init() || !profileId) return;
    if (subscribedProfileId === profileId && unsubscribeFn) return;
    unsubscribeProfile();
    subscribedProfileId = profileId;

    try {
      unsubscribeFn = db.collection(COL_PROGRESS).doc(profileId).onSnapshot(
        (snap) => {
          if (!snap.exists) return;
          if (snap.metadata && snap.metadata.hasPendingWrites) return;
          // Wait if user has local unsynced changes queued right now
          if (pendingProfileId === profileId && pendingTimer) return;

          const data = snap.data() || {};
          if (!data.state) return;

          const local = StorageManager.getState();
          const localTs = Number(local.updatedAt) || 0;
          const cloudTs = Number(data.updatedAt || data.state.updatedAt || 0);
          const cloudReset = !!(data.explicitReset || data.state.explicitReset);

          const shouldApply = (cloudTs > localTs) &&
            (isMeaningful(data.state) || cloudReset || !isMeaningful(local));

          if (shouldApply) {
            const nextState = sanitize({ ...data.state, updatedAt: cloudTs });
            StorageManager.applyRemoteState(nextState);
            setStatus('synced');
            if (onRemoteApplied) onRemoteApplied(nextState, 'live');
          }
        },
        (err) => {
          console.warn('CloudSync snapshot error:', err);
          setStatus(navigator.onLine === false ? 'offline' : 'error', formatErr(err));
        }
      );
    } catch (e) {
      console.warn('CloudSync subscribe error:', e);
    }
  }

  async function pushCustomProfile(profile) {
    if (!init() || !profile || !profile.id || profile.builtIn) return false;
    try {
      await db.collection(COL_PROFILES).doc(profile.id).set(sanitize({
        id: profile.id,
        name: profile.name,
        pin: profile.pin,
        avatar: profile.avatar,
        color: profile.color,
        gradient: profile.gradient,
        builtIn: false,
        createdAt: Date.now()
      }));
      return true;
    } catch (e) {
      console.warn('CloudSync pushCustomProfile error:', e);
      return false;
    }
  }

  async function syncCustomProfiles() {
    if (!init()) return false;
    try {
      const snap = await db.collection(COL_PROFILES).get();
      const remoteList = [];
      const remoteIds = new Set();
      snap.forEach(doc => {
        const d = doc.data();
        if (d && d.id && d.name && d.pin) {
          remoteIds.add(d.id);
          remoteList.push(d);
        }
      });

      const changed = window.ProfileManager && ProfileManager.mergeRemoteProfiles
        ? ProfileManager.mergeRemoteProfiles(remoteList)
        : false;

      // Also push any local custom profiles missing in cloud (union merge)
      if (window.ProfileManager && ProfileManager.getCustomProfiles) {
        const localCustom = ProfileManager.getCustomProfiles();
        for (const lp of localCustom) {
          if (lp && lp.id && !remoteIds.has(lp.id)) {
            await pushCustomProfile(lp);
          }
        }
      }

      return changed;
    } catch (e) {
      console.warn('CloudSync syncCustomProfiles error:', e);
      setStatus(navigator.onLine === false ? 'offline' : 'error', formatErr(e));
      return false;
    }
  }

  async function pullAllSummaries() {
    if (!init()) return {};
    try {
      setStatus('syncing');
      const snap = await db.collection(COL_PROGRESS).get();
      const map = {};
      snap.forEach(doc => {
        const d = doc.data() || {};
        map[doc.id] = {
          xp: Number(d.xp || (d.state && d.state.xp) || 0),
          streak: Number(d.streak || (d.state && d.state.streak) || 0),
          selectedLevel: d.selectedLevel || (d.state && d.state.selectedLevel) || 'A1',
          updatedAt: Number(d.updatedAt || (d.state && d.state.updatedAt) || 0),
          explicitReset: !!(d.explicitReset || (d.state && d.state.explicitReset))
        };
      });
      setStatus('synced');
      return map;
    } catch (e) {
      console.warn('CloudSync pullAllSummaries error:', e);
      setStatus(navigator.onLine === false ? 'offline' : 'error', formatErr(e));
      return {};
    }
  }

  return {
    init,
    isConfigured,
    isReady: () => !!db,
    getStatus: () => status,
    getLastSyncText,
    getLastError: () => lastError,
    onStatusChange: (fn) => { if (typeof fn === 'function') statusListeners.push(fn); },
    schedulePush,
    flushPending,
    forcePush,
    forcePull,
    syncProfileOnEnter,
    subscribeProfile,
    unsubscribeProfile,
    pushCustomProfile,
    syncCustomProfiles,
    pullAllSummaries
  };
})();
