export type EnrollmentForm = 'course' | 'landing';

export type FailureStage = 'api_failed' | 'response_invalid' | 'checkout_unavailable' | 'form_load_failed';

export type FailureKind = 'network' | 'timeout' | 'http' | 'invalid_response' | 'checkout_unavailable' | 'chunk_load' | 'unknown';

export type InAppBrowser = 'instagram' | 'facebook' | 'tiktok' | 'webview' | 'none';

export interface ClassifiedFailure {
  kind: FailureKind;
  status?: number;
  message?: string;
}

/** What the form knows when an attempt fails. */
export interface FailureInput {
  attemptId: string;
  form: EnrollmentForm;
  stage: FailureStage;
  durationMs: number;
  error?: unknown;
  /** Forces the kind when there is no error to classify (checkout without link, chunk that did not load). */
  kind?: FailureKind;
}

/** Browser facts that explain blocked requests. */
export interface BrowserSnapshot {
  online: boolean;
  userAgent: string;
  storage: boolean;
  connection?: string;
  /** Hash of the bundle in use: tells a stale service worker apart. */
  build?: string;
}

/** Body of POST /api/diagnostics/enrollment; the API rejects any other field. */
export interface EnrollmentDiagnostic {
  attemptId: string;
  form: EnrollmentForm;
  stage: FailureStage;
  kind: FailureKind;
  durationMs: number;
  online: boolean;
  inApp: InAppBrowser;
  storage: boolean;
  apiReachable: boolean | null;
  status?: number;
  message?: string;
  connection?: string;
  userAgent?: string;
  build?: string;
}
