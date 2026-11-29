import { classifyFailure, detectInAppBrowser } from './classify';
import type { BrowserSnapshot, ClassifiedFailure, EnrollmentDiagnostic, FailureInput } from './types';

export { createAttemptId } from './classify';

/** WhatsApp text with the attempt code, so a complaint can be matched with its log line. */
export const withAttemptCode = (message: string, code?: string): string => (code ? `${message} Código: ${code}.` : message);

const PROBE_TIMEOUT_MS = 3000;
const UA_LIMIT = 300;
const apiBase = () => `${import.meta.env.VITE_API_URL}/api`;
/** Production goes through the site's own domain (Cloudflare Function); dev talks to the local API. */
const reportUrl = () => (import.meta.env.DEV ? `${apiBase()}/diagnostics/enrollment` : '/diag/enrollment');

const canUseStorage = (): boolean => {
  try {
    localStorage.setItem('modista_diag', '1');
    localStorage.removeItem('modista_diag');
    return true;
  } catch {
    return false;
  }
};

const currentBuild = (): string | undefined => {
  try {
    const src = document.querySelector<HTMLScriptElement>('script[type="module"][src*="/assets/"]')?.getAttribute('src');
    return src?.split('/').pop()?.replace(/\.js$/, '').slice(0, 40);
  } catch {
    return undefined;
  }
};

const takeSnapshot = (): BrowserSnapshot => {
  const nav = typeof navigator === 'undefined' ? undefined : navigator;
  const connection = (nav as { connection?: { effectiveType?: string } } | undefined)?.connection?.effectiveType;
  return {
    online: nav?.onLine ?? true,
    userAgent: nav?.userAgent ?? '',
    storage: canUseStorage(),
    connection: connection?.slice(0, 20),
    build: typeof document === 'undefined' ? undefined : currentBuild(),
  };
};

/** Only fields the API accepts; nothing the person typed. */
export const buildDiagnostic = (
  input: FailureInput,
  snapshot: BrowserSnapshot,
  apiReachable: boolean | null,
  failure: ClassifiedFailure = classifyFailure(input.error),
): EnrollmentDiagnostic => {
  const report: EnrollmentDiagnostic = {
    attemptId: input.attemptId,
    form: input.form,
    stage: input.stage,
    kind: input.kind ?? failure.kind,
    durationMs: Math.max(0, Math.round(input.durationMs)),
    online: snapshot.online,
    inApp: detectInAppBrowser(snapshot.userAgent),
    storage: snapshot.storage,
    apiReachable,
  };
  if (failure.status !== undefined) report.status = failure.status;
  if (failure.message !== undefined) report.message = failure.message;
  if (snapshot.connection) report.connection = snapshot.connection;
  if (snapshot.userAgent) report.userAgent = snapshot.userAgent.slice(0, UA_LIMIT);
  if (snapshot.build) report.build = snapshot.build;
  return report;
};

/** True when the API answers at all (no-cors: any reply counts); false when the browser cannot reach it. */
const probeApi = async (): Promise<boolean> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    await fetch(`${apiBase()}/health`, { mode: 'no-cors', cache: 'no-store', signal: controller.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const send = async (report: EnrollmentDiagnostic): Promise<void> => {
  // text/plain is a simple request: no CORS preflight, and sendBeacon survives the page closing.
  const body = new Blob([JSON.stringify(report)], { type: 'text/plain;charset=utf-8' });
  if (typeof navigator !== 'undefined' && navigator.sendBeacon?.(reportUrl(), body)) return;
  await fetch(reportUrl(), { method: 'POST', body, keepalive: true });
};

/** Reports a failed enrollment attempt to Axiom (via the API). Never throws and never blocks the form. */
export const reportEnrollmentFailure = async (input: FailureInput): Promise<void> => {
  try {
    const failure = classifyFailure(input.error);
    const kind = input.kind ?? failure.kind;
    const apiReachable = kind === 'network' || kind === 'timeout' ? await probeApi() : null;
    await send(buildDiagnostic(input, takeSnapshot(), apiReachable, failure));
  } catch {
    // A diagnostics failure must never reach the person.
  }
};
