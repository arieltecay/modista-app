import { useState } from 'react';
import type { FormEvent } from 'react';
import { HoneypotField } from '../../../../components/HoneypotField';
import { COMMENT_MAX, reviewFormError } from '../../utils';
import { AvatarPicker } from '../AvatarPicker';
import { StarPicker } from '../StarPicker';
import type { ReviewFormProps } from './types';

/** Stars, comment and avatar. Validates like the API before sending, so the person sees why at once. */
export const ReviewForm = ({ invitation, initialRating, onSubmit }: ReviewFormProps) => {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState('');
  const [avatarId, setAvatarId] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalid = reviewFormError({ rating, comment, avatarId });
    setError(invalid);
    if (invalid) return;
    setSending(true);
    const failure = await onSubmit({ rating, comment: comment.trim(), avatarId, alt_ref: honeypot });
    setSending(false);
    setError(failure);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <header>
        <p className="font-atelier-sans text-sm text-atelier-muted-text">Tu opinión sobre</p>
        <h1 className="font-atelier-serif text-2xl font-semibold text-atelier-ink">{invitation.courseTitle}</h1>
      </header>

      <StarPicker value={rating} onChange={setRating} />

      <div>
        <label htmlFor="review-comment" className="mb-2 block font-atelier-sans text-sm font-semibold text-atelier-ink">
          Contanos tu experiencia
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          maxLength={COMMENT_MAX}
          rows={5}
          placeholder="¿Qué aprendiste? ¿Qué te gustó del curso?"
          className="w-full rounded-2xl border border-atelier-sage/30 bg-white p-4 font-atelier-sans text-base text-atelier-ink focus:border-atelier-primary focus:outline-none"
        />
        <p className="text-right font-atelier-sans text-xs text-atelier-muted-text">
          {comment.length}/{COMMENT_MAX}
        </p>
      </div>

      <AvatarPicker value={avatarId} onChange={setAvatarId} />

      <HoneypotField value={honeypot} onChange={(event) => setHoneypot(event.target.value)} />

      {error && (
        <p role="alert" className="rounded-xl bg-atelier-pop/10 p-3 font-atelier-sans text-sm text-atelier-pop-dark">
          {error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={sending}
          className="w-full rounded-full bg-atelier-pop py-4 font-atelier-sans text-base font-bold text-white shadow-lg shadow-atelier-pop/25 transition active:scale-[0.98] disabled:opacity-60"
        >
          {sending ? 'Enviando…' : 'Enviar reseña'}
        </button>
        <p className="mt-3 text-center font-atelier-sans text-xs text-atelier-muted-text">
          Se publicará como <strong>{invitation.displayName}</strong>. La revisamos antes de mostrarla en el curso.
        </p>
      </div>
    </form>
  );
};
