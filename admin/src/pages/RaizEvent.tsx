import { useEffect, useState } from 'react';
import { RAIZ_EVENT, raizWhatsAppUrl } from '../data/raizEvent';
import './RaizEvent.css';

const money = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

function SunIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="5.2" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="M16 2.5v4M16 25.5v4M2.5 16h4M25.5 16h4M6.5 6.5l2.8 2.8M22.7 22.7l2.8 2.8M6.5 25.5l2.8-2.8M22.7 9.3l2.8-2.8"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="1.4" fill="currentColor" />
    </svg>
  );
}

function PinIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 28s9-8.8 9-15.2A9 9 0 0 0 7 12.8C7 19.2 16 28 16 28Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="m16 6.8 1.6 3.3 3.6.5-2.6 2.6.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.6 3.6-.5L16 6.8Z" fill="currentColor" opacity=".9" />
    </svg>
  );
}

function TicketIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M6 10.5h20v4a3.5 3.5 0 0 0 0 7v4H6v-4a3.5 3.5 0 0 0 0-7v-4Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M13 11v14M18.5 11v14" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" opacity=".55" />
    </svg>
  );
}

function Diamond({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="m8 1.8 6.2 6.2L8 14.2 1.8 8 8 1.8Z" stroke="currentColor" strokeWidth="1.1" />
      <path d="m8 5 3 3-3 3-3-3 3-3Z" fill="currentColor" opacity=".85" />
    </svg>
  );
}

function Arrow({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Branch({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 520 900" fill="none" aria-hidden="true">
      <path
        d="M-40 60c92 42 120 105 118 164-2 75-58 107-60 176-2 81 66 111 82 187 15 69-20 123-54 179-27 45-39 84-34 126"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path d="M77 224c-37-9-67-37-81-73M70 227c34-21 59-51 68-88M57 348c-39 14-65 46-76 86M63 348c39-6 70-32 90-67M115 561c-47 6-81 33-102 72M121 564c37-20 61-53 68-94M109 743c-34 2-62 18-82 44M118 745c30 23 48 54 52 91" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M12 121c34-17 62-12 89 15M24 455c21-26 46-37 79-31M143 660c-10-32-4-60 18-84" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

function Header() {
  return (
    <header className="raiz-topbar">
      <div className="raiz-shell raiz-topbar__inner">
        <a className="raiz-wordmark" href="#inicio" aria-label="RAÍZ, ir al inicio">
          <span className="raiz-wordmark__mark">R</span>
          <span className="raiz-wordmark__text">
            RAÍZ
            <small>Muestra de fin de año</small>
          </span>
        </a>
        <div className="raiz-topbar__meta">
          <span>Sábado 19/12</span>
          <span className="raiz-topbar__dot" aria-hidden="true">◆</span>
          <span>20:30 hs</span>
        </div>
        <a className="raiz-btn raiz-btn--small raiz-btn--gold" href="#entradas">
          Entradas
        </a>
      </div>
    </header>
  );
}

export default function RaizEvent() {
  const [quantity, setQuantity] = useState(1);
  const total = RAIZ_EVENT.price * quantity;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${RAIZ_EVENT.title} — ${RAIZ_EVENT.eyebrow}`;

    let description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const created = !description;
    if (!description) {
      description = document.createElement('meta');
      description.name = 'description';
      document.head.appendChild(description);
    }
    const previousDescription = description.content;
    description.content = `${RAIZ_EVENT.title}: ${RAIZ_EVENT.subtitle}. ${RAIZ_EVENT.dateLong}, ${RAIZ_EVENT.time} hs. ${RAIZ_EVENT.venue}, ${RAIZ_EVENT.address}. Entradas anticipadas ${RAIZ_EVENT.priceLabel}.`;

    return () => {
      document.title = previousTitle;
      if (created) description?.remove();
      else if (description) description.content = previousDescription;
    };
  }, []);

  const reserveMessage = `Hola! Quiero reservar ${quantity} ${quantity === 1 ? 'entrada' : 'entradas'} para RAÍZ (sábado 19/12, 20:30 hs). Total anticipado: ${money.format(total)}.`;

  return (
    <div className="raiz-page">
      <Header />

      <main id="inicio">
        <section className="raiz-hero" aria-labelledby="raiz-title">
          <div className="raiz-hero__glow" aria-hidden="true" />
          <Branch className="raiz-branch raiz-branch--left" />
          <Branch className="raiz-branch raiz-branch--right" />

          <div className="raiz-shell raiz-hero__grid">
            <div className="raiz-hero__copy">
              <p className="raiz-eyebrow">
                <SunIcon className="raiz-eyebrow__icon" />
                <span>{RAIZ_EVENT.eyebrow}</span>
              </p>

              <h1 id="raiz-title" className="raiz-title">
                {RAIZ_EVENT.title}
              </h1>
              <p className="raiz-subtitle">{RAIZ_EVENT.subtitle}</p>

              <div className="raiz-rule" aria-hidden="true">
                <span />
                <Diamond />
                <span />
              </div>

              <ul className="raiz-meta">
                <li>
                  <SunIcon className="raiz-meta__icon" />
                  <span>
                    <small>{RAIZ_EVENT.dateShort}</small>
                    <strong>{RAIZ_EVENT.time}</strong>
                  </span>
                </li>
                <li>
                  <PinIcon className="raiz-meta__icon" />
                  <span>
                    <small>{RAIZ_EVENT.venue}</small>
                    <strong>{RAIZ_EVENT.address}</strong>
                  </span>
                </li>
              </ul>

              <div className="raiz-hero__actions">
                <a className="raiz-btn raiz-btn--gold" href="#entradas">
                  Reservar entradas
                  <Arrow className="raiz-btn__arrow" />
                </a>
                <a className="raiz-btn raiz-btn--ghost" href="#detalles">
                  Ver detalles
                </a>
              </div>

              <p className="raiz-hero__note">
                Entradas anticipadas <strong>{RAIZ_EVENT.priceLabel}</strong>
              </p>
            </div>

            <figure className="raiz-poster">
              <div className="raiz-poster__frame">
                <img
                  src={RAIZ_EVENT.poster}
                  alt="Afiche de RAÍZ, muestra de fin de año de acrobacia en telas y aro. Sábado 19/12, 20:30 hs, Club Palmar Liniers, Palmar 7035. Entradas anticipadas $20.000."
                  width={903}
                  height={596}
                  loading="eager"
                />
              </div>
              <figcaption>
                <Diamond />
                <span>El afiche de esta edición</span>
                <Diamond />
              </figcaption>
            </figure>
          </div>

          <div className="raiz-hero__bottom" aria-hidden="true">
            <span />
            <span>{RAIZ_EVENT.claim}</span>
            <span />
          </div>
        </section>

        <section id="detalles" className="raiz-section raiz-details">
          <div className="raiz-shell raiz-details__grid">
            <div className="raiz-details__copy">
              <p className="raiz-eyebrow">
                <Diamond className="raiz-eyebrow__icon" />
                <span>La función</span>
              </p>
              <h2>
                Una noche para
                <br />
                <em>volver a la raíz.</em>
              </h2>
              <p className="raiz-lead">
                La muestra de fin de año del taller de acrobacia en telas y aro. Una noche de fuerza,
                vértigo y vuelo para cerrar el año juntos, arriba y abajo de la tela.
              </p>
              <p className="raiz-quote">{RAIZ_EVENT.claim}</p>
            </div>

            <ul className="raiz-facts" aria-label="Datos del evento">
              <li className="raiz-fact">
                <span className="raiz-fact__icon"><SunIcon /></span>
                <span className="raiz-fact__label">Fecha y hora</span>
                <strong>{RAIZ_EVENT.dateLong}</strong>
                <span>{RAIZ_EVENT.time}</span>
              </li>
              <li className="raiz-fact">
                <span className="raiz-fact__icon"><PinIcon /></span>
                <span className="raiz-fact__label">Lugar</span>
                <strong>{RAIZ_EVENT.venue}</strong>
                <span>{RAIZ_EVENT.address} · {RAIZ_EVENT.city}</span>
              </li>
              <li className="raiz-fact">
                <span className="raiz-fact__icon"><TicketIcon /></span>
                <span className="raiz-fact__label">Entradas anticipadas</span>
                <strong>{RAIZ_EVENT.priceLabel}</strong>
                <span>Reservá tu lugar con anticipación</span>
              </li>
            </ul>
          </div>
        </section>

        <section id="entradas" className="raiz-section raiz-tickets" aria-labelledby="raiz-tickets-title">
          <div className="raiz-shell raiz-tickets__grid">
            <div className="raiz-tickets__intro">
              <p className="raiz-eyebrow">
                <SunIcon className="raiz-eyebrow__icon" />
                <span>Entradas</span>
              </p>
              <h2 id="raiz-tickets-title">
                Reservá tu
                <br />
                <em>lugar en la raíz.</em>
              </h2>
              <p className="raiz-lead">
                Elegí cuántas entradas anticipadas querés y coordinamos la reserva con la organización.
                El día del evento presentás tu entrada en la puerta.
              </p>
              <div className="raiz-tickets__stamp" aria-hidden="true">
                <span>19 · 12</span>
                <small>20:30 hs</small>
              </div>
            </div>

            <div className="raiz-ticket-card">
              <div className="raiz-ticket-card__top">
                <span className="raiz-ticket-card__kind">Entrada anticipada</span>
                <Diamond />
              </div>
              <p className="raiz-ticket-card__price">{RAIZ_EVENT.priceLabel}</p>
              <p className="raiz-ticket-card__per">por persona</p>

              <div className="raiz-ticket-card__divider" aria-hidden="true">
                <span />
                <Diamond />
                <span />
              </div>

              <div className="raiz-qty">
                <span className="raiz-qty__label">Cantidad</span>
                <div className="raiz-qty__controls">
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    disabled={quantity <= 1}
                    aria-label="Restar una entrada"
                  >
                    −
                  </button>
                  <output aria-live="polite">{quantity}</output>
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.min(10, current + 1))}
                    disabled={quantity >= 10}
                    aria-label="Sumar una entrada"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="raiz-ticket-card__total">
                <span>Total anticipado</span>
                <strong>{money.format(total)}</strong>
              </div>

              <a
                className="raiz-btn raiz-btn--gold raiz-btn--block"
                href={raizWhatsAppUrl(reserveMessage)}
                target="_blank"
                rel="noreferrer"
              >
                Reservar por WhatsApp
                <Arrow className="raiz-btn__arrow" />
              </a>
              <p className="raiz-ticket-card__fine">
                Se abre WhatsApp con el mensaje de reserva listo para enviar. La organización confirma
                disponibilidad y forma de pago.
              </p>
            </div>
          </div>
        </section>

        <section className="raiz-closing" aria-label="Cierre">
          <Branch className="raiz-branch raiz-branch--closing-left" />
          <Branch className="raiz-branch raiz-branch--closing-right" />
          <div className="raiz-shell raiz-closing__inner">
            <SunIcon className="raiz-closing__sun" />
            <p className="raiz-eyebrow">Club Palmar Liniers · Palmar 7035</p>
            <p className="raiz-closing__claim">{RAIZ_EVENT.claim}</p>
            <p className="raiz-closing__sub">Te esperamos para cerrar el año en el aire.</p>
            <a className="raiz-btn raiz-btn--gold" href="#entradas">
              Quiero mi entrada
              <Arrow className="raiz-btn__arrow" />
            </a>
          </div>
        </section>
      </main>

      <footer className="raiz-footer">
        <div className="raiz-shell raiz-footer__inner">
          <span className="raiz-footer__brand">RAÍZ</span>
          <span>Muestra de fin de año · Acrobacia en telas y aro</span>
          <span>19/12 · 20:30 hs · Club Palmar Liniers</span>
        </div>
      </footer>
    </div>
  );
}
