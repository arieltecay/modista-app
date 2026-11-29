import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildDiagnostic, reportEnrollmentFailure, withAttemptCode } from './index';
import type { BrowserSnapshot } from './types';

const snapshot: BrowserSnapshot = {
  online: true,
  userAgent: 'Mozilla/5.0 (iPhone) Instagram 309.0.0',
  storage: true,
  connection: '4g',
  build: 'index-AbC123',
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('buildDiagnostic', () => {
  it('only carries the fields the API accepts, never the form data', () => {
    const report = buildDiagnostic(
      { attemptId: 'K7Q2XB', form: 'landing', stage: 'api_failed', error: Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }), durationMs: 3200.7 },
      snapshot,
      false,
    );

    expect(report).toEqual({
      attemptId: 'K7Q2XB',
      form: 'landing',
      stage: 'api_failed',
      kind: 'network',
      message: 'Network Error',
      durationMs: 3201,
      online: true,
      inApp: 'instagram',
      storage: true,
      apiReachable: false,
      connection: '4g',
      userAgent: snapshot.userAgent,
      build: 'index-AbC123',
    });
  });

  it('a forced kind wins over the classification (checkout without link, form chunk that did not load)', () => {
    const report = buildDiagnostic({ attemptId: 'K7Q2XB', form: 'course', stage: 'checkout_unavailable', kind: 'checkout_unavailable', durationMs: 10 }, snapshot, null);
    expect(report.kind).toBe('checkout_unavailable');
    expect(report.apiReachable).toBeNull();
  });
});

describe('reportEnrollmentFailure', () => {
  it('sends the report with sendBeacon as text/plain, so it needs no CORS preflight', async () => {
    const sendBeacon = vi.fn().mockReturnValue(true);
    vi.stubGlobal('navigator', { sendBeacon, onLine: true, userAgent: 'test' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null)));

    await reportEnrollmentFailure({ attemptId: 'K7Q2XB', form: 'course', stage: 'api_failed', error: Object.assign(new Error('x'), { status: 500 }), durationMs: 1 });

    expect(sendBeacon).toHaveBeenCalledOnce();
    const [, blob] = sendBeacon.mock.calls[0] as [string, Blob];
    expect(blob.type).toBe('text/plain;charset=utf-8');
    expect(JSON.parse(await blob.text())).toMatchObject({ attemptId: 'K7Q2XB', kind: 'http', status: 500 });
  });

  it('checks whether the API answers when the request never got through', async () => {
    const sendBeacon = vi.fn().mockReturnValue(true);
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('navigator', { sendBeacon, onLine: true, userAgent: 'test' });
    vi.stubGlobal('fetch', fetchMock);

    await reportEnrollmentFailure({ attemptId: 'K7Q2XB', form: 'course', stage: 'api_failed', error: Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' }), durationMs: 1 });

    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/api/health'), expect.objectContaining({ mode: 'no-cors' }));
    const [, blob] = sendBeacon.mock.calls[0] as [string, Blob];
    expect(JSON.parse(await blob.text()).apiReachable).toBe(false);
  });

  it('falls back to fetch keepalive when sendBeacon refuses, and never throws', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('blocked'));
    vi.stubGlobal('navigator', { sendBeacon: () => false, onLine: false, userAgent: 'test' });
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      reportEnrollmentFailure({ attemptId: 'K7Q2XB', form: 'landing', stage: 'response_invalid', kind: 'invalid_response', durationMs: 1 }),
    ).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ keepalive: true, method: 'POST' }));
  });
});

describe('withAttemptCode', () => {
  it('adds the code to the WhatsApp message only when there is one', () => {
    expect(withAttemptCode('Hola, tuve un problema.', 'K7Q2XB')).toBe('Hola, tuve un problema. Código: K7Q2XB.');
    expect(withAttemptCode('Hola, tuve un problema.')).toBe('Hola, tuve un problema.');
  });
});
