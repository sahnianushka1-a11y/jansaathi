import { Mic, Languages, Footprints, HandCoins } from 'lucide-react';
import { useApp } from '../AppContext';

const TRUST_INDICATORS = [
  { icon: Languages, title: 'Your language, your voice.', text: 'Ask in English, Hindi, Kannada or Hinglish — the way you speak at home.' },
  { icon: Footprints, title: 'Simple step-by-step guidance.', text: 'Every scheme is broken into small, clear steps anyone can follow.' },
  { icon: HandCoins, title: 'Free for every citizen.', text: 'No fees, no sign-ups to find opportunities. Built for public good.' },
];

const EXAMPLE_QUESTIONS = [
  'I just completed Class 12. What schemes can help me study further?',
  'My family earns ₹1.5 lakh a year. Is there any scholarship for me?',
  'I want a government job after my PUC. Where do I start?',
  'How do I apply for a housing scheme for my parents?',
];

function MicOrb() {
  return (
    <div className="relative mx-auto flex h-52 w-52 items-center justify-center sm:h-60 sm:w-60">
      <span className="absolute h-full w-full rounded-full bg-mint-200/70 animate-pulse-ring" />
      <span className="absolute h-full w-full rounded-full bg-mint-200/70 animate-pulse-ring [animation-delay:0.7s]" />
      <span className="absolute h-full w-full rounded-full bg-mint-200/70 animate-pulse-ring [animation-delay:1.4s]" />
      <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-forest-700 shadow-deep animate-breathe sm:h-36 sm:w-36">
        <Mic className="h-12 w-12 text-white" strokeWidth={1.8} />
      </div>
      <span className="absolute -bottom-2 -right-1 flex h-10 w-10 rotate-6 items-center justify-center rounded-full bg-saffron-400 px-2 text-center text-[9px] font-extrabold leading-tight text-forest-950 shadow-lift">
        FREE
      </span>
    </div>
  );
}

export function LandingScreen() {
  const { navigate, askAssistant } = useApp();
  return (
    <div className="animate-fade-in">
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 right-[-10%] h-96 w-96 rounded-full bg-mint-100 blur-3xl" />
        <div className="pointer-events-none absolute top-40 left-[-12%] h-80 w-80 rounded-full bg-saffron-50 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12 lg:pb-24">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-forest-200 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-forest-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-saffron-500" />
              Prototype · Your voice-first civic navigator
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.15] text-forest-950 sm:text-5xl lg:text-[3.4rem]">
              Your opportunities are out there.{' '}
              <span className="text-forest-600">Let&apos;s find them.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink-500 lg:mx-0">
              Scholarships, government schemes and important opportunities — explained in your
              language, through your voice.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button onClick={() => navigate('assistant')} className="btn-primary w-full sm:w-auto">
                <Mic className="h-5 w-5" />
                Talk to JANSAATHI
              </button>
              <button onClick={() => navigate('discover')} className="btn-secondary w-full sm:w-auto">
                Explore opportunities
              </button>
            </div>
            <p className="mt-5 text-sm text-ink-400">
              No account needed. Nothing to pay. Just speak.
            </p>
          </div>
          <div className="mt-12 lg:mt-0">
            <MicOrb />
            <div className="mx-auto mt-8 max-w-md">
              <div className="card p-5">
                <p className="text-center text-xs font-bold uppercase tracking-wider text-ink-400">
                  People are asking things like
                </p>
                <ul className="mt-3 space-y-2">
                  {EXAMPLE_QUESTIONS.map((q) => (
                    <li key={q}>
                      <button
                        onClick={() => askAssistant(q)}
                        className="w-full rounded-2xl border border-parchment-200 bg-parchment-50 px-4 py-3 text-left text-sm font-medium text-ink-700 transition-all duration-200 hover:border-forest-300 hover:bg-forest-50 hover:text-forest-900"
                      >
                        “{q}”
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {TRUST_INDICATORS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6 transition-shadow duration-300 hover:shadow-lift">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <h3 className="mt-4 text-base font-bold text-forest-950">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{text}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 text-center text-xs text-ink-400">
          JANSAATHI is a hackathon prototype. Scheme details shown are sample data for demonstration only.
        </p>
      </section>
    </div>
  );
}
