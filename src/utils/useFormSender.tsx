import React, { useState } from 'react';
import { Language } from '../types';

// Forms are e-mailed by our own PHP API (public/api/index.php, recipient set there).
// Static hosting has no PHP, so there the visitor is pointed to WhatsApp.
const ENDPOINT = './api/index.php?action=contact';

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
        headers: { 'Content-Type': 'application/json', 'X-Voyra': '1' },
        body: JSON.stringify({ subject, fields }),
      });
      const data = await res.json();
      if (!res.ok || data.ok !== true) throw new Error(data.error || res.statusText);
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
