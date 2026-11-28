/**
 * A transparent, rule-based conversation engine for this build stage.
 * It is explicitly NOT Gemini — it exists so the voice loop is fully
 * functional today and can be swapped for an AI backend later.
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

  function respond(userText: string): EngineReply {
    const text = userText.toLowerCase();

    // Education is remembered whenever the user mentions it
    if (text.includes('class 12') || text.includes('12th') || text.includes('class twelve') || text.includes('puc') || text.includes('12वीं') || text.includes('೧೨ನೇ')) {
      memory.education = 'Class 12';
    } else if (text.includes('class 10') || text.includes('10th') || text.includes('10वीं') || text.includes('೧೦ನೇ')) {
      memory.education = 'Class 10';
    } else if (text.includes('college') || text.includes('undergraduate') || text.includes('bachelor') || text.includes('बीए') || text.includes('ಕಾಲೇಜು')) {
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
        if (matches(text, ['scholarship', 'scholar', 'financial', 'fee', 'fees', 'money for study', 'विद्यार्थी', 'छात्रवृत्ति', 'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ಧನ', 'पैसा', 'হक'])) {
          memory.stage = 'asked-education';
          return { text: 'Of course! I can help you discover scholarships. Have you completed Class 10, Class 12, or are you currently in college?' };
        }
        if (memory.education === 'Class 12' || matches(text, ['class 12', '12th', 'puc', 'passed 12'])) {
          memory.stage = 'asked-state';
          return { text: 'Congratulations! Which state do you currently live in?' };
        }
        if (matches(text, ['government job', 'govt job', 'sarkari naukri', 'job', 'employment', 'नौकरी', 'ಉದ್ಯೋಗ', 'ಕೆಲಸ'])) {
          memory.stage = 'asked-education';
          return { text: 'Of course! I can help you find government job opportunities. Have you completed Class 10, Class 12, or are you currently in college?' };
        }
        if (matches(text, ['housing', 'house', 'awas', 'aawas', 'grameen', 'मकान', 'ಮನೆ'])) {
          memory.stage = 'asked-income';
          return { text: 'I can point you toward housing support like PM Awas Yojana. What is your approximate annual family income? This will help me identify potentially relevant scholarships.' };
        }
        if (isUnclear(text)) {
          return { text: "I'm sorry, I didn't quite catch that. Could you please say it again, a little more slowly?" };
        }
        memory.stage = 'asked-education';
        return { text: "Thank you for sharing that. Have you completed Class 10, Class 12, or are you currently in college? This will help me find opportunities that match your education." };
      }

      case 'asked-education': {
        if (memory.education || matches(text, ['class 10', 'class 12', 'college', '10th', '12th'])) {
          memory.stage = 'asked-state';
          return { text: 'Congratulations! Which state do you currently live in?' };
        }
        return { text: 'Could you tell me your education level — Class 10, Class 12, or college?' };
      }

      case 'asked-state': {
        if (memory.state) {
          memory.stage = 'asked-income';
          return { text: 'Great! What is your approximate annual family income? This will help me identify potentially relevant scholarships.' };
        }
        if (isUnclear(text)) {
          return { text: "I didn't catch the state name. Could you please repeat it?" };
        }
        memory.stage = 'asked-income';
        return { text: 'Great! What is your approximate annual family income? This will help me identify potentially relevant scholarships.' };
      }

      case 'asked-income': {
        if (memory.income || matches(text, ['lakh', 'rupees', 'income', 'आय', 'ಆದಾಯ', 'thousand', 'hazaar', 'hajar'])) {
          memory.stage = 'results-offered';
          return { text: "Thank you! Based on what you've told me, I've shortlisted a few opportunities for you. Open the Discover page to see your matches, with the best one at the top." };
        }
        return { text: 'Could you tell me your approximate annual family income? For example, two lakh rupees per year. If you prefer not to share, just say skip.' };
      }

      case 'results-offered':
      default: {
        if (matches(text, ['thank', 'thanks', 'dhanyav', 'ಧನ್ಯವಾದ'])) {
          return { text: 'You are very welcome. I am always here whenever you need me. Best of luck with your application!' };
        }
        return { text: 'You can open the Discover page to see your matches, or tell me about another situation and I will look for more opportunities.' };
      }
    }
  }

  return { respond, reset };
}
