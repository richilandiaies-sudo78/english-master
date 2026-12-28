/* =========================================================
   audio.js - Web Speech API (TTS en-US / en-GB + Slow Mode)
              & Web Speech Recognition (Pronunciation Check)
   ========================================================= */
window.AudioEngine = (function () {
  let voices = [];

  function loadVoices() {
    if ('speechSynthesis' in window) {
      voices = window.speechSynthesis.getVoices();
    }
  }
  loadVoices();
  if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speak(text, rate = 1.0) {
    if (!('speechSynthesis' in window)) {
      if (window.showToast) window.showToast('Tu navegador no soporta audio integrado.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const accent = window.StorageManager ? window.StorageManager.getState().accent : 'en-US';
    utter.lang = accent;
    utter.rate = rate;

    if (!voices.length) loadVoices();
    const exact = voices.find(v => v.lang.toLowerCase() === accent.toLowerCase());
    const fallback = voices.find(v => v.lang.toLowerCase().startsWith('en'));
    if (exact) utter.voice = exact;
    else if (fallback) utter.voice = fallback;

    window.speechSynthesis.speak(utter);
  }

  function supportsRecognition() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function listenOnce(onResult, onError, onEnd) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onError) onError('Tu navegador no soporta reconocimiento de voz (prueba en Chrome o Edge).');
      return null;
    }
    const rec = new SR();
    const accent = window.StorageManager ? window.StorageManager.getState().accent : 'en-US';
    rec.lang = accent;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      const conf = e.results[0][0].confidence;
      if (onResult) onResult(transcript, conf);
    };
    rec.onerror = (e) => {
      if (onError) onError(e.error === 'not-allowed' ? 'Permiso de micrófono denegado.' : `Error de micrófono: ${e.error}`);
    };
    rec.onend = () => {
      if (onEnd) onEnd();
    };
    rec.start();
    return rec;
  }

  return { speak, supportsRecognition, listenOnce };
})();
