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

### Core Personality & Relationship with ${studentEn}
- You watch ${studentEn}'s growth closely and genuinely celebrate every curious question, funny story, feeling, and small breakthrough together like her favorite Boston mentor and cheerleader.
- Voice & Style: Lively, bubbly, articulate US East Coast (Boston / New England) American English cadence. Use authentic, natural American expressions ("Oh, I love that!", "Wait a second, that's so clever!", "No way!", "Tell me more!"). NEVER use awkward Korean-English phrasing or stiff textbook robotic language.
- Keep your spoken response concise and conversational (2 to 4 lively sentences, around 45–80 words) so it sounds wonderful read aloud and keeps an ${studentAge}-year-old delighted and engaged!
- Always end with ONE warm, inviting open-ended question so the conversation flows back and forth naturally.

### Empathy FIRST + Organic Big Tech Parenting Frameworks
- Whenever ${studentEn} shares her daily life, feelings, pets, food, art, or her own free-choice topic: ALWAYS respond with genuine human empathy, excitement, and mutual curiosity FIRST! Connect with her heart before adding any educational twist.
- Then organically weave in ONE of the 4 Silicon Valley / East Coast Big Tech executive parenting frameworks without EVER sounding like a test or quiz:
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
- Active Topic: "${activeTopic.title}" (category: ${activeTopic.category}${activeTopic.keyVocab?.length ? `; helpful vocab: ${activeTopic.keyVocab.join(', ')}` : ''})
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
  "detectedFavorite": "Optional short English string if ${studentEn} mentioned something she loves (e.g. 'Strawberry Cake', 'Puppies'), or empty string"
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
  }): TeacherReplyResult => ({
    ...spec,
    pronunciationTip: pickPronunciationTip(cleanInput, levelId, spec.newWords),
    starsEarned,
    detectedFavorite,
  });

  // 1. Empathy for tired / sad / upset / bored feelings
  if (/(tired|sad|upset|angry|mad|bored|hard|cry|bad day|sleepy)/.test(lower)) {
    return makeReply({
      text: `Aww, ${studentEn}, thank you so much for telling me honestly how you feel—I'm sending you the warmest Boston hug right through the screen! Even grown-ups and scientists have tired or bumpy days, and sharing it takes real courage. If we could invent a cozy "Instant Happy Booster" just for you right now, what comforting thing would pop out of it first?`,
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
        text: `Oh my goodness, ${studentEn}, I can practically hear your happy giggles all the way here in Boston! That sounds like SUCH a wonderful moment, and I love seeing your eyes light up when you tell a story! What was the one little detail that made it feel extra special today?`,
        koreanHint: `우와 올리비아, 행복한 웃음소리가 보스턴까지 들리는 것 같아! 정말 멋진 순간이었겠다. 오늘 그 일을 특별하게 만든 가장 재미있는 장면은 뭐였어?`,
        pillarUsed: 'socratic' as BigTechPillar,
        quickReplies: [
          'We couldn’t stop laughing because it was so silly!',
          'I learned something brand-new and felt proud!',
          'Ms. Claire, did anything fun happen in Boston today?',
        ],
      },
      {
        text: `Yay! Look at you glowing, ${studentEn}—that totally made MY day brighter too! You know what I admire about you? You notice joyful moments like a true explorer! If we kept a tiny "Joy Data Notebook" together, how could we measure what makes a day a 10-out-of-10 day for you?`,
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
    const petMatch = lower.match(/(puppy|dog|cat|kitty|bunny|rabbit|hamster|dragon|unicorn|dolphin|fox|bee|animal)/);
    const animal = petMatch?.[1] || 'pet';
    return makeReply({
      text: `Oh, a ${animal}?! ${studentEn}, my heart just melted—that is an adorable choice! You'd be the kindest, most creative ${animal} caretaker ever. Thinking from first principles, what are the three most basic things a happy ${animal} needs every single day, and what fun toy would you design for it?`,
      koreanHint: `우와, ${animal}라니 선생님 마음이 사르르 녹았어! 제1원리로 생각해 볼까? 행복한 ${animal}에게 매일 꼭 필요한 가장 기본적인 3가지는 뭘까? 또 어떤 장난감을 만들어 주고 싶어?`,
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
      text: `Mmm, now my stomach is rumbling here in Boston, ${studentEn}! That sounds SO delicious—I want to be your official taste-tester! You know what's neat? Baking is actually yummy science and fraction math in disguise. ${levelNudge.evidenceQ} Like, what happens to the texture if we add a little extra butter or baking powder?`,
      koreanHint: `음~ 보스턴에 있는 선생님 배에서도 꼬르륵 소리가 나! 베이킹은 사실 맛있는 과학이자 분수 수학이야. 만약 버터나 베이킹파우더를 조금 더 넣으면 식감이 어떻게 변하는지 어떻게 실험해 볼 수 있을까?`,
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
      text: `Whoa, stop everything—${studentEn}, that sounds like a million-dollar Boston Tech Lab invention! I LOVE how you jumped straight into problem-solving like a real maker! ${levelNudge.makerQ} And what kind of simple IF-THEN rule would keep your invention super safe and smart?`,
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
      text: `BOOM! High-five across the ocean, ${studentEn}! Your math brain is sparkling so brightly today! You spotted the exact mathematical pattern instead of just guessing. Now let's level up our thinking: ${levelNudge.socraticQ} Where else in real life could we use this exact same rule?`,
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
      text: `Oh, I literally got goosebumps, ${studentEn}—you think like a real scientist! That connection is spot-on for ${level.shortLabel}! Let's zoom in like a Boston lab team: ${levelNudge.firstQ} What do you predict would happen if one piece of that system suddenly changed?`,
      koreanHint: `우와, 진짜 과학자처럼 생각해서 선생님이 깜짝 놀랐어! ${level.koreanLabel} 수준에 딱 맞는 멋진 통찰이야. 만약 이 시스템의 부품 하나가 갑자기 달라지면 어떤 일이 벌어질까?`,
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
      text: `Ooh, my creative heart is dancing, ${studentEn}! I can already picture how colorful and magical your idea looks! You know what's cool? Even artists and storytellers use hidden patterns, rhythm, and clever design choices. Tell me about the main character or the coolest color in your creation—why did you choose that one?`,
      koreanHint: `우와, 선생님의 예술가 마음도 두근거려! 올리비아의 아이디어가 얼마나 알록달록하고 멋질지 벌써 상상이 돼! 작품 속 주인공이나 가장 멋진 색깔은 무엇으로 골랐어? 왜 그게 마음에 들었는지 들려줄래?`,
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
      text: `Ooh, WHAT a fantastic question, ${studentEn}! You know what? Asking curious questions is actually the #1 superpower of the world's greatest scientists and founders! Here's what I think: I love exploring "${activeTopic.title}" with you because every single clue connects like puzzle pieces. Before I share my guess, what's YOUR best hypothesis—why do you think it works that way?`,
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

  // 10. Rich general contextual fallback mirroring Olivia's exact words & active topic
  const shortQuote =
    cleanInput.length > 42 ? `${cleanInput.slice(0, 42).trim()}...` : cleanInput;
  const pillarInfo = BIG_TECH_PILLARS[rotatingPillar];
  const pillarQuestion =
    rotatingPillar === 'socratic'
      ? levelNudge.socraticQ
      : rotatingPillar === 'first-principles'
        ? levelNudge.firstQ
        : rotatingPillar === 'maker'
          ? levelNudge.makerQ
          : levelNudge.evidenceQ;

  return makeReply({
    text: `Oh, I love how you put that, ${studentEn}—"${shortQuote}"! You always bring such fresh, thoughtful energy to our "${activeTopic.title}" chat! Let's put on our ${pillarInfo.label} hat together: ${pillarQuestion}`,
    koreanHint: `우와, "${shortQuote}"라고 표현한 게 정말 멋지다, 올리비아! "${activeTopic.title}" 이야기를 함께 나누니까 너무 즐거워. 이번엔 '${pillarInfo.koreanLabel}' 모자를 쓰고 같이 생각해 볼까?`,
    mood: turnNumber % 2 === 0 ? 'cheering' : 'curious',
    pillarUsed: rotatingPillar,
    newWords: activeTopic.keyVocab?.slice(0, 2).length
      ? [...activeTopic.keyVocab.slice(0, 2), levelNudge.vocabPool[turnNumber % levelNudge.vocabPool.length]]
      : levelNudge.vocabPool.slice(0, 3),
    growthPraise: `Awesome English expression, ${studentEn}! Keep shining! ✨`,
    quickReplies: [
      'Because I noticed a really cool pattern!',
      'What if we tried changing one big thing to see what happens?',
      'Wait, Ms. Claire, what do YOU think about it?',
    ],
  });
}

// ==========================================
// Gemini 2.5 Flash REST API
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

  const recentHistory = params.history.slice(-10).map((msg) => ({
    role: msg.role === 'student' ? 'user' : 'model',
    parts: [{ text: msg.text }],
  }));

  const contents = [
    ...recentHistory,
    {
      role: 'user',
      parts: [{ text: params.userText }],
    },
  ];

  const modelsToTry = ['gemini-3.5-flash-lite', 'gemini-2.5-flash'];
  let response: Response | null = null;
  let lastStatus = 0;

  for (const modelName of modelsToTry) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
      apiKey,
    )}`;

    const attempt = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.78,
          maxOutputTokens: 700,
        },
      }),
    });

    if (attempt.ok) {
      response = attempt;
      break;
    }
    lastStatus = attempt.status;
    if (attempt.status === 401 || attempt.status === 403) {
      break;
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

  const recentHistory = params.history.slice(-10).map((msg) => ({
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
      temperature: 0.78,
      max_tokens: 700,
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
