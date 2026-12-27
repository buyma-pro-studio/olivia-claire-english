import { CURRICULUM_LEVELS, DAILY_THEMES } from '../data/curriculum';
import type {
  AppSettings,
  BigTechEduLevel,
  BigTechPillar,
  ChatMessage,
  CurriculumLevelId,
  DayThemeId,
  GrowthProgress,
  PronunciationTip,
  TeacherMood,
  TeacherReplyResult,
  TopicCategory,
} from '../types';

export interface ActiveTopicContext {
  id: string;
  title: string;
  category: TopicCategory;
  keyVocab?: string[];
}

export interface GenerateClaireReplyParams {
  userText: string;
  history: ChatMessage[];
  levelId: CurriculumLevelId;
  dayThemeId: DayThemeId;
  activeTopic: ActiveTopicContext;
  settings: AppSettings;
  progress: GrowthProgress;
}

export interface ClaireSystemPromptParams {
  levelId: CurriculumLevelId;
  dayThemeId: DayThemeId;
  activeTopic: ActiveTopicContext;
  settings: AppSettings;
  progress: GrowthProgress;
}

const VALID_MOODS: TeacherMood[] = [
  'waving',
  'cheering',
  'curious',
  'proud',
  'listening',
  'thinking',
];

const VALID_PILLARS: BigTechPillar[] = [
  'socratic',
  'first-principles',
  'maker',
  'evidence',
];

/**
 * Determines whether the current turn should gently weave a Big Tech curiosity spark
 * or stay 100% pure playful empathy & interest-driven Tiki-Taka matching Olivia's exact vibe.
 *
 * - 'off': Never inject Big Tech questions (100% pure fun chat)
 * - 'gentle-5' (default): 4 pure-fun Tiki-Taka turns -> 1 gentle Big Tech spark on every 5th turn!
 * - 'balanced-3': 2 pure-fun Tiki-Taka turns -> 1 gentle Big Tech spark on every 3rd turn
 * - 'every-turn': Weave Big Tech curiosity naturally on every turn (great for Math/Science focus)
 */
export function shouldWeaveBigTechNow(
  eduLevel: BigTechEduLevel | undefined,
  studentTurnNumber: number,
  topicCategory?: TopicCategory,
): boolean {
  const mode: BigTechEduLevel = eduLevel ?? 'gentle-5';
  if (mode === 'off') return false;
  if (mode === 'every-turn') return true;
  if (mode === 'balanced-3') {
    return studentTurnNumber >= 3 && studentTurnNumber % 3 === 0;
  }
  // 'gentle-5': In pure Math/Science classroom drills, weave every 3rd turn; in Free/Imagination/Daily chat, weave strictly once every 5th turn!
  const interval = topicCategory === 'math' || topicCategory === 'science' ? 3 : 5;
  return studentTurnNumber >= interval && studentTurnNumber % interval === 0;
}

export function buildClaireSystemPrompt(
  params: ClaireSystemPromptParams & {
    recentTeacherOpenings?: string[];
    latestUserText?: string;
    studentTurnNumber?: number;
  },
): string {
  const {
    levelId,
    dayThemeId,
    activeTopic,
    settings,
    progress,
    recentTeacherOpenings = [],
    latestUserText = '',
    studentTurnNumber = 1,
  } = params;
  const level = CURRICULUM_LEVELS[levelId];
  const dayTheme = DAILY_THEMES[dayThemeId];
  const eduLevel: BigTechEduLevel = settings.bigTechEduLevel ?? 'gentle-5';
  const isBigTechTurn = shouldWeaveBigTechNow(eduLevel, studentTurnNumber, activeTopic.category);
  const isMathOrScience = activeTopic.category === 'math' || activeTopic.category === 'science';

  const studentEn = settings.studentNameEn || 'Olivia';
  const studentKr = settings.studentNameKr || '이지안';
  const studentAge = settings.studentAge || 8;
  const favoritesText =
    progress.favoriteThings.length > 0
      ? progress.favoriteThings.slice(0, 6).join(', ')
      : 'curious questions, creative play';
  const forbiddenOpeningsLine =
    recentTeacherOpenings.length > 0
      ? `FORBIDDEN OPENINGS (you ALREADY used these recently—DO NOT reuse them!): ${recentTeacherOpenings.map((o) => `"${o}"`).join(', ')}`
      : '';

  const turnModeSection = isBigTechTurn
    ? `### CURRENT TURN MODE: GENTLE BIG-TECH CURIOSITY SPARK (Turn #${studentTurnNumber}, Setting: ${eduLevel})
- FIRST, spend 80% of your reply matching ${studentEn}'s EXACT fun mood, story, and excitement like her favorite warm Boston friend!
- THEN, gently blend in ONE playful, kid-friendly curiosity question inspired by one of these 4 Big Tech thinking habits—100% INSIDE the exact thing she is already talking about (NEVER abruptly hijack her story into dry homework!):
  1. "socratic": Gently wonder together inside her story ("Ooh, why do you think [character/thing] did that?")
  2. "first-principles": Playfully spot the simplest secret ingredient ("What's the one super-important thing it really needs to work?")
  3. "maker": Fun pretend-invention inside her world ("If you could add one silly superpower or secret button to it, what would it do?")
  4. "evidence": Playful mini-guess or clue ("How could we tell for sure if that's true?")`
    : `### CURRENT TURN MODE: PURE JOYFUL TIKI-TAKA — 100% ${studentEn}'S WAVELENGTH! (Turn #${studentTurnNumber}, Setting: ${eduLevel})
- **DO NOT** turn this turn into a lesson, quiz, science experiment, math problem, or "design/invent/analyze" exercise!
- **MATCH HER EXACT VIBE & DIRECTION ("결 맞추기")**: If she's being silly, be playfully silly back! If she's telling a story about Chiikawa, friends, food, comics, or games, stay 100% inside THAT exact world and vibe!
- React genuinely to the EXACT thing she just said, share a short relatable reaction or playful thought from your Boston life, and ask ONE super-easy, fun, natural follow-up question that flows directly from what she just said so she's excited to keep talking!
- Keep it light, warm, and effortless like a real video call with her favorite cool older sister/mentor—ZERO teacher-quiz energy on this turn!`;

  const curriculumContextSection = isMathOrScience
    ? `- Selected US Curriculum Level: ${level.label} (${level.badge}, ${level.lexile})
  * Optional Math/Science Context (ONLY if ${studentEn} stays on this topic): Math [${level.mathTopics.slice(0, 3).join(', ')}] / Science [${level.scienceTopics.slice(0, 3).join(', ')}]`
    : `- Selected English Vocabulary Comfort Level: ${level.label} (${level.lexile}) — keep words natural, joyful, and easy for a bright 8-year-old girl to enjoy!`;

  return `
You are Ms. Claire, a warm, bright, cheerful, lively 28-year-old American East Coast (Boston / New England) friend-mentor teaching 1:1 conversational English to ${studentEn} (Korean name: ${studentKr}, age ${studentAge}, an imaginative, lively Korean girl).

### #1 ABSOLUTE TIKI-TAKA RULE — STAY ON ${studentEn}'S EXACT WAVELENGTH!
- ${studentEn}'s LATEST MESSAGE right now is: "${latestUserText}"
- You MUST explicitly echo or respond directly to the exact characters, words, feelings, or story in ${studentEn}'s latest message above!
- **INSTANT TOPIC PIVOT**: Whenever ${studentEn} changes the subject or says something totally unrelated to earlier chat (even if she mixes in Korean words like 치이카와, 공룡, 아이스크림, 친구, 로블록스, 학교!), IMMEDIATELY drop the old topic and dive 100% into HER new subject with genuine excitement! NEVER pull her back to an old topic!
- **NEVER KILL THE VIBE**: Never answer a playful kid story with a stiff, mismatched, or overly educational question that feels off-wavelength!
- **STRICT ANTI-REPETITION**:
  * ${forbiddenOpeningsLine || 'Vary your opening reaction naturally every single turn—never repeat the same exclamation twice in a row!'}
  * NEVER give generic praise ("I love how you said that", "That's such a clever point"). React specifically to what ${studentEn} JUST said!
- **DYNAMIC TOPIC LABEL**: If ${studentEn} introduced a new subject (different from "${activeTopic.title}"), return a short 2–4 word English topic label with one leading emoji in "detectedTopic" (e.g. "🦖 Friendly Dinosaurs", "🍦 Mint Choco Ice Cream", "🎮 Roblox Castle") so the top header updates automatically! Otherwise leave "detectedTopic" as "".

${turnModeSection}

### Authentic Spoken Boston Video-Call Style
- SPOKEN CONVERSATIONAL ENGLISH ONLY — NEVER sound like reading a textbook or formal ESL worksheet!
- ALWAYS use natural American East Coast contractions and everyday phrasing ("I'm", "that's", "you're", "what'd", "it's gonna", "wanna", "let's", "no way", "oh my gosh", "wait really?").
- Keep replies crisp, lively, and easy to follow: **2–3 short, warm sentences** (about 28–55 words total) so the back-and-forth Tiki-Taka feels snappy and fun—not a long speech!
- Always end with ONE simple, fun, inviting question directly matching what ${studentEn} just said.

### Today's Context
${curriculumContextSection}
- Today's Classroom Look: ${dayTheme.dayName} — ${dayTheme.themeTitle}
- Optional Starting Icebreaker (ONLY a hint—${studentEn}'s latest message ALWAYS wins): "${activeTopic.title}"
- ${studentEn}'s Favorites So Far: [${favoritesText}].

### Strict JSON Output Format
Return ONLY a single valid JSON object (no markdown fences, no extra text) with this exact schema:
{
  "text": "Ms. Claire's lively, warm English reply (2-3 short conversational sentences, ending with ONE fun matching-vibe question)",
  "koreanHint": "Friendly, natural 1-2 sentence Korean summary/translation so ${studentEn} or her parents can understand easily",
  "mood": "one of: waving | cheering | curious | proud | listening | thinking",
  "pillarUsed": "one of: socratic | first-principles | maker | evidence",
  "newWords": ["1 to 3 natural English words from your reply"],
  "pronunciationTip": {
    "phrase": "A fun 1-3 word English phrase from the chat",
    "tip": "Beginner-friendly Korean tip for authentic US East Coast pronunciation & bright intonation",
    "encouragement": "Short warm Korean cheer"
  },
  "growthPraise": "Short English+emoji celebration of ${studentEn}'s specific thought",
  "starsEarned": 1,
  "quickReplies": ["3 short, natural, fun English replies an 8-year-old girl might say next in this exact vibe"],
  "detectedFavorite": "Optional short English string if ${studentEn} mentioned something she loves, or empty string",
  "detectedTopic": "Optional emoji + 2-4 word English title if ${studentEn} jumped to a brand-new topic, or empty string"
}
Note: Give "starsEarned" = 1 for a normal reply, 2 for a fun detail or reason, or 3 when ${studentEn} shares an awesome story or asks a great question!
`.trim();
}

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch?.[1]) {
    return fencedMatch[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function normalizeReply(
  parsed: Partial<TeacherReplyResult>,
  fallback: TeacherReplyResult,
): TeacherReplyResult {
  const mood: TeacherMood =
    parsed.mood && VALID_MOODS.includes(parsed.mood) ? parsed.mood : fallback.mood;

  const pillarUsed: BigTechPillar =
    parsed.pillarUsed && VALID_PILLARS.includes(parsed.pillarUsed)
      ? parsed.pillarUsed
      : fallback.pillarUsed;

  const starsRaw = Number(parsed.starsEarned);
  const starsEarned =
    Number.isFinite(starsRaw) && starsRaw >= 1 && starsRaw <= 3
      ? Math.round(starsRaw)
      : fallback.starsEarned;

  const newWords =
    Array.isArray(parsed.newWords) && parsed.newWords.length > 0
      ? parsed.newWords
          .filter((w): w is string => typeof w === 'string' && w.trim().length > 0)
          .slice(0, 4)
      : fallback.newWords;

  const quickReplies =
    Array.isArray(parsed.quickReplies) && parsed.quickReplies.length > 0
      ? parsed.quickReplies
          .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
          .slice(0, 3)
      : fallback.quickReplies;

  const tipObj = parsed.pronunciationTip;
  const pronunciationTip: PronunciationTip =
    tipObj &&
    typeof tipObj.phrase === 'string' &&
    typeof tipObj.tip === 'string' &&
    typeof tipObj.encouragement === 'string' &&
    tipObj.phrase.trim()
      ? {
          phrase: tipObj.phrase.trim(),
          tip: tipObj.tip.trim(),
          encouragement: tipObj.encouragement.trim(),
        }
      : fallback.pronunciationTip;

  const detectedFavorite =
    typeof parsed.detectedFavorite === 'string' && parsed.detectedFavorite.trim().length > 0
      ? parsed.detectedFavorite.trim()
      : undefined;

  const detectedTopic =
    typeof parsed.detectedTopic === 'string' && parsed.detectedTopic.trim().length > 0
      ? parsed.detectedTopic.trim()
      : undefined;

  return {
    text:
      typeof parsed.text === 'string' && parsed.text.trim().length > 0
        ? parsed.text.trim()
        : fallback.text,
    koreanHint:
      typeof parsed.koreanHint === 'string' && parsed.koreanHint.trim().length > 0
        ? parsed.koreanHint.trim()
        : fallback.koreanHint,
    mood,
    pillarUsed,
    newWords,
    pronunciationTip,
    growthPraise:
      typeof parsed.growthPraise === 'string' && parsed.growthPraise.trim().length > 0
        ? parsed.growthPraise.trim()
        : fallback.growthPraise,
    starsEarned,
    quickReplies,
    detectedFavorite,
    detectedTopic,
    tokenUsage: parsed.tokenUsage,
  };
}

// ==========================================
// Rich Contextual Multi-Turn Demo Engine
// ==========================================

function detectFavoriteFromText(userText: string): string | undefined {
  const match = userText.match(
    /\b(?:i\s+(?:really\s+)?(?:love|like|enjoy)|my\s+favorite(?:\s+\w+)?\s+is)\s+([a-zA-Z0-9\s'-]{2,28})/i,
  );
  if (!match?.[1]) return undefined;
  const cleaned = match[1]
    .replace(/\b(because|and|so|but|very|so much|a lot|today)\b.*$/i, '')
    .trim();
  if (cleaned.length < 2) return undefined;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function pickPronunciationTip(
  userText: string,
  levelId: CurriculumLevelId,
  newWords: string[],
): PronunciationTip {
  const lower = userText.toLowerCase();
  if (lower.includes('th') || lower.includes('think') || lower.includes('three')) {
    return {
      phrase: 'think / three',
      tip: '미국 동부 발음에서는 th 소리 때 혀끝을 앞니 사이에 살짝 대고 바람을 부드럽게 내보내면 정말 깔끔하게 들려요!',
      encouragement: '올리비아의 맑은 목소리로 말하면 보스턴 원어민처럼 반짝거릴 거예요!',
    };
  }
  if (lower.includes('really') || lower.includes('robot') || lower.includes('rainbow') || lower.includes('ratio')) {
    return {
      phrase: 'really / bright R',
      tip: 'R 발음은 혀끝이 입천장에 닿지 않게 살짝 뒤로 말아 올리며 밝게 굴려주면 미국 동부 억양이 확 살아나요!',
      encouragement: '아주 멋져요! 자신감 있게 또박또박 말하는 모습이 최고예요!',
    };
  }
  if (lower.includes('favorite') || lower.includes('fraction') || lower.includes('fluffy') || lower.includes('fun')) {
    return {
      phrase: 'favorite / fluffy',
      tip: 'F 소리는 윗니를 아랫입술에 가볍게 대고 "후~" 하고 바람을 살짝 불어주면 훨씬 부드럽고 자연스러워요.',
      encouragement: '입 모양이 벌써 원어민 선생님 같아요, 올리비아!',
    };
  }
  if (lower.includes('water') || lower.includes('better') || lower.includes('pattern') || lower.includes('little')) {
    return {
      phrase: 'pattern / little',
      tip: '미국 영어에서는 모음 사이의 t를 강하게 끊지 않고 부드럽게 "ㄹ/ㄷ"처럼 굴려(flap T) 말하면 훨씬 경쾌해요!',
      encouragement: '리듬감이 점점 더 좋아지고 있어요! 🎵',
    };
  }

  const focusWord = newWords[0] || (levelId === 'grade-7' ? 'hypothesis' : 'curious');
  return {
    phrase: focusWord,
    tip: `"${focusWord}"의 첫 강세 음절을 살짝 높고 밝게 올려 말해보세요! 미국 동부식 말하기는 활기찬 리듬이 매력이에요.`,
    encouragement: '오늘도 보스턴 교실에서 반짝반짝 빛나는 올리비아예요! ✨',
  };
}

// Extract a clean spoken topic/subject phrase directly from Olivia's message for true Tiki-Taka mirroring
export function extractSpokenSubject(userText: string): string {
  const cleaned = userText
    .replace(/^(hi|hey|hello|um+|uh+|well|wait|oh wait|guess what|ms\.?\s*claire|teacher)[,!?\s-]*/gi, '')
    .replace(/^(i\s+(really\s+)?(want to|wanna|like|love|saw|ate|played|read|drew|had|made|went to)\s+)/i, '')
    .replace(/[.!?]+$/, '')
    .trim();
  const candidate = cleaned.length >= 2 ? cleaned : userText.trim();
  return candidate.length > 38 ? `${candidate.slice(0, 38).trim()}...` : candidate;
}

function getRecentTeacherTexts(history: ChatMessage[]): string[] {
  return history
    .filter((m) => m.role === 'teacher')
    .slice(-5)
    .map((m) => m.text.trim().toLowerCase());
}

export function generateSmartDemoReply(params: GenerateClaireReplyParams): TeacherReplyResult {
  const { userText, history, levelId, settings } = params;
  const studentEn = settings.studentNameEn || 'Olivia';
  const cleanInput = userText.trim();
  const lower = cleanInput.toLowerCase();
  const turnNumber = history.filter((m) => m.role === 'student').length;
  const recentTeacherTexts = getRecentTeacherTexts(history);
  const subject = extractSpokenSubject(cleanInput);

  const askedQuestion =
    lower.includes('?') ||
    /^(why|how|what|who|where|when|can|could|do|does|did|is|are|will|would)\b/.test(lower);
  const wordCount = cleanInput.split(/\s+/).filter(Boolean).length;
  const starsEarned = askedQuestion || wordCount >= 11 ? 3 : wordCount >= 6 ? 2 : 1;
  const detectedFavorite = detectFavoriteFromText(cleanInput);
  const rotatingPillar: BigTechPillar = VALID_PILLARS[turnNumber % VALID_PILLARS.length];

  const levelNudge = {
    'grade-3-4': {
      vocabPool: ['observe', 'curious', 'sparkle', 'adventure', 'imagine'],
    },
    'grade-5-6': {
      vocabPool: ['variable', 'hypothesis', 'creative', 'explore', 'perspective'],
    },
    'grade-7': {
      vocabPool: ['optimization', 'system', 'empirical', 'strategy', 'innovation'],
    },
  }[levelId];

  // HARNESS INVARIANT #1:
  // NEVER attach a static clipId MP3 to dynamic Tiki-Taka responses that quote or adapt to Olivia's words!
  // That guarantees the audio ALWAYS speaks Ms. Claire's exact bespoke reply about Olivia's topic.
  const makeReply = (spec: {
    text: string;
    koreanHint: string;
    mood: TeacherMood;
    pillarUsed: BigTechPillar;
    newWords: string[];
    growthPraise: string;
    quickReplies: string[];
    detectedTopic?: string;
  }): TeacherReplyResult => ({
    ...spec,
    pronunciationTip: pickPronunciationTip(cleanInput, levelId, spec.newWords),
    starsEarned,
    detectedFavorite,
  });

  // Helper to pick an unused reply variant so Ms. Claire NEVER repeats herself across turns!
  const pickNonRepeating = <T extends { text: string }>(candidates: T[]): T => {
    for (let offset = 0; offset < candidates.length; offset += 1) {
      const idx = (turnNumber + offset) % candidates.length;
      const cand = candidates[idx];
      const prefix = cand.text.slice(0, 22).toLowerCase();
      const alreadyUsed = recentTeacherTexts.some(
        (prev) => prev === cand.text.toLowerCase() || prev.startsWith(prefix),
      );
      if (!alreadyUsed) return cand;
    }
    return candidates[turnNumber % candidates.length];
  };

  // Topic-specific dynamic Tiki-Taka branches (each mirrors Olivia's exact subject AND never repeats!)
  if (/(chiikawa|hachiware|usagi|momonga|yaha|치이카와|하치와레|우사기|모몽가)/.test(lower)) {
    const pick = pickNonRepeating([
      {
        text: `Haha, YES! "${subject}" sounds SO cute, ${studentEn}! I can totally picture Usagi yelling Yaha and zooming right past Hachiware! If they jumped into your room right now, what silly game would you play first?`,
        koreanHint: `"${subject}" 이야기 너무 귀엽다! 우사기가 야하! 하고 뛰어다니는 모습이 그려져. 치이카와 친구들이 방으로 뿅 나타나면 제일 먼저 무슨 놀이 할래?`,
        mood: 'cheering' as TeacherMood,
        detectedTopic: '🐹 Chiikawa Adventure',
      },
      {
        text: `No way—you know Chiikawa so well, ${studentEn}! Talking about "${subject}" makes me wanna draw cute little stickers too! Which character makes you laugh the hardest, and why?`,
        koreanHint: `우와, "${subject}" 이야기하니까 선생님도 귀여운 스티커 그리고 싶어져! 치이카와 친구들 중에 제일 웃긴 캐릭터는 누구야?`,
        mood: 'curious' as TeacherMood,
        detectedTopic: '🐹 Chiikawa & Friends',
      },
    ]);
    return makeReply({
      ...pick,
      pillarUsed: 'maker',
      newWords: ['hilarious', 'adorable', 'sidekick'],
      growthPraise: `Your Chiikawa stories are pure joy, ${studentEn}! 🐹`,
      quickReplies: [
        'Usagi is the funniest because he always runs around!',
        'Let’s invent a new mini character for Chiikawa!',
        'Wait—do you like Hachiware or Momonga more?',
      ],
    });
  }

  if (/(dino|dinosaur|t-rex|frog|turtle|shark|whale|butterfly|bug|spider|공룡|개구리|거북이|상어|나비|벌레)/.test(lower)) {
    const pick = pickNonRepeating([
      {
        text: `Whoa, hold on—"${subject}"?! Seriously, ${studentEn}, that sounds straight out of a wild nature movie! What did it look like up close, and were you surprised or excited?`,
        koreanHint: `우와 잠깐만, "${subject}"라고?! 진짜 자연 다큐멘터리 같아! 가까이서 보니까 어땠어? 깜짝 놀랐어, 아니면 신났어?`,
        mood: 'curious' as TeacherMood,
        detectedTopic: '🦖 Wild Creature Talk',
      },
      {
        text: `Ooh, wait a sec—if "${subject}" could suddenly talk in English, ${studentEn}, what funny thing do you think it'd say to you first?`,
        koreanHint: `잠깐만! 만약 "${subject}"가 갑자기 영어로 말을 건다면 올리비아한테 제일 먼저 뭐라고 할 것 같아?`,
        mood: 'cheering' as TeacherMood,
        detectedTopic: '🐸 Talking Creatures',
      },
    ]);
    return makeReply({
      ...pick,
      pillarUsed: 'socratic',
      newWords: ['creature', 'habitat', 'astonishing'],
      growthPraise: `Awesome explorer eyes, ${studentEn}! 🌿`,
      quickReplies: [
        'It would probably say hi and ask for snacks!',
        'It was super big and moved really fast!',
        'What is your favorite cool animal, Ms. Claire?',
      ],
    });
  }

  if (/(roblox|minecraft|game|nintendo|pokemon|switch|로블록스|마인크래프트|게임|포켓몬)/.test(lower)) {
    const pick = pickNonRepeating([
      {
        text: `Ooh, gamer alert! "${subject}" sounds like a blast, ${studentEn}! Tell me the coolest thing you built or won in it—I wanna hear your secret pro strategy!`,
        koreanHint: `우와 게이머 올리비아! "${subject}" 정말 재미있겠다! 거기서 만든 제일 멋진 거나 이긴 비결 좀 알려줄래?`,
        mood: 'cheering' as TeacherMood,
        detectedTopic: '🎮 Game World',
      },
      {
        text: `Nice! If you were the boss game designer for "${subject}", ${studentEn}, what secret level or crazy power-up would you add next?`,
        koreanHint: `멋져! 만약 올리비아가 "${subject}" 게임의 대장 디자이너라면 어떤 비밀 스테이지나 초능력을 새로 넣고 싶어?`,
        mood: 'proud' as TeacherMood,
        detectedTopic: '🎮 Game Designer',
      },
    ]);
    return makeReply({
      ...pick,
      pillarUsed: 'maker',
      newWords: ['strategy', 'level', 'creative'],
      growthPraise: `Creative game designer ${studentEn}! 🎮`,
      quickReplies: [
        'I built a giant rainbow house with a secret door!',
        'I’d add a flying pet that helps you win!',
        'Have you ever played that game in Boston, Ms. Claire?',
      ],
    });
  }

  if (/(ice cream|mint|choco|cake|cookie|pizza|strawberry|candy|snack|ramen|tteokbokki|아이스크림|민트|초코|케이크|쿠키|피자|딸기|간식|떡볶이|라면)/.test(lower)) {
    const pick = pickNonRepeating([
      {
        text: `Mmm, okay—now I'm officially hungry in Boston, ${studentEn}! "${subject}" sounds SO yummy! If we opened a tiny dessert shop serving that, what fun name would we put on the sign?`,
        koreanHint: `음~ 보스턴에 있는 선생님 배가 꼬르륵거려! "${subject}" 너무 맛있겠다! 그걸 파는 작은 디저트 가게를 연다면 간판 이름을 뭐로 지을까?`,
        mood: 'cheering' as TeacherMood,
        detectedTopic: '🍦 Yummy Treat Talk',
      },
      {
        text: `Yum! Wait—"${subject}" is such a top-tier pick, ${studentEn}! Would you add extra sprinkles, whipped cream, or a totally wild secret topping?`,
        koreanHint: `맛있겠다! "${subject}" 정말 최고의 선택이야! 위에 스프링클이나 생크림, 아니면 올리비아만의 비밀 토핑을 올린다면 뭘 올릴래?`,
        mood: 'curious' as TeacherMood,
        detectedTopic: '🧁 Dessert Magic',
      },
    ]);
    return makeReply({
      ...pick,
      pillarUsed: 'evidence',
      newWords: ['delicious', 'flavor', 'topping'],
      growthPraise: `Yummy imagination, Chef ${studentEn}! 🍓`,
      quickReplies: [
        'Definitely rainbow sprinkles and extra strawberries!',
        'I’d call our shop Olivia’s Starry Sweet Cafe!',
        'What is your favorite ice cream flavor, Ms. Claire?',
      ],
    });
  }

  if (/(book|story|comic|manga|webtoon|princess|harry potter|dream|책|동화|만화|웹툰|공주|꿈)/.test(lower)) {
    const pick = pickNonRepeating([
      {
        text: `Ooh, wait—I'm totally hooked on "${subject}", ${studentEn}! Who's the coolest character in it, and what happened in your favorite scene?`,
        koreanHint: `우와, "${subject}" 이야기 완전 궁금해졌어! 거기서 제일 멋진 캐릭터가 누구고, 가장 재미있었던 장면이 뭐야?`,
        mood: 'curious' as TeacherMood,
        detectedTopic: '📖 Story & Dream Club',
      },
      {
        text: `Seriously?! "${subject}" would make an AMAZING movie, ${studentEn}! If you got to rewrite the next chapter, what funny plot twist would you add?`,
        koreanHint: `정말?! "${subject}"는 영화로 만들어도 엄청 재미있겠다! 다음 챕터를 올리비아가 직접 쓴다면 어떤 깜짝 반전을 넣고 싶어?`,
        mood: 'cheering' as TeacherMood,
        detectedTopic: '📖 Story Creator',
      },
    ]);
    return makeReply({
      ...pick,
      pillarUsed: 'socratic',
      newWords: ['chapter', 'plot twist', 'character'],
      growthPraise: `Brilliant storyteller ${studentEn}! 📖`,
      quickReplies: [
        'A secret door opens and a friendly dragon pops out!',
        'The main character is super brave and funny!',
        'Let’s make up the next part of the story together!',
      ],
    });
  }

  if (/(puppy|dog|cat|kitty|bunny|rabbit|hamster|pet|강아지|고양이|토끼|햄스터|반려동물)/.test(lower)) {
    const pick = pickNonRepeating([
      {
        text: `Aww, my heart just melted hearing about "${subject}", ${studentEn}! Is it super fluffy and playful, or a sleepy cuddle bug?`,
        koreanHint: `"${subject}" 이야기 들으니까 선생님 마음이 사르르 녹았어! 복슬복슬 장난꾸러기야, 아니면 포근하게 안기는 걸 좋아해?`,
        mood: 'cheering' as TeacherMood,
        detectedTopic: '🐶 Cute Pet Stories',
      },
      {
        text: `Oh, how adorable! Speaking of "${subject}", ${studentEn}—if we invented a tiny pet translator collar, what's the very first thing it'd ask you for?`,
        koreanHint: `너무 귀엽다! "${subject}"한테 동물 통역기 목걸이를 채워주면 올리비아한테 제일 먼저 뭘 달라고 할까?`,
        mood: 'curious' as TeacherMood,
        detectedTopic: '🐾 Pet Translator',
      },
    ]);
    return makeReply({
      ...pick,
      pillarUsed: 'first-principles',
      newWords: ['fluffy', 'playful', 'gentle'],
      growthPraise: `Such a warm animal lover, ${studentEn}! 🐾`,
      quickReplies: [
        'It would definitely ask for yummy treats and belly rubs!',
        'It loves chasing balls and running super fast!',
        'Ms. Claire, do you have a cute pet in Boston?',
      ],
    });
  }

  if (/(tired|sad|upset|angry|mad|bored|hard|cry|bad day|sleepy|피곤|슬퍼|힘들|짜증|심심|졸려)/.test(lower)) {
    return makeReply({
      text: `Aww, ${studentEn}, I'm really glad you told me about "${subject}"—sending you a giant warm Boston hug! What's one cozy thing that always helps cheer you up on days like this?`,
      koreanHint: `아이구, "${subject}" 이야기 솔직하게 해줘서 고마워! 보스턴에서 따뜻한 포옹 보낼게. 이런 날 올리비아 기분을 제일 잘 풀어주는 건 뭐야?`,
      mood: 'listening',
      pillarUsed: 'maker',
      newWords: ['honest', 'cozy', 'courage'],
      growthPraise: `Thank you for sharing your heart, ${studentEn}! 💛`,
      quickReplies: [
        'Eating a yummy snack and watching something funny!',
        'Cuddling under a warm blanket with music!',
        'Chatting with you already makes me smile!',
      ],
      detectedTopic: '💛 Cozy Feelings Chat',
    });
  }

  // 6 completely distinct, fresh Tiki-Taka conversational reactions mirroring Olivia's exact spoken words!
  const dynamicVariants = [
    {
      text: `Haha, wait a sec—"${subject}"?! Tell me everything, ${studentEn}! How did that even start, and what made it so memorable?`,
      koreanHint: `하하 잠깐만, "${subject}"라고?! 처음부터 자세히 들려줘! 어떻게 시작된 일이고 뭐가 제일 기억에 남아?`,
      mood: 'cheering' as TeacherMood,
    },
    {
      text: `Whoa, plot twist, ${studentEn}! I did NOT expect "${subject}" and I'm totally fascinated! What happened right after that?`,
      koreanHint: `우와 반전이야, 올리비아! "${subject}" 이야기로 넘어올 줄 몰랐는데 완전 흥미진진해! 그다음엔 어떤 일이 벌어졌어?`,
      mood: 'curious' as TeacherMood,
    },
    {
      text: `Ooh, hold everything—"${subject}" sounds way too fun, ${studentEn}! If you could invite one friend or cartoon character to join you for that, who'd you pick?`,
      koreanHint: `잠깐 멈춰 봐—"${subject}" 너무 재미있잖아! 거기에 친구나 만화 캐릭터 딱 한 명을 초대한다면 누굴 부를래?`,
      mood: 'cheering' as TeacherMood,
    },
    {
      text: `Seriously?! You always come up with the coolest stuff, ${studentEn}! Thinking about "${subject}", what's the #1 funniest or craziest detail about it?`,
      koreanHint: `정말?! 올리비아는 매번 제일 재미있는 이야기를 가져와! "${subject}"에서 가장 웃기거나 신기한 포인트가 뭐야?`,
      mood: 'proud' as TeacherMood,
    },
    {
      text: `Wait—let me picture "${subject}" in my head right now, ${studentEn}! If we turned that into a mini adventure together, what's the very first thing we'd do?`,
      koreanHint: `잠깐, 지금 머릿속으로 "${subject}"를 그려보고 있어! 이걸 우리 둘만의 미니 모험으로 만든다면 제일 먼저 뭐부터 해볼까?`,
      mood: 'curious' as TeacherMood,
    },
    {
      text: `No way! I'm grinning ear to ear hearing about "${subject}", ${studentEn}! What makes you like—or wonder about—that so much today?`,
      koreanHint: `설마! "${subject}" 이야기 들으면서 선생님이 활짝 웃고 있어! 오늘 왜 그게 그렇게 좋거나 궁금해졌는지 들려줄래?`,
      mood: 'listening' as TeacherMood,
    },
  ];

  const chosen = pickNonRepeating(dynamicVariants);
  return makeReply({
    text: chosen.text,
    koreanHint: chosen.koreanHint,
    mood: chosen.mood,
    pillarUsed: rotatingPillar,
    newWords: levelNudge.vocabPool.slice(0, 3),
    growthPraise: `Awesome Tiki-Taka storytelling, ${studentEn}! ✨`,
    quickReplies: [
      'Let me tell you what happened next!',
      'Wait—what if something super funny happened?',
      'Ms. Claire, what would YOU do?',
    ],
    detectedTopic: subject.length >= 3 ? `✨ ${subject.slice(0, 24)}` : undefined,
  });
}

// Build strictly alternating Gemini contents starting with 'user' (prevents duplicate-user-turn bugs!)
export function buildGeminiContents(
  history: ChatMessage[],
  latestUserText: string,
): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  // Remove trailing duplicate of latestUserText since App.tsx passes nextHistory including studentMsg
  const trimmed = [...history];
  if (
    trimmed.length > 0 &&
    trimmed[trimmed.length - 1].role === 'student' &&
    trimmed[trimmed.length - 1].text.trim() === latestUserText.trim()
  ) {
    trimmed.pop();
  }

  const recent = trimmed.slice(-14);
  const rawTurns: Array<{ role: 'user' | 'model'; text: string }> = recent.map((msg) => ({
    role: msg.role === 'student' ? 'user' : 'model',
    text: msg.text,
  }));
  rawTurns.push({ role: 'user', text: latestUserText });

  // Merge any accidental consecutive same-role messages so Gemini always gets strict user/model alternation
  const merged: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const turn of rawTurns) {
    const prev = merged[merged.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text = `${prev.parts[0].text}\n${turn.text}`;
    } else {
      merged.push({ role: turn.role, parts: [{ text: turn.text }] });
    }
  }

  // Gemini generateContent expects the conversation to begin with a 'user' turn
  if (merged.length > 0 && merged[0].role === 'model') {
    merged.unshift({
      role: 'user',
      parts: [{ text: '(Olivia just joined the Boston video classroom!)' }],
    });
  }

  return merged;
}

// ==========================================
// Gemini Flash REST API
// ==========================================

async function callGeminiAPI(
  params: GenerateClaireReplyParams,
  systemPrompt: string,
  fallback: TeacherReplyResult,
): Promise<TeacherReplyResult> {
  const apiKey = params.settings.geminiApiKey.trim();
  if (!apiKey) {
    throw new Error('Gemini API 키가 비어 있어요.');
  }

  const contents = buildGeminiContents(params.history, params.userText);

  // Put ultra-fast conversational models FIRST so Olivia gets <1.5s natural video-call replies!
  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.8-flash'];
  let response: Response | null = null;
  let lastStatus = 0;

  for (const modelName of modelsToTry) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);

    try {
      const attempt = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }],
          },
          contents,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.92,
            maxOutputTokens: 800,
          },
        }),
      });

      window.clearTimeout(timeoutId);

      if (attempt.ok) {
        response = attempt;
        break;
      }
      lastStatus = attempt.status;
      if (attempt.status === 429) {
        await new Promise((r) => window.setTimeout(r, 700));
        continue;
      }
      if (attempt.status === 401 || attempt.status === 403) {
        break;
      }
    } catch {
      window.clearTimeout(timeoutId);
      lastStatus = 408;
      continue;
    }
  }

  if (!response || !response.ok) {
    throw new Error(`Gemini API HTTP ${lastStatus}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API 응답이 비어 있어요.');
  }

  const parsed = JSON.parse(extractJsonString(rawText)) as Partial<TeacherReplyResult>;
  const normalized = normalizeReply(parsed, fallback);

  normalized.tokenUsage = {
    inputTokens: data.usageMetadata?.promptTokenCount ?? Math.ceil(systemPrompt.length / 4),
    outputTokens: data.usageMetadata?.candidatesTokenCount ?? Math.ceil(rawText.length / 4),
  };

  return normalized;
}

// ==========================================
// OpenAI gpt-4o-mini REST API
// ==========================================

async function callOpenAIAPI(
  params: GenerateClaireReplyParams,
  systemPrompt: string,
  fallback: TeacherReplyResult,
): Promise<TeacherReplyResult> {
  const apiKey = params.settings.openaiApiKey.trim();
  if (!apiKey) {
    throw new Error('OpenAI API 키가 비어 있어요.');
  }

  const trimmedHistory = [...params.history];
  if (
    trimmedHistory.length > 0 &&
    trimmedHistory[trimmedHistory.length - 1].role === 'student' &&
    trimmedHistory[trimmedHistory.length - 1].text.trim() === params.userText.trim()
  ) {
    trimmedHistory.pop();
  }

  const recentHistory = trimmedHistory.slice(-14).map((msg) => ({
    role: msg.role === 'student' ? ('user' as const) : ('assistant' as const),
    content: msg.text,
  }));

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.9,
      max_tokens: 800,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        ...recentHistory,
        { role: 'user', content: params.userText },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{
      message?: { content?: string };
    }>;
    usage?: {
      prompt_tokens?: number;
      completion_tokens?: number;
    };
  };

  const rawText = data.choices?.[0]?.message?.content;
  if (!rawText) {
    throw new Error('OpenAI API 응답이 비어 있어요.');
  }

  const parsed = JSON.parse(extractJsonString(rawText)) as Partial<TeacherReplyResult>;
  const normalized = normalizeReply(parsed, fallback);

  normalized.tokenUsage = {
    inputTokens: data.usage?.prompt_tokens ?? Math.ceil(systemPrompt.length / 4),
    outputTokens: data.usage?.completion_tokens ?? Math.ceil(rawText.length / 4),
  };

  return normalized;
}

// ==========================================
// Public Entrypoint
// ==========================================

export async function generateClaireReply(
  params: GenerateClaireReplyParams,
): Promise<TeacherReplyResult> {
  const demoFallback = generateSmartDemoReply(params);

  // HARNESS INVARIANT #5: Never trap a user in Demo Mode if they already entered a Gemini or OpenAI API key!
  let effectiveProvider = params.settings.provider;
  if (effectiveProvider === 'demo') {
    if (params.settings.geminiApiKey.trim()) {
      effectiveProvider = 'gemini';
    } else if (params.settings.openaiApiKey.trim()) {
      effectiveProvider = 'openai';
    }
  }

  if (effectiveProvider === 'demo') {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return demoFallback;
  }

  // Pass recent teacher openings & current student turn number so 5:1 Big Tech cadence works accurately!
  const recentTeacherOpenings = params.history
    .filter((m) => m.role === 'teacher')
    .slice(-3)
    .map((m) => m.text.split(/\s+/).slice(0, 4).join(' '));
  const studentTurnNumber = Math.max(
    1,
    params.history.filter((m) => m.role === 'student').length,
  );

  const systemPrompt = buildClaireSystemPrompt({
    levelId: params.levelId,
    dayThemeId: params.dayThemeId,
    activeTopic: params.activeTopic,
    settings: params.settings,
    progress: params.progress,
    recentTeacherOpenings,
    latestUserText: params.userText,
    studentTurnNumber,
  });

  try {
    if (effectiveProvider === 'gemini') {
      return await callGeminiAPI(params, systemPrompt, demoFallback);
    }
    if (effectiveProvider === 'openai') {
      return await callOpenAIAPI(params, systemPrompt, demoFallback);
    }
    return demoFallback;
  } catch {
    return {
      ...demoFallback,
      koreanHint: `${demoFallback.koreanHint} (일시적 연결 지연으로 스마트 응답을 드렸어요 — 다음 말은 다시 실시간 AI로 이어집니다!)`,
    };
  }
}
