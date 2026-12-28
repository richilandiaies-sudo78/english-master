/* =========================================================
   audio.js - Pro Audio Engine (Multi-Voice Dialogues, 3 Speeds,
              Continuous Speech Recognition & Local Voice Recorder)
   ========================================================= */
window.AudioEngine = (function () {
  let voices = [];
  let dialogueToken = 0;

  function loadVoices() {
    if ('speechSynthesis' in window) {
      voices = window.speechSynthesis.getVoices();
    }
  }
  loadVoices();
  if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function getEnglishVoices() {
    if (!voices.length) loadVoices();
    const accent = window.StorageManager ? window.StorageManager.getState().accent : 'en-US';
    const preferred = voices.filter(v => v.lang.toLowerCase() === accent.toLowerCase());
    const others = voices.filter(v => v.lang.toLowerCase().startsWith('en') && v.lang.toLowerCase() !== accent.toLowerCase());
    return [...preferred, ...others];
  }

  function stop() {
    dialogueToken++;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speak(text, rate = 1.0, voiceOffset = 0, pitch = 1.0, onEnd = null) {
    if (!('speechSynthesis' in window)) {
      if (window.showToast) window.showToast('Tu navegador no soporta audio integrado.');
      if (onEnd) onEnd();
      return;
    }
    stop();
    const utter = new SpeechSynthesisUtterance(text);
    const accent = window.StorageManager ? window.StorageManager.getState().accent : 'en-US';
    utter.lang = accent;
    utter.rate = rate;
    utter.pitch = pitch;

    const pool = getEnglishVoices();
    if (pool.length) {
      utter.voice = pool[voiceOffset % pool.length];
    }
    if (onEnd) utter.onend = onEnd;
    window.speechSynthesis.speak(utter);
  }

  function speakDialogue(lines, rate = 0.96, onLineChange = null, onDone = null) {
    if (!('speechSynthesis' in window) || !lines || !lines.length) {
      if (onDone) onDone();
      return;
    }
    stop();
    const myToken = dialogueToken;
    const pool = getEnglishVoices();
    const speakerMap = {};
    let nextSpeakerIdx = 0;

    lines.forEach(l => {
      const sp = l.speaker || 'Speaker';
      if (speakerMap[sp] === undefined) {
        speakerMap[sp] = nextSpeakerIdx++;
      }
    });

    function playIdx(i) {
      if (myToken !== dialogueToken) return;
      if (i >= lines.length) {
        if (onLineChange) onLineChange(-1, null);
        if (onDone) onDone();
        return;
      }
      const line = lines[i];
      const spIdx = speakerMap[line.speaker || 'Speaker'] || 0;
      if (onLineChange) onLineChange(i, line.speaker);

      const utter = new SpeechSynthesisUtterance(line.text);
      const accent = window.StorageManager ? window.StorageManager.getState().accent : 'en-US';
      utter.lang = accent;
      utter.rate = rate;
      if (pool.length > 1) {
        utter.voice = pool[spIdx % pool.length];
        utter.pitch = spIdx % 2 === 0 ? 1.0 : 0.92;
      } else {
        if (pool.length === 1) utter.voice = pool[0];
        utter.pitch = spIdx % 2 === 0 ? 1.06 : 0.86;
      }

      utter.onend = () => {
        if (myToken !== dialogueToken) return;
        setTimeout(() => playIdx(i + 1), 280);
      };
      utter.onerror = () => {
        if (myToken !== dialogueToken) return;
        playIdx(i + 1);
      };
      window.speechSynthesis.speak(utter);
    }

    playIdx(0);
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
    stop();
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

  function listenContinuous(onUpdate, onError, onEnd) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onError) onError('Tu navegador no soporta reconocimiento de voz continuo (usa Chrome o Edge).');
      return null;
    }
    stop();
    const rec = new SR();
    const accent = window.StorageManager ? window.StorageManager.getState().accent : 'en-US';
    rec.lang = accent;
    rec.continuous = true;
    rec.interimResults = true;

    let finalText = '';
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const piece = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += piece + ' ';
        else interim += piece;
      }
      if (onUpdate) onUpdate((finalText + interim).trim(), finalText.trim());
    };
    rec.onerror = (e) => {
      if (e.error !== 'no-speech' && onError) {
        onError(e.error === 'not-allowed' ? 'Permiso de micrófono denegado.' : `Error de voz: ${e.error}`);
      }
    };
    rec.onend = () => {
      if (onEnd) onEnd(finalText.trim());
    };
    rec.start();
    return rec;
  }

  function supportsRecording() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  }

  async function startRecording(onAudioReady, onError) {
    if (!supportsRecording()) {
      if (onError) onError('Tu navegador no soporta grabación de audio local.');
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      mr.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        if (onAudioReady) onAudioReady(url, blob);
      };
      mr.start();
      return mr;
    } catch (err) {
      if (onError) onError('No se pudo acceder al micrófono para grabar.');
      return null;
    }
  }

  return {
    speak,
    speakDialogue,
    stop,
    supportsRecognition,
    listenOnce,
    listenContinuous,
    supportsRecording,
    startRecording
  };
})();
