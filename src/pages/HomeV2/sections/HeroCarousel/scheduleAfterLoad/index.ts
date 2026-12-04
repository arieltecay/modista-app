import type { LoadEnvironment } from './types';

const IDLE_TIMEOUT_MS = 2000;
const FALLBACK_DELAY_MS = 1000;

/**
 * Corre `callback` después del `load` y en un momento ocioso, para que nada compita
 * con el hero. Devuelve la función que cancela lo pendiente.
 */
export const scheduleAfterLoad = (env: LoadEnvironment, callback: () => void): (() => void) => {
  let idleId: number | undefined;
  let timeoutId: number | undefined;

  const schedule = () => {
    if (env.requestIdleCallback) idleId = env.requestIdleCallback(callback, { timeout: IDLE_TIMEOUT_MS });
    else timeoutId = env.setTimeout(callback, FALLBACK_DELAY_MS);
  };

  if (env.readyState === 'complete') schedule();
  else env.addEventListener('load', schedule, { once: true });

  return () => {
    env.removeEventListener('load', schedule);
    if (idleId !== undefined) env.cancelIdleCallback?.(idleId);
    if (timeoutId !== undefined) env.clearTimeout(timeoutId);
  };
};

/** El entorno real del navegador. */
export const browserLoadEnvironment = (): LoadEnvironment => ({
  readyState: document.readyState,
  addEventListener: (type, listener, options) => window.addEventListener(type, listener, options),
  removeEventListener: (type, listener) => window.removeEventListener(type, listener),
  setTimeout: (callback, ms) => window.setTimeout(callback, ms),
  clearTimeout: (id) => window.clearTimeout(id),
  ...(typeof window.requestIdleCallback === 'function'
    ? {
        requestIdleCallback: (callback, options) => window.requestIdleCallback(callback, options),
        cancelIdleCallback: (id) => window.cancelIdleCallback(id),
      }
    : {}),
});
