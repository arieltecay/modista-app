import { describe, expect, it } from 'vitest';
import { AVATAR_IDS, avatarSrc } from './index';

describe('avatars', () => {
  it('offers the 12 illustrations the API accepts, served from /avatars', () => {
    expect(AVATAR_IDS).toHaveLength(12);
    expect(AVATAR_IDS[0]).toBe('avatar-01');
    expect(AVATAR_IDS[11]).toBe('avatar-12');
    expect(avatarSrc('avatar-07')).toBe('/avatars/avatar-07.svg');
  });

  it('never builds a path from an unknown id', () => {
    expect(avatarSrc('../../evil')).toBe('/avatars/avatar-01.svg');
  });
});
