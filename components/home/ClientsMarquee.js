'use client';

import {useEffect, useState} from 'react';
import {clients as clientsSeed, clientsCopy} from '@/data/clients';

/** Remaining light marks without an edited PNG (navy tile). */
const LIGHT_MARKS = new Set(['presidential-court']);

function LogoChip({client, ar, inert}) {
  const label = ar ? client.nameAr : client.name;
  const light = LIGHT_MARKS.has(client.id);

  return (
    <div
      className={`asas-clients-logo has-logo asas-clients-logo--${client.id}${light ? ' is-light' : ''}`}
      title={label}
      aria-hidden={inert || undefined}
    >
      <span className="asas-clients-logo-frame">
        {/* Native img: preserves SVG geometry and avoids optimizer edge-cases on small viewports */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={client.logo}
          alt={inert ? '' : `${label} ${ar ? 'شعار' : 'logo'}`}
          className="asas-clients-logo-img"
          loading="eager"
          decoding="async"
          draggable={false}
        />
      </span>
      {!inert ? <span className="asas-clients-sr-only">{label}</span> : null}
    </div>
  );
}

function LogoGroup({ar, inert, clients}) {
  return (
    <div className="asas-clients-group" aria-hidden={inert || undefined}>
      {clients.map((client) => (
        <LogoChip key={`${inert ? 'dup' : 'main'}-${client.id}`} client={client} ar={ar} inert={inert} />
      ))}
    </div>
  );
}

export default function ClientsMarquee({locale, items}) {
  const ar = locale === 'ar';
  const clients = Array.isArray(items) && items.length ? items : clientsSeed;
  const copy = clientsCopy[ar ? 'ar' : 'en'];
  const [reduced, setReduced] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const canMarquee = clients.length >= 4;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const nq = window.matchMedia('(max-width: 900px)');
    const sync = () => {
      setReduced(mq.matches);
      setNarrow(nq.matches);
    };
    sync();
    mq.addEventListener?.('change', sync);
    nq.addEventListener?.('change', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
      nq.removeEventListener?.('change', sync);
    };
  }, []);

  /* Phones treat Reduce Motion as on; still loop the logo strip there. */
  const staticMode = (reduced && !narrow) || !canMarquee;

  return (
    <section className="asas-clients" aria-labelledby="asas-clients-title" data-asas-marquee>
      <div className="home-shell asas-clients-head">
        <p className="atlas-kicker">{copy.eyebrow}</p>
        <h2 id="asas-clients-title">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>

      <div
        className={`asas-clients-marquee${staticMode ? ' is-static' : ''}`}
        dir="ltr"
        aria-label={ar ? 'جهات مختارة' : 'Selected organisations'}
      >
        <div className="asas-clients-fade asas-clients-fade--start" aria-hidden="true" />
        <div className="asas-clients-fade asas-clients-fade--end" aria-hidden="true" />
        <div className="asas-clients-track">
          {staticMode ? (
            <LogoGroup ar={ar} clients={clients} />
          ) : (
            <>
              <LogoGroup ar={ar} clients={clients} />
              <LogoGroup ar={ar} clients={clients} inert />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
