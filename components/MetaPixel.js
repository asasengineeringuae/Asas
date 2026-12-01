'use client';

import Script from 'next/script';
import {usePathname, useSearchParams} from 'next/navigation';
import {useEffect, useRef} from 'react';

export const META_PIXEL_ID = '1710972543888613';

export function trackMetaLead(contentName) {
  if (typeof window === 'undefined') return;
  window.fbq?.('track', 'Lead', {content_name: contentName});
}

export default function MetaPixel() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.fbq?.('track', 'PageView');
  }, [pathname, searchParams]);

  useEffect(() => {
    const onClick = (event) => {
      const a = event.target?.closest?.('a');
      const href = a?.getAttribute('href') || '';
      if (/wa\.me|whatsapp/i.test(href)) window.fbq?.('track', 'Contact', {method: 'whatsapp'});
      else if (href.startsWith('tel:')) window.fbq?.('track', 'Contact', {method: 'phone'});
      else if (href.startsWith('mailto:')) window.fbq?.('track', 'Contact', {method: 'email'});
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">{`
        !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
        n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
        document,'script','https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${META_PIXEL_ID}');
        fbq('track', 'PageView');
      `}</Script>
      <noscript>
        <img
          height="1"
          width="1"
          style={{display: 'none'}}
          alt=""
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
