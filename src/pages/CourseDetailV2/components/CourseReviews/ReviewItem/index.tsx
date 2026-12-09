import { avatarSrc } from '../../../../../utils/reviewAvatars';
import { StarRow } from '../StarRow';
import type { ReviewItemProps } from './types';

const monthYear = (iso: string) => new Date(iso).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });

/** One approved review; the comment is plain text (React escapes it). */
export const ReviewItem = ({ review }: ReviewItemProps) => (
  <li className="rounded-2xl border border-atelier-sage/10 bg-white p-5 shadow-[0_2px_16px_rgba(91,114,99,0.07)]">
    <div className="flex items-center gap-3">
      <img src={avatarSrc(review.avatarId)} alt="" width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 rounded-full" />
      <div>
        <p className="font-atelier-sans text-sm font-semibold text-atelier-ink">{review.displayName}</p>
        <p className="font-atelier-sans text-xs text-atelier-muted-text">{monthYear(review.createdAt)}</p>
      </div>
      <span className="ml-auto">
        <StarRow value={review.rating} />
      </span>
    </div>
    <p className="mt-3 whitespace-pre-line font-atelier-sans text-sm leading-relaxed text-[#444842]">{review.comment}</p>
    {review.adminReply && (
      <div className="mt-3 rounded-xl bg-atelier-canvas p-3">
        <p className="font-atelier-sans text-xs font-semibold text-atelier-primary">Respuesta de Modista App</p>
        <p className="mt-1 whitespace-pre-line font-atelier-sans text-sm text-[#444842]">{review.adminReply}</p>
      </div>
    )}
  </li>
);
