import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mic, Volume2, VolumeX, Trash2, Send, Sparkles, AudioLines, Cpu, Loader2,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { STARTER_PROMPTS } from '../data/opportunities';
import { LANGUAGES } from '../types';
import type { AssistantStatus, ConversationTurn, Language } from '../types';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const IDLE_REPLIES: Record<Language, string[]> = {
  en: [
    'Thank you for telling me. Based on what you shared, I found some opportunities that could help you — take a look at the results on your Discover page. Would you like to hear about the best match?',
    'That is a very good situation to work with. There are schemes that support people exactly like you. You can open “Discover opportunities” to see your matches.',
    'I understand. Let me note that down. When you are ready, check the Discover page — I have shortlisted a few opportunities for you.',
  ],
  hi: [
    'बताने के लिए धन्यवाद। आपकी बात के आधार पर मैंने कुछ योजनाएँ ढूँढी हैं — आप “Discover opportunities” पेज पर उन्हें देख सकते हैं।',
    'बहुत अच्छा। आपके जैसे लोगों के लिए कई सरकारी योजनाएँ हैं। Discover पेज पर आपके लिए सुझाई गई योजनाएँ देखिए।',
    'मैं समझ गया। जब आप तैयार हों, Discover पेज देखिए — मैंने आपके लिए कुछ अवसर चुने हैं।',
  ],
  kn: [
    'ಹೇಳಿದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ಮಾತಿನ ಆಧಾರದ ಮೇಲೆ ಕೆಲವು ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿದ್ದೇನೆ — “Discover opportunities” ಪುಟದಲ್ಲಿ ನೋಡಬಹುದು.',
    'ಚೆನ್ನಾಗಿದೆ. ನಿಮ್ಮಂತಹ ಜನರಿಗೆ ಅನೇಕ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳಿವೆ. Discover ಪುಟದಲ್ಲಿ ಸೂಚಿಸಿದ ಅವಕಾಶಗಳನ್ನು ನೋಡಿ.',
    'ತಿಳಿದುಕೊಂಡೆನು. ಸಿದ್ಧವಾದಾಗ Discover ಪುಟವನ್ನು ನೋಡಿ — ನಿಮಗಾಗಿ ಕೆಲವು ಅವಕಾಶಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ್ದೇನೆ.',
  ],
  hinglish: [
    'Batane ke liye shukriya. Aapki baat ke hisaab se maine kuch schemes dhoondhi hain — “Discover opportunities” page par dekh sakte hain.',
    'Bahut badhiya. Aapke jaise logon ke liye kai government schemes hain. Discover page par aapke liye sujhaaye opportunities dekhiye.',
    'Samajh gaya. Jab ready hon, Discover page dekhiye — maine aapke liye kuch opportunities shortlist ki hain.',
  ],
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

export function AssistantScreen() {
  const { language, setLanguage, muted, setMuted, pendingAssistantQuery, consumePendingQuery, navigate } = useApp();
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [textInput, setTextInput] = useState('');
  const timers = useRef<number[]>([]);
  const transcriptRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns, status]);

  useEffect(() => {
    if (!pendingAssistantQuery) return;
    send(pendingAssistantQuery);
    consumePendingQuery();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAssistantQuery]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || status !== 'idle') return;
    setTurns((t) => [...t, { id: uid(), role: 'user', text: trimmed }]);
    setStatus('processing');
    timers.current.push(
      window.setTimeout(() => {
        const replies = IDLE_REPLIES[language];
        const reply = replies[Math.floor(Math.random() * replies.length)];
        setTurns((t) => [...t, { id: uid(), role: 'assistant', text: reply }]);
        if (muted) {
          setStatus('idle');
        } else {
          setStatus('speaking');
          timers.current.push(window.setTimeout(() => setStatus('idle'), 2600));
        }
      }, 1800)
    );
  }

  function toggleMic() {
    if (status !== 'idle') return;
    setStatus('listening');
    timers.current.push(
      window.setTimeout(() => {
        setStatus('processing');
        timers.current.push(
          window.setTimeout(() => {
            const heard = language === 'hi' ? 'मुझे स्कॉलरशिप चाहिए।'
              : language === 'kn' ? 'ನನಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನ ಬೇಕು.'
              : language === 'hinglish' ? 'Mujhe scholarship chahiye apni padhai ke liye.'
              : 'I need a scholarship for my studies.';
            send(heard);
          }, 1400)
        );
      }, 2600)
    );
  }

  function clearConversation() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setTurns([]);
    setStatus('idle');
  }

  const statusHint = useMemo(() => ({
    idle: 'Tap the microphone and speak — or type below.',
    listening: 'I am listening… speak naturally, take your time.',
    processing: 'One moment, I am looking for opportunities for you…',
    speaking: 'Tap the microphone when you are ready to reply.',
  }[status]), [status]);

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
              onClick={() => setMuted(!muted)}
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
                disabled={status !== 'idle' && status !== 'listening'}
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

            {turns.length === 0 && status === 'idle' && (
              <div className="mt-7">
                <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ink-400">
                  <Sparkles className="h-3.5 w-3.5 text-saffron-500" />
                  Start with one of these
                </p>
                <div className="mx-auto mt-3 flex max-w-lg flex-wrap justify-center gap-2">
                  {STARTER_PROMPTS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => send(p.query)}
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
        {turns.length > 0 && (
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
          onSubmit={(e) => { e.preventDefault(); send(textInput); setTextInput(''); }}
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
            disabled={!textInput.trim() || status !== 'idle'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-700 text-white shadow-sm transition-all hover:bg-forest-800 active:scale-95 disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-xs text-ink-400">
        Prototype note: voice replies are simulated for this build. Real speech recognition arrives in the next phase.
      </p>
    </div>
  );
}
