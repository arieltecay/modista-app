const MAX_BODY = 4096;

type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

/**
 * Body of the Cloudflare Function `functions/diag/enrollment.ts`: the report arrives on modista-app.com
 * (the domain that already loaded) and goes server to server to the API, even if the browser blocks it.
 */
export const relayEnrollmentDiagnostic = async (request: Request, send: FetchLike, apiUrl: string): Promise<Response> => {
  // Refuse big bodies before reading them; the length check below covers a missing content-length.
  if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return new Response(null, { status: 413 });
  const body = await request.text();
  if (body.length > MAX_BODY) return new Response(null, { status: 413 });
  try {
    await send(apiUrl, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=UTF-8', 'x-client-ip': request.headers.get('cf-connecting-ip') || '' },
      body,
    });
  } catch {
    // The page never waits on this report.
  }
  return new Response(null, { status: 204 });
};
