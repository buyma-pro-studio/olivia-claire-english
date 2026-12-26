# Tiki-Taka Conversation Anti-Repetition Harness Rule

Whenever modifying conversation logic (`src/services/aiTutor.ts`, `src/services/speechEngine.ts`, `src/App.tsx`, `src/components/FaceTimeCallView.tsx`):

1. **NEVER** attach a static pre-recorded `clipId` MP3 to a dynamic reply whose text includes or responds to the child's custom input. Static `clipId` is strictly permitted ONLY for verbatim fixed starter greetings.
2. **ALWAYS** ensure Ms. Claire's reply directly references concrete words/ideas from the child's latest utterance and immediately pivots when the child jumps to a new topic—never anchoring back to an older topic card.
3. **NEVER** allow consecutive turns to repeat the same opening phrase or response template (both in LLM system prompt and in offline/demo fallback).
4. **ALWAYS** maintain strict `user`/`model` turn alternation with zero duplicate trailing user messages when calling Gemini or OpenAI APIs.
5. **ALWAYS** run `npm run test:harness` (also executed by `npm run build`) after any change to verify all 5 Tiki-Taka invariants pass with zero regressions.
