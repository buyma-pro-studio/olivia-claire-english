// Automated Tiki-Taka Anti-Repetition & Visual Stability Regression Harness
// Enforces all invariants recorded in .harness/CONVERSATION_REGRESSION_HARNESS.md
// Runs automatically on every `npm run test:harness` and `npm run build`!

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const aiTutorSrc = readFileSync(resolve(root, 'src/services/aiTutor.ts'), 'utf-8');
const topicsSrc = readFileSync(resolve(root, 'src/data/topics.ts'), 'utf-8');
const canvasSrc = readFileSync(resolve(root, 'src/components/ExpressiveClaireCanvas.tsx'), 'utf-8');

const failures = [];

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

// 1. Invariant #1: ZERO static clipId attached to dynamic Demo/Tiki-Taka responses in generateSmartDemoReply
const demoFnStart = aiTutorSrc.indexOf('export function generateSmartDemoReply');
const demoFnEnd = aiTutorSrc.indexOf('export function buildGeminiContents');
assert(demoFnStart !== -1 && demoFnEnd > demoFnStart, 'generateSmartDemoReply / buildGeminiContents exports missing');
const demoBody = aiTutorSrc.slice(demoFnStart, demoFnEnd);
assert(
  !/clipId\s*:/.test(demoBody),
  'HARNESS VIOLATION [Invariant #1]: Dynamic demo replies MUST NOT attach static clipId MP3s (causes frozen repeated audio ignoring Olivia’s words!).',
);

// 2. Invariant #2: Explicit anti-repetition guard + recent teacher openings tracking
assert(
  aiTutorSrc.includes('pickNonRepeating') && aiTutorSrc.includes('recentTeacherOpenings'),
  'HARNESS VIOLATION [Invariant #2]: Anti-repetition guards (pickNonRepeating + recentTeacherOpenings) must be active.',
);

// 3. Invariant #3: 100% Child-Topic Mirroring & Instant Topic Pivot in System Prompt
assert(
  aiTutorSrc.includes('INSTANT TOPIC PIVOT') && aiTutorSrc.includes('latestUserText'),
  'HARNESS VIOLATION [Invariant #3]: System prompt must enforce INSTANT TOPIC PIVOT and inject latestUserText.',
);

// 4. Invariant #4: Strict alternating user/model turn deduplication (no duplicate trailing user turns)
assert(
  aiTutorSrc.includes('buildGeminiContents') &&
    aiTutorSrc.includes('trimmed.pop()') &&
    aiTutorSrc.includes('trimmedHistory.pop()'),
  'HARNESS VIOLATION [Invariant #4]: Both Gemini and OpenAI API callers must strip duplicate trailing user messages.',
);

// 5. Invariant #5: Zero-topic free-talk default + auto-provider promotion when API key exists
const firstTopicMatch = topicsSrc.match(/id:\s*'([^']+)'/);
assert(
  firstTopicMatch?.[1] === 'olivia-free-chat',
  `HARNESS VIOLATION [Invariant #5]: First default topic must be 'olivia-free-chat' (got '${firstTopicMatch?.[1]}').`,
);
assert(
  aiTutorSrc.includes("if (effectiveProvider === 'demo')"),
  'HARNESS VIOLATION [Invariant #5]: Auto-promote provider when Gemini/OpenAI API key is entered.',
);

// 6. Invariant #6: Selectable Big Tech Intensity & 5:1 Pure Tiki-Taka Wavelength Protection
assert(
  aiTutorSrc.includes('export function shouldWeaveBigTechNow') &&
    aiTutorSrc.includes('PURE JOYFUL TIKI-TAKA') &&
    aiTutorSrc.includes('GENTLE BIG-TECH CURIOSITY SPARK'),
  'HARNESS VIOLATION [Invariant #6]: 5:1 Big Tech cadence (shouldWeaveBigTechNow) and Pure Joyful Tiki-Taka mode must be present.',
);

// 7. Invariant #7: Zero-Flash Double-Buffered Teacher Stage (No background flash / no 2.2s pose flickering!)
assert(
  !canvasSrc.includes('talkGestureBeat') &&
    !canvasSrc.includes('animate-ping') &&
    canvasSrc.includes('overlaySrc') &&
    canvasSrc.includes('baseSrc'),
  'HARNESS VIOLATION [Invariant #7]: ExpressiveClaireCanvas must use double-buffered zero-flash crossfade without 2.2s pose flickering or ping/halo flashes.',
);

if (failures.length > 0) {
  console.error('❌ TIKI-TAKA & VISUAL STABILITY REGRESSION HARNESS FAILED:');
  for (const f of failures) {
    console.error('  -', f);
  }
  process.exit(1);
}

console.log('✅ Tiki-Taka & Visual Stability Regression Harness PASSED (7/7 invariants verified)!');
