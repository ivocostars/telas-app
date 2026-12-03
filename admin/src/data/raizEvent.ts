/**
 * Datos de RAÍZ — Muestra de fin de año.
 *
 * Fuente: afiche oficial (19/12, 20:30 hs, Club Palmar Liniers, Palmar 7035,
 * entradas anticipadas $20.000).
 *
 * El backend sólo guarda eventDate y eventAddress en event_config, por eso el
 * resto de los datos vive acá hasta que exista un modelo de evento completo.
 */
export const RAIZ_EVENT = {
  eyebrow: 'Muestra de fin de año',
  title: 'RAÍZ',
  subtitle: 'Acrobacia en telas y aro',
  dateShort: 'Sábado 19/12',
  time: '20:30 hs',
  dateLong: 'Sábado 19 de diciembre de 2026',
  venue: 'Club Palmar Liniers',
  address: 'Palmar 7035',
  city: 'Liniers, Buenos Aires',
  price: 20000,
  priceLabel: '$20.000',
  claim: '¡No te lo pierdas!',
  siteUrl: 'https://telas.costarojas.com/evento',
  poster: '/assets/raiz-poster.png',
  /** Completar con el WhatsApp de la organización para reservas anticipadas. */
  whatsappNumber: '',
} as const;

export const RAIZ_WHATSAPP_MESSAGE = 'Hola! Quiero reservar entradas para RAÍZ.';

export function raizWhatsAppUrl(message: string = RAIZ_WHATSAPP_MESSAGE): string {
  const text = encodeURIComponent(message);
  return RAIZ_EVENT.whatsappNumber
    ? `https://wa.me/${RAIZ_EVENT.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
