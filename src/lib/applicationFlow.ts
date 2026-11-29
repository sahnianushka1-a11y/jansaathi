import type { ApplicationDraft, ApplicationField, FormSchema, Language, Opportunity } from '../types';

/**
 * Determines which form fields an opportunity actually requires,
 * based only on the data already present on the Opportunity.
 */

export interface QuestionPrompt {
  field: ApplicationField;
  /** Spoken question. */
  prompt: string;
  /** Spoken after a valid answer: "Aapka naam Rahul Sharma hai, sahi hai?" */
  echo: (value: string) => string;
  hint?: string;
}

const STATE_LIST = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu',
  'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const EDU_LIST = [
  'Below Class 10', 'Class 10 completed', 'Class 12 completed',
  'Undergraduate (studying)', 'Undergraduate (completed)',
  'Postgraduate (studying)', 'Diploma / ITI', 'Not studying currently',
];

const INCOME_LIST = [
  'Below ₹1,00,000', '₹1,00,000 – ₹2,50,000', '₹2,50,000 – ₹5,00,000',
  '₹5,00,000 – ₹8,00,000', 'Above ₹8,00,000', 'Prefer not to say',
];

const NAME_FIELD: ApplicationField = { id: 'fullName', label: 'Full name', type: 'text', required: true };
const DOB_FIELD: ApplicationField = { id: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true, placeholder: 'DD/MM/YYYY' };
const STATE_FIELD: ApplicationField = { id: 'state', label: 'State', type: 'state', required: true };
const CITY_FIELD: ApplicationField = { id: 'city', label: 'City or district', type: 'text', required: true };
const EDU_FIELD: ApplicationField = { id: 'education', label: 'Education level', type: 'education', required: true };
const INSTITUTE_FIELD: ApplicationField = { id: 'institution', label: 'Institution name', type: 'text', required: true };
const INCOME_FIELD: ApplicationField = { id: 'income', label: 'Annual family income', type: 'income', required: true };
const EMAIL_FIELD: ApplicationField = { id: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'you@example.com' };
const PHONE_FIELD: ApplicationField = { id: 'phone', label: 'Mobile number', type: 'phone', required: true, placeholder: '10-digit mobile' };

function baseQuestions(fields: ApplicationField[], language: Language): QuestionPrompt[] {
  const t = (en: string, hi: string, kn: string, hg: string): string => {
    switch (language) {
      case 'hi': return hi;
      case 'kn': return kn;
      case 'hinglish': return hg;
      default: return en;
    }
  };

  return fields.map((field) => {
    switch (field.id) {
      case 'fullName':
        return {
          field,
          prompt: t(
            'Let us begin the application. First, what is your full name?',
            'चलिए, आवेदन भरना शुरू करते हैं। सबसे पहले अपना पूरा नाम बताइए।',
            'ಬನ್ನಿ, ಅರ್ಜಿ ತುಂಬಲು ಪ್ರಾರಂಭಿಸೋಣ. ಮೊದಲು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ಹೇಳಿ.',
            'Chaliye, application bharna shuru karte hain. Sabse pehle apna poora naam bataiye.'
          ),
          echo: (v: string) => t(
            `Your name is ${v}, correct?`,
            `आपका नाम ${v} है, सही है?`,
            `ನಿಮ್ಮ ಹೆಸರು ${v}, ಸರಿಯೇ?`,
            `Aapka naam ${v} hai, sahi hai?`
          ),
        };
      case 'dateOfBirth':
        return {
          field,
          prompt: t(
            'What is your date of birth? Say it as, for example, 15 August 2004.',
            'आपकी जन्मतिथि क्या है? जैसे कहें, पंद्रह अगस्त दो हज़ार चार।',
            'ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕ ಯಾವುದು? ಉದಾಹರಣೆಗೆ, ಹದಿನೈದು ಆಗಸ್ಟ್ ಎರಡು ಸಾವಿರ ನಾಲ್ಕು ಎಂದು ಹೇಳಿ.',
            'Aapki date of birth kya hai? Jaise boliye, pandrah August do hazaar chaar.'
          ),
          echo: (v: string) => t(
            `Your date of birth is ${v}, correct?`,
            `आपकी जन्मतिथि ${v} है, सही है?`,
            `ನಿಮ್ಮ ಜನ್ಮ ದಿನಾಂಕ ${v}, ಸರಿಯೇ?`,
            `Aapki date of birth ${v} hai, sahi hai?`
          ),
          hint: t(
            'You can also type it as DD/MM/YYYY.',
            'आप इसे DD/MM/YYYY रूप में भी लिख सकते हैं।',
            'ಇದನ್ನು DD/MM/YYYY ರೂಪದಲ್ಲಿ ಬರೆಯಬಹುದು.',
            'Aap ise DD/MM/YYYY mein bhi likh sakte hain.'
          ),
        };
      case 'state':
        return {
          field,
          prompt: t(
            'Which state do you live in?',
            'आप किस राज्य में रहते हैं?',
            'ನೀವು ಯಾವ ರಾಜ್ಯದಲ್ಲಿ ವಾಸಿಸುತ್ತೀರಿ?',
            'Aap kis state mein rehte hain?'
          ),
          echo: (v: string) => t(
            `Your state is ${v}, correct?`,
            `आपका राज्य ${v} है, सही है?`,
            `ನಿಮ್ಮ ರಾಜ್ಯ ${v}, ಸರಿಯೇ?`,
            `Aapka state ${v} hai, sahi hai?`
          ),
        };
      case 'city':
        return {
          field,
          prompt: t(
            'Which city or district do you live in?',
            'आप किस शहर या ज़िले में रहते हैं?',
            'ನೀವು ಯಾವ ನಗರ ಅಥವಾ ಜಿಲ್ಲೆಯಲ್ಲಿ ವಾಸಿಸುತ್ತೀರಿ?',
            'Aap kis sheher ya district mein rehte hain?'
          ),
          echo: (v: string) => t(
            `Your city or district is ${v}, correct?`,
            `आपका शहर या ज़िला ${v} है, सही है?`,
            `ನಿಮ್ಮ ನಗರ ಅಥವಾ ಜಿಲ್ಲೆ ${v}, ಸರಿಯೇ?`,
            `Aapka sheher ya district ${v} hai, sahi hai?`
          ),
        };
      case 'education':
        return {
          field,
          prompt: t(
            'What is your education level? For example: Class 10, Class 12, or college.',
            'आपका शिक्षा स्तर क्या है? जैसे: कक्षा 10, कक्षा 12, या कॉलेज।',
            'ನಿಮ್ಮ ಶಿಕ್ಷಣದ ಮಟ್ಟ ಯಾವುದು? ಉದಾಹರಣೆಗೆ: 10 ನೇ ತರಗತಿ, 12 ನೇ ತರಗತಿ, ಅಥವಾ ಕಾಲೇಜು.',
            'Aapka education level kya hai? Jaise: Class 10, Class 12, ya college.'
          ),
          echo: (v: string) => t(
            `Your education level is ${v}, correct?`,
            `आपका शिक्षा स्तर ${v} है, सही है?`,
            `ನಿಮ್ಮ ಶಿಕ್ಷಣದ ಮಟ್ಟ ${v}, ಸರಿಯೇ?`,
            `Aapka education level ${v} hai, sahi hai?`
          ),
        };
      case 'institution':
        return {
          field,
          prompt: t(
            'What is the name of your school, college or training institute?',
            'आपके स्कूल, कॉलेज या प्रशिक्षण संस्था का नाम क्या है?',
            'ನಿಮ್ಮ ಶಾಲೆ, ಕಾಲೇಜು ಅಥವಾ ತರಬೇತಿ ಸಂಸ್ಥೆಯ ಹೆಸರು ಏನು?',
            'Aapke school, college ya training institute ka naam kya hai?'
          ),
          echo: (v: string) => t(
            `Your institution is ${v}, correct?`,
            `आपकी संस्था ${v} है, सही है?`,
            `ನಿಮ್ಮ ಸಂಸ್ಥೆ ${v}, ಸರಿಯೇ?`,
            `Aapki institution ${v} hai, sahi hai?`
          ),
        };
      case 'income':
        return {
          field,
          prompt: t(
            'What is your approximate annual family income? For example: two lakh rupees.',
            'आपकी सालाना पारिवारिक आय लगभग कितनी है? जैसे: दो लाख रुपये।',
            'ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬದ ಆದಾಯ ಸರಿಸುಮಾರು ಎಷ್ಟು? ಉದಾಹರಣೆಗೆ: ಎರಡು ಲಕ್ಷ ರೂಪಾಯಿ.',
            'Aapki saalana family income lagbhag kitni hai? Jaise: do lakh rupaye.'
          ),
          echo: (v: string) => t(
            `Your annual family income is ${v}, correct?`,
            `आपकी सालाना पारिवारिक आय ${v} है, सही है?`,
            `ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬದ ಆದಾಯ ${v}, ಸರಿಯೇ?`,
            `Aapki saalana family income ${v} hai, sahi hai?`
          ),
        };
      case 'email':
        return {
          field,
          prompt: t(
            'What is your email address? You can also type it below — spoken email addresses often need correction.',
            'आपका ईमेल पता क्या है? आप इसे नीचे टाइप भी कर सकते हैं — बोले हुए ईमेल में अक्सर सुधार लगता है।',
            'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸ ಏನು? ಇದನ್ನು ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಬಹುದು — ಹೇಳಿದ ಇಮೇಲ್‌ಗೆ ಸಾಮಾನ್ಯವಾಗಿ ತಿದ್ದುಪಡಿ ಬೇಕು.',
            'Aapka email address kya hai? Ise neeche type bhi kar sakte hain — bole hue email mein aksar sudhaar lagta hai.'
          ),
          echo: (v: string) => t(
            `Your email is ${v}, correct?`,
            `आपका ईमेल ${v} है, सही है?`,
            `ನಿಮ್ಮ ಇಮೇಲ್ ${v}, ಸರಿಯೇ?`,
            `Aapka email ${v} hai, sahi hai?`
          ),
        };
      case 'phone':
        return {
          field,
          prompt: t(
            'What is your 10-digit mobile number? Say it digit by digit, or type it below.',
            'आपका 10 अंकों का मोबाइल नंबर क्या है? अंक दर अंक बोलिए, या नीचे लिखिए।',
            'ನಿಮ್ಮ 10 ಅಂಕಿಗಳ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಯಾವುದು? ಅಂಕಿಯಂತೆ ಹೇಳಿ, ಅಥವಾ ಕೆಳಗೆ ಬರೆಯಿರಿ.',
            'Aapka 10 digit ka mobile number kya hai? Digit by digit boliye, ya neeche likhiye.'
          ),
          echo: (v: string) => t(
            `Your mobile number is ${v}, correct?`,
            `आपका मोबाइल नंबर ${v} है, सही है?`,
            `ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ${v}, ಸರಿಯೇ?`,
            `Aapka mobile number ${v} hai, sahi hai?`
          ),
        };
      default:
        return {
          field,
          prompt: t(
            `What is your ${field.label.toLowerCase()}?`,
            `आपका ${field.label} क्या है?`,
            `ನಿಮ್ಮ ${field.label} ಏನು?`,
            `Aapka ${field.label} kya hai?`
          ),
          echo: (v: string) => t(
            `Your ${field.label.toLowerCase()} is ${v}, correct?`,
            `आपका ${field.label} ${v} है, सही है?`,
            `ನಿಮ್ಮ ${field.label} ${v}, ಸರಿಯೇ?`,
            `Aapka ${field.label} ${v} hai, sahi hai?`
          ),
        };
    }
  });
}

export function getFormSchema(opportunity: Opportunity): FormSchema {
  const category = opportunity.category;
  const fields: ApplicationField[] = [NAME_FIELD, DOB_FIELD, STATE_FIELD, CITY_FIELD, EDU_FIELD];

  if (category === 'Scholarship' || category === 'Fellowship') {
    fields.push(INSTITUTE_FIELD, INCOME_FIELD);
  }
  if (category === 'Scheme') {
    fields.push(INCOME_FIELD);
  }
  // Government job needs education but not income
  fields.push(EMAIL_FIELD, PHONE_FIELD);
  return { fields };
}

export function getQuestions(opportunity: Opportunity, language: Language): QuestionPrompt[] {
  return baseQuestions(getFormSchema(opportunity).fields, language);
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  normalised?: string;
}

export function validateAnswer(field: ApplicationField, raw: string): ValidationResult {
  const value = raw.trim();
  if (!value) {
    return { valid: false, error: 'empty' };
  }

  switch (field.type) {
    case 'email': {
      const match = value.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
      if (!match) {
        return { valid: false, error: 'That does not look like a valid email address. Please check and try again, or type it below.' };
      }
      return { valid: true, normalised: match[0].toLowerCase() };
    }
    case 'phone': {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10) {
        return { valid: false, error: 'A mobile number needs at least 10 digits. Please say it again slowly, digit by digit.' };
      }
      const last10 = digits.slice(-10);
      return { valid: true, normalised: last10 };
    }
    case 'date': {
      const parsed = parseSpokenDate(value);
      if (!parsed) {
        return { valid: false, error: 'I could not understand that date. Please say the day, month and year clearly, or type it as DD/MM/YYYY.' };
      }
      const [y, m, d] = parsed.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
        return { valid: false, error: 'That date does not exist on the calendar. Please check the day and month and try again.' };
      }
      const age = (Date.now() - dt.getTime()) / (365.25 * 86_400_000);
      if (age < 3 || age > 100) {
        return { valid: false, error: 'That age does not look right for this application. Please double-check your date of birth.' };
      }
      return { valid: true, normalised: parsed };
    }
    case 'state': {
      const lower = value.toLowerCase();
      const found = STATE_LIST.find((s) => lower.includes(s.toLowerCase().split(' ')[0]));
      if (!found) {
        return { valid: false, error: 'I did not recognise that state name. Please say it again.' };
      }
      return { valid: true, normalised: found };
    }
    case 'education': {
      const lower = value.toLowerCase();
      const found =
        EDU_LIST.find((e) => lower.includes(e.toLowerCase())) ??
        (lower.includes('class 10') || lower.includes('10th') ? 'Class 10 completed' : undefined) ??
        (lower.includes('class 12') || lower.includes('12th') || lower.includes('puc') ? 'Class 12 completed' : undefined) ??
        (lower.includes('college') || lower.includes('graduat') || lower.includes('undergrad') ? 'Undergraduate (studying)' : undefined) ??
        (lower.includes('diploma') || lower.includes('iti') ? 'Diploma / ITI' : undefined);
      if (!found) {
        return { valid: false, error: 'Please tell me your education level — for example Class 10, Class 12, or college.' };
      }
      return { valid: true, normalised: found };
    }
    case 'income': {
      const lakhMatch = value.match(/(\d+(?:\.\d+)?)\s*(lakh|lakhs|लाख|ಲಕ್ಷ)/);
      if (lakhMatch) {
        const num = parseFloat(lakhMatch[1]);
        const range =
          num < 1 ? INCOME_LIST[0]
          : num < 2.5 ? INCOME_LIST[1]
          : num < 5 ? INCOME_LIST[2]
          : num < 8 ? INCOME_LIST[3]
          : INCOME_LIST[4];
        return { valid: true, normalised: range };
      }
      if (value.toLowerCase().includes('not') || value.toLowerCase().includes('skip') || value.toLowerCase().includes('prefer')) {
        return { valid: true, normalised: 'Prefer not to say' };
      }
      const plain = value.match(/([\d,]+)\s*(rupee|rupay|₹)/);
      if (plain) {
        const num = parseFloat(plain[1].replace(/,/g, ''));
        if (num >= 100000) {
          const lakh = num / 100000;
          return { valid: true, normalised: `₹${lakh} lakh (approx.)` };
        }
      }
      return { valid: false, error: 'Please tell me the income as an amount, for example "two lakh rupees per year".' };
    }
    case 'text':
    case 'number':
    default: {
      if (value.length < 2) {
        return { valid: false, error: 'That answer seems too short. Could you say it again?' };
      }
      return { valid: true, normalised: value };
    }
  }
}

const MONTH_WORDS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  // Hindi
  जनवरी: 1, फरवरी: 2, मार्च: 3, अप्रैल: 4, मई: 5, जून: 6,
  जुलाई: 7, अगस्त: 8, सितंबर: 9, अक्टूबर: 10, नवंबर: 11, दिसंबर: 12,
  // Kannada
  ಜನವರಿ: 1, ಫೆಬ್ರವರಿ: 2, ಮಾರ್ಚ್: 3, ಏಪ್ರಿಲ್: 4, ಮೇ: 5, ಜೂನ್: 6,
  ಜುಲೈ: 7, ಆಗಸ್ಟ್: 8, ಸೆಪ್ಟೆಂಬರ್: 9, ಅಕ್ಟೋಬರ್: 10, ನವೆಂಬರ್: 11, ಡಿಸೆಂಬರ್: 12,
};

const NUM_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  'twenty one': 21, 'twenty two': 22, 'twenty three': 23, 'twenty four': 24,
  'twenty five': 25, 'twenty six': 26, 'twenty seven': 27, 'twenty eight': 28,
  'twenty nine': 29, thirty: 30, 'thirty one': 31,
};

export function parseSpokenDate(input: string): string | null {
  const value = input.trim().toLowerCase();

  // Numeric formats: DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD
  const iso = value.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;
  const dmy = value.match(/(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;

  // Spoken: "15 August 2004" / "पंद्रह अगस्त 2004"
  const dayMonthYear = value.match(/(\d{1,2})\s+([a-z\u0900-\u097F\u0C80-\u0CFF]+)\s+(\d{4})/);
  if (dayMonthYear) {
    const month = MONTH_WORDS[dayMonthYear[2]];
    if (month) return `${dayMonthYear[3]}-${String(month).padStart(2, '0')}-${dayMonthYear[1].padStart(2, '0')}`;
  }
  // Spoken word-numbers: "fifteen August two thousand four"
  const wordDay = value.match(/([a-z]+)\s+([a-z]+)\s+(two thousand\s+)?([a-z\s]+?)(\s|$)/);
  if (wordDay) {
    const day = NUM_WORDS[wordDay[1]];
    const month = MONTH_WORDS[wordDay[2]];
    if (day && month && wordDay[4]) {
      const yearMatch = wordDay[4].trim().match(/\d{4}/) ?? wordDay[4].trim().match(/(two thousand)(\s+[a-z]+)?/);
      if (yearMatch) {
        let year = 0;
        if (/^\d{4}$/.test(yearMatch[0])) year = parseInt(yearMatch[0], 10);
        else if (wordDay[4].includes('two thousand four')) year = 2004;
        else if (wordDay[4].includes('two thousand five')) year = 2005;
        else if (wordDay[4].includes('two thousand six')) year = 2006;
        else if (wordDay[4].includes('two thousand three')) year = 2003;
        else if (wordDay[4].includes('two thousand two')) year = 2002;
        else if (wordDay[4].includes('two thousand one')) year = 2001;
        else if (wordDay[4].includes('two thousand')) year = 2000;
        if (year) return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      }
    }
  }

  // Fallback: month word + day + year in any order
  for (const [word, month] of Object.entries(MONTH_WORDS)) {
    if (!value.includes(word)) continue;
    const rest = value.replace(word, '').trim();
    const nums = rest.match(/\d{1,4}/g);
    if (nums && nums.length >= 2) {
      const year = nums.find((n) => n.length === 4);
      const day = nums.find((n) => n.length <= 2);
      if (year && day) return `${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
  }
  return null;
}

export function draftProgress(schema: FormSchema, draft: ApplicationDraft): { done: number; total: number } {
  const total = schema.fields.length;
  const done = schema.fields.filter((f) => (draft.answers[f.id] ?? '').length > 0).length;
  return { done, total };
}

export function missingFields(schema: FormSchema, draft: ApplicationDraft): ApplicationField[] {
  return schema.fields.filter((f) => f.required && !(draft.answers[f.id] ?? '').trim());
}
