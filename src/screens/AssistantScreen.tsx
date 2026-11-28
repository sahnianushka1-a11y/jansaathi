import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic, Volume2, VolumeX, Trash2, Send, Sparkles, AudioLines, Cpu, Loader2,
  Ban, X, MicOff, RotateCcw,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { STARTER_PROMPTS } from '../data/opportunities';
import { LANGUAGES } from '../types';
import type { AssistantStatus, ConversationTurn, Language } from '../types';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import type { RecognitionError } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { createConversationEngine } from '../lib/conversationEngine';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const RECOGNITION_LOCALES: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  // Hinglish: Indian English recognition; Hindi words are kept when the
  // browser's hi-IN lexicon surfaces them via alternatives
  hinglish: 'en-IN',
};

const LISTENING_BARS = [0.9, 0.6, 1.0, 0.75, 0.5, 0.85, 0.65, 1.0, 0.7, 0.55, 0.9, 0.6, 0.8, 0.5, 0.95, 0.65, 0.75, 0.5, 0.85, 0.6];

function Waveform({ status }: { status: AssistantStatus }) {
  if (status !== 'listening') return null;
  return (
    <div className="flex h-10 items-end justify-center gap-1" aria-hidden>
      {LISTENING_BARS.map((scale, i) => (
        <span
          key={i}
          className="w-1.5 rounded-full bg-forest-600 animate-wave-bar"
          style={{ height: `${10 + scale * 26}px`, animationDelay: `${i * 0.07}s`, animationDuration: `${0.7 + (i % 4) * 0.15}s` }}
        />
      ))}
    </div>
  );
}

function StatusPill({ status }: { status: AssistantStatus }) {
  const map: Record<AssistantStatus, { label: string; icon: typeof Mic; className: string }> = {
    idle: { label: 'Ready when you are', icon: AudioLines, className: 'bg-parchment-100 text-ink-500' },
    listening: { label: 'Listening…', icon: AudioLines, className: 'bg-forest-100 text-forest-800 animate-pulse' },
    processing: { label: 'Finding your opportunities…', icon: Loader2, className: 'bg-saffron-50 text-saffron-700' },
    speaking: { label: 'Speaking…', icon: Volume2, className: 'bg-mint-100 text-mint-700' },
  };
  const { label, icon: Icon, className } = map[status];
  return (
    <span className={`chip ${className}`} role="status" aria-live="polite">
      <Icon className={`h-3.5 w-3.5 ${status === 'processing' ? 'animate-spin' : ''}`} />
      {label}
    </span>
  );
}

function ErrorBanner({ error, onDismiss, onRetry }: {
  error: RecognitionError;
  onDismiss: () => void;
  onRetry: () => void;
}) {
  const MicIcon = error.code === 'not-allowed' || error.code === 'audio-capture' ? MicOff : RotateCcw;
  return (
    <div
      className="mx-4 mt-4 flex items-start gap-3 rounded-2xl border border-saffron-300 bg-saffron-50 p-4 text-left sm:mx-8"
      role="alert"
    >
      <MicIcon className="mt-0.5 h-5 w-5 shrink-0 text-saffron-700" />
      <div className="flex-1">
        <p className="text-sm font-semibold text-saffron-900">{error.message}</p>
        <div className="mt-2 flex gap-3">
          <button
            onClick={onRetry}
            className="text-xs font-bold uppercase tracking-wide text-forest-700 underline decoration-2 underline-offset-2 hover:text-forest-900"
          >
            Try again
          </button>
          <button
            onClick={onDismiss}
            className="text-xs font-bold uppercase tracking-wide text-ink-400 underline decoration-2 underline-offset-2 hover:text-ink-700"
          >
            Dismiss
          </button>
        </div>
      </div>
      <button onClick={onDismiss} aria-label="Dismiss error" className="shrink-0 text-saffron-700 hover:text-saffron-900">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AssistantScreen() {
  const { language, setLanguage, muted, setMuted, pendingAssistantQuery, consumePendingQuery, navigate } = useApp();
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [textInput, setTextInput] = useState('');
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const engineRef = useRef(createConversationEngine());
  const transcriptRef = useRef<HTMLDivElement>(null);
  const utteranceRef = useRef<number>(0);
  const languageRef = useRef(language);
  languageRef.current = language;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const { speak, cancel: cancelSpeech } = useSpeechSynthesis();

  const handleFinalTranscript = useCallback((transcript: string) => {
    processUserMessage(transcript);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recognition = useSpeechRecognition({
    lang: RECOGNITION_LOCALES[language],
    onFinalResult: handleFinalTranscript,
  });

  function processUserMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || status === 'processing' || status === 'speaking') return;

    setTurns((t) => [...t, { id: uid(), role: 'user', text: trimmed }]);
    setStatus('processing');
    setVoiceNotice(null);

    const engine = engineRef.current;
    const reply = engine.respond(trimmed, languageRef.current);
    const turnId = ++utteranceRef.current;

    window.setTimeout(() => {
      if (turnId !== utteranceRef.current) return;
      setTurns((t) => [...t, { id: uid(), role: 'assistant', text: reply.text }]);
      setStatus('speaking');
      speak({
        text: reply.text,
        lang: languageRef.current,
        muted: mutedRef.current,
        onEnd: () => {
          setStatus((s) => (s === 'speaking' ? 'idle' : s));
        },
        onVoiceMissing: () => {
          setVoiceNotice(languageRef.current);
        },
      });
      if (mutedRef.current) setStatus('idle');
    }, 700);
  }

  function toggleMic() {
    if (recognition.listening) {
      recognition.stop();
      return;
    }
    if (status === 'processing' || status === 'speaking') {
      cancelSpeech();
      setStatus('idle');
      return;
    }
    recognition.clearError();
    recognition.start();
  }

  function handleRetry() {
    recognition.clearError();
    recognition.start();
  }

  function handleDismissError() {
    recognition.clearError();
  }

  function clearConversation() {
    recognition.stop();
    cancelSpeech();
    engineRef.current = createConversationEngine();
    setTurns([]);
    setVoiceNotice(null);
    setStatus('idle');
  }

  // Starter prompt / landing-page question: stop any active mic first
  useEffect(() => {
    if (!pendingAssistantQuery) return;
    recognition.stop();
    cancelSpeech();
    setStatus('idle');
    processUserMessage(pendingAssistantQuery);
    consumePendingQuery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAssistantQuery]);

  // If listening is active while the assistant speaks, pause mic to avoid feedback loops
  useEffect(() => {
    if (status === 'speaking' || status === 'processing') {
      if (recognition.listening) recognition.stop();
    }
  }, [status, recognition]);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns, status, recognition.interim]);

  const statusHint = useMemo(() => ({
    idle: 'Tap the microphone and speak — or type below.',
    listening: 'I am listening… speak naturally, take your time.',
    processing: 'One moment, I am looking for opportunities for you…',
    speaking: 'Tap the microphone to interrupt, or wait for me to finish.',
  }[status]), [status]);

  const showMicError = recognition.error && !recognition.listening;
  const interimText = recognition.interim;
  const hasStartedConversation = turns.length > 0 || status !== 'idle' || interimText.length > 0;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 md:pb-12">
      <div className="card overflow-hidden">
        {/* Top bar: language, mute, clear */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-parchment-200 bg-parchment-50/70 px-4 py-3 sm:px-5">
          <label className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-ink-700">Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded-full border border-parchment-300 bg-white px-3 py-1.5 text-sm font-semibold text-forest-800 shadow-sm focus:border-forest-500"
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>{l.native}</option>
              ))}
            </select>
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMuted(!muted);
                if (!muted) cancelSpeech();
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                muted ? 'border-danger/30 bg-red-50 text-danger' : 'border-parchment-300 bg-white text-ink-700 hover:border-forest-300'
              }`}
              aria-pressed={muted}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {muted ? 'Audio off' : 'Audio on'}
            </button>
            <button
              onClick={clearConversation}
              className="flex items-center gap-1.5 rounded-full border border-parchment-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-ink-700 transition-colors hover:border-danger/40 hover:text-danger"
            >
              <Trash2 className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>

        {/* Prompt + mic stage */}
        <div className="relative overflow-hidden px-4 pb-6 pt-8 text-center sm:px-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-forest-50 to-transparent" />
          <div className="relative">
            <h1 className="mx-auto max-w-lg font-display text-2xl font-semibold leading-snug text-forest-950 sm:text-[1.7rem]">
              Tell me what&apos;s happening in your life.
              <span className="text-forest-600"> I&apos;ll help you find opportunities.</span>
            </h1>
            <StatusPill status={status} />

            <div className="relative mx-auto mt-8 flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
              {status === 'listening' && (
                <>
                  <span className="absolute h-full w-full rounded-full bg-mint-300/50 animate-pulse-ring" />
                  <span className="absolute h-full w-full rounded-full bg-mint-300/50 animate-pulse-ring [animation-delay:1.1s]" />
                </>
              )}
              <button
                onClick={toggleMic}
                disabled={recognition.supported === false}
                className={`relative flex h-28 w-28 items-center justify-center rounded-full text-white shadow-deep transition-all duration-300 sm:h-32 sm:w-32 ${
                  status === 'idle'
                    ? 'bg-forest-700 hover:scale-105 hover:bg-forest-800 active:scale-95'
                    : status === 'listening'
                      ? 'scale-110 bg-forest-600'
                      : 'cursor-wait bg-forest-500'
                }`}
                aria-label={status === 'listening' ? 'Listening, tap to stop' : 'Tap to speak'}
              >
                {status === 'processing' && <Loader2 className="h-11 w-11 animate-spin" strokeWidth={2} />}
                {status !== 'processing' && <Mic className="h-11 w-11" strokeWidth={1.8} />}
              </button>
            </div>

            <div className="mt-5 flex min-h-10 flex-col items-center justify-center gap-2">
              <Waveform status={status} />
              <p className="text-sm font-medium text-ink-500">{statusHint}</p>
            </div>

            {showMicError && recognition.error && (
              <ErrorBanner
                error={recognition.error}
                onDismiss={handleDismissError}
                onRetry={handleRetry}
              />
            )}

            {voiceNotice && (
              <div
                className="mt-4 inline-flex max-w-md items-start gap-2.5 rounded-2xl border border-saffron-300 bg-saffron-50 px-4 py-3 text-left"
                role="alert"
              >
                <VolumeX className="mt-0.5 h-4 w-4 shrink-0 text-saffron-700" />
                <p className="text-xs leading-relaxed text-saffron-900">
                  {voiceNotice === 'hi' && 'Your browser or device does not have a Hindi voice installed, so I cannot speak Hindi aloud. The reply is shown as text — you can read it, and Hindi recognition still works.'}
                  {voiceNotice === 'kn' && 'Your browser or device does not have a Kannada voice installed, so I cannot speak Kannada aloud. The reply is shown as text — you can read it, and Kannada recognition still works.'}
                  {voiceNotice === 'en' && 'No English speech voice is available on this device, so I cannot speak aloud. The reply is shown as text.'}
                  {voiceNotice === 'hinglish' && 'No English speech voice is available on this device, so I cannot speak aloud. The reply is shown as text.'}
                </p>
              </div>
            )}

            {/* Cancel / retry while listening */}
            {status === 'listening' && (
              <button
                onClick={() => { recognition.stop(); setStatus('idle'); }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-parchment-300 bg-white px-4 py-1.5 text-xs font-bold text-ink-500 transition-colors hover:border-danger/40 hover:text-danger"
              >
                <Ban className="h-3.5 w-3.5" />
                Cancel listening
              </button>
            )}

            {turns.length === 0 && status === 'idle' && !recognition.error && (
              <div className="mt-7">
                <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-400">
                  <Sparkles className="h-3.5 w-3.5 text-saffron-500" />
                  Start with one of these
                </p>
                <div className="mx-auto mt-3 flex max-w-lg flex-wrap justify-center gap-2">
                  {STARTER_PROMPTS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => { recognition.stop(); cancelSpeech(); processUserMessage(p.query); }}
                      className="rounded-full border border-forest-200 bg-white px-4 py-2 text-sm font-semibold text-forest-800 shadow-sm transition-all duration-200 hover:border-forest-400 hover:bg-forest-50 active:scale-95"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Transcript */}
        {hasStartedConversation && (
          <div className="border-t border-parchment-200">
            <div ref={transcriptRef} className="thin-scroll max-h-72 space-y-3 overflow-y-auto px-4 py-4 sm:px-6" aria-live="polite">
              {turns.map((t) => (
                <div key={t.id} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-up`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[75%] ${
                      t.role === 'user'
                        ? 'rounded-br-md bg-forest-700 text-white'
                        : 'rounded-bl-md bg-parchment-100 text-ink-900'
                    }`}
                  >
                    <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-wider opacity-60">
                      {t.role === 'user' ? 'You' : 'JANSAATHI'}
                    </span>
                    {t.text}
                  </div>
                </div>
              ))}
              {/* Live interim transcription while the user speaks */}
              {interimText && (
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md border border-dashed border-forest-300 bg-forest-50/70 px-4 py-2.5 text-sm leading-relaxed text-forest-800 sm:max-w-[75%]">
                    <span className="mb-0.5 block text-[10px] font-bold uppercase tracking-wider text-forest-600">
                      You · listening
                    </span>
                    {interimText}
                    <span className="ml-0.5 inline-block h-3.5 w-0.5 animate-pulse bg-forest-600 align-middle" />
                  </div>
                </div>
              )}
              {status === 'processing' && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-md bg-parchment-100 px-4 py-3 text-sm text-ink-400">
                    <Cpu className="h-4 w-4 animate-pulse" />
                    Thinking…
                  </div>
                </div>
              )}
            </div>
            <div className="border-t border-parchment-200 px-3 py-3 text-center sm:px-6">
              <button
                onClick={() => navigate('discover')}
                className="text-sm font-bold text-forest-700 underline decoration-forest-300 decoration-2 underline-offset-4 transition-colors hover:text-forest-900"
              >
                See the opportunities I found →
              </button>
            </div>
          </div>
        )}

        {/* Text input fallback */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            recognition.stop();
            cancelSpeech();
            const value = textInput;
            setTextInput('');
            processUserMessage(value);
          }}
          className="flex items-center gap-2 border-t border-parchment-200 bg-parchment-50/70 p-3 sm:p-4"
        >
          <input
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Prefer typing? Write your message here…"
            className="min-w-0 flex-1 rounded-full border border-parchment-300 bg-white px-5 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-forest-500"
            aria-label="Type your message"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || status === 'processing' || status === 'speaking'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-700 text-white shadow-sm transition-all hover:bg-forest-800 active:scale-95 disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-xs text-ink-400">
        Voice input uses your browser&apos;s built-in speech recognition (works best in Chrome).
        JANSAATHI replies are currently rule-based — Gemini integration comes next.
      </p>
    </div>
  );
}
