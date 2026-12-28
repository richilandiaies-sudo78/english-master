/* =========================================================
   profiles.js - Extensible Multi-User Profiles & PIN Manager
   - Built-in profiles (Ricardo, Alejandro, Victoria, Cristina)
   - Dynamic custom profiles saved in localStorage
   - Adding new profiles (via UI or in this file) NEVER touches
     or deletes any existing user's progress.
   ========================================================= */
window.ProfileManager = (function () {
  const CUSTOM_PROFILES_KEY = 'english_master_custom_profiles_v1';

  // Perfiles base (puedes añadir más objetos aquí si quieres que aparezcan
  // en todos los dispositivos al subir a GitHub; el progreso de los demás
  // perfiles nunca se borra porque cada uno usa su propia clave por 'id').
  const DEFAULT_PROFILES = [
    {
      id: 'ricardo',
      name: 'Ricardo',
      pin: '1206',
      avatar: '🧑‍💻',
      color: '#4f46e5',
      gradient: 'linear-gradient(135deg, #4f46e5, #2563eb)',
      builtIn: true
    },
    {
      id: 'alejandro',
      name: 'Alejandro',
      pin: '0000',
      avatar: '🚀',
      color: '#0891b2',
      gradient: 'linear-gradient(135deg, #0891b2, #0284c7)',
      builtIn: true
    },
    {
      id: 'victoria',
      name: 'Victoria',
      pin: '1204',
      avatar: '🌟',
      color: '#7c3aed',
      gradient: 'linear-gradient(135deg, #7c3aed, #a855f7)',
      builtIn: true
    },
    {
      id: 'cristina',
      name: 'Cristina',
      pin: '0508',
      avatar: '🌸',
      color: '#e11d48',
      gradient: 'linear-gradient(135deg, #e11d48, #f43f5e)',
      builtIn: true
    }
  ];

  const AVATAR_OPTIONS = ['🦊', '🦁', '🐼', '🦉', '🎸', '⚽', '🎨', '📚', '🌈', '🦋', '🧑‍🎓', '👩‍🚀'];
  const COLOR_OPTIONS = [
    { color: '#059669', gradient: 'linear-gradient(135deg, #059669, #10b981)' },
    { color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #f59e0b)' },
    { color: '#2563eb', gradient: 'linear-gradient(135deg, #2563eb, #06b6d4)' },
    { color: '#9333ea', gradient: 'linear-gradient(135deg, #9333ea, #ec4899)' },
    { color: '#ea580c', gradient: 'linear-gradient(135deg, #ea580c, #f97316)' },
    { color: '#0d9488', gradient: 'linear-gradient(135deg, #0d9488, #14b8a6)' }
  ];

  function loadCustom() {
    try {
      const raw = localStorage.getItem(CUSTOM_PROFILES_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveCustom(list) {
    try {
      localStorage.setItem(CUSTOM_PROFILES_KEY, JSON.stringify(list));
    } catch (e) {
      console.warn('Error saving custom profiles:', e);
    }
  }

  function getAll() {
    const custom = loadCustom();
    const seen = new Set(DEFAULT_PROFILES.map(p => p.id));
    const merged = DEFAULT_PROFILES.slice();
    custom.forEach(p => {
      if (p && p.id && !seen.has(p.id)) {
        seen.add(p.id);
        merged.push(p);
      }
    });
    return merged;
  }

  function getById(id) {
    return getAll().find(p => p.id === id) || null;
  }

  function slugify(name) {
    const base = String(name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'usuario';
    const existingIds = new Set(getAll().map(p => p.id));
    if (!existingIds.has(base)) return base;
    let n = 2;
    while (existingIds.has(`${base}_${n}`)) n++;
    return `${base}_${n}`;
  }

  function addProfile({ name, pin, avatar, colorIdx }) {
    const cleanName = String(name || '').trim();
    const cleanPin = String(pin || '').trim();
    if (!cleanName) throw new Error('Escribe un nombre para el perfil.');
    if (!/^\d{4}$/.test(cleanPin)) throw new Error('El PIN debe tener exactamente 4 números.');

    const palette = COLOR_OPTIONS[colorIdx % COLOR_OPTIONS.length] || COLOR_OPTIONS[0];
    const newProfile = {
      id: slugify(cleanName),
      name: cleanName,
      pin: cleanPin,
      avatar: avatar || AVATAR_OPTIONS[0],
      color: palette.color,
      gradient: palette.gradient,
      builtIn: false
    };

    const custom = loadCustom();
    custom.push(newProfile);
    saveCustom(custom);
    if (window.CloudSync && CloudSync.isReady()) {
      CloudSync.pushCustomProfile(newProfile);
    }
    return newProfile;
  }

  function mergeRemoteProfiles(remoteList) {
    if (!Array.isArray(remoteList) || !remoteList.length) return false;
    const custom = loadCustom();
    const existingIds = new Set(DEFAULT_PROFILES.map(p => p.id).concat(custom.map(p => p.id)));
    let added = false;
    remoteList.forEach(rp => {
      if (rp && rp.id && rp.name && /^\d{4}$/.test(String(rp.pin || '')) && !existingIds.has(rp.id)) {
        existingIds.add(rp.id);
        custom.push({
          id: rp.id,
          name: String(rp.name).trim(),
          pin: String(rp.pin),
          avatar: rp.avatar || AVATAR_OPTIONS[0],
          color: rp.color || COLOR_OPTIONS[0].color,
          gradient: rp.gradient || COLOR_OPTIONS[0].gradient,
          builtIn: false
        });
        added = true;
      }
    });
    if (added) saveCustom(custom);
    return added;
  }

  return {
    DEFAULT_PROFILES,
    AVATAR_OPTIONS,
    COLOR_OPTIONS,
    getAll,
    getById,
    getCustomProfiles: loadCustom,
    addProfile,
    mergeRemoteProfiles
  };
})();

// Compatibilidad retroactiva
Object.defineProperty(window, 'USER_PROFILES', {
  get: () => window.ProfileManager.getAll()
});
