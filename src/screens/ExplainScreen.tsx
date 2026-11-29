import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, Play, Pause, RotateCcw, Square, MessageCircleQuestion, Volume2, VolumeX,
} from 'lucide-react';
import { OPPORTUNITIES } from '../data/opportunities';
import { useApp } from '../AppContext';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { answerFollowUp, buildExplanation } from '../lib/explanation';
import { LANGUAGES } from '../types';
import type { Language } from '../types';

export function ExplainScreen() {
  const { selectedOpportunityId, navigate, language, muted, setMuted } = useApp();
  const opportunity = OPPORTUNITIES.find((o) => o.id === selectedOpportunityId);

  const { speak, cancel, pause, resume, speaking, paused } = useSpeechSynthesis();
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [followUps, setFollowUps] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [followUpInput, setFollowUpInput] = useState('');
  const timerRef = useRef<number | null>(null);

  const sections = useMemo(() => (opportunity ? buildExplanation(opportunity) : []), [opportunity]);

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    cancel();
  }, [cancel]);

  useEffect(() => {
    // Reset spoken state whenever a different opportunity is opened
    setStarted(false);
    setActiveSection(null);
    setFollowUps([]);
    cancel();
  }, [opportunity?.id, cancel]);

  if (!opportunity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="font-bold text-forest-950">This opportunity could not be found.</p>
        <button onClick={() => navigate('discover')} className="btn-primary mt-6">Browse opportunities</button>
      </div>
    );
  }

  const flatUtterances = sections.flatMap((s) =>
    (s.sentences[language] ?? s.sentences.en).map((sentence) => ({ sectionId: s.id, text: sentence }))
  );

  function speakFrom(startIndex: number) {
    if (muted) {
      setStarted(true);
      setActiveSection(null);
      return;
    }
    cancel();
    setStarted(true);
    let index = startIndex;

    const speakNext = () => {
      if (index >= flatUtterances.length) {
        setActiveSection(null);
        return;
      }
      const current = flatUtterances[index];
      setActiveSection(current.sectionId);
      speak({
        text: current.text,
        lang: language,
        muted: false,
        onEnd: () => {
          index += 1;
          timerRef.current = window.setTimeout(speakNext, 250);
        },
        onVoiceMissing: () => setActiveSection(null),
      });
    };
    speakNext();
  }

  function stopExplanation() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    cancel();
    setActiveSection(null);
    setStarted(false);
  }

  function replayExplanation() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    speakFrom(0);
  }

  function handleFollowUp(question: string) {
    const trimmed = question.trim();
    if (!trimmed || !opportunity) return;
    const answer = answerFollowUp(opportunity, trimmed, language);
    setFollowUps((f) => [...f, { role: 'user', text: trimmed }, { role: 'assistant', text: answer }]);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    cancel();
    setActiveSection(null);
    setStarted(true);
    speak({ text: answer, lang: language, muted, onEnd: () => setActiveSection(null) });
    setFollowUpInput('');
  }

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">
      <button
        onClick={() => navigate('detail')}
        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-ink-500 transition-colors hover:text-forest-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to opportunity
      </button>

      <header className="card animate-fade-up p-5 sm:p-7">
        <span className="chip bg-forest-50 text-forest-700">Voice explanation</span>
        <h1 className="mt-3 font-display text-2xl font-semibold leading-tight text-forest-950 sm:text-3xl">
          {opportunity.name}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-ink-400">{opportunity.source}</p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {!started && (
            <button onClick={() => speakFrom(0)} className="btn-primary !px-5 !py-2.5 text-sm">
              <Play className="h-4 w-4" />
              {muted ? 'Show explanation (audio off)' : 'Explain aloud'}
            </button>
          )}
          {started && !muted && (
            <>
              {paused ? (
                <button onClick={resume} className="btn-primary !px-5 !py-2.5 text-sm">
                  <Play className="h-4 w-4" />
                  Resume
                </button>
              ) : (
                <button
                  onClick={pause}
                  disabled={!speaking}
                  className="btn-secondary !px-5 !py-2.5 text-sm disabled:opacity-40"
                >
                  <Pause className="h-4 w-4" />
                  Pause
                </button>
              )}
              <button onClick={replayExplanation} className="btn-secondary !px-5 !py-2.5 text-sm">
                <RotateCcw className="h-4 w-4" />
                Replay
              </button>
              <button onClick={stopExplanation} className="btn-secondary !px-5 !py-2.5 text-sm !border-danger/40 !text-danger hover:!bg-red-50">
                <Square className="h-4 w-4" />
                Stop
              </button>
            </>
          )}
          <button
            onClick={() => { setMuted(!muted); if (!muted) { if (timerRef.current) window.clearTimeout(timerRef.current); cancel(); setStarted(false); } }}
            className="btn-secondary !px-5 !py-2.5 text-sm"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            {muted ? 'Audio off' : 'Audio on'}
          </button>
          <span className="chip bg-parchment-100 text-ink-500">
            {LANGUAGES.find((l) => l.value === language)?.native} · prototype data
          </span>
        </div>
      </header>

      <div className="mt-4 space-y-3">
        {sections.map((section) => {
          const isActive = activeSection === section.id;
          return (
            <section
              key={section.id}
              className={`card p-5 transition-all duration-300 sm:p-6 ${
                isActive ? 'border-forest-500 shadow-lift ring-2 ring-forest-200' : ''
              }`}
            >
              <h2 className="flex items-center gap-2 text-base font-bold text-forest-950">
                {isActive && <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-forest-600" />}
                {section.title[language as Language] ?? section.title.en}
              </h2>
              <div className="mt-2 space-y-1.5">
                {(section.sentences[language] ?? section.sentences.en).map((sentence, i) => (
                  <p key={`${section.id}-${i}`} className="text-sm leading-relaxed text-ink-700">
                    {sentence}
                  </p>
                ))}
              </div>
              {section.needsVerification && (
                <p className="mt-3 rounded-xl bg-saffron-50 px-3 py-2 text-xs font-semibold text-saffron-800">
                  Verify on the official website — this detail is sample/unverified data.
                </p>
              )}
            </section>
          );
        })}
      </div>

      {/* Follow-up questions */}
      <section className="card mt-4 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-forest-950">
          <MessageCircleQuestion className="h-5 w-5 text-forest-600" />
          Ask a follow-up question
        </h2>
        {followUps.length > 0 && (
          <div className="thin-scroll mt-4 max-h-52 space-y-2 overflow-y-auto" aria-live="polite">
            {followUps.map((f, i) => (
              <div key={i} className={`flex ${f.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    f.role === 'user' ? 'rounded-br-md bg-forest-700 text-white' : 'rounded-bl-md bg-parchment-100 text-ink-900'
                  }`}
                >
                  {f.text}
                </div>
              </div>
            ))}
          </div>
        )}
        <form
          onSubmit={(e) => { e.preventDefault(); handleFollowUp(followUpInput); }}
          className="mt-4 flex gap-2"
        >
          <input
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            placeholder="e.g. What is the amount? When is the deadline?"
            className="min-w-0 flex-1 rounded-full border border-parchment-300 bg-white px-5 py-2.5 text-sm placeholder:text-ink-400 focus:border-forest-500"
            aria-label="Type a follow-up question"
          />
          <button
            type="submit"
            disabled={!followUpInput.trim()}
            className="rounded-full bg-forest-700 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-forest-800 disabled:opacity-40"
          >
            Ask
          </button>
        </form>
        <p className="mt-2 text-xs text-ink-400">
          Voice follow-ups: tap the microphone on the assistant screen, then ask here by typing — voice Q&amp;A comes with the Gemini phase.
        </p>
      </section>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button onClick={() => navigate('apply')} className="btn-primary flex-1">
          Apply with JANSAATHI
        </button>
        <button onClick={() => navigate('detail')} className="btn-secondary flex-1">
          View full details
        </button>
      </div>
    </div>
  );
}
