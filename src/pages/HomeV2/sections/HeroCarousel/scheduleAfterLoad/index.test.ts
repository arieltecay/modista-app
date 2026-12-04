import { describe, expect, it, vi } from 'vitest';
import { scheduleAfterLoad } from '.';
import type { LoadEnvironment } from './types';

const fakeEnvironment = (readyState: DocumentReadyState, withIdle: boolean) => {
  let loadListener: (() => void) | undefined;
  const env: LoadEnvironment = {
    readyState,
    addEventListener: vi.fn((_type, listener) => { loadListener = listener; }),
    removeEventListener: vi.fn(),
    setTimeout: vi.fn(() => 11),
    clearTimeout: vi.fn(),
    ...(withIdle ? { requestIdleCallback: vi.fn(() => 22), cancelIdleCallback: vi.fn() } : {}),
  };
  return { env, fireLoad: () => loadListener?.() };
};

describe('scheduleAfterLoad', () => {
  it('waits for the load event before scheduling', () => {
    const { env, fireLoad } = fakeEnvironment('interactive', true);

    scheduleAfterLoad(env, () => undefined);
    expect(env.requestIdleCallback).not.toHaveBeenCalled();

    fireLoad();
    expect(env.requestIdleCallback).toHaveBeenCalledWith(expect.any(Function), { timeout: 2000 });
  });

  it('schedules right away when the page already loaded (back to the home inside the SPA)', () => {
    const { env } = fakeEnvironment('complete', true);

    scheduleAfterLoad(env, () => undefined);

    expect(env.addEventListener).not.toHaveBeenCalled();
    expect(env.requestIdleCallback).toHaveBeenCalled();
  });

  it('falls back to a 1 s timeout where requestIdleCallback does not exist (Safari)', () => {
    const { env } = fakeEnvironment('complete', false);
    const callback = vi.fn();

    scheduleAfterLoad(env, callback);

    expect(env.setTimeout).toHaveBeenCalledWith(callback, 1000);
  });

  it('cancels everything on cleanup', () => {
    const idle = fakeEnvironment('complete', true);
    scheduleAfterLoad(idle.env, () => undefined)();
    expect(idle.env.cancelIdleCallback).toHaveBeenCalledWith(22);

    const safari = fakeEnvironment('complete', false);
    scheduleAfterLoad(safari.env, () => undefined)();
    expect(safari.env.clearTimeout).toHaveBeenCalledWith(11);

    const pending = fakeEnvironment('loading', true);
    scheduleAfterLoad(pending.env, () => undefined)();
    expect(pending.env.removeEventListener).toHaveBeenCalledWith('load', expect.any(Function));
  });
});
