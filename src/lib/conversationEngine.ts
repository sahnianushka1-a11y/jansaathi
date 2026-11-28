import type { Language } from '../types';

/**
 * A transparent, rule-based conversation engine for this build stage.
 * It is explicitly NOT Gemini — it exists so the voice loop is fully
 * functional today and can be swapped for an AI backend later.
 * Replies are localised so spoken output is genuinely Hindi or Kannada.
 */

export interface EngineReply {
  text: string;
}

interface SessionMemory {
  stage:
    | 'start'
    | 'asked-education'
    | 'asked-state'
    | 'asked-income'
    | 'results-offered';
  education?: string;
  state?: string;
  income?: string;
}

type ReplyKey =
  | 'scholarshipEducation'
  | 'jobEducation'
  | 'congratsState'
  | 'askIncome'
  | 'housingIncome'
  | 'unclear'
  | 'thanksEducation'
  | 'educationReprompt'
  | 'stateReprompt'
  | 'resultsOffered'
  | 'incomeReprompt'
  | 'thanks'
  | 'resultsGeneral';

const REPLY_TEXT: Record<ReplyKey, Record<Language, string>> = {
  scholarshipEducation: {
    en: 'Of course! I can help you discover scholarships. Have you completed Class 10, Class 12, or are you currently in college?',
    hi: 'ज़रूर! मैं आपको छात्रवृत्तियाँ खोजने में मदद कर सकता हूँ। आपने कक्षा 10 पूरी की है, कक्षा 12 पूरी की है, या अभी कॉलेज में हैं?',
    kn: 'ಖಂಡಿತ! ನಿಮಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಹುಡುಕಲು ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ನೀವು 10 ನೇ ತರಗತಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಾ, 12 ನೇ ತರಗತಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಾ, ಅಥವಾ ಈಗ ಕಾಲೇಜಿನಲ್ಲಿದ್ದೀರಾ?',
    hinglish: 'Of course! I can help you discover scholarships. Aapne Class 10 kiya, Class 12 kiya, ya abhi college mein hain?',
  },
  jobEducation: {
    en: 'Of course! I can help you find government job opportunities. Have you completed Class 10, Class 12, or are you currently in college?',
    hi: 'ज़रूर! मैं आपको सरकारी नौकरी के अवसर खोजने में मदद कर सकता हूँ। आपने कक्षा 10 पूरी की है, कक्षा 12 पूरी की है, या अभी कॉलेज में हैं?',
    kn: 'ಖಂಡಿತ! ಸರ್ಕಾರಿ ಉದ್ಯೋಗಗಳನ್ನು ಹುಡುಕಲು ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ನೀವು 10 ನೇ ತರಗತಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಾ, 12 ನೇ ತರಗತಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಾ, ಅಥವಾ ಈಗ ಕಾಲೇಜಿನಲ್ಲಿದ್ದೀರಾ?',
    hinglish: 'Of course! Main aapko government job opportunities dhoondne mein madad kar sakta hoon. Aapne Class 10 kiya, Class 12 kiya, ya abhi college mein hain?',
  },
  congratsState: {
    en: 'Congratulations! Which state do you currently live in?',
    hi: 'बधाई हो! आप अभी किस राज्य में रहते हैं?',
    kn: 'ಅಭಿನಂದನೆಗಳು! ನೀವು ಈಗ ಯಾವ ರಾಜ್ಯದಲ್ಲಿ ವಾಸಿಸುತ್ತಿದ್ದೀರಿ?',
    hinglish: 'Congratulations! Aap abhi kaunse state mein rehte hain?',
  },
  askIncome: {
    en: 'Great! What is your approximate annual family income? This will help me identify potentially relevant scholarships.',
    hi: 'बहुत अच्छा! आपकी सालाना पारिवारिक आय लगभग कितनी है? इससे मुझे आपके लिए सही छात्रवृत्तियाँ खोजने में मदद मिलेगी।',
    kn: 'ಚೆನ್ನಾಗಿದೆ! ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬದ ಆದಾಯ ಸರಿಸುಮಾರು ಎಷ್ಟು? ಇದರಿಂದ ನಿಮಗೆ ಸೂಕ್ತವಾದ ವಿದ್ಯಾರ್ಥಿವೇತನಗಳನ್ನು ಹುಡುಕಲು ನನಗೆ ಸಹಾಯವಾಗುತ್ತದೆ.',
    hinglish: 'Bahut accha! Aapki saalana family income lagbhag kitni hai? Isse mujhe aapke liye sahi scholarships dhoondne mein madad milegi.',
  },
  housingIncome: {
    en: 'I can point you toward housing support like PM Awas Yojana. What is your approximate annual family income? This will help me identify potentially relevant scholarships.',
    hi: 'मैं आपको पीएम आवास योजना जैसी आवास सहायता के बारे में बता सकता हूँ। आपकी सालाना पारिवारिक आय लगभग कितनी है? इससे मुझे सही योजनाएँ खोजने में मदद मिलेगी।',
    kn: 'ಪಿಎಂ ಆವಾಸ್ ಯೋಜನೆಯಂತಹ ವಸತಿ ನೆರವಿನ ಬಗ್ಗೆ ನಾನು ತಿಳಿಸಬಲ್ಲೆ. ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬದ ಆದಾಯ ಸರಿಸುಮಾರು ಎಷ್ಟು? ಇದರಿಂದ ಸೂಕ್ತ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು ನನಗೆ ಸಹಾಯವಾಗುತ್ತದೆ.',
    hinglish: 'Main aapko PM Awas Yojana jaisi housing support ke baare mein bata sakta hoon. Aapki saalana family income lagbhag kitni hai?',
  },
  unclear: {
    en: "I'm sorry, I didn't quite catch that. Could you please say it again, a little more slowly?",
    hi: 'क्षमा कीजिए, मैं ठीक से समझ नहीं पाया। क्या आप इसे थोड़ा धीरे से दोबारा कह सकते हैं?',
    kn: 'ಕ್ಷಮಿಸಿ, ನನಗೆ ಸರಿಯಾಗಿ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ನಿಧಾನವಾಗಿ ಮತ್ತೆ ಹೇಳಬಲ್ಲಿರಾ?',
    hinglish: "Sorry, mujhe theek se samajh nahi aaya. Kya aap thoda dheere se dobara keh sakte hain?",
  },
  thanksEducation: {
    en: 'Thank you for sharing that. Have you completed Class 10, Class 12, or are you currently in college? This will help me find opportunities that match your education.',
    hi: 'यह बताने के लिए धन्यवाद। आपने कक्षा 10 पूरी की है, कक्षा 12 पूरी की है, या अभी कॉलेज में हैं? इससे मुझे आपकी पढ़ाई के अनुसार अवसर खोजने में मदद मिलेगी।',
    kn: 'ಹಂಚಿಕೊಂಡಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. ನೀವು 10 ನೇ ತರಗತಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಾ, 12 ನೇ ತರಗತಿ ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಾ, ಅಥವಾ ಈಗ ಕಾಲೇಜಿನಲ್ಲಿದ್ದೀರಾ? ಇದರಿಂದ ನಿಮ್ಮ ಶಿಕ್ಷಣಕ್ಕೆ ಸೇರಿದ ಅವಕಾಶಗಳನ್ನು ಹುಡುಕಲು ನನಗೆ ಸಹಾಯವಾಗುತ್ತದೆ.',
    hinglish: 'Batane ke liye shukriya. Aapne Class 10 kiya, Class 12 kiya, ya abhi college mein hain? Isse main aapki padhai ke hisaab se opportunities dhoondhunga.',
  },
  educationReprompt: {
    en: 'Could you tell me your education level — Class 10, Class 12, or college?',
    hi: 'आप अपना शिक्षा स्तर बता सकते हैं — कक्षा 10, कक्षा 12, या कॉलेज?',
    kn: 'ನಿಮ್ಮ ಶಿಕ್ಷಣದ ಮಟ್ಟ ಹೇಳಬಲ್ಲಿರಾ — 10 ನೇ ತರಗತಿ, 12 ನೇ ತರಗತಿ, ಅಥವಾ ಕಾಲೇಜು?',
    hinglish: 'Aap apna education level bata sakte hain — Class 10, Class 12, ya college?',
  },
  stateReprompt: {
    en: "I didn't catch the state name. Could you please repeat it?",
    hi: 'मुझे राज्य का नाम समझ नहीं आया। क्या आप दोबारा बता सकते हैं?',
    kn: 'ರಾಜ್ಯದ ಹೆಸರು ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಬಲ್ಲಿರಾ?',
    hinglish: 'Mujhe state ka naam samajh nahi aaya. Kya aap dobara bata sakte hain?',
  },
  resultsOffered: {
    en: "Thank you! Based on what you've told me, I've shortlisted a few opportunities for you. Open the Discover page to see your matches, with the best one at the top.",
    hi: 'धन्यवाद! आपकी बातों के आधार पर मैंने आपके लिए कुछ अवसर चुन लिए हैं। सबसे अच्छे मैच देखने के लिए Discover पेज खोलिए।',
    kn: 'ಧನ್ಯವಾದಗಳು! ನೀವು ಹೇಳಿದ್ದರ ಆಧಾರದ ಮೇಲೆ ನಿಮಗಾಗಿ ಕೆಲವು ಅವಕಾಶಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ್ದೇನೆ. ಅತ್ಯುತ್ತಮ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ನೋಡಲು Discover ಪುಟವನ್ನು ತೆರೆಯಿರಿ.',
    hinglish: 'Thank you! Aapki baaton ke hisaab se maine aapke liye kuch opportunities shortlist ki hain. Best matches dekhne ke liye Discover page kholiye.',
  },
  incomeReprompt: {
    en: 'Could you tell me your approximate annual family income? For example, two lakh rupees per year. If you prefer not to share, just say skip.',
    hi: 'क्या आप अपनी सालाना पारिवारिक आय बता सकते हैं? जैसे, सालाना दो लाख रुपये। अगर बताना नहीं चाहते, तो बस स्किप कहिए।',
    kn: 'ನಿಮ್ಮ ವಾರ್ಷಿಕ ಕುಟುಂಬದ ಆದಾಯ ಹೇಳಬಲ್ಲಿರಾ? ಉದಾಹರಣೆಗೆ, ವರ್ಷಕ್ಕೆ ಎರಡು ಲಕ್ಷ ರೂಪಾಯಿ. ಹೇಳಲು ಇಷ್ಟವಿಲ್ಲದಿದ್ದರೆ ಸ್ಕಿಪ್ ಎಂದು ಹೇಳಿ.',
    hinglish: 'Aapki saalana family income bata sakte hain? Jaise, saalana do lakh rupaye. Batana nahi chaha to bas skip kahie.',
  },
  thanks: {
    en: 'You are very welcome. I am always here whenever you need me. Best of luck with your application!',
    hi: 'आपका स्वागत है। जब भी ज़रूरत हो, मैं यहीं हूँ। आपके आवेदन के लिए शुभकामनाएँ!',
    kn: 'ಬಂದಿದ್ದಕ್ಕೆ ಸ್ವಾಗತ. ಬೇಕಾದಾಗಲೆಲ್ಲ ನಾನು ಇಲ್ಲಿದ್ದೇನೆ. ನಿಮ್ಮ ಅರ್ಜಿಗೆ ಶುಭವಾಗಲಿ!',
    hinglish: 'Aapka swagat hai. Jab bhi zaroorat ho, main yahin hoon. Aapke application ke liye shubhkamnayein!',
  },
  resultsGeneral: {
    en: 'You can open the Discover page to see your matches, or tell me about another situation and I will look for more opportunities.',
    hi: 'आप अपने मैच देखने के लिए Discover पेज खोल सकते हैं, या कोई और बात बताइए, मैं और अवसर खोजूँगा।',
    kn: 'ನಿಮ್ಮ ಹೊಂದಾಣಿಕೆಗಳನ್ನು ನೋಡಲು Discover ಪುಟ ತೆರೆಯಬಹುದು, ಅಥವಾ ಬೇರೆ ಪರಿಸ್ಥಿತಿ ಹೇಳಿ, ನಾನು ಇನ್ನಷ್ಟು ಅವಕಾಶಗಳನ್ನು ಹುಡುಕುತ್ತೇನೆ.',
    hinglish: 'Aap apne matches dekhne ke liye Discover page khol sakte hain, ya koi aur baat bataiye, main aur opportunities dhoondhunga.',
  },
};

const STATE_KEYWORDS = [
  'andhra', 'assam', 'bihar', 'chhattisgarh', 'delhi', 'goa', 'gujarat', 'haryana',
  'himachal', 'jharkhand', 'karnataka', 'kerala', 'madhya', 'maharashtra', 'odisha',
  'orissa', 'punjab', 'rajasthan', 'tamil', 'telangana', 'uttar', 'uttarakhand',
  'west bengal', 'bengal',
];

function matches(text: string, words: string[]): boolean {
  const lower = text.toLowerCase();
  return words.some((w) => lower.includes(w));
}

function isUnclear(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 2) return true;
  // Just filler or a single meaningless token
  if (matches(trimmed, ['hello', 'hi ', 'hey', 'hmm', 'uh', 'um']) && trimmed.length < 8) return true;
  return false;
}

export function createConversationEngine() {
  let memory: SessionMemory = { stage: 'start' };

  function reset() {
    memory = { stage: 'start' };
  }

  function replyFor(key: ReplyKey, language: Language): EngineReply {
    return { text: REPLY_TEXT[key][language] };
  }

  function respond(userText: string, language: Language): EngineReply {
    const text = userText.toLowerCase();

    // Education is remembered whenever the user mentions it
    if (text.includes('class 12') || text.includes('12th') || text.includes('class twelve') || text.includes('puc') || text.includes('12वीं') || text.includes('12 ನೇ') || text.includes('೧೨ನೇ')) {
      memory.education = 'Class 12';
    } else if (text.includes('class 10') || text.includes('10th') || text.includes('10वीं') || text.includes('10 ನೇ') || text.includes('೧೦ನೇ')) {
      memory.education = 'Class 10';
    } else if (text.includes('college') || text.includes('undergraduate') || text.includes('bachelor') || text.includes('कॉलेज') || text.includes('ಕಾಲೇಜು')) {
      memory.education = 'College';
    }

    // A state name is remembered whenever the user mentions one
    const matchedState = STATE_KEYWORDS.find((s) => text.includes(s));
    if (matchedState) {
      memory.state = matchedState;
    }

    // Income is remembered whenever the user mentions a number with lakh/rupee context
    const incomeMatch = text.match(/(\d+(?:\.\d+)?)\s*(lakh|lakhs|ಲಕ್ಷ|लाख)/);
    if (incomeMatch) {
      memory.income = `₹${incomeMatch[1]} lakh`;
    }

    switch (memory.stage) {
      case 'start': {
        if (matches(text, ['scholarship', 'scholar', 'financial', 'fee', 'fees', 'money for study', 'विद्यार्थी', 'छात्रवृत्ति', 'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ಧನ', 'पैसा'])) {
          memory.stage = 'asked-education';
          return replyFor('scholarshipEducation', language);
        }
        if (memory.education === 'Class 12' || matches(text, ['class 12', '12th', 'puc', 'passed 12', 'कक्षा 12', '12 ನೇ ತರಗತಿ'])) {
          memory.stage = 'asked-state';
          return replyFor('congratsState', language);
        }
        if (matches(text, ['government job', 'govt job', 'sarkari naukri', 'job', 'employment', 'नौकरी', 'ಉದ್ಯೋಗ', 'ಕೆಲಸ'])) {
          memory.stage = 'asked-education';
          return replyFor('jobEducation', language);
        }
        if (matches(text, ['housing', 'house', 'awas', 'aawas', 'grameen', 'मकान', 'ಮನೆ'])) {
          memory.stage = 'asked-income';
          return replyFor('housingIncome', language);
        }
        if (isUnclear(text)) {
          return replyFor('unclear', language);
        }
        memory.stage = 'asked-education';
        return replyFor('thanksEducation', language);
      }

      case 'asked-education': {
        if (memory.education || matches(text, ['class 10', 'class 12', 'college', '10th', '12th', 'कक्षा', 'ತರಗತಿ', 'कॉलेज', 'ಕಾಲೇಜು'])) {
          memory.stage = 'asked-state';
          return replyFor('congratsState', language);
        }
        return replyFor('educationReprompt', language);
      }

      case 'asked-state': {
        if (memory.state) {
          memory.stage = 'asked-income';
          return replyFor('askIncome', language);
        }
        if (isUnclear(text)) {
          return replyFor('stateReprompt', language);
        }
        memory.stage = 'asked-income';
        return replyFor('askIncome', language);
      }

      case 'asked-income': {
        if (memory.income || matches(text, ['lakh', 'rupees', 'income', 'आय', 'ಆದಾಯ', 'thousand', 'hazaar', 'hajar', 'रुपये', 'ರೂಪಾಯಿ', 'skip', 'स्किप'])) {
          memory.stage = 'results-offered';
          return replyFor('resultsOffered', language);
        }
        return replyFor('incomeReprompt', language);
      }

      case 'results-offered':
      default: {
        if (matches(text, ['thank', 'thanks', 'dhanyav', 'शुक्रिया', 'धन्यवाद', 'ಧನ್ಯವಾದ'])) {
          return replyFor('thanks', language);
        }
        return replyFor('resultsGeneral', language);
      }
    }
  }

  return { respond, reset };
}
