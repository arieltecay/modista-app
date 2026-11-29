import { describe, expect, it } from 'vitest';
import { classifyFailure, createAttemptId, detectInAppBrowser } from './classify';

describe('createAttemptId', () => {
  it('makes six characters the API accepts, without look-alike letters', () => {
    const id = createAttemptId();
    expect(id).toMatch(/^[A-Z0-9]{6}$/);
    expect(id).not.toMatch(/[01IO]/);
  });

  it('changes on every attempt', () => {
    expect(new Set(Array.from({ length: 50 }, () => createAttemptId())).size).toBeGreaterThan(45);
  });
});

describe('classifyFailure', () => {
  it('an answer from the server keeps its status and message', () => {
    const error = Object.assign(new Error('Ya te encuentras inscripto en este curso con este email.'), { status: 409 });
    expect(classifyFailure(error)).toEqual({ kind: 'http', status: 409, message: 'Ya te encuentras inscripto en este curso con este email.' });
  });

  it('a request that never got an answer is a network failure', () => {
    expect(classifyFailure(Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' })).kind).toBe('network');
  });

  it('a request cut by its time limit is a timeout', () => {
    expect(classifyFailure(Object.assign(new Error('timeout of 25000ms exceeded'), { code: 'ECONNABORTED' })).kind).toBe('timeout');
  });

  it('a server error without a message (504 from Vercel) is still http with its status', () => {
    const error = Object.assign(new Error('Request failed with status code 504'), { response: { status: 504 } });
    expect(classifyFailure(error)).toMatchObject({ kind: 'http', status: 504 });
  });

  it('cuts long messages and survives values that are not errors', () => {
    expect(classifyFailure(new Error('x'.repeat(500))).message).toHaveLength(200);
    expect(classifyFailure('boom')).toEqual({ kind: 'unknown', message: 'boom' });
    expect(classifyFailure(undefined)).toEqual({ kind: 'unknown' });
  });
});

describe('detectInAppBrowser', () => {
  it('recognizes the apps people open the links from', () => {
    expect(detectInAppBrowser('Mozilla/5.0 (iPhone) Instagram 309.0.0')).toBe('instagram');
    expect(detectInAppBrowser('Mozilla/5.0 (iPhone) [FBAN/FBIOS;FBAV/450.0]')).toBe('facebook');
    expect(detectInAppBrowser('Mozilla/5.0 (Linux; Android 13) musical_ly_2023')).toBe('tiktok');
    expect(detectInAppBrowser('Mozilla/5.0 (Linux; Android 13; SM-A135F; wv) Chrome/120')).toBe('webview');
    expect(detectInAppBrowser('Mozilla/5.0 (Windows NT 10.0) Chrome/120')).toBe('none');
  });
});
