/** Lo que se usa de `window` y `document`, inyectable para testear sin navegador. */
export interface LoadEnvironment {
  readyState: DocumentReadyState;
  addEventListener: (type: 'load', listener: () => void, options: { once: true }) => void;
  removeEventListener: (type: 'load', listener: () => void) => void;
  setTimeout: (callback: () => void, ms: number) => number;
  clearTimeout: (id: number) => void;
  /** No existe en Safari. */
  requestIdleCallback?: (callback: () => void, options: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
}
