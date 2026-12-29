/* =========================================================
   pwa.js - Progressive Web App (Installable on Android,
            iOS & Desktop + Offline Service Worker)
   ========================================================= */
window.PWAManager = (function () {
  let deferredPrompt = null;

  function isStandalone() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent || '') ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function updateButtons() {
    const installed = isStandalone();
    const hudBtn = document.getElementById('btnInstallPWA');
    if (hudBtn) {
      if (installed) {
        hudBtn.style.display = 'none';
      } else if (deferredPrompt || isIOS()) {
        hudBtn.style.display = 'inline-flex';
      } else {
        hudBtn.style.display = 'inline-flex';
      }
    }
    const settingsBox = document.getElementById('pwaSettingsBody');
    if (settingsBox) renderSettingsCard(settingsBox);
  }

  function showGuideModal() {
    const existing = document.getElementById('pwaInstallModal');
    if (existing) existing.remove();

    const ios = isIOS();
    const modal = document.createElement('div');
    modal.id = 'pwaInstallModal';
    modal.className = 'pwa-modal-backdrop';
    modal.innerHTML = `
      <div class="pwa-modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:1.12rem;">📲 Instalar English Master en tu móvil</h3>
          <button type="button" class="icon-btn" id="pwaCloseModal" style="width:32px;height:32px;">✕</button>
        </div>
        ${ios ? `
          <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:12px;">En iPhone o iPad (Safari), añádela en dos toques para abrirla a pantalla completa como una app:</p>
          <ol class="grammar-list" style="margin-bottom:14px;">
            <li>Pulsa el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba) en la barra inferior de Safari.</li>
            <li>Desliza hacia abajo y toca <strong>Añadir a pantalla de inicio</strong>.</li>
            <li>Pulsa <strong>Añadir</strong> arriba a la derecha.</li>
          </ol>
        ` : `
          <p style="font-size:0.9rem;color:var(--text-muted);margin-bottom:12px;">Si tu navegador no mostró el aviso automático, instálala desde el menú:</p>
          <ol class="grammar-list" style="margin-bottom:14px;">
            <li>Abre el menú del navegador (los <strong>tres puntos ⋮</strong> arriba a la derecha en Chrome o Edge).</li>
            <li>Toca <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.</li>
            <li>Confirma en <strong>Instalar</strong> y aparecerá su icono en tu móvil.</li>
          </ol>
        `}
        <div style="text-align:right;">
          <button type="button" class="btn btn-primary btn-sm" id="pwaOkModal">Entendido</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    document.getElementById('pwaCloseModal').onclick = close;
    document.getElementById('pwaOkModal').onclick = close;
    modal.onclick = (e) => { if (e.target === modal) close(); };
  }

  async function promptInstall() {
    if (isStandalone()) {
      if (window.showToast) window.showToast('✅ Ya estás usando English Master instalada');
      return;
    }
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try {
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted' && window.showToast) {
          window.showToast('🎉 Instalando English Master...');
        }
      } catch (e) {}
      deferredPrompt = null;
      updateButtons();
      return;
    }
    showGuideModal();
  }

  function renderSettingsCard(container) {
    if (!container) return;
    if (isStandalone()) {
      container.innerHTML = `
        <div class="cloud-status-box synced">
          <strong>✅ App instalada</strong> · Estás usando English Master en modo aplicación independiente (PWA).
        </div>
      `;
      return;
    }
    container.innerHTML = `
      <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:12px;">
        Instala English Master en la pantalla de inicio de tu móvil o PC para abrirla a pantalla completa, sin barra de navegador y con acceso rápido sin conexión.
      </p>
      <button type="button" class="btn btn-primary btn-sm" id="btnPwaSettingsInstall">
        ${deferredPrompt ? '📲 Instalar App ahora' : '📲 Cómo instalar en este dispositivo'}
      </button>
    `;
    const btn = document.getElementById('btnPwaSettingsInstall');
    if (btn) btn.onclick = promptInstall;
  }

  function init() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(err => {
          console.warn('ServiceWorker registration failed:', err);
        });
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      updateButtons();
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      updateButtons();
      if (window.showToast) window.showToast('✅ English Master instalada en tu dispositivo');
    });

    const hudBtn = document.getElementById('btnInstallPWA');
    if (hudBtn) hudBtn.onclick = promptInstall;
    updateButtons();
  }

  document.addEventListener('DOMContentLoaded', init);

  return { isStandalone, isIOS, promptInstall, renderSettingsCard, updateButtons };
})();
