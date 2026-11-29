export type Screen =
  | 'home'
  | 'assistant'
  | 'discover'
  | 'detail'
  | 'checklist'
  | 'profile'
  | 'explain'
  | 'apply';

export type Language = 'en' | 'hi' | 'kn' | 'hinglish';

export type AssistantStatus = 'idle' | 'listening' | 'processing' | 'speaking';

export interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface Opportunity {
  id: string;
  name: string;
  source: string;
  category: 'Scholarship' | 'Government job' | 'Scheme' | 'Fellowship';
  amount: string;
  amountNote: string;
  eligibility: string;
  deadline: string;
  deadlineISO: string;
  matchScore: number;
  requiredDocuments: string[];
  summary: string;
  benefits: string[];
  eligibilityCriteria: string[];
  steps: string[];
  website: string;
}

export interface ChecklistState {
  [opportunityId: string]: string[];
}

export interface ShortlistEntry {
  opportunityId: string;
  addedAt: number;
}

export type ApplicationStatus = 'draft' | 'in-progress' | 'confirmed';

export interface ApplicationDraft {
  opportunityId: string;
  answers: Record<string, string>;
  /** Index of the question the user is on (length of question list = done). */
  currentStep: number;
  status: ApplicationStatus;
  updatedAt: number;
}

export type FieldType = 'text' | 'date' | 'email' | 'phone' | 'state' | 'education' | 'income' | 'number';

export interface ApplicationField {
  id: string;
  /** Label used on the form and the review screen. */
  label: string;
  type: FieldType;
  required: boolean;
  placeholder?: string;
}

export interface FormSchema {
  fields: ApplicationField[];
}

export function fieldLabel(field: ApplicationField): string {
  return field.label;
}

export interface Profile {
  name: string;
  education: string;
  state: string;
  language: Language;
  annualIncome: string;
  category: string;
}

export interface DeadlineReminder {
  opportunityId: string;
  /** Timestamp of the last time JANSAATHI spoke a reminder for this entry. */
  lastRemindedAt: number | null;
  dismissedUntil: number | null;
}

export const LANGUAGES: { value: Language; label: string; native: string }[] = [
  { value: 'en', label: 'English', native: 'English' },
  { value: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { value: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' },
  { value: 'hinglish', label: 'Hinglish', native: 'Hinglish' },
];

export const STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu',
  'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Other',
];

export const EDUCATION_LEVELS = [
  'Below Class 10',
  'Class 10 completed',
  'Class 12 completed',
  'Undergraduate (studying)',
  'Undergraduate (completed)',
  'Postgraduate (studying)',
  'Diploma / ITI',
  'Not studying currently',
];

export const INCOME_RANGES = [
  'Below ₹1,00,000',
  '₹1,00,000 – ₹2,50,000',
  '₹2,50,000 – ₹5,00,000',
  '₹5,00,000 – ₹8,00,000',
  'Above ₹8,00,000',
  'Prefer not to say',
];

export const CATEGORIES = [
  'General', 'OBC', 'SC', 'ST', 'EWS', 'Prefer not to say',
];

/** All opportunities whose deadline is within this many days get voice reminders. */
export const REMINDER_WINDOW_DAYS = 14;
/** Minimum gap between two spoken reminders for the same opportunity (ms). */
export const REMINDER_COOLDOWN_MS = 1000 * 60 * 60 * 4; // 4 hours

/** Speech recognition locales per app language. */
export const RECOGNITION_LOCALES: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  // Hinglish: Indian English recognition; Hindi words are kept where the
  // browser recognises them
  hinglish: 'en-IN',
};
