import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { ChecklistState, Language, Profile, Screen } from './types';

const STORAGE_KEY = 'jansaathi:v1';

interface PersistedState {
  checklist: ChecklistState;
  profile: Profile;
  language: Language;
  muted: boolean;
  lastScreen: Screen;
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
  navigate: (screen: Screen) => void;
  openOpportunity: (id: string) => void;
  askAssistant: (query: string) => void;
  consumePendingQuery: () => void;
  setLanguage: (lang: Language) => void;
  setMuted: (muted: boolean) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  toggleDocument: (opportunityId: string, documentName: string, masterList: string[]) => void;
  isDocumentChecked: (opportunityId: string, documentName: string) => boolean;
  checklistProgress: (opportunityId: string, masterList: string[]) => { done: number; total: number };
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

  const value = useMemo<AppContextValue>(
    () => ({
      screen,
      selectedOpportunityId,
      pendingAssistantQuery,
      checklist: state.checklist,
      profile: state.profile,
      language: state.language,
      muted: state.muted,
      navigate,
      openOpportunity,
      askAssistant,
      consumePendingQuery,
      setLanguage,
      setMuted,
      updateProfile,
      toggleDocument,
      isDocumentChecked,
      checklistProgress,
    }),
    [
      screen, selectedOpportunityId, pendingAssistantQuery, state.checklist, state.profile,
      state.language, state.muted, navigate, openOpportunity, askAssistant, consumePendingQuery,
      setLanguage, setMuted, updateProfile, toggleDocument, isDocumentChecked, checklistProgress,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
