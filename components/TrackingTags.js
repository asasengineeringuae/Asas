import Script from 'next/script';
import {extractGtmId} from '@/lib/cms/tracking';

export default function TrackingTags({gtmId = ''}) {
  const id = extractGtmId(gtmId);
  if (!id) return null;

  return (
    <>
      <Script id="asas-gtm" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${id}');
      `}</Script>
      <noscript>
        <iframe
          src={`https://www.googletagmanager.com/ns.html?id=${id}`}
          height="0"
          width="0"
          style={{display: 'none', visibility: 'hidden'}}
          title="Google Tag Manager"
        />
      </noscript>
    </>
  );
}
