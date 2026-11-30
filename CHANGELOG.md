# Changelog

## [Unreleased]
- Las páginas servidas por el service worker ya no arrastran los meta tags de la home.
- Las páginas y los cursos muestran título, descripción e imagen propios en Google y en las vistas previas de WhatsApp/Meta; el sitemap se genera con los cursos activos.
- Los formularios de inscripción reportan sus errores a Axiom (por `modista-app.com/diag/enrollment`) y muestran un código que viaja en el mensaje de WhatsApp.
- Conserva los signos `+` de `fbclid` al enviar `fbc` a Meta. QA de medición.
- Quita el botón flotante de privacidad: el aviso (más compacto) solo aparece a quien no eligió y se reabre desde «Preferencias de privacidad» en el pie de página, la 404 y las páginas de pago.
- El formulario de cursos mantiene el tema claro y muestra el cupón justo antes del botón de pago, igual que la landing.
- El cupón ahora se ve al escribir y se puede aplicar en las landing pages; el precio mostrado y el enviado al pago reflejan el descuento.
- El envío de inscripción continúa aunque el navegador bloquee almacenamiento usado por marketing; el cliente HTTP tampoco impide el POST por ese motivo.
- Los formularios pagos ofrecen reintentar Mercado Pago cuando falta el enlace, aíslan fallas de analítica, muestran soporte ante una inscripción repetida y Clarity distingue las etapas sin datos personales.
- Success confirma el pago sin invitar a un grupo inexistente y dirige solo al correo cuando el envío de WhatsApp está apagado.
- La página `/factura/:token` también muestra la Nota de Crédito C y la factura que anula.
- El formulario de inscripción acepta un cupón de descuento (el campo aparece solo si hay un cupón usable para el curso) y muestra el precio final que cobra MercadoPago.
- Agrega la página pública `/factura/:token` para ver, imprimir o guardar como PDF la factura de ARCA, sin scripts de seguimiento.
- Envía Purchase al píxel cuando queda disponible después de confirmar el pago.
- Registra visitas, eventos de comportamiento y llamadas al Pixel en la API de adquisición (con consentimiento y detrás de `VITE_ACQUISITION_TRACKING_ENABLED`).
- Adelanta la imagen principal de la campaña de Camisas y evita el preflight al cargar su contenido.
- Reduce el peso de imágenes y validaciones del checkout, y estabiliza superficies señaladas por Web Analytics.
- Registra `ViewContent`, `InitiateCheckout`, `Lead` y `Purchase` con IDs deterministas y sin PII en los datos personalizados del Pixel.
- Deduplica vistas de la landing, espera consentimiento/Pixel disponible y envía las etapas internas del embudo al backend.
- Aclara la preventa del curso de camisas, el acceso desde el 23/11 y mejora el contraste móvil de la landing.
- Corrige el reporte de Web Vitals al importar la validación de consentimiento de marketing.
- Fija el color de negritas y cursivas del contenido enriquecido para mantener contraste en el detalle del curso.
- Eleva las preferencias de privacidad sobre el CTA fijo de inscripción en pantallas móviles.
- Solicita consentimiento antes de cargar herramientas opcionales y permite revocarlo desde el sitio.
- Excluye email y teléfono del dataLayer de Google Tag Manager.
- Alinea el identificador de usuario del Pixel y CAPI con el UUID persistente del navegador.
- Explica el uso de Pixel/CAPI, los datos compartidos con Meta y cómo contactarnos por derechos sobre datos.
