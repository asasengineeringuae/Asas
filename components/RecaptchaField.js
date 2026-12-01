'use client';

import {useEffect, useId, useRef} from 'react';
import {RECAPTCHA_SITE_KEY} from '@/lib/recaptcha-site';

function loadScript(hl) {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.grecaptcha?.render) return Promise.resolve();
  const existing = document.querySelector('script[data-asas-recaptcha]');
  if (existing) {
    return new Promise((resolve) => {
      const ready = () => {
        if (window.grecaptcha?.ready) window.grecaptcha.ready(resolve);
        else resolve();
      };
      if (window.grecaptcha) ready();
      else existing.addEventListener('load', ready, {once: true});
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?render=explicit&hl=${hl === 'ar' ? 'ar' : 'en'}`;
    script.async = true;
    script.defer = true;
    script.dataset.asasRecaptcha = '1';
    script.onload = () => {
      if (window.grecaptcha?.ready) window.grecaptcha.ready(resolve);
      else resolve();
    };
    script.onerror = () => reject(new Error('reCAPTCHA failed to load'));
    document.head.appendChild(script);
  });
}

export default function RecaptchaField({locale = 'en', onChange, error}) {
  const hostRef = useRef(null);
  const widgetRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const uid = useId();
  onChangeRef.current = onChange;

  useEffect(() => {
    let cancelled = false;
    loadScript(locale)
      .then(() => {
        if (cancelled || !hostRef.current || !window.grecaptcha?.render) return;
        if (widgetRef.current != null) return;
        widgetRef.current = window.grecaptcha.render(hostRef.current, {
          sitekey: RECAPTCHA_SITE_KEY,
          callback: (token) => onChangeRef.current?.(token || ''),
          'expired-callback': () => onChangeRef.current?.(''),
          'error-callback': () => onChangeRef.current?.(''),
        });
      })
      .catch(() => onChangeRef.current?.(''));
    return () => {
      cancelled = true;
    };
  }, [locale, uid]);

  return (
    <div className={`asas-recaptcha${error ? ' has-error' : ''}`}>
      <div ref={hostRef} />
      {error ? <em>{error}</em> : null}
    </div>
  );
}
