// Cloudflare Pages Function — POST /diag/enrollment
// Recibe los errores de inscripción que reporta el navegador por el mismo dominio del sitio
// (difícil de bloquear) y los reenvía a la API, que los escribe en Axiom.
import { relayEnrollmentDiagnostic } from '../../src/services/enrollmentDiagnostics/relay';

const DEFAULT_API_URL = 'https://api-modista.vercel.app/api/diagnostics/enrollment';

export const onRequestPost = (context: { request: Request; env: { DIAGNOSTICS_API_URL?: string } }): Promise<Response> =>
  relayEnrollmentDiagnostic(context.request, fetch, context.env.DIAGNOSTICS_API_URL || DEFAULT_API_URL);
