import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Mic, MicOff, Pencil,
  RefreshCw, Save, Send, ShieldCheck, Sparkles, VolumeX,
} from 'lucide-react';
import { OPPORTUNITIES } from '../data/opportunities';
import { useApp } from '../AppContext';
import { useSpeechRecognition, friendlyError } from '../hooks/useSpeechRecognition';
import type { RecognitionError } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { getFormSchema, getQuestions, missingFields, validateAnswer } from '../lib/applicationFlow';
import { RECOGNITION_LOCALES } from '../types';

type Phase = 'intro' | 'questions' | 'confirm' | 'done';

export function ApplyScreen() {
  const { selectedOpportunityId, navigate, language, muted, profile, saveApplicationDraft, getApplicationDraft } = useApp();
  const opportunity = OPPORTUNITIES.find((o) => o.id === selectedOpportunityId);

  const savedDraft = useMemo(
    () => (opportunity ? getApplicationDraft(opportunity.id) : null),
    [opportunity, getApplicationDraft]
  );

  const [phase, setPhase] = useState<Phase>('intro');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [conversation, setConversation] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [pendingField, setPendingField] = useState<{ id: string; value: string } | null>(null);
  const [voiceMode, setVoiceMode] = useState(true);
  const [manualInput, setManualInput] = useState('');
  const [questionCount, setQuestionCount] = useState(0);
  const [confirmMode, setConfirmMode] = useState(false);

  const { speak, cancel: cancelSpeech } = useSpeechSynthesis();
  const questions = useMemo(() => (opportunity ? getQuestions(opportunity, language) : []), [opportunity, language]);
  const schema = useMemo(() => (opportunity ? getFormSchema(opportunity) : { fields: [] }), [opportunity]);

  const utteranceRef = useRef(0);
  const stepRef = useRef(step);
  stepRef.current = step;

  const sayThis = (text: string, onDone?: () => void) => {
    const id = ++utteranceRef.current;
    speak({ text, lang: language, muted, onEnd: () => { if (id === utteranceRef.current) onDone?.(); } });
  };

  const handleFinalTranscript = (transcript: string) => {
    if (confirmMode) {
      if (/yes|confirm|sahi|haan|हाँ|ಸರಿ/i.test(transcript)) {
        confirmApplication();
      } else if (/no|edit|wrong|नहीं|ಬೇಡ/i.test(transcript)) {
        goEdit();
      }
      return;
    }
    if (pendingField) {
      confirmPendingAnswer(pendingField.id, transcript);
      return;
    }
    answerCurrentQuestion(transcript);
  };

  const recognition = useSpeechRecognition({
    lang: RECOGNITION_LOCALES[language],
    onFinalResult: handleFinalTranscript,
  });

  useEffect(() => () => cancelSpeech(), [cancelSpeech]);

  if (!opportunity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="font-bold text-forest-950">This opportunity could not be found.</p>
        <button onClick={() => navigate('discover')} className="btn-primary mt-6">Browse opportunities</button>
      </div>
    );
  }

  function startFresh() {
    const seed: Record<string, string> = {};
    if (profile.name) seed.fullName = profile.name;
    if (profile.state) seed.state = profile.state;
    if (profile.education) seed.education = profile.education;
    if (profile.annualIncome) seed.income = profile.annualIncome;
    setAnswers(seed);
    const firstUnanswered = questions.findIndex((q) => !(seed[q.field.id] ?? '').trim());
    const startAt = firstUnanswered === -1 ? questions.length : firstUnanswered;
    setStep(startAt);
    setPhase('questions');
    setQuestionCount(startAt + 1);
    setConversation([]);
    setPendingField(null);
    setConfirmMode(false);
    if (startAt < questions.length) {
      const q = questions[startAt];
      setConversation([{ role: 'assistant', text: q.prompt }]);
      sayThis(q.prompt);
    }
  }

  function resumeDraft() {
    if (!savedDraft || !opportunity) return;
    setAnswers(savedDraft.answers);
    const resumeAt = Math.min(savedDraft.currentStep, questions.length - 1);
    setStep(resumeAt);
    setPhase(savedDraft.status === 'confirmed' ? 'done' : 'questions');
    setQuestionCount(resumeAt + 1);
    const q = questions[resumeAt];
    if (q && savedDraft.status !== 'confirmed') {
      setConversation([{ role: 'assistant', text: `Let's continue where we left off. ${q.prompt}` }]);
      sayThis(`Let's continue where we left off. ${q.prompt}`);
    }
  }

  function answerCurrentQuestion(raw: string) {
    if (step >= questions.length) return;
    const q = questions[step];
    const result = validateAnswer(q.field, raw);
    setConversation((c) => [...c, { role: 'user', text: raw }]);

    if (!result.valid) {
      setConversation((c) => [...c, { role: 'assistant', text: result.error ?? 'Please try again.' }]);
      sayThis(result.error ?? 'Please try again.');
      return;
    }
    const value = result.normalised ?? raw.trim();
    const existing = answers[q.field.id];
    if (existing && existing !== value) {
      setPendingField({ id: q.field.id, value });
      setConfirmMode(true);
      const ask = `You previously said "${existing}". Should I replace it with "${value}"? Say yes or no.`;
      setConversation((c) => [...c, { role: 'assistant', text: ask }]);
      sayThis(ask);
      return;
    }
    setAnswers((a) => ({ ...a, [q.field.id]: value }));
    setConversation((c) => [...c, { role: 'assistant', text: q.echo(value) }]);
    sayThis(q.echo(value), () => advanceToNext());
  }

  function confirmPendingAnswer(fieldId: string, raw: string) {
    if (!pendingField) return;
    if (/yes|correct|sahi|haan|हाँ|ಸರಿ|confirm/i.test(raw)) {
      const q = questions.find((x) => x.field.id === fieldId);
      setAnswers((a) => ({ ...a, [fieldId]: pendingField.value }));
      setConversation((c) => [...c, { role: 'user', text: 'Yes' }, { role: 'assistant', text: 'Updated.' }]);
      sayThis('Updated.', () => advanceToNext());
      setPendingField(null);
      setConfirmMode(false);
    } else {
      setPendingField(null);
      setConfirmMode(false);
      setConversation((c) => [...c, { role: 'user', text: 'No' }, { role: 'assistant', text: 'No problem — let us try again.' }]);
      sayThis('No problem — let us try again.');
    }
  }

  function advanceToNext() {
    const next = stepRef.current + 1;
    if (next >= questions.length) {
      finishQuestions();
      return;
    }
    setStep(next);
    setQuestionCount(next + 1);
    const q = questions[next];
    setConversation((c) => [...c, { role: 'assistant', text: q.prompt }]);
    sayThis(q.prompt);
  }

  function finishQuestions() {
    if (!opportunity) return;
    setPhase('confirm');
    const missing = missingFields(schema, { opportunityId: opportunity.id, answers, currentStep: 0, status: 'in-progress', updatedAt: 0 });
    const reply = missing.length === 0
      ? 'All questions are complete. Let me read everything back for you to confirm.'
      : `Almost done. Some required answers are still missing: ${missing.map((f) => f.label).join(', ')}. You can edit them on this screen.`;
    setConversation((c) => [...c, { role: 'assistant', text: reply }]);
    sayThis(reply);
  }

  function confirmApplication() {
    if (!opportunity) return;
    saveApplicationDraft(opportunity.id, { answers, currentStep: questions.length, status: 'confirmed' });
    setPhase('done');
    const reply = 'Your application draft is saved on this device. Nothing has been submitted to any government portal yet — you must apply on the official website yourself.';
    setConversation((c) => [...c, { role: 'assistant', text: reply }]);
    sayThis(reply);
  }

  function goEdit() {
    setConfirmMode(false);
    setPhase('questions');
    setStep(0);
    setQuestionCount(1);
    const q = questions[0];
    setConversation([{ role: 'assistant', text: `Let us review your answers from the beginning. ${q.prompt}` }]);
    sayThis(`Let us review your answers from the beginning. ${q.prompt}`);
  }

  function submitManual() {
    const value = manualInput.trim();
    if (!value) return;
    setManualInput('');
    if (confirmMode && pendingField) {
      confirmPendingAnswer(pendingField.id, value);
      return;
    }
    if (confirmMode) {
      if (/yes|confirm|sahi|haan/i.test(value)) confirmApplication();
      else goEdit();
      return;
    }
    if (phase === 'questions') answerCurrentQuestion(value);
  }

  const currentQ = questions[Math.min(step, questions.length - 1)];
  const progressPct = Math.round(((phase === 'done' ? questions.length : step) / questions.length) * 100);
  const micActive = recognition.listening;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">
      <button
        onClick={() => { cancelSpeech(); recognition.stop(); navigate('detail'); }}
        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-ink-500 transition-colors hover:text-forest-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to opportunity
      </button>

      <header className="card animate-fade-up p-5 sm:p-7">
        <span className="chip bg-forest-50 text-forest-700">Guided application</span>
        <h1 className="mt-3 font-display text-2xl font-semibold leading-tight text-forest-950 sm:text-3xl">
          {opportunity.name}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-ink-400">
          JANSAATHI asks one question at a time — answer by voice or typing. Nothing is submitted anywhere.
        </p>
        {savedDraft && savedDraft.status !== 'confirmed' && phase === 'intro' && (
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <button onClick={resumeDraft} className="btn-primary !px-5 !py-2.5 text-sm">
              <RefreshCw className="h-4 w-4" />
              Resume saved draft ({Object.keys(savedDraft.answers).length} of {questions.length} answered)
            </button>
            <button onClick={startFresh} className="btn-secondary !px-5 !py-2.5 text-sm">
              Start over
            </button>
          </div>
        )}
      </header>

      {phase === 'intro' && (
        <div className="card mt-4 p-6 text-center sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
            <Sparkles className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-forest-950">Ready to begin?</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-500">
            JANSAATHI will ask {questions.length} short questions about you and fill the form automatically.
            You can switch between voice and typing at any time, and your progress is saved on this device.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <button onClick={startFresh} className="btn-primary">
              <Mic className="h-5 w-5" />
              Start guided application
            </button>
          </div>
        </div>
      )}

      {phase === 'questions' && (
        <>
          {/* Progress */}
          <div className="card mt-4 p-4">
            <div className="flex items-center justify-between text-sm">
              <p className="font-bold text-forest-950">Question {Math.min(step + 1, questions.length)} of {questions.length}</p>
              <span className="text-ink-400">{Math.round(progressPct)}% complete</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-parchment-100">
              <div className="h-full rounded-full bg-forest-600 transition-all duration-500" style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          {/* Current field form */}
          <div className="card mt-3 p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-400">
              {currentQ.field.label}{currentQ.field.required && ' *'}
            </p>
            <input
              value={answers[currentQ.field.id] ?? manualInput}
              onChange={(e) => {
                if (answers[currentQ.field.id]) {
                  setAnswers((a) => ({ ...a, [currentQ.field.id]: e.target.value }));
                } else {
                  setManualInput(e.target.value);
                }
              }}
              placeholder={currentQ.field.placeholder ?? `Your ${currentQ.field.label.toLowerCase()}`}
              className="mt-2 w-full rounded-2xl border border-parchment-300 bg-white px-4 py-3 text-sm focus:border-forest-500"
              aria-label={currentQ.field.label}
            />
            {currentQ.hint && <p className="mt-1.5 text-xs text-ink-400">{currentQ.hint}</p>}
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => { if (step > 0) { setStep(step - 1); setQuestionCount(step); } }}
                disabled={step === 0}
                className="btn-secondary !px-4 !py-2 text-sm disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                onClick={() => { const v = manualInput.trim() || answers[currentQ.field.id]; if (v) { setManualInput(''); answerCurrentQuestion(v); } }}
                disabled={!(manualInput.trim() || answers[currentQ.field.id])}
                className="btn-primary !px-5 !py-2 text-sm"
              >
                <Check className="h-4 w-4" />
                Use this answer
              </button>
              {!currentQ.field.required && (
                <button
                  onClick={() => { advanceToNext(); }}
                  className="btn-secondary !px-4 !py-2 text-sm"
                >
                  Skip
                </button>
              )}
            </div>
          </div>

          {/* Voice controls */}
          <div className="card mt-3 p-4 text-center">
            {recognition.error && <p className="mb-2 rounded-xl bg-saffron-50 px-3 py-2 text-xs font-semibold text-saffron-800">{friendlyError(recognition.error.code).message}</p>}
            <button
              onClick={() => (micActive ? recognition.stop() : recognition.start())}
              disabled={!recognition.supported || !voiceMode}
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white shadow-deep transition-all ${
                micActive ? 'scale-110 bg-forest-600' : 'bg-forest-700 hover:scale-105'
              } disabled:opacity-40`}
              aria-label={micActive ? 'Stop listening' : 'Start listening'}
            >
              {micActive ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </button>
            <p className="mt-2 text-sm font-medium text-ink-500">
              {micActive ? 'Listening… answer aloud' : 'Tap to answer by voice'}
            </p>
            {recognition.interim && <p className="mt-1 text-xs italic text-ink-400">“{recognition.interim}”</p>}
          </div>

          {/* Conversation transcript */}
          <div className="card mt-3 p-5">
            <div className="thin-scroll max-h-56 space-y-2 overflow-y-auto" aria-live="polite">
              {conversation.map((c, i) => (
                <div key={i} className={`flex ${c.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                    c.role === 'user' ? 'rounded-br-md bg-forest-700 text-white' : 'rounded-bl-md bg-parchment-100 text-ink-900'
                  }`}>
                    {c.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {phase === 'confirm' && (
        <div className="card mt-4 p-5 sm:p-7">
          <h2 className="flex items-center gap-2 text-xl font-bold text-forest-950">
            <ShieldCheck className="h-6 w-6 text-forest-600" />
            Review your application
          </h2>
          {(() => {
            const missing = missingFields(schema, { opportunityId: opportunity.id, answers, currentStep: 0, status: 'in-progress', updatedAt: 0 });
            if (missing.length > 0) {
              return (
                <div className="mt-4 rounded-2xl border border-saffron-300 bg-saffron-50 p-4">
                  <p className="text-sm font-bold text-saffron-900">Missing required information:</p>
                  <ul className="mt-1 list-inside list-disc text-sm text-saffron-800">
                    {missing.map((f) => <li key={f.id}>{f.label}</li>)}
                  </ul>
                </div>
              );
            }
            return null;
          })()}
          <dl className="mt-4 divide-y divide-parchment-200">
            {schema.fields.map((f) => {
              const value = answers[f.id] ?? '';
              return (
                <div key={f.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <dt className="text-xs font-bold uppercase tracking-wide text-ink-400">{f.label}{f.required && ' *'}</dt>
                    <dd className={`truncate text-sm font-medium ${value ? 'text-ink-900' : 'text-danger'}`}>
                      {value || 'Not provided'}
                    </dd>
                  </div>
                  <button
                    onClick={() => { setPhase('questions'); setStep(questions.findIndex((q) => q.field.id === f.id)); setQuestionCount(step); }}
                    className="flex shrink-0 items-center gap-1 rounded-full border border-parchment-300 px-3 py-1.5 text-xs font-bold text-ink-500 hover:border-forest-400 hover:text-forest-800"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                </div>
              );
            })}
          </dl>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button onClick={confirmApplication} disabled={missingFields(schema, { opportunityId: opportunity.id, answers, currentStep: 0, status: 'in-progress', updatedAt: 0 }).length > 0} className="btn-primary flex-1">
              <CheckCircle2 className="h-5 w-5" />
              I confirm — save my draft
            </button>
            <button onClick={goEdit} className="btn-secondary flex-1">
              <Pencil className="h-4 w-4" />
              Review answers again
            </button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="card mt-4 p-6 text-center sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-100 text-mint-700">
            <Save className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-forest-950">Application draft saved</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-500">
            Your answers are stored on this device as a draft. Nothing has been submitted to any government
            portal — you must submit the application yourself on the official website.
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            <a href={opportunity.website} target="_blank" rel="noreferrer noopener" className="btn-primary">
              Open official website
            </a>
            <button onClick={() => navigate('checklist')} className="btn-secondary">
              View my checklist
            </button>
          </div>
        </div>
      )}

      {/* Manual text fallback pinned to bottom */}
      {(phase === 'questions' || confirmMode) && (
        <form
          onSubmit={(e) => { e.preventDefault(); submitManual(); }}
          className="mt-3 flex items-center gap-2"
        >
          <input
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder={confirmMode ? 'Type yes to confirm, or no to re-answer…' : 'Or type your answer here…'}
            className="min-w-0 flex-1 rounded-full border border-parchment-300 bg-white px-5 py-3 text-sm placeholder:text-ink-400 focus:border-forest-500"
            aria-label="Type your answer"
          />
          <button
            type="submit"
            disabled={!manualInput.trim()}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-700 text-white shadow-sm transition-all hover:bg-forest-800 disabled:opacity-40"
            aria-label="Send answer"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      )}
    </div>
  );
}
