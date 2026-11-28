import {
  ArrowLeft, ExternalLink, CalendarDays, Banknote, FileText, ListChecks,
  Footprints, BadgeCheck, Landmark, CheckCircle2, Circle,
} from 'lucide-react';
import { OPPORTUNITIES } from '../data/opportunities';
import { useApp } from '../AppContext';

export function DetailScreen() {
  const { selectedOpportunityId, navigate, isDocumentChecked } = useApp();
  const opportunity = OPPORTUNITIES.find((o) => o.id === selectedOpportunityId);

  if (!opportunity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="font-bold text-forest-950">This opportunity could not be found.</p>
        <button onClick={() => navigate('discover')} className="btn-primary mt-6">Browse opportunities</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">
      <button
        onClick={() => navigate('discover')}
        className="mb-4 inline-flex items-center gap-2 text-sm font-bold text-ink-500 transition-colors hover:text-forest-800"
      >
        <ArrowLeft className="h-4 w-4" />
        All opportunities
      </button>

      <header className="card animate-fade-up overflow-hidden">
        <div className="bg-forest-800 p-6 text-white sm:p-8">
          <span className="chip bg-white/10 text-mint-100">
            <Landmark className="h-3.5 w-3.5" />
            {opportunity.category}
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold leading-tight sm:text-3xl">{opportunity.name}</h1>
          <p className="mt-2 text-sm font-medium text-mint-200">{opportunity.source}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-mint-200">
                <Banknote className="h-3.5 w-3.5" /> Financial assistance
              </p>
              <p className="mt-1 text-lg font-bold">{opportunity.amount}</p>
              <p className="mt-1 text-xs leading-relaxed text-mint-100/80">{opportunity.amountNote}</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-mint-200">
                <CalendarDays className="h-3.5 w-3.5" /> Deadline
              </p>
              <p className="mt-1 text-lg font-bold">{opportunity.deadline}</p>
              <p className="mt-1 text-xs text-mint-100/80">Prototype date — confirm on the official site.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-parchment-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <p className="flex items-center gap-1.5 text-sm text-ink-500">
            <BadgeCheck className="h-4 w-4 text-forest-600" />
            {opportunity.matchScore}% profile match · prototype data
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => navigate('checklist')}
              className="btn-primary !px-5 !py-2.5 text-sm"
            >
              <ListChecks className="h-4 w-4" />
              Add to my checklist
            </button>
            <a
              href={opportunity.website}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-secondary !px-5 !py-2.5 text-sm"
            >
              <ExternalLink className="h-4 w-4" />
              Official website
            </a>
          </div>
        </div>
      </header>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-950">
            <BadgeCheck className="h-5 w-5 text-forest-600" />
            Who can apply
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">{opportunity.eligibility}</p>
          <ul className="mt-4 space-y-2.5">
            {opportunity.eligibilityCriteria.map((c) => (
              <li key={c} className="flex gap-2.5 text-sm leading-relaxed text-ink-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" />
                {c}
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-950">
            <Banknote className="h-5 w-5 text-forest-600" />
            What you receive
          </h2>
          <ul className="mt-4 space-y-2.5">
            {opportunity.benefits.map((b) => (
              <li key={b} className="flex gap-2.5 text-sm leading-relaxed text-ink-700">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-saffron-400" />
                {b}
              </li>
            ))}
          </ul>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-950">
            <FileText className="h-5 w-5 text-forest-600" />
            Documents you need
          </h2>
          <ul className="mt-4 space-y-2.5">
            {opportunity.requiredDocuments.map((d) => {
              const checked = isDocumentChecked(opportunity.id, d);
              return (
                <li key={d} className="flex items-center gap-2.5 text-sm font-medium text-ink-700">
                  {checked ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" /> : <Circle className="h-4 w-4 shrink-0 text-parchment-300" />}
                  {d}
                  {d === 'Aadhaar card' && <span className="chip bg-parchment-100 text-[10px] text-ink-400">only where officially required</span>}
                </li>
              );
            })}
          </ul>
          <button onClick={() => navigate('checklist')} className="mt-4 text-sm font-bold text-forest-700 underline decoration-forest-300 decoration-2 underline-offset-4 hover:text-forest-900">
            Manage these in my checklist →
          </button>
        </section>

        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-950">
            <Footprints className="h-5 w-5 text-forest-600" />
            How to apply, step by step
          </h2>
          <ol className="mt-4 space-y-3">
            {opportunity.steps.map((s, i) => (
              <li key={s} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-forest-100 text-sm font-bold text-forest-800">
                  {i + 1}
                </span>
                <p className="pt-1 text-sm leading-relaxed text-ink-700">{s}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <p className="mt-6 rounded-2xl bg-saffron-50 p-4 text-center text-xs leading-relaxed text-saffron-800">
        This page is part of a hackathon prototype. All details, amounts, deadlines and links are sample
        data — always confirm on the official government website before applying.
      </p>
    </div>
  );
}
