import { useCallback, useEffect, useRef, useState } from 'react';

/* Minimal typings for the Web Speech API, which TS DOM libs don't fully cover */
interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: { transcript: string; confidence: number; 0: SpeechRecognitionAlternative };
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: { length: number; [index: number]: SpeechRecognitionResultLike };
}
interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type RecognitionErrorCode =
  | 'unsupported'
  | 'not-allowed'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'service-error';

export interface RecognitionError {
  code: RecognitionErrorCode;
  message: string;
}

const FRIENDLY_MESSAGES: Record<RecognitionErrorCode, string> = {
  unsupported: 'This browser does not support voice input. Please type your message below instead.',
  'not-allowed': 'Microphone access was blocked. Allow microphone permission in your browser settings, or type your message below.',
  'no-speech': "I couldn't hear anything. Please tap the microphone and try speaking a little louder.",
  'audio-capture': 'No microphone was found on this device. You can type your message below instead.',
  network: 'Voice recognition needs an internet connection. Please check your connection, or type your message below.',
  aborted: 'Listening was stopped.',
  'service-error': 'The speech service had a problem. Please try again, or type your message below.',
};

export function friendlyError(code: RecognitionErrorCode): RecognitionError {
  return { code, message: FRIENDLY_MESSAGES[code] };
}

interface UseSpeechRecognitionOptions {
  lang: string;
  /** Called when a final recognised sentence is ready. */
  onFinalResult: (transcript: string) => void;
}

export function useSpeechRecognition({ lang, onFinalResult }: UseSpeechRecognitionOptions) {
  const [supported] = useState(() => getRecognitionCtor() !== null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState<RecognitionError | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const finalRef = useRef(onFinalResult);
  finalRef.current = onFinalResult;
  const shouldListenRef = useRef(false);
  // Guards against Chrome firing spurious result events after a manual stop
  const sessionRef = useRef(0);

  const stop = useCallback(() => {
    shouldListenRef.current = false;
    const rec = recognitionRef.current;
    if (rec) {
      sessionRef.current += 1;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // already stopped
      }
    }
    recognitionRef.current = null;
    setListening(false);
    setInterim('');
  }, []);

  const start = useCallback(() => {
    setError(null);
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setError(friendlyError('unsupported'));
      return;
    }
    if (recognitionRef.current) return; // prevent simultaneous sessions

    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    const session = ++sessionRef.current;

    rec.onstart = () => setListening(true);

    rec.onresult = (event) => {
      if (session !== sessionRef.current) return;
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) {
          const trimmed = text.trim();
          if (trimmed) finalRef.current(trimmed);
        } else {
          interimText += text;
        }
      }
      setInterim(interimText);
    };

    rec.onerror = (event) => {
      if (session !== sessionRef.current) return;
      const map: Record<string, RecognitionErrorCode> = {
        'not-allowed': 'not-allowed',
        'service-not-allowed': 'not-allowed',
        'no-speech': 'no-speech',
        'audio-capture': 'audio-capture',
        network: 'network',
        aborted: 'aborted',
      };
      const code = map[event.error] ?? 'service-error';
      if (code === 'aborted') {
        // User-initiated stop; not an error worth surfacing
        return;
      }
      setError(friendlyError(code));
      shouldListenRef.current = false;
      setListening(false);
      setInterim('');
      recognitionRef.current = null;
    };

    rec.onend = () => {
      if (session !== sessionRef.current) return;
      // Chrome ends the session after pauses; restart if the user still wants to listen
      if (shouldListenRef.current) {
        try {
          rec.start();
          return;
        } catch {
          // fall through to stopped state
        }
      }
      setListening(false);
      setInterim('');
      recognitionRef.current = null;
    };

    recognitionRef.current = rec;
    shouldListenRef.current = true;
    try {
      rec.start();
      setListening(true);
    } catch {
      recognitionRef.current = null;
      shouldListenRef.current = false;
      setListening(false);
      setError(friendlyError('service-error'));
    }
  }, [lang]);

  // Changing the language restarts recognition cleanly with the new locale
  useEffect(() => {
    if (listening) {
      stop();
      start();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  // Clean up on unmount
  useEffect(() => stop, [stop]);

  return { supported, listening, interim, error, start, stop, clearError: () => setError(null) };
}
