import { AVATAR_IDS, avatarSrc } from '../../../../utils/reviewAvatars';
import type { AvatarPickerProps } from './types';

/** The illustrated avatars as a radio group; no photo of the person is ever asked for. */
export const AvatarPicker = ({ value, onChange }: AvatarPickerProps) => (
  <fieldset>
    <legend className="mb-2 font-atelier-sans text-sm font-semibold text-atelier-ink">Elegí un avatar</legend>
    <div className="grid grid-cols-6 gap-2">
      {AVATAR_IDS.map((avatarId, index) => (
        <label key={avatarId} className="cursor-pointer">
          <input
            type="radio"
            name="avatar"
            value={avatarId}
            checked={value === avatarId}
            onChange={() => onChange(avatarId)}
            aria-label={`Avatar ${index + 1}`}
            className="peer sr-only"
          />
          <img
            src={avatarSrc(avatarId)}
            alt=""
            width={48}
            height={48}
            className="aspect-square w-full rounded-full ring-2 ring-transparent transition peer-checked:ring-atelier-primary peer-focus-visible:ring-atelier-pop"
          />
        </label>
      ))}
    </div>
  </fieldset>
);
