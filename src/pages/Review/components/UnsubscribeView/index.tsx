import { PageMessage } from '../PageMessage';
import type { UnsubscribeViewProps } from './types';

/**
 * `/resena/<token>/baja`. It asks before unsubscribing: mail scanners open every link of an email,
 * and a page that unsubscribed on load would remove people who never asked.
 */
export const UnsubscribeView = ({ state, onConfirm }: UnsubscribeViewProps) => {
  if (state === 'done') {
    return <PageMessage title="Listo" text="No te vamos a escribir más para pedirte reseñas." />;
  }
  if (state === 'not_found') {
    return <PageMessage title="Este link no es válido" text="Revisá que esté completo o escribinos por WhatsApp." />;
  }
  if (state === 'error') {
    return (
      <PageMessage
        title="No pudimos completar la baja"
        text="Probá de nuevo en unos minutos."
        action={{ label: 'Reintentar', onClick: onConfirm }}
      />
    );
  }
  return (
    <div className="text-center">
      <h1 className="font-atelier-serif text-2xl font-semibold text-atelier-ink">¿Dejar de recibir pedidos de reseña?</h1>
      <p className="mt-2 font-atelier-sans text-atelier-muted-text">
        No te vamos a escribir más para pedirte tu opinión sobre ningún curso. Los mails de acceso a tus cursos siguen llegando.
      </p>
      <button
        type="button"
        onClick={onConfirm}
        disabled={state === 'sending'}
        className="mt-6 rounded-full bg-atelier-pop px-6 py-3 font-atelier-sans text-sm font-bold text-white disabled:opacity-60"
      >
        No quiero recibir más
      </button>
    </div>
  );
};
