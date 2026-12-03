# RAÍZ — estilo de la muestra de fin de año

Aplicación del estilo del afiche de RAÍZ a la página pública del evento y al mail transaccional de espectadores.

## Página pública

- Ruta: `/evento` (alias `/raiz`).
- URL de producción prevista: <https://telas.costarojas.com/evento>.
- Archivos:
  - `admin/src/pages/RaizEvent.tsx`
  - `admin/src/pages/RaizEvent.css`
  - `admin/src/data/raizEvent.ts`
  - `admin/public/assets/raiz-poster.png`
- Fuentes: Cormorant Garamond (display) + Montserrat (cuerpo), cargadas desde Google Fonts en `admin/index.html`.

## Mail

- Template: `backend/src/services/email.ts` (`buildRaizEmailHtml` + `sendQrEmail`).
- Asunto: `RAÍZ — Muestra de telas de verano`.
- Afiche inline por CID: `backend/assets/raiz-poster-mail.png` (recorte sin precio; la página sigue usando el afiche completo).
- Mapa con duotono cálido para integrarse a la paleta: `backend/assets/map-raiz.jpg`.
- Incluye QR personal, datos del evento en texto, mapa y versión mobile. Sin CTA ni precio.
- Preview local: `docs/raiz-style/raiz-mail-preview.html`.

```bash
cd backend
npm run preview:email
```

## Cómo levantarlo

```bash
cd admin
npm run dev
# http://127.0.0.1:5174/evento
```

Builds verificados:

```bash
cd admin && npm run build
cd backend && npm run build
```

## Capturas

- `screenshots/evento-desktop.png`
- `screenshots/evento-mobile.png`
- `screenshots/mail-desktop.png`
- `screenshots/mail-mobile.png`

## Datos que faltan cargar / definir

- El evento no existe en la base: `event_config` está vacío (0 filas).
- `event_config` sólo guarda fecha y dirección; no tiene título, subtítulo, precio, ciudad ni link de venta.
- Falta el WhatsApp de la organización para reservas: `RAIZ_EVENT.whatsappNumber` está vacío. Mientras tanto, el CTA abre WhatsApp con el mensaje de reserva listo para elegir contacto.
- No hay checkout/pago online en la app; la compra se coordina por WhatsApp y la entrada se entrega por mail/QR.

## Límites visuales

- La tipografía del afiche tiene swashes dibujados a mano; en la web se aproxima con Cormorant Garamond. En el mail se usan Georgia/Times y Arial/Helvetica por compatibilidad.
- El fondo de ramas/ember se recrea con gradientes y un SVG lineal, no con la textura original del afiche.
