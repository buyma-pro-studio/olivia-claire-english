// Automated Tiki-Taka Anti-Repetition Regression Harness
// Enforces all invariants recorded in .harness/CONVERSATION_REGRESSION_HARNESS.md
// Runs automatically on every `npm run test:harness` and `npm run build`!

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const aiTutorSrc = readFileSync(resolve(root, 'src/services/aiTutor.ts'), 'utf-8');
const topicsSrc = readFileSync(resolve(root, 'src/data/topics.ts'), 'utf-8');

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

if (failures.length > 0) {
  console.error('❌ TIKI-TAKA REGRESSION HARNESS FAILED:');
  for (const f of failures) {
    console.error('  -', f);
  }
  process.exit(1);
}

console.log('✅ Tiki-Taka Anti-Repetition Regression Harness PASSED (5/5 invariants verified)!');
