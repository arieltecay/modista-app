import type { ClassifiedFailure, InAppBrowser } from './types';

/** No 0/O or 1/I: the person reads the code aloud or types it in WhatsApp. */
const ATTEMPT_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MESSAGE_LIMIT = 200;
const TIMEOUT_CODES = new Set(['ECONNABORTED', 'ETIMEDOUT']);

export const createAttemptId = (): string => {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => ATTEMPT_ALPHABET[byte % ATTEMPT_ALPHABET.length]).join('');
};

interface ErrorLike {
  message?: unknown;
  status?: unknown;
  code?: unknown;
  response?: { status?: unknown };
}

const shortMessage = (value: unknown): string | undefined =>
  typeof value === 'string' && value ? value.slice(0, MESSAGE_LIMIT) : undefined;

const withMessage = (failure: ClassifiedFailure, message: string | undefined): ClassifiedFailure =>
  message === undefined ? failure : { ...failure, message };

/** Reads the error `apiClient` rejects with: ours carries `status`; axios carries `code` or `response`. */
export const classifyFailure = (error: unknown): ClassifiedFailure => {
  if (typeof error === 'string') return withMessage({ kind: 'unknown' }, shortMessage(error));
  if (!error || typeof error !== 'object') return { kind: 'unknown' };

  const { message, status, code, response } = error as ErrorLike;
  const text = shortMessage(message);
  const httpStatus = typeof status === 'number' ? status : response?.status;
  if (typeof httpStatus === 'number') return withMessage({ kind: 'http', status: httpStatus }, text);
  if (typeof code === 'string' && TIMEOUT_CODES.has(code)) return withMessage({ kind: 'timeout' }, text);
  if (code === 'ERR_NETWORK' || text === 'Network Error') return withMessage({ kind: 'network' }, text);
  return withMessage({ kind: 'unknown' }, text);
};

/** In-app browsers (Instagram, Facebook, TikTok) block more than a regular one. */
export const detectInAppBrowser = (userAgent: string): InAppBrowser => {
  if (/Instagram/i.test(userAgent)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB/i.test(userAgent)) return 'facebook';
  if (/musical_ly|TikTok|BytedanceWebview/i.test(userAgent)) return 'tiktok';
  return /; wv\)/.test(userAgent) ? 'webview' : 'none';
};
