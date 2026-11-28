# Project memory

## Product intent & audience

- **Jansaathi Civic Navigator**: voice-first civic web app helping Indian citizens discover scholarships and government opportunities via natural conversation and interactive checklists.
- Primary audience: Indian citizens, often students or families seeking financial-aid eligibility; multilingual needs (English, Hindi, Kannada, Hinglish).
- Conversation flow currently collects: education level (Class 10 / Class 12 / college) → state of residence → approximate annual family income → intended to match scholarships.

## Brand personality & voice

- Warm, encouraging, respectful assistant ("Congratulations!", "Of course! I can help…").
- Honest about capabilities: local rule-based engine is explicitly labeled on-screen, not presented as AI/Gemini.
- Error messages are friendly and recoverable; text input always remains as a fallback.

## Visual design & UX direction

- Existing frontend is finalized and must be preserved exactly: current UI, branding, navigation, colors, components, and layouts.
- Core conversation surface is `AssistantScreen` with: microphone button, live listening indicator (dashed "listening" bubble showing interim transcript), chat bubbles for completed user/assistant messages, language selector, audio on/off (mute/unmute) toggle, text input fallback, and dismissible error banners with "Try again"/"Dismiss".
- Tech stack: Vite + React + JSX, Tailwind CSS, `lucide-react` icons, `@/` path alias → `src/`. No extra UI/icon/theme packages.

## Decisions, constraints & rationale

- Voice uses browser Web Speech API only: `SpeechRecognition`/`webkitSpeechRecognition` for STT and `SpeechSynthesis` for TTS. No paid dependencies, no API keys exposed.
- Languages mapped: English `en-IN`, Hindi `hi-IN`, Kannada `kn-IN`, Hinglish → `en-IN` fallback preserving Hindi words where recognized. Changing language restarts recognition cleanly without page refresh.
- TTS: language-matched voice, stops previous utterance before new one, never repeats the same response, mute/unmute controls output, mic tap interrupts assistant mid-speech.
- Single active recognition session enforced; cleanup on unmount; recognition errors handled without crashing.
- Local conversation engine is rule-based with session memory (education, state, income); single entry point designed to be swapped for Gemini AI integration later — do not conflate the two.
- Known limitation: browser STT generally requires internet and Chrome; unsupported browsers disable the mic and rely on text input.

## Open questions & assumptions

- Gemini AI integration is planned separately; current engine is intentionally placeholder, not AI.
- Actual microphone/STT loop needs hands-on verification in Chrome (not testable headless).
- Scholarship matching logic from collected profile data is not yet implemented.