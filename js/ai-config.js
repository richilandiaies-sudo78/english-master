/* ============================================================================
   CONFIGURACIÓN DEL CORRECTOR IA DE WRITINGS (Cloudflare Worker Proxy)
   ============================================================================
   URL oficial de tu Cloudflare Worker (guía en cloudflare-worker/README-CLOUDFLARE.md).
   Las API keys de Gemini, Groq y OpenRouter NUNCA van aquí: viven ocultas
   en los Secrets de Cloudflare Workers.
   ============================================================================ */

window.AI_WORKER_CONFIG = {
  workerUrl: 'https://english-master-ai.richilandiaies.workers.dev'
};
