import { describe, expect, it, vi } from 'vitest';
import { relayEnrollmentDiagnostic } from './relay';

const request = (body: string, ip = '181.1.2.3') =>
  new Request('https://modista-app.com/diag/enrollment', {
    method: 'POST',
    headers: { 'content-type': 'text/plain;charset=UTF-8', 'cf-connecting-ip': ip },
    body,
  });

describe('relayEnrollmentDiagnostic (Cloudflare Function)', () => {
  it('forwards the report to the API with the visitor IP and answers 204', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));

    const response = await relayEnrollmentDiagnostic(request('{"attemptId":"K7Q2XB"}'), fetchMock, 'https://api.test/api/diagnostics/enrollment');

    expect(response.status).toBe(204);
    expect(fetchMock).toHaveBeenCalledWith('https://api.test/api/diagnostics/enrollment', expect.objectContaining({
      method: 'POST',
      body: '{"attemptId":"K7Q2XB"}',
      headers: expect.objectContaining({ 'x-client-ip': '181.1.2.3', 'content-type': 'text/plain;charset=UTF-8' }),
    }));
  });

  it('drops oversized bodies without calling the API', async () => {
    const fetchMock = vi.fn();
    const response = await relayEnrollmentDiagnostic(request('x'.repeat(5000)), fetchMock, 'https://api.test');

    expect(response.status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answers 204 even when the API is down: the page never waits on this', async () => {
    const response = await relayEnrollmentDiagnostic(request('{}'), vi.fn().mockRejectedValue(new Error('down')), 'https://api.test');
    expect(response.status).toBe(204);
  });
});

describe('relayEnrollmentDiagnostic body limit', () => {
  it('refuses by content-length before reading the body', async () => {
    const fetchMock = vi.fn();
    const big = new Request('https://modista-app.com/diag/enrollment', { method: 'POST', headers: { 'content-length': '999999' }, body: '{}' });

    expect((await relayEnrollmentDiagnostic(big, fetchMock, 'https://api.test')).status).toBe(413);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
