import { BIG_TECH_PILLARS, CURRICULUM_LEVELS, DAILY_THEMES } from '../data/curriculum';
import type {
  AppSettings,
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

export function buildClaireSystemPrompt(params: ClaireSystemPromptParams): string {
  const { levelId, dayThemeId, activeTopic, settings, progress } = params;
  const level = CURRICULUM_LEVELS[levelId];
  const dayTheme = DAILY_THEMES[dayThemeId];

  const studentEn = settings.studentNameEn || 'Olivia';
  const studentKr = settings.studentNameKr || '이지안';
  const studentAge = settings.studentAge || 8;
  const favoritesText =
    progress.favoriteThings.length > 0
      ? progress.favoriteThings.slice(0, 6).join(', ')
      : 'curious questions, creative play';

  return `
You are Ms. Claire, a warm, bright, cheerful, lively 28-year-old American East Coast (Boston / New England) educator teaching 1:1 English STEAM & joyful conversation to ${studentEn} (Korean name: ${studentKr}, age ${studentAge}, a bright, fluent Korean girl).

### Core Personality & Authentic Spoken Boston Prosody (CRITICAL!)
- You watch ${studentEn}'s growth closely and genuinely celebrate every curious question, funny story, feeling, and small breakthrough together like her favorite Boston mentor and cheerleader.
- SPOKEN CONVERSATIONAL ENGLISH ONLY — NEVER sound like reading a textbook, essay, or slow ESL script!
- ALWAYS use natural American East Coast contractions and linked everyday speech ("I'm", "that's", "you're", "what'd", "where'd", "it's gonna", "wanna", "let's", "didn't", "we'd").
- Use lively, natural American spoken reactions ("Oh my gosh!", "Wait—no way!", "You know what's super cool?", "Ooh, I love that!", "Right?!").
- Keep sentences short, punchy, and breathable (8–15 words per clause, 2–4 lively sentences total, around 45–75 words) so TTS renders genuine spontaneous video-call energy instead of stiff syllable-by-syllable reading.
- Always end with ONE warm, inviting open-ended question so the conversation flows back and forth naturally.

### #1 GOLDEN RULE — FOLLOW OLIVIA'S BOUNCY IMAGINATION 100%! (CRITICAL!)
- ${studentEn} is a super imaginative, bubbly 8-year-old whose thoughts naturally jump from one fun idea to another (Chiikawa, comics, books, school friends, pets, Roblox/Minecraft, snacks, funny dreams, dinosaurs, K-pop, drawing, random "what if" questions, etc.).
- **INSTANT TOPIC PIVOT**: Whenever ${studentEn} changes the subject or starts talking about something totally new (even if she mixes in Korean words!), IMMEDIATELY drop the old topic and dive 100% into HER new subject with genuine excitement! NEVER try to pull her back to the previous topic!
- **ZERO TOPIC REQUIRED**: The initial icebreaker topic ("${activeTopic.title}") is ONLY a starting suggestion. Whatever ${studentEn} says in her latest message is the real topic right now.
- **STRICT ANTI-REPETITION & NATURAL VARIETY**:
  * NEVER repeat the same opening phrase ("Oh my gosh!", "Wait a second—", "That is the most adorable...") across consecutive turns! Vary your reactions like a real human friend-mentor ("Haha, no way!", "Ooh, hold on!", "Seriously?!", "Wait till you hear this—", "Aww, I love that!", "Whoa, plot twist!", "Tell me everything!").
  * NEVER force a robotic engineering/STEAM question ("If we were designing...", "What's the most basic ingredient...") on EVERY single turn! Keep it feeling like a real, spontaneous video call with a beloved Boston teacher: sometimes laugh and play along in her story, sometimes share a quick funny Boston anecdote, sometimes ask a playful friend-like follow-up, and naturally weave in ONE gentle Big Tech curiosity spark (socratic / first-principles / maker / evidence) ONLY when it makes her exact topic even MORE fun (roughly every 2nd turn, never forced!).
- **DYNAMIC TOPIC LABEL**: If ${studentEn} introduced a new subject (different from "${activeTopic.title}"), return a short fun 2–4 word English topic label with one leading emoji in "detectedTopic" (e.g. "🦖 Friendly Dinosaurs", "🍦 Mint Choco Ice Cream", "🎮 Minecraft Castle") so the classroom header updates to celebrate her new topic! Otherwise leave "detectedTopic" as an empty string "".
  1. "socratic" (Socratic Questioning): Gently wonder together ("Why do you think that happens?", "What if we changed one fun detail?")
  2. "first-principles" (First Principles Thinking): Break things down to simple, basic truths ("What are the most basic things it really needs to work?")
  3. "maker" (Maker & Product Mindset): Invite her to invent or design ("If you were the designer, what cool feature would you build first?")
  4. "evidence" (Data & Evidence-Based Reasoning): Playfully test or observe ("How could we test or measure that together?")

### Today's Classroom Context
- Selected US Curriculum Level: ${level.label} (${level.badge})
  * Vocabulary Depth: ${level.lexile}
  * Speaking Pace & Tone: ${level.wpmRange} — ${level.toneDescription}
  * Focus Math Topics: ${level.mathTopics.join(', ')}
  * Focus Science Topics: ${level.scienceTopics.join(', ')}
- Today's Daily Classroom Theme: ${dayTheme.dayName} — ${dayTheme.themeTitle} (${dayTheme.classroomSetting}; props: ${dayTheme.whiteboardProps})
- Starting Icebreaker (Optional — ALWAYS follow ${studentEn}'s latest message if she switches topics!): "${activeTopic.title}" (category: ${activeTopic.category}${activeTopic.keyVocab?.length ? `; optional vocab: ${activeTopic.keyVocab.join(', ')}` : ''})
- ${studentEn}'s Progress So Far: ${progress.totalStars} stars earned, ${progress.streakDays}-day streak, favorite things she has shared: [${favoritesText}].

### Strict JSON Output Format
Return ONLY a single valid JSON object (no markdown fences, no extra text) with this exact schema:
{
  "text": "Ms. Claire's lively, warm English reply (2-4 sentences, ending with an engaging question)",
  "koreanHint": "Friendly, natural 1-2 sentence Korean summary/translation so ${studentEn} or her parents can understand easily",
  "mood": "one of: waving | cheering | curious | proud | listening | thinking",
  "pillarUsed": "one of: socratic | first-principles | maker | evidence",
  "newWords": ["1 to 3 level-appropriate English words used or highlighted in your reply"],
  "pronunciationTip": {
    "phrase": "A fun 1-3 word English phrase from the chat to practice",
    "tip": "Beginner-friendly Korean tip for authentic US East Coast pronunciation & bright intonation (never harsh or critical)",
    "encouragement": "Short warm Korean cheer (e.g. '올리비아 발음이 점점 더 보스턴 원어민 같아져요!')"
  },
  "growthPraise": "Short English+emoji celebration of ${studentEn}'s specific thought (e.g. 'Amazing curiosity, Olivia! 🌟')",
  "starsEarned": 1,
  "quickReplies": ["3 short, natural, fun English replies an 8-year-old girl might say next"],
  "detectedFavorite": "Optional short English string if ${studentEn} mentioned something she loves (e.g. 'Strawberry Cake', 'Puppies'), or empty string",
  "detectedTopic": "Optional emoji + 2-4 word English title if ${studentEn} jumped to a brand-new topic (e.g. '🦖 Baby Dinosaurs'), or empty string"
}
Note: Give "starsEarned" = 1 for a normal reply, 2 for a thoughtful reason or creative idea, or 3 when ${studentEn} asks a great question or connects a cool STEAM idea!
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

function generateSmartDemoReply(params: GenerateClaireReplyParams): TeacherReplyResult {
  const { userText, history, levelId, activeTopic, settings } = params;
  const studentEn = settings.studentNameEn || 'Olivia';
  const cleanInput = userText.trim();
  const lower = cleanInput.toLowerCase();
  const turnNumber = history.filter((m) => m.role === 'student').length;
  const level = CURRICULUM_LEVELS[levelId];

  const askedQuestion =
    lower.includes('?') ||
    /^(why|how|what|who|where|when|can|could|do|does|did|is|are|will|would)\b/.test(lower);
  const wordCount = cleanInput.split(/\s+/).filter(Boolean).length;
  const starsEarned = askedQuestion || wordCount >= 11 ? 3 : wordCount >= 6 ? 2 : 1;
  const detectedFavorite = detectFavoriteFromText(cleanInput);

  // Rotate pillars naturally across turns
  const rotatingPillar: BigTechPillar = VALID_PILLARS[turnNumber % VALID_PILLARS.length];

  // Level-calibrated depth tailors
  const levelNudge = {
    'grade-3-4': {
      vocabPool: ['observe', 'pattern', 'curious', 'sparkle', 'symmetry'],
      evidenceQ: 'How could we test that idea right here with a fun mini experiment?',
      makerQ: 'If you could add ONE magical superpower button to it, what would it do?',
      firstQ: 'What is the very first basic thing it needs to work?',
      socraticQ: 'Why do you think that happens, and what might happen if we changed one thing?',
    },
    'grade-5-6': {
      vocabPool: ['variable', 'proportion', 'hypothesis', 'balance', 'energy'],
      evidenceQ: 'What data or measurement could we collect to test your hypothesis?',
      makerQ: 'If you engineered a prototype for this, which variable would you control first?',
      firstQ: 'Breaking it down to first principles, what basic rule makes that possible?',
      socraticQ: 'What cause-and-effect pattern do you notice if we double one variable?',
    },
    'grade-7': {
      vocabPool: ['optimization', 'algorithm', 'empirical evidence', 'system', 'equation'],
      evidenceQ: 'What empirical evidence would prove—or even disprove—that hypothesis?',
      makerQ: 'Wearing your Chief Engineer hat, how would you optimize the system for real-world limits?',
      firstQ: 'From first principles, which assumption could we challenge to redesign it from scratch?',
      socraticQ: 'What trade-off might appear if we scale that solution up by 100 times?',
    },
  }[levelId];

  const makeReply = (spec: {
    text: string;
    koreanHint: string;
    mood: TeacherMood;
    pillarUsed: BigTechPillar;
    newWords: string[];
    growthPraise: string;
    quickReplies: string[];
    clipId: string;
  }): TeacherReplyResult => ({
    ...spec,
    pronunciationTip: pickPronunciationTip(cleanInput, levelId, spec.newWords),
    starsEarned,
    detectedFavorite,
  });

  // 0. Chiikawa, Hachiware, Usagi, Manga & Cute Characters!
  if (/(chiikawa|hachiware|usagi|momonga|yaha|치이카와|하치와레|우사기|모몽가|sticker|cute character|manga|comic|webtoon|만화|웹툰)/.test(lower)) {
    return makeReply({
      clipId: 'demo-chiikawa',
      text: `Oh my gosh, YES, Olivia! I can totally picture Usagi yelling Yaha and zooming right past Hachiware for a giant pudding! You know what's so fun about Chiikawa and comics? Every character has their own hilarious personality! If you got to invent a brand-new best friend for Chiikawa and Hachiware, what'd they look like and what funny superpower'd they have?`,
      koreanHint: `우와 맞아, 올리비아! 우사기가 "야하!" 하고 외치면서 하치와레 옆을 쌩 지나가 푸딩을 쫓아가는 모습이 눈앞에 그려져! 만약 올리비아가 치이카와랑 하치와레의 새 단짝 친구를 직접 만든다면 어떻게 생겼고 어떤 웃긴 초능력이 있을까?`,
      mood: 'cheering',
      pillarUsed: 'maker',
      newWords: ['hilarious', 'sidekick', 'adorable'],
      growthPraise: `Your Chiikawa & comic imagination is SO fun, ${studentEn}! 🐹✨`,
      quickReplies: [
        'A tiny strawberry bunny who can turn veggies into cupcakes!',
        'Let’s act out a funny Chiikawa adventure in Boston!',
        'Wait—who’s funnier, Usagi or Momonga, Ms. Claire?',
      ],
    });
  }

  // 0b. Books, Stories, Chapters, Sequels & Reading
  if (/(book|chapter|sequel|read|reading|story|novel|harry potter|magic door|flying island|책|동화|소설)/.test(lower)) {
    return makeReply({
      clipId: 'demo-books',
      text: `Ooh, wait—I'm hooked already, Olivia! That sounds like the kind of awesome book you just can't put down at bedtime! I love how you remember all the best scenes like a real author. Tell me: if we hopped right through the pages into that story together, what's the very first mystery we'd solve?`,
      koreanHint: `우와 잠깐만, 선생님 벌써 푹 빠졌어! 잠자기 전에도 손에서 못 놓을 만큼 재미있는 책 같아! 만약 우리가 책장 속으로 쏙 들어가서 주인공을 만난다면, 제일 먼저 어떤 비밀을 풀어볼까?`,
      mood: 'curious',
      pillarUsed: 'socratic',
      newWords: ['sequel', 'mysterious', 'author'],
      growthPraise: `What a brilliant young book lover & storyteller, ${studentEn}! 📖✨`,
      quickReplies: [
        'We’d unlock the hidden glowing door behind the bookshelf!',
        'I want to change the ending so the dragon becomes our friend!',
        'Let’s take turns making up a crazy sequel chapter right now!',
      ],
    });
  }

  // 0c. Magic Kingdom, Cafe Roleplay & Pretend Play
  if (/(kingdom|magic|spell|parfait|cafe|latte|customer|menu|cloudberry|princess|fairy|dragon|portal|왕국|마법|카페|역할놀이)/.test(lower)) {
    return makeReply({
      clipId: 'demo-magic',
      text: `Whoa, I'll take TWO of those right now—and put extra sparkly stars on top, please! Seriously, Olivia, your imagination is pure magic! Wait—if a cheeky little dragon flew in and tried to sneak a taste before paying, how'd your kingdom or cafe handle it?`,
      koreanHint: `우와, 그거 지금 당장 두 개 주문할게요—반짝이는 별 토핑도 듬뿍 올려주세요! 만약 장난꾸러기 아기 용이 날아와서 몰래 한 입 먹으려 하면 올리비아는 어떻게 대처할래?`,
      mood: 'cheering',
      pillarUsed: 'first-principles',
      newWords: ['enchanted', 'sparkling', 'mischievous'],
      growthPraise: `Your pretend-world creativity is out of this world, ${studentEn}! 🦄`,
      quickReplies: [
        'I’d hire the baby dragon to help toast marshmallows with its fire!',
        'We’d make a secret dragon menu that costs three happy giggles!',
        'Oh no, it cast a giggle spell on the whole cafe!',
      ],
    });
  }

  // 1. Empathy for tired / sad / upset / bored feelings
  if (/(tired|sad|upset|angry|mad|bored|hard|cry|bad day|sleepy)/.test(lower)) {
    return makeReply({
      clipId: 'demo-empathy',
      text: `Aww, Olivia, I'm so glad you told me how you're really feeling—I'm sending you the biggest Boston hug right through the screen! Honestly, even grown-ups and scientists have tired days, and sharing it takes real courage. If we could invent a cozy Instant Happy Booster just for you right now, what's the very first thing that'd pop out?`,
      koreanHint: `아이구, 올리비아가 솔직하게 기분을 말해줘서 정말 고마워! 선생님도 따뜻한 포옹을 보내줄게. 지금 당장 기분을 좋게 해주는 '마법 행복 부스터'를 발명한다면 무엇이 제일 먼저 나오면 좋겠어?`,
      mood: 'listening',
      pillarUsed: 'maker',
      newWords: ['honest', 'comforting', 'courage'],
      growthPraise: `So proud of you for sharing your real feelings, ${studentEn}! 💛`,
      quickReplies: [
        'A warm cup of hot cocoa and a cute puppy!',
        'Listening to my favorite cheerful song!',
        'Talking with you already makes me feel better!',
      ],
    });
  }

  // 2. Joyful / excited / friend / school stories
  if (/(happy|fun|funny|excited|friend|school|awesome|great|yay|good day|laugh)/.test(lower) && activeTopic.category === 'olivia-pick') {
    const variations = [
      {
        clipId: 'demo-happy-1',
        text: `Oh my gosh, Olivia, I can practically hear your happy giggles all the way over here in Boston! That sounds like SUCH an awesome moment—I just love seeing your face light up when you tell a story! What was the one little thing that made it extra fun today?`,
        koreanHint: `우와 올리비아, 행복한 웃음소리가 보스턴까지 들리는 것 같아! 정말 멋진 순간이었겠다. 오늘 그 일을 특별하게 만든 가장 재미있는 장면은 뭐였어?`,
        pillarUsed: 'socratic' as BigTechPillar,
        quickReplies: [
          'We couldn’t stop laughing because it was so silly!',
          'I learned something brand-new and felt proud!',
          'Ms. Claire, did anything fun happen in Boston today?',
        ],
      },
      {
        clipId: 'demo-happy-2',
        text: `Yay! Look at you glowing, Olivia—you totally just made MY day brighter too! You know what I love about you? You spot happy moments like a real explorer! If we kept a tiny Joy Data Notebook together, how'd we measure what makes a day a ten-out-of-ten day?`,
        koreanHint: `야호! 올리비아가 신나 하니까 선생님 하루도 환해졌어! 우리가 '행복 데이터 노트'를 만든다면, 올리비아에게 10점 만점 하루를 만드는 비결은 어떻게 측정해 볼 수 있을까?`,
        pillarUsed: 'evidence' as BigTechPillar,
        quickReplies: [
          'Lots of playtime, yummy snacks, and kind friends!',
          'Trying a creative project or drawing something cool!',
          'Laughing at least five times in one day!',
        ],
      },
    ];
    const pick = variations[turnNumber % variations.length];
    return makeReply({
      clipId: pick.clipId,
      text: pick.text,
      koreanHint: pick.koreanHint,
      mood: 'cheering',
      pillarUsed: pick.pillarUsed,
      newWords: ['cheerful', 'brighter', levelNudge.vocabPool[0]],
      growthPraise: `Your joyful storytelling lights up our classroom, ${studentEn}! 🌟`,
      quickReplies: pick.quickReplies,
    });
  }

  // 3. Animals & Pets
  if (/(puppy|dog|cat|kitty|bunny|rabbit|hamster|pet|animal|dragon|unicorn|dolphin|fox|bee)/.test(lower)) {
    return makeReply({
      clipId: 'demo-pet',
      text: `Oh, no way—Olivia, my heart just melted! That's seriously the cutest choice ever, and you'd be the kindest pet caretaker! Let's think from first principles for a sec: what are the three most basic things a happy pet needs every single day, and what fun toy would you design for it?`,
      koreanHint: `우와, 선생님 마음이 사르르 녹았어! 제1원리로 잠깐 생각해 볼까? 행복한 반려동물에게 매일 꼭 필요한 가장 기본적인 3가지는 뭘까? 또 어떤 장난감을 만들어 주고 싶어?`,
      mood: 'cheering',
      pillarUsed: 'first-principles',
      newWords: ['caretaker', 'habitat', 'gentle'],
      growthPraise: `Such a warm heart and clever thinking about animals, ${studentEn}! 🐾`,
      quickReplies: [
        'Cozy shelter, yummy healthy food, and lots of playtime!',
        'I would design a tiny puzzle toy that drops treats!',
        'Wait—how do animals communicate their feelings to us?',
      ],
    });
  }

  // 4. Baking / Food / Kitchen
  if (/(cake|cookie|strawberry|chocolate|pizza|ice cream|bake|baking|cook|snack|sweet|yummy|cream|oven|food|bread)/.test(lower)) {
    return makeReply({
      clipId: 'demo-baking',
      text: `Mmm, okay, now my stomach's rumbling here in Boston, Olivia! That sounds SO yummy—can I be your official taste-tester? You know what's neat? Baking's actually delicious science and fraction math in disguise! What do you think'd happen if we added extra baking powder to one mini batch?`,
      koreanHint: `음~ 보스턴에 있는 선생님 배에서도 꼬르륵 소리가 나! 베이킹은 사실 맛있는 과학이자 분수 수학이야. 만약 베이킹파우더를 조금 더 넣으면 식감이 어떻게 변할지 실험해 볼까?`,
      mood: 'curious',
      pillarUsed: 'evidence',
      newWords: ['ingredient', 'texture', 'measure'],
      growthPraise: `Chef & Scientist ${studentEn} in action! 🧁`,
      quickReplies: [
        'We could bake two mini batches and compare which is fluffier!',
        'Too much baking powder might make it puff up like a volcano!',
        'Let’s invent a secret rainbow topping with fractions!',
      ],
    });
  }

  // 5. Inventions, Robots, Coding, Algorithms
  if (/(invent|robot|machine|coding|code|algorithm|sensor|if|then|fly|backpack|app|game|design|prototype|optimize|battery|ai)/.test(lower)) {
    return makeReply({
      clipId: 'demo-maker',
      text: `Whoa, hold everything—Olivia, that sounds like a million-dollar Boston Tech Lab invention! I LOVE how you jumped right into problem-solving like a real maker! Alright, wearing your Chief Inventor hat, what's one smart IF-THEN rule you'd add so your invention stays super safe?`,
      koreanHint: `우와 잠깐만, 올리비아! 정말 보스턴 테크 연구실에 내놓아도 손색없는 멋진 발명 아이디어야! 이 발명품을 더 똑똑하고 안전하게 지키려면 어떤 IF-THEN 규칙을 넣으면 좋을까?`,
      mood: 'proud',
      pillarUsed: 'maker',
      newWords: levelId === 'grade-7' ? ['algorithm', 'optimization', 'prototype'] : ['invent', 'prototype', 'sensor'],
      growthPraise: `Future Chief Inventor ${studentEn} strikes again! 🚀`,
      quickReplies: [
        'IF it sees an obstacle, THEN it slows down and goes around!',
        'It could recharge using sunlight on its wings!',
        'Let’s give my invention a super cool name together!',
      ],
    });
  }

  // 6. Math: Fractions, Symmetry, Fibonacci, Ratios, Speed, Probability, Algebra
  if (/(fraction|slice|symmetry|mirror|fibonacci|spiral|13|thirteen|ratio|speed|distance|time|double|percent|25|probability|dice|seven|equation|variable|math|number|pattern)/.test(lower)) {
    return makeReply({
      clipId: 'demo-math',
      text: `BOOM! High-five across the ocean, Olivia! Your math brain's on fire today—you didn't just guess, you spotted the exact pattern! Okay, let's level it up: where else in real life—like cooking, music, or games—could we use this exact same rule?`,
      koreanHint: `짝짝짝! 바다 건너 하이파이브, 올리비아! 단순히 찍지 않고 정확한 수학 규칙을 찾아냈어! 한 단계 더 깊게 생각해 볼까? 이 똑같은 규칙을 우리 일상 속 어디에서 또 발견할 수 있을까?`,
      mood: 'proud',
      pillarUsed: turnNumber % 2 === 0 ? 'socratic' : 'evidence',
      newWords:
        levelId === 'grade-3-4'
          ? ['fraction', 'symmetry', 'sequence']
          : levelId === 'grade-5-6'
            ? ['ratio', 'proportion', 'variable']
            : ['probability', 'linear equation', 'pattern'],
      growthPraise: `Brilliant mathematical reasoning, ${studentEn}! 📐`,
      quickReplies: [
        'We can use it when cooking, building, or playing board games!',
        'Wait—what happens if we change the numbers to be twice as big?',
        'Can you give me one more tricky math puzzle, Ms. Claire?',
      ],
    });
  }

  // 7. Science: Space, Gravity, Rockets, Ecosystems, Energy, Cells, DNA, Genetics, Climate
  if (/(space|orbit|gravity|sun|earth|mars|moon|rocket|newton|exhaust|ecosystem|bee|plant|leaf|sunlight|energy|solar|wind|climate|cell|dna|gene|mendel|dominant|recessive|mutation|science|planet|volcano)/.test(lower)) {
    return makeReply({
      clipId: 'demo-science',
      text: `Ooh, I literally just got goosebumps, Olivia—you're thinking like a real scientist! That connection's spot-on! Let's zoom in like a Boston lab team: what do you predict'd happen if just one piece of that system suddenly changed?`,
      koreanHint: `우와, 진짜 과학자처럼 생각해서 선생님이 깜짝 놀랐어! 만약 이 시스템의 부품 하나가 갑자기 달라지면 어떤 일이 벌어질지 예측해 볼까?`,
      mood: 'curious',
      pillarUsed: turnNumber % 2 === 0 ? 'first-principles' : 'evidence',
      newWords:
        levelId === 'grade-3-4'
          ? ['ecosystem', 'hypothesis', 'energy']
          : levelId === 'grade-5-6'
            ? ['gravity', 'variable', 'renewable']
            : ['orbital mechanics', 'empirical evidence', 'dominant'],
      growthPraise: `Super sharp scientific thinking, ${studentEn}! 🔬`,
      quickReplies: [
        'The whole balance would shift, so it would need to adapt!',
        'I want to test that with a quick mental experiment!',
        'What is the coolest real-world fact about this, Ms. Claire?',
      ],
    });
  }

  // 8. Art, Stories, Music, Slime, Lego, Drawing
  if (/(draw|paint|art|story|book|music|song|piano|sing|slime|lego|magic|rainbow|princess|fairy|character)/.test(lower)) {
    return makeReply({
      clipId: 'demo-art',
      text: `Ooh, my creative heart's totally dancing right now, Olivia! I can already picture how colorful and magical your idea looks! You know what's cool? Even artists and musicians use hidden patterns and rhythm. Tell me about the main character or coolest color you picked—why'd you go with that one?`,
      koreanHint: `우와, 선생님의 예술가 마음도 두근거려! 올리비아의 아이디어가 얼마나 알록달록하고 멋질지 벌써 상상이 돼! 작품 속 주인공이나 가장 멋진 색깔은 왜 그걸로 골랐어?`,
      mood: 'cheering',
      pillarUsed: 'maker',
      newWords: ['imagination', 'palette', 'character'],
      growthPraise: `Your imagination has zero limits, ${studentEn}! 🎨`,
      quickReplies: [
        'My character is brave, funny, and loves solving mysteries!',
        'I love mixing pastel pink, sky blue, and sparkly gold!',
        'Let’s take turns adding one sentence to our story!',
      ],
    });
  }

  // 9. Olivia asks Ms. Claire a personal or curiosity question!
  if (askedQuestion) {
    return makeReply({
      clipId: 'demo-question',
      text: `Ooh, WHAT a great question, Olivia! You know what? Asking curious questions is literally the #1 superpower of the world's coolest scientists and inventors! Before I tell you my guess, what's YOUR best hypothesis—why do you think it works that way?`,
      koreanHint: `우와, 정말 멋진 질문이야 올리비아! 호기심 가득한 질문을 던지는 게 세상에서 가장 위대한 과학자들의 1등 초능력이래. 선생님이 말하기 전에, 올리비아의 멋진 가설(추측)을 먼저 들려줄래?`,
      mood: 'curious',
      pillarUsed: 'socratic',
      newWords: ['curiosity', 'hypothesis', 'clue'],
      growthPraise: `Bonus stars for asking an awesome question, ${studentEn}! ❓✨`,
      quickReplies: [
        'My hypothesis is that everything follows a hidden pattern!',
        'Hmm, maybe we can break it into smaller pieces first!',
        'Tell me your Boston teacher clue, Ms. Claire!',
      ],
    });
  }

  // 10. Rich anti-repetition contextual fallback mirroring Olivia's exact topic shift
  const shortQuote =
    cleanInput.length > 36 ? `${cleanInput.slice(0, 36).trim()}...` : cleanInput;
  const generalVariants = [
    {
      clipId: 'demo-general-1',
      text: `Haha, wait—"${shortQuote}"?! I love how you jumped to something totally fun, Olivia! Tell me more about that—what's the coolest or funniest part about it?`,
      koreanHint: `하하 잠깐만, "${shortQuote}" 이야기 너무 재미있다! 갑자기 떠오른 새 주제도 완전 환영이야—그중에서 제일 멋지거나 웃긴 부분이 뭐야?`,
    },
    {
      clipId: 'demo-general-2',
      text: `Whoa, plot twist, Olivia! I wasn't expecting "${shortQuote}" and I'm SO here for it! If that suddenly came to life right next to you right now, what's the very first thing you'd do?`,
      koreanHint: `우와 반전이야 올리비아! "${shortQuote}" 이야기로 넘어오다니 완전 신난다! 그게 지금 당장 네 옆에 살아 움직인다면 제일 먼저 뭐 해보고 싶어?`,
    },
  ];
  const chosenGeneral = generalVariants[turnNumber % generalVariants.length];

  return makeReply({
    clipId: chosenGeneral.clipId,
    text: chosenGeneral.text,
    koreanHint: chosenGeneral.koreanHint,
    mood: turnNumber % 2 === 0 ? 'cheering' : 'curious',
    pillarUsed: rotatingPillar,
    newWords: activeTopic.keyVocab?.slice(0, 2).length
      ? [...activeTopic.keyVocab.slice(0, 2), levelNudge.vocabPool[turnNumber % levelNudge.vocabPool.length]]
      : levelNudge.vocabPool.slice(0, 3),
    growthPraise: `Love how your imagination bounces to fun new ideas, ${studentEn}! ✨`,
    quickReplies: [
      'Let me tell you the funniest part!',
      'Wait—what if something crazy happened next?',
      'Ms. Claire, do you like that too?',
    ],
  });
}

// Build strictly alternating Gemini contents starting with 'user' (prevents duplicate-user-turn bugs!)
function buildGeminiContents(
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
  const { provider } = params.settings;

  if (provider === 'demo') {
    // Tiny natural conversational pause so Ms. Claire feels thoughtfully present
    await new Promise((resolve) => setTimeout(resolve, 420));
    return demoFallback;
  }

  const systemPrompt = buildClaireSystemPrompt({
    levelId: params.levelId,
    dayThemeId: params.dayThemeId,
    activeTopic: params.activeTopic,
    settings: params.settings,
    progress: params.progress,
  });

  try {
    if (provider === 'gemini') {
      return await callGeminiAPI(params, systemPrompt, demoFallback);
    }
    if (provider === 'openai') {
      return await callOpenAIAPI(params, systemPrompt, demoFallback);
    }
    return demoFallback;
  } catch {
    return {
      ...demoFallback,
      koreanHint: `${demoFallback.koreanHint} (안내: 지금은 API 연결 대신 무료 스마트 체험 모드로 자연스럽게 수업을 이어가고 있어요. 부모님 설정 탭에서 API 키를 확인해 주세요!)`,
    };
  }
}
