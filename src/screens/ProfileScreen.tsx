import { User, GraduationCap, MapPin, Languages, HandCoins, Users, Info } from 'lucide-react';
import { useApp } from '../AppContext';
import {
  CATEGORIES, EDUCATION_LEVELS, INCOME_RANGES, LANGUAGES, STATES,
} from '../types';
import type { Language } from '../types';

function Field({ label, icon: Icon, children, hint }: {
  label: string;
  icon: typeof User;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label className="flex items-center gap-2 text-sm font-bold text-forest-950">
        <Icon className="h-4 w-4 text-forest-600" />
        {label}
      </label>
      <div className="mt-2">{children}</div>
      {hint && <p className="mt-1.5 text-xs text-ink-400">{hint}</p>}
    </div>
  );
}

const selectClass =
  'w-full appearance-none rounded-2xl border border-parchment-300 bg-white px-4 py-3 text-sm font-medium text-ink-900 shadow-sm focus:border-forest-500';

export function ProfileScreen() {
  const { profile, updateProfile, navigate } = useApp();

  return (
    <div className="mx-auto max-w-2xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-semibold text-forest-950">My profile</h1>
        <p className="mt-2 text-ink-500">
          Just a few basics so JANSAATHI can find what fits you. Nothing sensitive, nothing shared.
        </p>
      </div>

      <div className="card mt-6 space-y-6 p-5 sm:p-7">
        <Field label="Your name (optional)" icon={User} hint="Only used to greet you warmly.">
          <input
            value={profile.name}
            onChange={(e) => updateProfile({ name: e.target.value })}
            placeholder="e.g. Ananya"
            className={selectClass}
          />
        </Field>

        <Field label="Education" icon={GraduationCap}>
          <select value={profile.education} onChange={(e) => updateProfile({ education: e.target.value })} className={selectClass}>
            <option value="">Select your level…</option>
            {EDUCATION_LEVELS.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </Field>

        <Field label="State" icon={MapPin} hint="Many scholarships are state-specific.">
          <select value={profile.state} onChange={(e) => updateProfile({ state: e.target.value })} className={selectClass}>
            <option value="">Select your state…</option>
            {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>

        <Field label="Preferred language" icon={Languages}>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {LANGUAGES.map((l) => (
              <button
                key={l.value}
                onClick={() => updateProfile({ language: l.value as Language })}
                className={`rounded-2xl border px-3 py-2.5 text-sm font-semibold transition-all ${
                  profile.language === l.value
                    ? 'border-forest-600 bg-forest-50 text-forest-800 shadow-sm'
                    : 'border-parchment-300 bg-white text-ink-700 hover:border-forest-300'
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>
        </Field>

        <Field
          label="Annual family income (approx.)"
          icon={HandCoins}
          hint="Used only to check income-based eligibility. Stays on this device."
        >
          <select value={profile.annualIncome} onChange={(e) => updateProfile({ annualIncome: e.target.value })} className={selectClass}>
            <option value="">Select a range…</option>
            {INCOME_RANGES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </Field>

        <Field label="Category" icon={Users} hint="Some schemes reserve seats by category.">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => updateProfile({ category: c })}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  profile.category === c
                    ? 'bg-forest-700 text-white'
                    : 'border border-parchment-300 bg-white text-ink-700 hover:border-forest-300'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </Field>

        <div className="flex items-start gap-3 rounded-2xl bg-forest-50 p-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" />
          <p className="text-xs leading-relaxed text-ink-500">
            JANSAATHI never asks for Aadhaar numbers, bank passwords or OTPs. Everything you enter stays
            on your device in this prototype.
          </p>
        </div>

        <button onClick={() => navigate('assistant')} className="btn-primary w-full">
          Save and talk to JANSAATHI
        </button>
      </div>
    </div>
  );
}
