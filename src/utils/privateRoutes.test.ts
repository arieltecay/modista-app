import { describe, expect, it } from 'vitest';
import { isPrivateDocumentPath, privateDocumentKind } from './privateRoutes';

describe('isPrivateDocumentPath', () => {
  it('flags invoice pages, whose url carries a secret token', () => {
    expect(isPrivateDocumentPath('/factura/' + 'a'.repeat(64))).toBe(true);
    expect(isPrivateDocumentPath('/factura/abc/')).toBe(true);
  });

  it('flags the review link and its unsubscribe page, whose url carries a secret token too', () => {
    expect(isPrivateDocumentPath('/resena/' + 'a'.repeat(64))).toBe(true);
    expect(isPrivateDocumentPath('/resena/' + 'a'.repeat(64) + '/baja')).toBe(true);
    expect(isPrivateDocumentPath('/resena/abc/baja/')).toBe(true);
    expect(isPrivateDocumentPath('/resena')).toBe(false);
  });

  it('fails closed: any casing or extra segment of a token url stays private (React Router would still render it)', () => {
    for (const path of ['/Resena/abc', '/RESENA/abc/BAJA', '/resena/abc/baja/x', '/resena/abc//', '/Factura/abc', '/factura/abc/extra']) {
      expect(isPrivateDocumentPath(path), path).toBe(true);
    }
  });
});

describe('privateDocumentKind', () => {
  it('says which page to mount for a private url', () => {
    expect(privateDocumentKind('/factura/abc')).toBe('invoice');
    expect(privateDocumentKind('/Resena/abc/baja')).toBe('review');
    expect(privateDocumentKind('/cursos/abc')).toBeNull();
  });

  it('leaves the public site alone', () => {
    for (const path of ['/', '/cursos', '/cursos/corte-y-confeccion', '/payment/success', '/lp/camisas', '/facturacion', '/factura']) {
      expect(isPrivateDocumentPath(path), path).toBe(false);
    }
  });

  it('is not fooled by the prefix appearing later in the path', () => {
    expect(isPrivateDocumentPath('/cursos/factura/abc')).toBe(false);
  });
});
