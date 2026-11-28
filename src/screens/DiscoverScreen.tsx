import { useMemo, useState } from 'react';
import {
  Search, Banknote, CalendarDays, FileText, ArrowRight, SlidersHorizontal,
  GraduationCap, Briefcase, Landmark, Award, BadgeCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { OPPORTUNITIES } from '../data/opportunities';
import { useApp } from '../AppContext';
import type { Opportunity } from '../types';

const CATEGORY_ICONS: Record<Opportunity['category'], LucideIcon> = {
  Scholarship: GraduationCap,
  'Government job': Briefcase,
  Scheme: Landmark,
  Fellowship: Award,
};

const CATEGORIES: (Opportunity['category'] | 'All')[] = ['All', 'Scholarship', 'Government job', 'Scheme', 'Fellowship'];
const SORTS = [
  { value: 'match', label: 'Best match' },
  { value: 'deadline', label: 'Closing soonest' },
  { value: 'amount', label: 'Highest support' },
] as const;

function matchLabel(score: number) {
  if (score >= 80) return { text: 'Great match', className: 'bg-mint-100 text-mint-700' };
  if (score >= 60) return { text: 'Good match', className: 'bg-saffron-50 text-saffron-700' };
  return { text: 'Worth exploring', className: 'bg-parchment-100 text-ink-500' };
}

function daysUntil(iso: string) {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
}

export function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const { openOpportunity } = useApp();
  const Icon = CATEGORY_ICONS[opportunity.category];
  const match = matchLabel(opportunity.matchScore);
  const days = daysUntil(opportunity.deadlineISO);

  return (
    <article className="card group flex flex-col p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
            <Icon className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-400">{opportunity.category}</span>
            <h3 className="text-base font-bold leading-snug text-forest-950 sm:text-lg">{opportunity.name}</h3>
          </div>
        </div>
        <span className={`chip shrink-0 ${match.className}`}>
          <BadgeCheck className="h-3.5 w-3.5" />
          {match.text}
        </span>
      </div>

      <p className="mt-2.5 text-sm font-medium text-ink-400">{opportunity.source}</p>
      <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ink-700">{opportunity.summary}</p>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-parchment-50 p-3">
          <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-400">
            <Banknote className="h-3.5 w-3.5" /> Support
          </dt>
          <dd className="mt-1 font-bold text-forest-800">{opportunity.amount}</dd>
        </div>
        <div className="rounded-2xl bg-parchment-50 p-3">
          <dt className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-400">
            <CalendarDays className="h-3.5 w-3.5" /> Deadline
          </dt>
          <dd className="mt-1 font-bold text-ink-900">
            {opportunity.deadline}
            {days > 0 && opportunity.deadlineISO !== '2027-12-31' && (
              <span className="ml-1.5 font-semibold text-saffron-600">· {days} days left</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-500">
          <FileText className="h-3.5 w-3.5 text-forest-600" />
          {opportunity.requiredDocuments.length} documents needed
        </span>
        <div className="flex-1" />
        <button
          onClick={() => openOpportunity(opportunity.id)}
          className="inline-flex items-center gap-1.5 rounded-full bg-forest-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-forest-800 active:scale-95"
        >
          View details
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}

export function DiscoverScreen() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [sort, setSort] = useState<(typeof SORTS)[number]['value']>('match');
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    let list = [...OPPORTUNITIES];
    if (category !== 'All') list = list.filter((o) => o.category === category);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((o) =>
        [o.name, o.source, o.summary, o.eligibility].join(' ').toLowerCase().includes(q)
      );
    }
    if (sort === 'match') list.sort((a, b) => b.matchScore - a.matchScore);
    if (sort === 'deadline') list.sort((a, b) => new Date(a.deadlineISO).getTime() - new Date(b.deadlineISO).getTime());
    if (sort === 'amount') list.sort((a, b) => b.matchScore - a.matchScore); // placeholder ordering by prominence
    return list;
  }, [category, sort, query]);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 sm:px-6 md:pb-16">
      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-semibold text-forest-950">Discover opportunities</h1>
        <p className="mt-2 max-w-2xl text-ink-500">
          Every scholarship, scheme and opening below is shown as <strong>prototype data</strong> for
          this build — amounts and deadlines are samples.
        </p>
      </div>

      {/* Search + filter row */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search schemes, jobs, scholarships…"
            className="w-full rounded-full border border-parchment-300 bg-white py-3 pl-11 pr-4 text-sm shadow-sm placeholder:text-ink-400 focus:border-forest-500"
            aria-label="Search opportunities"
          />
        </div>
        <button
          onClick={() => setShowFilters((v) => !v)}
          className={`btn-secondary !px-5 !py-3 text-sm ${showFilters ? 'border-forest-400 bg-forest-50' : ''}`}
          aria-expanded={showFilters}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters &amp; sorting
        </button>
      </div>

      {showFilters && (
        <div className="card mt-3 space-y-4 p-4 animate-fade-up sm:p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Type of opportunity</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    category === c ? 'bg-forest-700 text-white' : 'border border-parchment-300 bg-white text-ink-700 hover:border-forest-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-400">Sort by</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SORTS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSort(s.value)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                    sort === s.value ? 'bg-forest-700 text-white' : 'border border-parchment-300 bg-white text-ink-700 hover:border-forest-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="mt-5 text-sm font-semibold text-ink-400" role="status">
        {results.length} opportunity{results.length === 1 ? '' : 'ies'} found
      </p>

      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        {results.map((o) => <OpportunityCard key={o.id} opportunity={o} />)}
      </div>

      {results.length === 0 && (
        <div className="card mt-6 p-10 text-center">
          <Search className="mx-auto h-8 w-8 text-ink-400" />
          <p className="mt-3 font-bold text-forest-950">No matches for that search</p>
          <p className="mt-1 text-sm text-ink-500">Try a different word, or ask JANSAATHI by voice instead.</p>
        </div>
      )}
    </div>
  );
}
