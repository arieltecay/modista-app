import { PageMessage } from '../PageMessage';
import { ReviewForm } from '../ReviewForm';
import type { ReviewViewProps } from './types';

const courseLink = (courseId: string) => ({ label: 'Ver el curso', href: `/cursos/${encodeURIComponent(courseId)}` });

/** What `/resena/<token>` shows for each state of the link. */
export const ReviewView = ({ state, initialRating, onSubmit, onRetry }: ReviewViewProps) => {
  switch (state.status) {
    case 'loading':
      return (
        <p role="status" className="text-center font-atelier-sans text-atelier-muted-text">
          Cargando…
        </p>
      );
    case 'not_found':
      return <PageMessage title="Este link no es válido" text="Revisá que esté completo o escribinos por WhatsApp." />;
    case 'error':
      return (
        <PageMessage
          title="No pudimos cargar la página"
          text="Probá de nuevo en unos minutos."
          action={{ label: 'Reintentar', onClick: onRetry }}
        />
      );
    case 'saved':
      return (
        <PageMessage
          title="¡Gracias por tu reseña!"
          text="La vamos a revisar y en unos días va a aparecer en la página del curso."
          link={courseLink(state.invitation.courseId)}
        />
      );
    case 'already_reviewed':
      return (
        <PageMessage
          title="Ya dejaste tu reseña"
          text="¡Gracias! Solo se puede dejar una por curso."
          link={courseLink(state.invitation.courseId)}
        />
      );
    case 'form':
      return <ReviewForm invitation={state.invitation} initialRating={initialRating} onSubmit={onSubmit} />;
  }
};
