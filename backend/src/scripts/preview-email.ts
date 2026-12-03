import fs from "node:fs";
import path from "node:path";
import QRCode from "qrcode";
import { buildRaizEmailHtml } from "../services/email.js";

/**
 * Genera un preview local del mail de RAÍZ, sin SMTP ni base de datos.
 *
 * Uso: npm run preview:email
 * Salida: ../docs/raiz-style/raiz-mail-preview.html + imágenes de apoyo.
 */
async function preview() {
  const backendDir = process.cwd();
  const outDir = path.resolve(backendDir, "..", "docs", "raiz-style");
  fs.mkdirSync(outDir, { recursive: true });

  const posterSource = path.join(backendDir, "assets", "raiz-poster-mail.png");
  const mapSource = fs.existsSync(path.join(backendDir, "assets", "map-raiz.jpg"))
    ? path.join(backendDir, "assets", "map-raiz.jpg")
    : path.join(backendDir, "assets", "map.jpg");
  const posterTarget = path.join(outDir, "raiz-poster-mail.png");
  const mapTarget = path.join(outDir, "map-preview.jpg");

  if (fs.existsSync(posterSource)) fs.copyFileSync(posterSource, posterTarget);
  if (fs.existsSync(mapSource)) fs.copyFileSync(mapSource, mapTarget);

  const qr = await QRCode.toBuffer("raiz-demo-qr-hash|Lucía González|Morena González", {
    type: "png",
    width: 440,
    margin: 2,
    color: { dark: "#140d08", light: "#f6e7c8" },
  });
  fs.writeFileSync(path.join(outDir, "qr-preview.png"), qr);

  const html = buildRaizEmailHtml({
    spectatorName: "Lucía González",
    alumnaInvitada: "Morena González",
    silla: true,
    formattedDate: "Sábado 19 de diciembre de 2026",
    finalAddress: "Club Palmar Liniers, Palmar 7035",
    googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Club+Palmar+Liniers%2C+Palmar+7035",
    qrSrc: "qr-preview.png",
    posterSrc: fs.existsSync(posterTarget) ? "raiz-poster-mail.png" : null,
    mapSrc: fs.existsSync(mapTarget) ? "map-preview.jpg" : null,
  });

  const target = path.join(outDir, "raiz-mail-preview.html");
  fs.writeFileSync(target, html, "utf-8");

  console.log(`Preview del mail generado: ${target}`);
  console.log(`Tamaño: ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
}

preview().catch((error) => {
  console.error("No se pudo generar el preview del mail:", error);
  process.exit(1);
});
