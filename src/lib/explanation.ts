import type { Language, Opportunity } from '../types';

/**
 * Builds a spoken explanation of an opportunity using ONLY the fields
 * already stored on the Opportunity object. Sections with missing or
 * unverified data are explicitly flagged rather than invented.
 */

export interface ExplanationSection {
  id: string;
  /** Section title shown while speaking. */
  title: Record<Language, string>;
  /** Sentences spoken for this section. */
  sentences: Record<Language, string[]>;
  /** True when the underlying data is sparse or unverified. */
  needsVerification: boolean;
}

const SECTION_TITLES: Record<string, Record<Language, string>> = {
  what: {
    en: 'What is this opportunity',
    hi: 'यह अवसर क्या है',
    kn: 'ಈ ಅವಕಾಶ ಎಂತದ್ದು',
    hinglish: 'Ye opportunity kya hai',
  },
  who: {
    en: 'Who can apply',
    hi: 'कौन आवेदन कर सकते हैं',
    kn: 'ಯಾರು ಅರ್ಜಿ ಹಾಕಬಹುದು',
    hinglish: 'Kaun apply kar sakta hai',
  },
  money: {
    en: 'Financial benefits',
    hi: 'आर्थिक लाभ',
    kn: 'ಆರ್ಥಿಕ ನೆರವು',
    hinglish: 'Financial benefits',
  },
  documents: {
    en: 'Required documents',
    hi: 'आवश्यक दस्तावेज़',
    kn: 'ಅಗತ್ಯವಿರುವ ದಸ್ತಾವೇಜುಗಳು',
    hinglish: 'Kaunse documents chahiye',
  },
  deadline: {
    en: 'Application deadline',
    hi: 'अंतिम तिथि',
    kn: 'ಕೊನೆಯ ದಿನಾಂಕ',
    hinglish: 'Last date',
  },
  how: {
    en: 'How to apply',
    hi: 'आवेदन कैसे करें',
    kn: 'ಹೇಗೆ ಅರ್ಜಿ ಹಾಕುವುದು',
    hinglish: 'Apply kaise karein',
  },
  conditions: {
    en: 'Important conditions',
    hi: 'महत्वपूर्ण बातें',
    kn: 'ಮಹತ್ವದ ಷರತ್ತುಗಳು',
    hinglish: 'Important baatein',
  },
};

export function buildExplanation(opportunity: Opportunity): ExplanationSection[] {
  const days = Math.ceil((new Date(opportunity.deadlineISO).getTime() - Date.now()) / 86_400_000);

  const what: ExplanationSection = {
    id: 'what',
    title: SECTION_TITLES.what,
    needsVerification: opportunity.category === 'Fellowship',
    sentences: {
      en: [
        `Let me explain the ${opportunity.name}.`,
        opportunity.summary,
        `It is offered by the ${opportunity.source}.`,
      ],
      hi: [
        `मैं आपको ${opportunity.name} के बारे में समझाता हूँ।`,
        opportunity.summary,
        `यह ${opportunity.source} द्वारा दिया जाता है।`,
      ],
      kn: [
        `${opportunity.name} ಬಗ್ಗೆ ವಿವರಿಸುತ್ತೇನೆ.`,
        opportunity.summary,
        `ಇದನ್ನು ${opportunity.source} ನೀಡುತ್ತದೆ.`,
      ],
      hinglish: [
        `Main aapko ${opportunity.name} ke baare mein batata hoon.`,
        opportunity.summary,
        `Ye ${opportunity.source} dwaara diya jata hai.`,
      ],
    },
  };

  const who: ExplanationSection = {
    id: 'who',
    title: SECTION_TITLES.who,
    needsVerification: false,
    sentences: {
      en: [
        'Who can apply:',
        opportunity.eligibility,
        ...opportunity.eligibilityCriteria,
      ],
      hi: [
        'कौन आवेदन कर सकते हैं:',
        opportunity.eligibility,
        ...opportunity.eligibilityCriteria,
      ],
      kn: [
        'ಯಾರು ಅರ್ಜಿ ಹಾಕಬಹುದು:',
        opportunity.eligibility,
        ...opportunity.eligibilityCriteria,
      ],
      hinglish: [
        'Kaun apply kar sakta hai:',
        opportunity.eligibility,
        ...opportunity.eligibilityCriteria,
      ],
    },
  };

  const money: ExplanationSection = {
    id: 'money',
    title: SECTION_TITLES.money,
    needsVerification: true,
    sentences: {
      en: [
        `Financial assistance: ${opportunity.amount}.`,
        opportunity.amountNote,
      ],
      hi: [
        `आर्थिक सहायता: ${opportunity.amount}।`,
        opportunity.amountNote,
      ],
      kn: [
        `ಆರ್ಥಿಕ ನೆರವು: ${opportunity.amount}.`,
        opportunity.amountNote,
      ],
      hinglish: [
        `Financial sahayta: ${opportunity.amount}.`,
        opportunity.amountNote,
      ],
    },
  };

  const documents: ExplanationSection = {
    id: 'documents',
    title: SECTION_TITLES.documents,
    needsVerification: false,
    sentences: {
      en: [
        `You will need ${opportunity.requiredDocuments.length} documents.`,
        ...opportunity.requiredDocuments.map((d, i) => `${i + 1}. ${d}${d === 'Aadhaar card' ? ' — only where officially required.' : '.'}`),
      ],
      hi: [
        `आपको ${opportunity.requiredDocuments.length} दस्तावेज़ चाहिए।`,
        ...opportunity.requiredDocuments.map((d, i) => `${i + 1}. ${d}${d === 'Aadhaar card' ? ' — केवल वहीं जहाँ आधिकारिक रूप से माँगा गया है।' : '.'}`),
      ],
      kn: [
        `ನಿಮಗೆ ${opportunity.requiredDocuments.length} ದಸ್ತಾವೇಜುಗಳು ಬೇಕು.`,
        ...opportunity.requiredDocuments.map((d, i) => `${i + 1}. ${d}${d === 'Aadhaar card' ? ' — ಅಧಿಕೃತವಾಗಿ ಕೇಳಿದಾಗ ಮಾತ್ರ.' : '.'}`),
      ],
      hinglish: [
        `Aapko ${opportunity.requiredDocuments.length} documents chahiye.`,
        ...opportunity.requiredDocuments.map((d, i) => `${i + 1}. ${d}${d === 'Aadhaar card' ? ' — sirf wahan jahan officially manga gaya hai.' : '.'}`),
      ],
    },
  };

  const deadline: ExplanationSection = {
    id: 'deadline',
    title: SECTION_TITLES.deadline,
    needsVerification: true,
    sentences: {
      en: [
        `The application deadline is ${opportunity.deadline}.`,
        days > 0
          ? `That is ${days} days from today.`
          : 'Please note: this prototype deadline has passed, so treat the date as sample data.',
        'Prototype data — please confirm the exact date on the official website.',
      ],
      hi: [
        `आवेदन की अंतिम तिथि ${opportunity.deadline} है।`,
        days > 0
          ? `यानी आज से ${days} दिन बाद।`
          : 'कृपया ध्यान दें: यह प्रोटोटाइप तिथि निकल चुकी है, इसे नमूना डेटा समझें।',
        'यह नमूना डेटा है — सही तारीख आधिकारिक वेबसाइट पर जाँच लें।',
      ],
      kn: [
        `ಅರ್ಜಿಯ ಕೊನೆಯ ದಿನಾಂಕ ${opportunity.deadline}.`,
        days > 0
          ? `ಅಂದರೆ ಇಂದಿನಿಂದ ${days} ದಿನಗಳು.`
          : 'ದಯವಿಟ್ಟು ಗಮನಿಸಿ: ಈ ಪ್ರೊಟೊಟೈಪ್ ದಿನಾಂಕ ಮುಗಿದಿದೆ, ಇದನ್ನು ಮಾದರಿ ಡೇಟಾ ಎಂದು ಪರಿಗಣಿಸಿ.',
        'ಇದು ಮಾದರಿ ಡೇಟಾ — ನಿಖರ ದಿನಾಂಕ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      ],
      hinglish: [
        `Application ki last date ${opportunity.deadline} hai.`,
        days > 0 ? `Yaani aaj se ${days} din baad.` : 'Dhyan deejeeye — ye prototype date nikal chuki hai, isse sample data samjhein.',
        'Ye sample data hai — sahi date official website par check kar lein.',
      ],
    },
  };

  const how: ExplanationSection = {
    id: 'how',
    title: SECTION_TITLES.how,
    needsVerification: false,
    sentences: {
      en: opportunity.steps.map((s, i) => `Step ${i + 1}. ${s}`),
      hi: opportunity.steps.map((s, i) => `चरण ${i + 1}. ${s}`),
      kn: opportunity.steps.map((s, i) => `ಹಂತ ${i + 1}. ${s}`),
      hinglish: opportunity.steps.map((s, i) => `Step ${i + 1}. ${s}`),
    },
  };

  const conditions: ExplanationSection = {
    id: 'conditions',
    title: SECTION_TITLES.conditions,
    needsVerification: true,
    sentences: {
      en: [
        'A few important conditions before you apply:',
        'All details in this prototype are sample data and must be verified on the official website before you rely on them.',
        'Never pay anyone for applying — government applications are free or charge only the notified fee.',
        'Keep scanned copies of every document before starting the application.',
      ],
      hi: [
        'आवेदन से पहले कुछ महत्वपूर्ण बातें:',
        'इस प्रोटोटाइप का सारा विवरण नमूना डेटा है — भरोसा करने से पहले आधिकारिक वेबसाइट पर जाँच लें।',
        'आवेदन के लिए किसी को पैसे दें नहीं — सरकारी आवेदन मुफ़्त होते हैं या केवल अधिसूचित शुल्क लगता है।',
        'आवेदन शुरू करने से पहले हर दस्तावेज़ की स्कैन कॉपी रखें।',
      ],
      kn: [
        'ಅರ್ಜಿ ಹಾಕುವ ಮೊದಲು ಕೆಲವು ಮಹತ್ವದ ಷರತ್ತುಗಳು:',
        'ಈ ಪ್ರೊಟೊಟೈಪ್‌ನ ಎಲ್ಲಾ ವಿವರಗಳು ಮಾದರಿ ಡೇಟಾ — ಅವಲಂಬಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
        'ಅರ್ಜಿ ಹಾಕಲು ಯಾರಿಗೂ ಹಣ ಕೊಡಬೇಡಿ — ಸರ್ಕಾರಿ ಅರ್ಜಿಗಳು ಉಚಿತವಾಗಿವೆ ಅಥವಾ ಪ್ರಕಟಿತ ಶುಲ್ಕ ಮಾತ್ರ.',
        'ಅರ್ಜಿ ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ಪ್ರತಿ ದಸ್ತಾವೇಜಿನ ಸ್ಕ್ಯಾನ್ ಪ್ರತಿ ಇಟ್ಟುಕೊಳ್ಳಿ.',
      ],
      hinglish: [
        'Apply karne se pehle kuch important baatein:',
        'Is prototype ka saara detail sample data hai — bharosa karne se pehle official website par check karein.',
        'Apply karne ke liye kisi ko paise mat do — government applications free hoti hain ya sirf notified fee lagti hai.',
        'Application shuru karne se pehle har document ki scanned copy rakhein.',
      ],
    },
  };

  return [what, who, money, documents, deadline, how, conditions];
}

/** Follow-up Q&A over the same opportunity data. */
const FOLLOWUP_KEYWORDS: { keywords: string[]; sectionId: string }[] = [
  { keywords: ['amount', 'money', 'how much', 'kitna', 'kitne', 'कितन', 'ಎಷ್ಟು', 'पैसा', 'रकम'], sectionId: 'money' },
  { keywords: ['document', 'paper', 'kagaz', 'दस्तावेज़', 'कागज', 'ದಸ್ತಾವೇಜ'], sectionId: 'documents' },
  { keywords: ['deadline', 'last date', 'kab tak', 'कब तक', 'अंतिम', 'ಕೊನೆಯ', 'ಅಂತಿಮ'], sectionId: 'deadline' },
  { keywords: ['apply', 'procedure', 'process', 'kaise', 'कैसे', 'ಹೇಗೆ', 'ಅರ್ಜಿ'], sectionId: 'how' },
  { keywords: ['eligible', 'eligibility', 'who', 'kaun', 'कौन', 'ಯಾರು', 'पात्र'], sectionId: 'who' },
  { keywords: ['condition', 'careful', 'warning', 'ध्यान', 'सावधान', 'ಎಚ್ಚರ'], sectionId: 'conditions' },
];

export function answerFollowUp(opportunity: Opportunity, question: string, language: Language): string {
  const sections = buildExplanation(opportunity);
  const lower = question.toLowerCase();
  const match = FOLLOWUP_KEYWORDS.find((f) => f.keywords.some((k) => lower.includes(k)));
  if (match) {
    const section = sections.find((s) => s.id === match.sectionId);
    if (section) return `${section.title[language]}: ${section.sentences[language].join(' ')}`;
  }
  const what = sections[0];
  const nameReply: Record<Language, string> = {
    en: `I can explain the amount, documents, deadline, eligibility or how to apply — just ask about any of those for the ${opportunity.name}.`,
    hi: `मैं राशि, दस्तावेज़, अंतिम तिथि, पात्रता या आवेदन प्रक्रिया समझा सकता हूँ — ${opportunity.name} के बारे में इनमें से कुछ भी पूछिए।`,
    kn: `ಮೊತ್ತ, ದಸ್ತಾವೇಜುಗಳು, ಕೊನೆಯ ದಿನಾಂಕ, ಅರ್ಹತೆ ಅಥವಾ ಅರ್ಜಿ ಪ್ರಕ್ರಿಯೆ ವಿವರಿಸಬಲ್ಲೆ — ${opportunity.name} ಬಗ್ಗೆ ಇವುಗಳ ಬಗ್ಗೆ ಕೇಳಿ.`,
    hinglish: `Main amount, documents, last date, eligibility ya apply karne ka process samjha sakta hoon — ${opportunity.name} ke baare mein inme se kuch bhi poochhiye.`,
  };
  return nameReply[language];
}
