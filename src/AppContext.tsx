import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type {
  ApplicationDraft, ChecklistState, Language, Profile, Screen, ShortlistEntry,
} from './types';
import { REMINDER_COOLDOWN_MS, REMINDER_WINDOW_DAYS } from './types';

const STORAGE_KEY = 'jansaathi:v1';

interface PersistedState {
  checklist: ChecklistState;
  profile: Profile;
  language: Language;
  muted: boolean;
  lastScreen: Screen;
  shortlist: ShortlistEntry[];
  applications: Record<string, ApplicationDraft>;
  reminderLog: Record<string, { lastRemindedAt: number | null; dismissedUntil: number | null }>;
}

const DEFAULT_PROFILE: Profile = {
  name: '',
  education: '',
  state: '',
  language: 'en',
  annualIncome: '',
  category: 'Prefer not to say',
};

const DEFAULTS: PersistedState = {
  checklist: {},
  profile: DEFAULT_PROFILE,
  language: 'en',
  muted: false,
  lastScreen: 'home',
  shortlist: [],
  applications: {},
  reminderLog: {},
};

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      checklist: parsed.checklist ?? DEFAULTS.checklist,
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
      language: parsed.language ?? DEFAULTS.language,
      muted: parsed.muted ?? DEFAULTS.muted,
      lastScreen: parsed.lastScreen ?? DEFAULTS.lastScreen,
      shortlist: parsed.shortlist ?? DEFAULTS.shortlist,
      applications: parsed.applications ?? DEFAULTS.applications,
      reminderLog: parsed.reminderLog ?? DEFAULTS.reminderLog,
    };
  } catch {
    return DEFAULTS;
  }
}

export interface AppContextValue {
  screen: Screen;
  selectedOpportunityId: string | null;
  pendingAssistantQuery: string | null;
  checklist: ChecklistState;
  profile: Profile;
  language: Language;
  muted: boolean;
  shortlist: ShortlistEntry[];
  applications: Record<string, ApplicationDraft>;
  navigate: (screen: Screen) => void;
  openOpportunity: (id: string) => void;
  askAssistant: (query: string) => void;
  explainWithAssistant: (id: string) => void;
  applyWithAssistant: (id: string) => void;
  consumePendingQuery: () => void;
  setLanguage: (lang: Language) => void;
  setMuted: (muted: boolean) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  toggleDocument: (opportunityId: string, documentName: string) => void;
  isDocumentChecked: (opportunityId: string, documentName: string) => boolean;
  checklistProgress: (opportunityId: string, masterList: string[]) => { done: number; total: number };
  isShortlisted: (opportunityId: string) => boolean;
  addToShortlist: (opportunityId: string) => void;
  removeFromShortlist: (opportunityId: string) => void;
  saveApplicationDraft: (opportunityId: string, draft: Omit<ApplicationDraft, 'opportunityId' | 'updatedAt'>) => void;
  getApplicationDraft: (opportunityId: string) => ApplicationDraft | null;
  markReminderSpoken: (opportunityId: string) => void;
  snoozeReminder: (opportunityId: string) => void;
  shouldRemind: (opportunityId: string, deadlineISO: string) => boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(loadState);
  const [screen, setScreen] = useState<Screen>(state.lastScreen);
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null);
  const [pendingAssistantQuery, setPendingAssistantQuery] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastScreen: screen }));
    } catch {
      // storage unavailable (private mode) — app still works without persistence
    }
  }, [state, screen]);

  const navigate = useCallback((next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openOpportunity = useCallback((id: string) => {
    setSelectedOpportunityId(id);
    setScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const askAssistant = useCallback((query: string) => {
    setPendingAssistantQuery(query);
    setScreen('assistant');
    window.scrollTo({ top: 0 });
  }, []);

  const explainWithAssistant = useCallback((id: string) => {
    setSelectedOpportunityId(id);
    setScreen('explain');
    window.scrollTo({ top: 0 });
  }, []);

  const applyWithAssistant = useCallback((id: string) => {
    setSelectedOpportunityId(id);
    setScreen('apply');
    window.scrollTo({ top: 0 });
  }, []);

  const consumePendingQuery = useCallback(() => setPendingAssistantQuery(null), []);

  const setLanguage = useCallback((lang: Language) => {
    setState((s) => ({ ...s, language: lang, profile: { ...s.profile, language: lang } }));
  }, []);

  const setMuted = useCallback((muted: boolean) => setState((s) => ({ ...s, muted })), []);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setState((s) => ({ ...s, profile: { ...s.profile, ...patch } }));
  }, []);

  const toggleDocument = useCallback(
    (opportunityId: string, documentName: string) => {
      setState((s) => {
        const current = s.checklist[opportunityId] ?? [];
        const next = current.includes(documentName)
          ? current.filter((d) => d !== documentName)
          : [...current, documentName];
        return { ...s, checklist: { ...s.checklist, [opportunityId]: next } };
      });
    },
    []
  );

  const isDocumentChecked = useCallback(
    (opportunityId: string, documentName: string) =>
      (state.checklist[opportunityId] ?? []).includes(documentName),
    [state.checklist]
  );

  const checklistProgress = useCallback(
    (opportunityId: string, masterList: string[]) => {
      const done = masterList.filter((d) => (state.checklist[opportunityId] ?? []).includes(d)).length;
      return { done, total: masterList.length };
    },
    [state.checklist]
  );

  const isShortlisted = useCallback(
    (opportunityId: string) => state.shortlist.some((e) => e.opportunityId === opportunityId),
    [state.shortlist]
  );

  const addToShortlist = useCallback((opportunityId: string) => {
    setState((s) => {
      if (s.shortlist.some((e) => e.opportunityId === opportunityId)) return s; // no duplicates
      return { ...s, shortlist: [...s.shortlist, { opportunityId, addedAt: Date.now() }] };
    });
  }, []);

  const removeFromShortlist = useCallback((opportunityId: string) => {
    setState((s) => ({
      ...s,
      shortlist: s.shortlist.filter((e) => e.opportunityId !== opportunityId),
    }));
  }, []);

  const saveApplicationDraft = useCallback(
    (opportunityId: string, draft: Omit<ApplicationDraft, 'opportunityId' | 'updatedAt'>) => {
      setState((s) => ({
        ...s,
        applications: {
          ...s.applications,
          [opportunityId]: { ...draft, opportunityId, updatedAt: Date.now() },
        },
      }));
    },
    []
  );

  const getApplicationDraft = useCallback(
    (opportunityId: string) => state.applications[opportunityId] ?? null,
    [state.applications]
  );

  const markReminderSpoken = useCallback((opportunityId: string) => {
    setState((s) => ({
      ...s,
      reminderLog: {
        ...s.reminderLog,
        [opportunityId]: { ...s.reminderLog[opportunityId], lastRemindedAt: Date.now(), dismissedUntil: null },
      },
    }));
  }, []);

  const snoozeReminder = useCallback((opportunityId: string) => {
    setState((s) => ({
      ...s,
      reminderLog: {
        ...s.reminderLog,
        [opportunityId]: { ...s.reminderLog[opportunityId], dismissedUntil: Date.now() + REMINDER_COOLDOWN_MS },
      },
    }));
  }, []);

  const shouldRemind = useCallback(
    (opportunityId: string, deadlineISO: string) => {
      const days = Math.ceil((new Date(deadlineISO).getTime() - Date.now()) / 86_400_000);
      if (days < 0 || days > REMINDER_WINDOW_DAYS) return false;
      const entry = state.reminderLog[opportunityId];
      if (entry?.dismissedUntil && Date.now() < entry.dismissedUntil) return false;
      if (entry?.lastRemindedAt && Date.now() - entry.lastRemindedAt < REMINDER_COOLDOWN_MS) return false;
      return true;
    },
    [state.reminderLog]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      screen,
      selectedOpportunityId,
      pendingAssistantQuery,
      checklist: state.checklist,
      profile: state.profile,
      language: state.language,
      muted: state.muted,
      shortlist: state.shortlist,
      applications: state.applications,
      navigate,
      openOpportunity,
      askAssistant,
      explainWithAssistant,
      applyWithAssistant,
      consumePendingQuery,
      setLanguage,
      setMuted,
      updateProfile,
      toggleDocument,
      isDocumentChecked,
      checklistProgress,
      isShortlisted,
      addToShortlist,
      removeFromShortlist,
      saveApplicationDraft,
      getApplicationDraft,
      markReminderSpoken,
      snoozeReminder,
      shouldRemind,
    }),
    [
      screen, selectedOpportunityId, pendingAssistantQuery, state.checklist, state.profile,
      state.language, state.muted, state.shortlist, state.applications, state.reminderLog,
      navigate, openOpportunity, askAssistant, explainWithAssistant, applyWithAssistant,
      consumePendingQuery, setLanguage, setMuted, updateProfile, toggleDocument,
      isDocumentChecked, checklistProgress, isShortlisted, addToShortlist, removeFromShortlist,
      saveApplicationDraft, getApplicationDraft, markReminderSpoken, snoozeReminder, shouldRemind,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
