import React, { useState } from 'react';
import { Language } from '../types';

// The site is static, so forms are e-mailed through FormSubmit (https://formsubmit.co).
// The very first submission sends an activation link to this inbox; it must be clicked once.
export const FORM_EMAIL = 'info@voyra.tours';
const ENDPOINT = `https://formsubmit.co/ajax/${FORM_EMAIL}`;

export function useFormSender() {
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  /** Resolves true only when the service confirms the message was accepted. */
  const send = async (subject: string, fields: Record<string, string | number>) => {
    if (sending) return false;
    setSending(true);
    setFailed(false);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ _subject: `Voyra Tours: ${subject}`, _template: 'table', ...fields }),
      });
      const data = await res.json();
      if (!res.ok || String(data.success) !== 'true') throw new Error(data.message || res.statusText);
      return true;
    } catch (err) {
      console.error('Form delivery failed', err);
      setFailed(true);
      return false;
    } finally {
      setSending(false);
    }
  };

  return { sending, failed, send };
}

export const FormError: React.FC<{ show: boolean; language: Language }> = ({ show, language }) =>
  show ? (
    <p role="alert" className="w-full text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
      {language === 'tr' ? 'Mesaj gönderilemedi. Lütfen tekrar deneyin veya bize ' : 'Your message could not be sent. Please try again or reach us on '}
      <a href="https://wa.me/905335348806" target="_blank" rel="noopener noreferrer" className="underline">
        WhatsApp (+90 533 534 88 06)
      </a>
      {language === 'tr' ? ' üzerinden ulaşın.' : '.'}
    </p>
  ) : null;
