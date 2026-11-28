import { useState } from 'react';
import {
  ListChecks, CheckCircle2, Circle, ChevronDown, ChevronRight,
  PartyPopper, CloudUpload,
} from 'lucide-react';
import { OPPORTUNITIES } from '../data/opportunities';
import { useApp } from '../AppContext';
import type { Opportunity } from '../types';

function ChecklistRow({ opportunity }: { opportunity: Opportunity }) {
  const { isDocumentChecked, toggleDocument, checklistProgress, openOpportunity } = useApp();
  const [open, setOpen] = useState(true);
  const docs = opportunity.requiredDocuments;
  const { done, total } = checklistProgress(opportunity.id, docs);
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const complete = done === total;

  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 p-4 text-left sm:p-5"
        aria-expanded={open}
      >
        {open ? <ChevronDown className="h-5 w-5 shrink-0 text-ink-400" /> : <ChevronRight className="h-5 w-5 shrink-0 text-ink-400" />}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-forest-950 sm:text-base">{opportunity.name}</p>
          <p className="mt-0.5 text-xs font-medium text-ink-400">{opportunity.source}</p>
        </div>
        <div className="w-24 shrink-0 text-right">
          <p className={`text-xs font-bold ${complete ? 'text-success' : 'text-ink-500'}`}>
            {done} of {total}
          </p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-parchment-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${complete ? 'bg-success' : 'bg-forest-500'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </button>

      {open && (
        <div className="animate-fade-in border-t border-parchment-200 bg-parchment-50/60 p-4 sm:p-5">
          <ul className="space-y-1">
            {docs.map((doc) => {
              const checked = isDocumentChecked(opportunity.id, doc);
              return (
                <li key={doc}>
                  <label className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-white">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDocument(opportunity.id, doc)}
                      className="peer sr-only"
                    />
                    {checked ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-parchment-300" />
                    )}
                    <span className={`flex-1 text-sm font-medium transition-colors ${checked ? 'text-ink-400 line-through' : 'text-ink-900'}`}>
                      {doc}
                    </span>
                    {doc === 'Aadhaar card' && (
                      <span className="chip hidden bg-parchment-100 text-[10px] text-ink-400 sm:inline-flex">
                        only where officially required
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
          <button
            onClick={() => openOpportunity(opportunity.id)}
            className="mt-3 px-3 text-xs font-bold text-forest-700 underline decoration-forest-300 decoration-2 underline-offset-4 hover:text-forest-900"
          >
            View scheme details →
          </button>
        </div>
      )}
    </div>
  );
}

export function ChecklistScreen() {
  const { checklist, navigate } = useApp();
  const [showDone, setShowDone] = useState(true);

  const entries = OPPORTUNITIES.filter((o) => (checklist[o.id] ?? []).length > 0);
  const active = entries.filter((o) => {
    const checked = checklist[o.id] ?? [];
    return !o.requiredDocuments.every((d) => checked.includes(d));
  });
  const finished = entries.filter((o) => o.requiredDocuments.every((d) => (checklist[o.id] ?? []).includes(d)));

  return (
    <div className="mx-auto max-w-3xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-semibold text-forest-950">My checklist</h1>
        <p className="mt-2 text-ink-500">
          Tick off each document as you collect it. Your progress is saved on this device automatically.
        </p>
      </div>

      {entries.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
            <ListChecks className="h-7 w-7" />
          </span>
          <p className="mt-4 text-lg font-bold text-forest-950">Your checklist is empty</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink-500">
            Open any opportunity and choose “Add to my checklist” — its documents will appear here.
          </p>
          <button onClick={() => navigate('discover')} className="btn-primary mt-6">Discover opportunities</button>
        </div>
      ) : (
        <>
          {finished.length > 0 && (
            <div className="mt-6 flex items-center gap-3 rounded-3xl border border-mint-200 bg-mint-50 p-4 animate-fade-up">
              <PartyPopper className="h-6 w-6 shrink-0 text-mint-600" />
              <p className="text-sm font-semibold text-forest-900">
                {finished.length === 1 ? '1 opportunity' : `${finished.length} opportunities`} ready —
                you have every document needed.
              </p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-400">
              In progress ({active.length})
            </h2>
            <button
              onClick={() => navigate('discover')}
              className="text-sm font-bold text-forest-700 hover:text-forest-900"
            >
              + Add another scheme
            </button>
          </div>
          <div className="mt-3 space-y-3">
            {active.map((o) => <ChecklistRow key={o.id} opportunity={o} />)}
            {active.length === 0 && (
              <p className="card p-6 text-center text-sm text-ink-500">Nothing pending right now. Well done!</p>
            )}
          </div>

          {finished.length > 0 && (
            <>
              <button
                onClick={() => setShowDone((v) => !v)}
                className="mt-8 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ink-400"
              >
                {showDone ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                Completed ({finished.length})
              </button>
              {showDone && (
                <div className="mt-3 space-y-3 opacity-80">
                  {finished.map((o) => <ChecklistRow key={o.id} opportunity={o} />)}
                </div>
              )}
            </>
          )}
        </>
      )}

      <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-ink-400">
        <CloudUpload className="h-4 w-4" />
        Saved locally on this device. Cloud sync comes with accounts in a later phase.
      </p>
    </div>
  );
}
