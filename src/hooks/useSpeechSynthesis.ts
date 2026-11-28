import { useCallback, useEffect, useRef, useState } from 'react';

function langToLocale(lang: 'en' | 'hi' | 'kn' | 'hinglish'): string {
  switch (lang) {
    case 'hi':
      return 'hi-IN';
    case 'kn':
      return 'kn-IN';
    case 'hinglish':
      return 'en-IN';
    default:
      return 'en-IN';
  }
}

/** Pick the best available voice for a locale, preferring names that match it. */
function pickVoice(voices: SpeechSynthesisVoice[], locale: string): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const exact = voices.filter((v) => v.lang.replace('_', '-') === locale);
  if (exact.length > 0) return exact.find((v) => v.localService) ?? exact[0];
  const base = locale.split('-')[0];
  const sameLanguage = voices.filter((v) => v.lang.replace('_', '-').split('-')[0] === base);
  if (sameLanguage.length > 0) return sameLanguage.find((v) => v.localService) ?? sameLanguage[0];
  return voices.find((v) => v.lang.startsWith('en')) ?? voices[0];
}

interface SpeakOptions {
  text: string;
  lang: 'en' | 'hi' | 'kn' | 'hinglish';
  muted: boolean;
  onEnd?: () => void;
}

export function useSpeechSynthesis() {
  const [supported] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window);
  const [speaking, setSpeaking] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [supported]);

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    utterRef.current = null;
    setSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    ({ text, lang, muted, onEnd }: SpeakOptions) => {
      if (!supported || muted) {
        onEnd?.();
        return;
      }
      window.speechSynthesis.cancel(); // stop previous speech before starting new
      const utterance = new SpeechSynthesisUtterance(text);
      const locale = langToLocale(lang);
      utterance.lang = locale;
      const voice = pickVoice(voicesRef.current, locale);
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => {
        setSpeaking(false);
        utterRef.current = null;
        onEnd?.();
      };
      utterance.onerror = () => {
        setSpeaking(false);
        utterRef.current = null;
        onEnd?.();
      };
      utterRef.current = utterance;
      // Chrome occasionally needs a beat after cancel() before speaking
      window.speechSynthesis.speak(utterance);
    },
    [supported]
  );

  useEffect(() => cancel, [cancel]);

  return { supported, speaking, speak, cancel };
}
