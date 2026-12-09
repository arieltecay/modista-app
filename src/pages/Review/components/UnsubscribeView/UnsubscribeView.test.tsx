import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { UnsubscribeView } from './index';

const render = (state: Parameters<typeof UnsubscribeView>[0]['state']) =>
  renderToStaticMarkup(<UnsubscribeView state={state} onConfirm={() => {}} />);

describe('UnsubscribeView', () => {
  it('asks before unsubscribing: a mail scanner opening the link must not do it', () => {
    expect(render('confirm')).toMatch(/<button[^>]*>No quiero recibir más</);
  });

  it('shows the result', () => {
    expect(render('sending')).toContain('disabled');
    expect(render('done')).toContain('No te vamos a escribir más');
    expect(render('not_found')).toContain('Este link no es válido');
    expect(render('error')).toContain('Reintentar');
  });
});
