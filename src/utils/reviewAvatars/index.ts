/** The 12 illustrated avatars the API accepts (`REVIEW_AVATAR_IDS`); files live in `public/avatars/`. */
export const AVATAR_IDS = Array.from({ length: 12 }, (_, index) => `avatar-${String(index + 1).padStart(2, '0')}`);

/** Path of an avatar; an unknown id falls back to the first one instead of building a path from input. */
export const avatarSrc = (avatarId: string): string => `/avatars/${AVATAR_IDS.includes(avatarId) ? avatarId : AVATAR_IDS[0]}.svg`;
