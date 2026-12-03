import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
}

function getSmtpConfig(): SmtpConfig {
  return {
    host: process.env.SMTP_HOST || "smtp.ethereal.email",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  };
}

const RAIZ = {
  eyebrow: "MUESTRA DE FIN DE AÑO",
  title: "RAÍZ",
  subtitle: "Acrobacia en telas y aro",
  date: "Sábado 19 de diciembre de 2026",
  time: "20:30 hs",
  venue: "Club Palmar Liniers",
  address: "Palmar 7035",
  city: "Liniers, Buenos Aires",
  price: "$20.000",
  claim: "¡No te lo pierdas!",
  siteUrl: "https://telas.costarojas.com/evento",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface RaizEmailData {
  spectatorName: string;
  alumnaInvitada: string | null;
  silla: boolean;
  formattedDate: string;
  finalAddress: string;
  googleMapsUrl: string;
  qrSrc: string;
  posterSrc: string | null;
  mapSrc?: string | null;
  eventUrl?: string;
}

/**
 * HTML del mail de confirmación de RAÍZ.
 *
 * Usa tablas e inline CSS porque los clientes de correo no cargan la hoja de
 * estilos ni las fuentes custom. La cabecera es el afiche adjunto por CID y
 * todos los datos importantes también están repetidos en texto.
 */
export function buildRaizEmailHtml(data: RaizEmailData): string {
  const {
    spectatorName,
    alumnaInvitada,
    silla,
    formattedDate,
    finalAddress,
    googleMapsUrl,
    qrSrc,
    posterSrc,
    mapSrc,
    eventUrl = RAIZ.siteUrl,
  } = data;

  const safeName = escapeHtml(spectatorName);
  const safeAlumna = alumnaInvitada ? escapeHtml(alumnaInvitada) : null;
  const safeAddress = escapeHtml(finalAddress);
  const safeDate = escapeHtml(formattedDate);
  const safeMapsUrl = escapeHtml(googleMapsUrl);
  const safeEventUrl = escapeHtml(eventUrl);

  const guestHtml = safeAlumna
    ? `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #3a2415;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#c99652;">Vas a ver a</td>
          <td style="padding:8px 0;border-bottom:1px solid #3a2415;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#f6e7c8;text-align:right;">${safeAlumna}</td>
        </tr>`
    : "";

  const chairHtml = silla
    ? `<tr>
          <td style="padding:8px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#c99652;">Silla reservada</td>
          <td style="padding:8px 0;font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#f6e7c8;text-align:right;">Sí</td>
        </tr>`
    : "";

  const guestBlock = guestHtml || chairHtml
    ? `<tr>
        <td style="padding:0 32px 8px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #3a2415;background-color:#1a100a;">
            <tr>
              <td style="padding:14px 18px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  ${guestHtml}
                  ${chairHtml}
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
    : "";

  const mapHtml = mapSrc
    ? `<tr>
        <td style="padding:8px 32px 0;text-align:center;">
          <a href="${safeMapsUrl}" target="_blank" style="text-decoration:none;">
            <img src="${mapSrc}" alt="Mapa de ubicación de Club Palmar Liniers, Palmar 7035" width="536" style="display:block;width:100%;max-width:536px;height:auto;border:1px solid #3a2415;" />
          </a>
          <p style="margin:12px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#a98d6c;">
            <a href="${safeMapsUrl}" target="_blank" style="color:#f2a33a;text-decoration:underline;">Abrir la ubicación en Google Maps</a>
          </p>
        </td>
      </tr>`
    : "";

  const posterHeader = posterSrc
    ? `<tr>
        <td style="padding:0;line-height:0;background-color:#140d08;">
          <a href="${safeEventUrl}" target="_blank" style="text-decoration:none;">
            <img src="${posterSrc}" alt="RAÍZ — Muestra de fin de año. Acrobacia en telas y aro. Sábado 19/12, 20:30 hs. Club Palmar Liniers, Palmar 7035. Entradas anticipadas $20.000." width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;text-decoration:none;" />
          </a>
        </td>
      </tr>`
    : `<tr>
        <td style="padding:34px 32px 8px;text-align:center;background-color:#140d08;">
          <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:4px;color:#f2a33a;">${RAIZ.eyebrow}</p>
          <p style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:58px;line-height:1;letter-spacing:2px;color:#f2a33a;">${RAIZ.title}</p>
          <p style="margin:8px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:19px;color:#f6e7c8;">${RAIZ.subtitle}</p>
        </td>
      </tr>`;

  return `<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
  <title>${RAIZ.title} — ${RAIZ.eyebrow}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #140d08; }
    a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }
    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; }
      .px { padding-left: 22px !important; padding-right: 22px !important; }
      .poster-img { width: 100% !important; height: auto !important; }
      .h1 { font-size: 38px !important; line-height: 1.05 !important; }
      .btn a { display: block !important; width: auto !important; }
      .mobile-center { text-align: center !important; }
      .hide-mobile { display: none !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#140d08;" bgcolor="#140d08">
  <div style="display:none;font-size:1px;color:#140d08;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">
    Tu entrada para RAÍZ. Sábado 19/12, 20:30 hs, Club Palmar Liniers, Palmar 7035. Entradas anticipadas $20.000.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#140d08;" bgcolor="#140d08">
    <tr>
      <td align="center" style="padding:28px 12px;">

        <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background-color:#1b1009;border:1px solid #3a2415;">
          ${posterHeader}

          <tr>
            <td style="padding:0;background-color:#f2a33a;line-height:4px;font-size:4px;">&nbsp;</td>
          </tr>

          <tr>
            <td class="px" style="padding:34px 32px 6px;text-align:center;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.6;letter-spacing:3px;text-transform:uppercase;color:#c99652;">${RAIZ.eyebrow}</p>
              <h1 class="h1" style="margin:10px 0 4px;font-family:Georgia,'Times New Roman',serif;font-size:52px;font-weight:normal;line-height:1;letter-spacing:4px;color:#f2a33a;">${RAIZ.title}</h1>
              <p style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:19px;line-height:1.4;color:#f6e7c8;">${RAIZ.subtitle}</p>
              <p style="margin:16px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#c99652;">${RAIZ.claim}</p>
            </td>
          </tr>

          <tr>
            <td class="px" style="padding:22px 32px 4px;">
              <h2 style="margin:0 0 8px;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:normal;line-height:1.2;color:#f6e7c8;">¡Hola, ${safeName}!</h2>
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#d9c6a5;">
                Tu lugar para <strong style="color:#f6e7c8;">RAÍZ</strong> está reservado. Presentá este correo o el QR que vas a encontrar más abajo en la puerta del evento.
              </p>
            </td>
          </tr>

          <tr>
            <td class="px" style="padding:24px 32px 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #3a2415;border-bottom:1px solid #3a2415;">
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #3a2415;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#c99652;vertical-align:top;">Fecha</td>
                  <td style="padding:8px 0 8px 18px;border-bottom:1px solid #3a2415;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#f6e7c8;text-align:right;">${safeDate}<br><span style="color:#f2a33a;">${RAIZ.time}</span></td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #3a2415;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#c99652;vertical-align:top;">Lugar</td>
                  <td style="padding:8px 0 8px 18px;border-bottom:1px solid #3a2415;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#f6e7c8;text-align:right;">${RAIZ.venue}<br><span style="color:#d9c6a5;">${safeAddress}</span></td>
                </tr>
                <tr>
                  <td style="padding:8px 0;border-bottom:1px solid #3a2415;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#c99652;vertical-align:top;">Entrada anticipada</td>
                  <td style="padding:8px 0 8px 18px;border-bottom:1px solid #3a2415;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.4;color:#f2a33a;text-align:right;">${RAIZ.price}</td>
                </tr>
              </table>
            </td>
          </tr>

          ${guestBlock}

          <tr>
            <td class="px" style="padding:26px 32px 0;text-align:center;">
              <p style="margin:0 0 12px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#c99652;">Tu código de ingreso</p>
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="background-color:#f6e7c8;">
                <tr>
                  <td style="padding:14px;text-align:center;">
                    <img src="${qrSrc}" alt="Código QR personal de ${safeName} para ingresar a RAÍZ. Si no podés verlo, mostrá este correo en la puerta." width="220" height="220" style="display:block;width:220px;height:220px;border:0;" />
                  </td>
                </tr>
              </table>
              <p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#a98d6c;">Guardá este correo o mostrá el QR desde tu teléfono el día del evento.</p>
            </td>
          </tr>

          <tr>
            <td class="px" style="padding:26px 32px 0;text-align:center;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" class="btn" style="background-color:#f2a33a;">
                <tr>
                  <td style="padding:16px 30px;text-align:center;">
                    <a href="${safeEventUrl}" target="_blank" style="display:inline-block;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;line-height:1.2;letter-spacing:2px;text-transform:uppercase;color:#1b1007;text-decoration:none;">Ver la página del evento</a>
                  </td>
                </tr>
              </table>
              <p style="margin:14px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#a98d6c;">Todos los detalles, el afiche y la información para compartir están en la web.</p>
            </td>
          </tr>

          ${mapHtml}

          <tr>
            <td class="px" style="padding:32px 32px 8px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #3a2415;">
                <tr>
                  <td style="padding:20px 0 0;text-align:center;">
                    <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:3px;color:#f2a33a;">${RAIZ.title}</p>
                    <p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7;letter-spacing:1.5px;text-transform:uppercase;color:#a98d6c;">${RAIZ.eyebrow} · ${RAIZ.subtitle}</p>
                    <p style="margin:8px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7;color:#7d6650;">${RAIZ.venue} · ${RAIZ.address} · ${RAIZ.city}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:26px 32px 30px;text-align:center;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7;color:#7d6650;">Recibís este correo porque tenés una entrada para ${RAIZ.title}. Si necesitás ayuda, respondé a este mensaje.</p>
            </td>
          </tr>
        </table>

        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="email-container" style="width:600px;max-width:600px;">
          <tr>
            <td style="padding:18px 12px 0;text-align:center;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#7d6650;">RAÍZ · Muestra de fin de año · Acrobacia en telas y aro</p>
            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendQrEmail(
  to: string,
  subject: string,
  qrBuffer: Buffer,
  spectatorName: string,
  alumnaInvitada: string | null,
  silla: boolean,
  eventDate: string | null = null,
  eventAddress: string | null = null
) {
  const config = getSmtpConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const finalAddress = eventAddress || `${RAIZ.venue}, ${RAIZ.address}`;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(finalAddress)}`;

  let posterAttachment = null;
  const posterPath = path.join(process.cwd(), "assets", "raiz-poster.png");
  if (fs.existsSync(posterPath)) {
    posterAttachment = {
      filename: "raiz-poster.png",
      path: posterPath,
      cid: "raizposter@telasapp",
      contentDisposition: "inline" as const,
    };
  }

  let mapAttachment = null;
  const raizMapPath = path.join(process.cwd(), "assets", "map-raiz.jpg");
  const fallbackMapPath = path.join(process.cwd(), "assets", "map.jpg");
  const mapPath = fs.existsSync(raizMapPath) ? raizMapPath : fallbackMapPath;
  if (fs.existsSync(mapPath)) {
    mapAttachment = {
      filename: "map-raiz.jpg",
      path: mapPath,
      cid: "map@telasapp",
      contentDisposition: "inline" as const,
    };
  }

  let formattedDate = RAIZ.date;
  if (eventDate) {
    try {
      formattedDate = new Intl.DateTimeFormat("es-AR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "America/Argentina/Buenos_Aires",
      }).format(new Date(eventDate));
    } catch (e) {
      // Si la fecha configurada no es válida, usamos la fecha del afiche.
    }
  }

  const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//RAIZ Muestra de fin de ano//ES
BEGIN:VEVENT
DTSTART:20261219T233000Z
DTEND:20261220T023000Z
SUMMARY:RAÍZ — Muestra de fin de año
LOCATION:${finalAddress}
DESCRIPTION:Acrobacia en telas y aro. Entradas anticipadas $20.000. Más información: ${RAIZ.siteUrl}
END:VEVENT
END:VCALENDAR`;

  const html = buildRaizEmailHtml({
    spectatorName,
    alumnaInvitada,
    silla,
    formattedDate,
    finalAddress,
    googleMapsUrl,
    qrSrc: "cid:qr@telasapp",
    posterSrc: posterAttachment ? "cid:raizposter@telasapp" : null,
    mapSrc: mapAttachment ? "cid:map@telasapp" : null,
  });

  const pdfBuffer = await new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const buffers: Buffer[] = [];
    doc.on("data", (chunk) => buffers.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);

    doc.fontSize(20).text("RAÍZ — Muestra de fin de año", { align: "center" });
    doc.moveDown(0.5);
    doc.fontSize(13).text("Acrobacia en telas y aro", { align: "center" });
    doc.moveDown(2);
    doc.fontSize(14).text(`Espectador: ${spectatorName}`);
    if (alumnaInvitada) doc.text(`Vas a ver a: ${alumnaInvitada}`);
    if (silla) doc.text("Silla reservada: Sí");
    doc.moveDown(0.5);
    doc.text(`Fecha: ${formattedDate} · ${RAIZ.time}`);
    doc.moveDown(0.5);
    doc.text(`Dirección: ${finalAddress}`);
    doc.moveDown(2);

    // El QR en el PDF (blanco y negro, simple)
    doc.image(qrBuffer, { fit: [250, 250], align: "center" });
    doc.moveDown(15);
    doc.fontSize(10).text("Presentá este QR en la entrada para acceder al evento.", { align: "center" });

    doc.end();
  });

  await transporter.sendMail({
    from: `"RAÍZ — Muestra de fin de año" <${config.user}>`,
    to,
    subject,
    html,
    attachments: [
      {
        filename: "qr.png",
        content: qrBuffer,
        contentType: "image/png",
        cid: "qr@telasapp",
        contentDisposition: "inline",
      },
      {
        filename: "evento.ics",
        content: Buffer.from(icsContent, "utf-8"),
        contentType: "text/calendar",
      },
      {
        filename: "entrada.pdf",
        content: pdfBuffer,
        contentType: "application/pdf",
      },
      ...(posterAttachment ? [posterAttachment] : []),
      ...(mapAttachment ? [mapAttachment] : []),
    ],
  });
}

export async function sendWelcomeEmail(email: string, password: string) {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f9f9f9; }
    .container { max-width: 600px; margin: 0 auto; padding: 24px; }
    h1 { color: #6C3CB5; font-size: 22px; }
    .credentials { background: #f0f0f5; padding: 16px; border-radius: 8px; margin: 16px 0; }
    .credentials p { margin: 6px 0; color: #333; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🔐 Acceso al Sistema - Acrobacia en Telas</h1>
    <p>Tus credenciales de acceso:</p>
    <div class="credentials">
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Contraseña temporal:</strong> ${password}</p>
    </div>
    <p>Ingresá al panel de control en <a href="https://telas.costarojas.com">telas.costarojas.com</a></p>
    <p>Te recomendamos cambiar tu contraseña después del primer ingreso.</p>
    <div class="footer">
      <p>Acrobacia en Telas — Sistema de Control de Entradas</p>
    </div>
  </div>
</body>
</html>`;
  await trySendEmail(email, "Tus credenciales de acceso", html);
}

export async function sendRecoveryCodeEmail(email: string, code: string): Promise<boolean> {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f9f9f9; }
    .container { max-width: 600px; margin: 0 auto; padding: 24px; }
    h1 { color: #6C3CB5; font-size: 22px; }
    .code { background: #6C3CB5; color: #fff; padding: 16px; border-radius: 8px; margin: 16px 0; text-align: center; font-size: 28px; letter-spacing: 4px; font-weight: bold; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🔑 Recuperación de Contraseña</h1>
    <p>Recibimos una solicitud para restablecer tu contraseña. Usá el siguiente código:</p>
    <div class="code">${code}</div>
    <p>Este código expira en <strong>15 minutos</strong>.</p>
    <p>Si no solicitaste este cambio, ignorá este mensaje.</p>
    <div class="footer">
      <p>Acrobacia en Telas — Sistema de Control de Entradas</p>
    </div>
  </div>
</body>
</html>`;
  return trySendEmail(email, "Código de recuperación de contraseña", html);
}

export async function sendSetupCodeEmail(email: string, code: string, downloadToken?: string): Promise<boolean> {
  const apiUrl = process.env.API_URL || "https://telas.costarojas.com";
  const apkLink = downloadToken
    ? `${apiUrl}/api/apk/descargar?token=${encodeURIComponent(downloadToken)}`
    : undefined;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #f9f9f9; }
    .container { max-width: 600px; margin: 0 auto; padding: 24px; }
    h1 { color: #6C3CB5; font-size: 22px; }
    .code { background: #6C3CB5; color: #fff; padding: 16px; border-radius: 8px; margin: 16px 0; text-align: center; font-size: 28px; letter-spacing: 4px; font-weight: bold; }
    .btn { display: inline-block; background: #6C3CB5; color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 8px; font-size: 16px; font-weight: bold; margin: 16px 0; }
    .btn:hover { background: #5a2d9e; }
    .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #ddd; font-size: 12px; color: #999; }
  </style>
</head>
<body>
  <div class="container">
    <h1>🔐 Acceso al Sistema - Acrobacia en Telas</h1>
    <p>Te dieron acceso al sistema de control de entradas.</p>
    <p>Usá este código para configurar tu contraseña por primera vez:</p>
    <div class="code">${code}</div>
    <p>Este código expira en <strong>7 días</strong>.</p>
    <p>Ingresá al panel en <a href="https://telas.costarojas.com">telas.costarojas.com</a>, andá a <strong>¿Olvidaste tu contraseña?</strong> e ingresá el código junto con tu nueva contraseña.</p>

    ${apkLink ? `
    <hr style="margin: 24px 0; border: none; border-top: 1px solid #eee;" />
    <h2>📱 Descargá la app para escanear QR</h2>
    <p>Si vas a usar el rol de <strong>scanner</strong>, descargá la app mobile:</p>
    <p style="text-align: center;">
      <a href="${apkLink}" class="btn">📲 Descargar App Android</a>
    </p>
    <p style="font-size: 13px; color: #888;">El link expira en 7 días.</p>
    ` : ""}

    <div class="footer">
      <p>Acrobacia en Telas — Sistema de Control de Entradas</p>
    </div>
  </div>
</body>
</html>`;
  return trySendEmail(email, "Código de acceso - Acrobacia en Telas", html);
}

export async function sendReportEmail(
  to: string,
  pdfBuffer: Buffer,
  stats: { total: number; ingresados: number; conSilla: number; fecha: string }
) {
  const config = getSmtpConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    auth: { user: config.user, pass: config.pass },
  });

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
body { font-family: 'Helvetica Neue', Arial, sans-serif; background: #0b0c10; color: #fff; margin: 0; padding: 0; }
.container { max-width: 560px; margin: 0 auto; padding: 24px; background: #1f2833; border-radius: 12px; }
h1 { color: #ff00ff; font-size: 22px; text-align: center; }
.stats { background: #0b0c10; border-radius: 8px; padding: 16px; margin: 16px 0; border-left: 4px solid #00ffff; }
.stats p { margin: 6px 0; color: #c5c6c7; font-size: 15px; }
.stats strong { color: #fff; }
.footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #45a29e; font-size: 12px; color: #66fcf1; text-align: center; }
</style></head>
<body>
<div class="container">
  <h1>📊 Reporte diario de espectadores</h1>
  <p style="color: #c5c6c7; text-align: center;">${stats.fecha}</p>
  <div class="stats">
    <p><strong>Total espectadores:</strong> ${stats.total}</p>
    <p><strong>Ingresados:</strong> ${stats.ingresados}</p>
    <p><strong>Con silla reservada:</strong> ${stats.conSilla}</p>
  </div>
  <p style="color: #c5c6c7;">Adjunto encontrarás el PDF con la lista completa de espectadores registrados hasta el momento.</p>
  <div class="footer"><p>Acrobacia en Telas — Sistema de Control de Entradas</p></div>
</div>
</body>
</html>`;

  await transporter.sendMail({
    from: `"Acrobacia en Telas" <${config.user}>`,
    to,
    subject: `📋 Reporte diario - ${stats.fecha}`,
    html,
    attachments: [{
      filename: `espectadores-${stats.fecha.replace(/[/\s,]/g, "-")}.pdf`,
      content: pdfBuffer,
      contentType: "application/pdf",
    }],
  });
}

async function trySendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const config = getSmtpConfig();
  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: { user: config.user, pass: config.pass },
    });
    await transporter.sendMail({
      from: `"Acrobacia en Telas" <${config.user}>`,
      to,
      subject,
      html,
    });
    console.log(`Email sent to ${to}: ${subject}`);
    return true;
  } catch (err) {
    console.error(`Failed to send email to ${to}. SMTP not configured?`);
    console.log(`--- EMAIL TO ${to} ---`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${html}`);
    console.log(`--- END EMAIL ---`);
    return false;
  }
}
