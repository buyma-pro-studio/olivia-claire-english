# Tiki-Taka Conversation & Anti-Repetition Engineering Harness

> **Incident Recorded (2026-12-26):** During live child testing, when 8-year-old Olivia bounced to new topics or spoke freely, Ms. Claire repeatedly played identical canned responses instead of responding directly to what Olivia actually said.

## Root Causes Permanently Eliminated
1. **Stale `clipId` Audio Override Bug:** Dynamic fallback responses attached static `clipId` values (`demo-general-1`, `demo-general-2`), causing `speakWithPrerecordedClip()` to replay the exact same frozen MP3 recordings word-for-word while ignoring the child's actual spoken words.
2. **Duplicate Consecutive `user` Turn Bug:** `callGeminiAPI()` and `callOpenAIAPI()` appended `params.userText` on top of `params.history` which already contained `studentMsg`, violating strict `user`/`model` alternation.
3. **Device-Local Demo Trap:** Entering the Gemini API key on PC did not transfer to the parent's Galaxy S25 Edge phone, silently leaving the phone in Demo Mode with only 2 generic fallback templates.
4. **Rigid Topic Anchoring & Formulaic Openings:** The system prompt anchored too tightly to `activeTopic.title` and allowed repetitive opening phrases across turns.

## Mandatory Non-Negotiable Invariants (Enforced by `scripts/test_tiki_taka_harness.mjs`)
1. **ZERO Mismatched Static Audio (`clipId` Guard):** Never attach a static `clipId` MP3 to any response whose spoken text dynamically incorporates the child's words or differs from the recorded MP3 verbatim.
2. **ZERO Consecutive Repetition:** Across any multi-turn conversation (live AI or fallback), Ms. Claire MUST NEVER repeat the same sentence, template, or opening 3 words across consecutive turns.
3. **100% Child-Topic Mirroring (Tiki-Taka Rule):** Every reply MUST directly acknowledge and build upon concrete words/concepts from the child's latest utterance—dropping any previous topic immediately if the child changes the subject.
4. **Strict Alternating Turn History + 429 Resilience:** API requests MUST deduplicate the trailing user message, strictly alternate `user`/`model`, start with `user`, and retry transient HTTP 429 responses cleanly before falling back.
5. **Zero Silent Demo Mode Trap:** Pasting an API key auto-activates its provider (`gemini` / `openai`), and devices without an API key display an unmistakable status banner plus a safe client-only `#setup=` transfer option so the phone never silently plays canned demo loops.

## Automated Regression Gate
Run `npm run test:harness` (automatically enforced inside `npm run build` before `tsc -b && vite build`). Any change violating Invariants 1–4 fails the build immediately.
