import './globals.css';
import './brand.css';
import './motion-safety.css';
import './target-composition.css';
import './final-visual-fixes.css';
import './home-rebuild.css';
import './english-focus.css';
import './selected-work.css';
import './selected-work-fixes.css';
import './route-dossier.css';
import './wireframe-structure.css';
import './homepage-complete.css';
import './homepage-visual-qa.css';
import './homepage-revision.css';
import './homepage-image-hover.css';
import './homepage-trust.css';
import './homepage-stats.css';
import './services-index.css';
import './projects-index.css';
import './hero-slider.css';
import './typography-scale.css';
import './motion-system.css';
import './contact-page.css';
import './careers-page.css';
import './sectors-index.css';
import './downloads-index.css';
import './enquiry-page.css';
import './about-page.css';
import './mobile-fixes.css';
import './asas-brand.css';
import './asas-actions.css';
import './premium-chrome.css';
import './premium-footer.css';
import './premium-sectors.css';
import './premium-project-detail.css';
import './project-scope-tags.css';
import './premium-projects.css';
import './premium-services.css';
import './premium-service-detail.css';
import './premium-sector-detail.css';
import './premium-company-profile.css';
import './premium-portfolio.css';
import './premium-team.css';
import './anchor-scroll.css';
import './asas-image-system.css';
import './internal-hero.css';
import './mobile-system.css';
import './theme-tokens.css';
import './theme-surfaces.css';
import './floating-utilities.css';
import './chatbot.css';
import './ai-assistant.css';
import './gallery-page.css';
import './videos-page.css';
import './site-tour.css';
import './cookie-consent.css';
import './blog-page.css';
import './link-in-bio.css';
import './fonts-arabic.css';
import './arabic-rtl.css';
import {ThemeProvider} from '@/components/theme/ThemeProvider';
import {THEME_BOOT_SCRIPT} from '@/lib/theme';
import {LOCALE_HTML_BOOT} from '@/lib/i18n/locale-boot';
import {getCmsRootMetadata} from '@/lib/cms/site-metadata';
import {getSeoSettings} from '@/lib/cms/seo-store';
import {extractGtmId} from '@/lib/cms/tracking';
import {getBranding} from '@/lib/cms/branding-server';
import {alexandria} from '@/lib/fonts';
import {Suspense} from 'react';
import MetaPixel from '@/components/MetaPixel';

export async function generateMetadata() {
  const [cms, branding] = await Promise.all([getCmsRootMetadata(), getBranding()]);
  const favicon = branding.favicon || '/favicon.ico';
  const apple = branding.appleTouchIcon || '/brand/asas-mark-header.png';
  return {
    ...cms,
    icons: {
      icon: [
        {url: favicon, sizes: 'any'},
        {url: apple, type: 'image/png'},
      ],
      apple,
    },
  };
}

export default async function RootLayout({children}) {
  const seo = await getSeoSettings();
  const gtmId = extractGtmId(seo.googleTagManagerId) || 'GTM-MQM3NPBB';

  return (
    <html lang="en" className={alexandria.variable} suppressHydrationWarning>
      <head>
        <script id="asas-theme-boot" dangerouslySetInnerHTML={{__html: THEME_BOOT_SCRIPT}} />
        <script id="asas-locale-boot" dangerouslySetInnerHTML={{__html: LOCALE_HTML_BOOT}} />
        <script async src={`https://www.googletagmanager.com/gtm.js?id=${gtmId}`} />
        <script
          id="asas-gtag"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
            height="0"
            width="0"
            style={{display: 'none', visibility: 'hidden'}}
            title="Google Tag Manager"
          />
        </noscript>
        <ThemeProvider>
          <Suspense fallback={null}>
            <MetaPixel />
          </Suspense>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
