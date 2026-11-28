import { useCallback, useEffect, useRef, useState } from 'react';

export type SpeechLang = 'en' | 'hi' | 'kn' | 'hinglish';

const LOCALES: Record<SpeechLang, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  // Hinglish: Indian English is the best-effort match
  hinglish: 'en-IN',
};

function normalise(lang: string): string {
  return lang.replace('_', '-');
}

/**
 * Strict voice matching: only a voice whose language code matches the
 * requested locale (or at least its base language) is accepted. We never
 * fall back to a different language's voice — speaking Hindi text with an
 * English voice is worse than staying quiet and telling the user why.
 */
function pickVoice(voices: SpeechSynthesisVoice[], locale: string): SpeechSynthesisVoice | null {
  const wanted = normalise(locale);
  const base = wanted.split('-')[0];
  const sameBase = voices.filter((v) => normalise(v.lang).split('-')[0] === base);
  if (sameBase.length === 0) return null;
  const exact = sameBase.filter((v) => normalise(v.lang) === wanted);
  const pool = exact.length > 0 ? exact : sameBase;
  return pool.find((v) => v.localService) ?? pool[0];
}

interface SpeakOptions {
  text: string;
  lang: SpeechLang;
  muted: boolean;
  onEnd?: () => void;
  /** Called when no voice for the requested language is installed. */
  onVoiceMissing?: (locale: string) => void;
}

export function useSpeechSynthesis() {
  const [supported] = useState(() => typeof window !== 'undefined' && 'speechSynthesis' in window);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!supported) return;
    const load = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
      if (voicesRef.current.length > 0) setVoicesReady(true);
    };
    load();
    // Voices load asynchronously in Chrome; getVoices() is often empty on first call
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [supported]);

  const cancel = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  }, [supported]);

  const pause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setPaused(true);
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.resume();
    setPaused(false);
  }, [supported]);

  const speak = useCallback(
    ({ text, lang, muted, onEnd, onVoiceMissing }: SpeakOptions) => {
      if (!supported || muted) {
        onEnd?.();
        return;
      }
      const locale = LOCALES[lang];
      const voice = pickVoice(voicesRef.current, locale);

      if (!voice) {
        // No voice for this language is installed on the device
        onVoiceMissing?.(locale);
        onEnd?.();
        return;
      }

      window.speechSynthesis.cancel(); // stop previous speech before starting new
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = locale;
      utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => {
        setSpeaking(false);
        onEnd?.();
      };
      utterance.onerror = () => {
        setSpeaking(false);
        onEnd?.();
      };
      // Chrome occasionally needs a beat after cancel() before speaking
      window.speechSynthesis.speak(utterance);
    },
    [supported]
  );

  useEffect(() => cancel, [cancel]);

  return { supported, speaking, paused, voicesReady, speak, cancel, pause, resume };
}
