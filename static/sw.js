// Service worker mínimo — habilita o prompt de "Instalar app" no Edge/Chrome.
// NÃO faz cache offline dos dados (estes só vivem no Flask local).
// Faz pass-through em todas as requisições.

const VERSION = "v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Pass-through: o servidor Flask local é a fonte autoritativa.
  // Sem cache pra não servir dados nutricionais defasados.
  // Isso mantém o app instalável sem corromper comportamento online.
});
