export type Screen = 'home' | 'assistant' | 'discover' | 'detail' | 'checklist' | 'profile';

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

export interface Profile {
  name: string;
  education: string;
  state: string;
  language: Language;
  annualIncome: string;
  category: string;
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
