'use client';

/** v3 is invisible. Keep the required Google attribution near the form. */
export default function RecaptchaField({locale = 'en'}) {
  const ar = locale === 'ar';
  return (
    <p className="asas-recaptcha-note">
      {ar ? (
        <>
          هذا النموذج محمي بواسطة reCAPTCHA ويسري{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            سياسة الخصوصية
          </a>{' '}
          و
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
            شروط الخدمة
          </a>{' '}
          من Google.
        </>
      ) : (
        <>
          This form is protected by reCAPTCHA. Google{' '}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>{' '}
          and{' '}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
            Terms of Service
          </a>{' '}
          apply.
        </>
      )}
    </p>
  );
}
