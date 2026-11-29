# AGENTS.md — Modista App

Si está disponible, leer también el `AGENTS.md` del proyecto padre. Leer `docs/agent/traps.md` antes de modificar este frontend.

## Seguimiento de Meta `fbc`

- `src/utils/utm-tracking.ts` conserva un `+` literal del `fbclid` al construir `fbc`. Usar `URLSearchParams` directamente sobre la URL lo convierte en espacio. No quitar esta corrección ni transformar el identificador a minúsculas o recortarlo sin evidencia de un nuevo requisito y una prueba que lo justifique.
- Mantener `src/utils/utm-tracking.test.ts`: cubre `+` literal, `%2B` y la cookie `_fbc`. Si cambia el tratamiento de `fbclid`, ejecutar ese test y verificar el valor que llega a CAPI.
- La recepción de un evento sintético en Modista Web QA confirma el transporte, no la causa del aviso de producción ni una mejora de ventas. Antes de concluir que el problema se resolvió o de revertir la corrección, seguir el monitoreo posterior al despliegue en [docs/agent/meta-fbc-followup.md](docs/agent/meta-fbc-followup.md).
