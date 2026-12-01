'use client';

import {RECAPTCHA_SITE_KEY} from '@/lib/recaptcha-site';

function loadV3() {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.grecaptcha?.execute) {
    return new Promise((resolve) => window.grecaptcha.ready(() => resolve(window.grecaptcha)));
  }
  const existing = document.querySelector('script[data-asas-recaptcha-v3]');
  if (existing) {
    return new Promise((resolve, reject) => {
      const done = () => {
        if (window.grecaptcha?.ready) window.grecaptcha.ready(() => resolve(window.grecaptcha));
        else reject(new Error('reCAPTCHA failed to load'));
      };
      if (window.grecaptcha) done();
      else existing.addEventListener('load', done, {once: true});
      existing.addEventListener('error', () => reject(new Error('reCAPTCHA failed to load')), {once: true});
    });
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`;
    script.async = true;
    script.defer = true;
    script.dataset.asasRecaptchaV3 = '1';
    script.onload = () => {
      if (window.grecaptcha?.ready) window.grecaptcha.ready(() => resolve(window.grecaptcha));
      else reject(new Error('reCAPTCHA failed to load'));
    };
    script.onerror = () => reject(new Error('reCAPTCHA failed to load'));
    document.head.appendChild(script);
  });
}

export async function executeRecaptcha(action = 'submit') {
  const grecaptcha = await loadV3();
  return grecaptcha.execute(RECAPTCHA_SITE_KEY, {action: String(action || 'submit').replace(/[^a-zA-Z/_]/g, '')});
}
