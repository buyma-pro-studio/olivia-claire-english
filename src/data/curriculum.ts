import type {
  BigTechPillar,
  CurriculumLevel,
  CurriculumLevelId,
  DailyTheme,
  DayThemeId,
} from '../types';

export const CURRICULUM_LEVEL_ORDER: CurriculumLevelId[] = [
  'grade-3-4',
  'grade-5-6',
  'grade-7',
];

export const CURRICULUM_LEVELS: Record<CurriculumLevelId, CurriculumLevel> = {
  'grade-3-4': {
    id: 'grade-3-4',
    shortLabel: 'US Grade 3~4',
    label: 'US Elementary Grades 3~4',
    koreanLabel: '미국 초등 3~4학년 과정',
    badge: 'Inquisitive Explorer',
    subtitle: '구체적 관찰 · 패턴 발견 · 생기발랄한 탐구',
    lexile: '500L~750L',
    wpmRange: '120~140 WPM',
    speechRate: 0.92,
    voicePitch: 1.08,
    toneDescription:
      '밝고 생기 넘치는 보스턴 동부 원어민 톤으로, 일상과 자연 속 수학·과학 패턴을 함께 관찰하고 즐겁게 질문해요.',
    goals: [
      '주변 현상을 세심하게 관찰하고 영어로 생생하게 묘사하기',
      '자연과 일상 속 수학적 패턴(분수, 대칭, 피보나치) 발견하기',
      '호기심 가득한 "Why?" 질문으로 기초 제1원리 사고 기르기',
    ],
    mathTopics: ['Fractions & Symmetry', 'Fibonacci in Nature'],
    scienceTopics: ['Ecosystems', 'Energy Transfer'],
    sampleVocab: [
      'photosynthesis',
      'predator',
      'fraction',
      'symmetry',
      'gravity',
      'hypothesis',
      'habitat',
      'pattern',
    ],
    accentColor: 'coral',
  },
  'grade-5-6': {
    id: 'grade-5-6',
    shortLabel: 'US Grade 5~6',
    label: 'US Elementary Grades 5~6',
    koreanLabel: '미국 초등 5~6학년 과정',
    badge: 'Analytical Thinker',
    subtitle: '인과관계 추론 · 변수 통제 · 비율과 모델링',
    lexile: '750L~950L',
    wpmRange: '140~160 WPM',
    speechRate: 1.0,
    voicePitch: 1.05,
    toneDescription:
      '자연스럽고 지적인 미국 동부 대화 속도로, 원인과 결과를 따져보고 변수를 바꿔 상상하며 깊이 있는 토론을 나눠요.',
    goals: [
      '변인 통제와 과학적 가설을 세워 인과관계 추론하기',
      '비율·속력·변수를 활용한 수학적 모델링 익히기',
      '기후·우주·생명 현상을 연결해 해결책 기획하기',
    ],
    mathTopics: ['Ratios, Speed & Variables', 'Renewable Energy Data & Proportions'],
    scienceTopics: ['Solar System & Gravity', 'Cells & Genetics', 'Renewable Energy & Climate'],
    sampleVocab: [
      'centrifugal force',
      'ecosystem balance',
      'proportion',
      'acceleration',
      'algorithm',
      'variable',
      'renewable',
      'hypothesis',
    ],
    accentColor: 'skyjoy',
  },
  'grade-7': {
    id: 'grade-7',
    shortLabel: 'US Grade 7 (중1)',
    label: 'US Middle School Grade 1 (Grade 7)',
    koreanLabel: '미국 중학교 1학년 (Grade 7) 과정',
    badge: 'Critical Maker',
    subtitle: '시스템적 분석 · 데이터 논증 · 제1원리 설계',
    lexile: '950L~1100L',
    wpmRange: '160~180 WPM',
    speechRate: 1.08,
    voicePitch: 1.02,
    toneDescription:
      '미국 현지 중학생과 동등한 지적 파트너처럼 존중하며, 또렷하고 경쾌한 동부 억양으로 비판적 사고와 메이커 설계를 이끌어요.',
    goals: [
      '제1원리(First Principles)에서 출발해 시스템과 기술 설계하기',
      '데이터와 증거(Empirical Evidence)를 들어 논리적으로 설득하기',
      '확률·대수학·알고리즘 사고로 실생활 문제 최적화하기',
    ],
    mathTopics: ['Probability & Algebraic Equations', 'Eco-Tech & Coding Logic'],
    scienceTopics: ['Orbital Mechanics & Action-Reaction', 'Mendelian Genetics'],
    sampleVocab: [
      'thermodynamics',
      'genetic mutation',
      'linear equation',
      'exponential growth',
      'empirical evidence',
      'optimization',
      'orbital velocity',
      'probability',
    ],
    accentColor: 'sage',
  },
};

export const CURRICULUM_LEVEL_LIST: CurriculumLevel[] = CURRICULUM_LEVEL_ORDER.map(
  (id) => CURRICULUM_LEVELS[id],
);

export const DAY_THEME_ORDER: DayThemeId[] = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'weekend',
];

const CLASSIC_BEIGE_GESTURE_PACK = {
  listening: './assets/claire-pose-listening.jpg',
  thinking: './assets/claire-pose-thinking.jpg',
  talking: './assets/claire-pose-talking.jpg',
};

export const DAILY_THEMES: Record<DayThemeId, DailyTheme> = {
  mon: {
    id: 'mon',
    dayName: 'Mon',
    koreanDay: '월요일',
    themeTitle: 'Math Day',
    outfitStyle: '네이비 블레이저 + 아이보리 니트',
    classroomSetting: '밝은 창가 수학교실 (Boston Sunlit Math Room)',
    whiteboardProps: '분수(Fractions) · 기하학 도형 · 패턴 보드',
    badgeEmoji: '📐',
    portraitUrl: './assets/claire-mon.jpg',
    gradientClass: 'from-skyjoy-50 via-cream to-coral-50',
    pillClass: 'bg-skyjoy-100 text-sky-800 border-sky-200',
  },
  tue: {
    id: 'tue',
    dayName: 'Boston Studio',
    koreanDay: '시그니처 4종 제스처',
    themeTitle: 'Signature Live Studio',
    outfitStyle: '베이지 테일러드 재킷 + 스트라이프 니트 (동일 의상 4종 제스처)',
    classroomSetting: '보스턴 햇살 교실 (Boston Signature Live Studio)',
    whiteboardProps: '수학 패턴 · 태양계 궤도 · 광합성 · 지구본 · 식물',
    badgeEmoji: '✨',
    portraitUrl: './assets/claire-teacher.jpg',
    gesturePoses: CLASSIC_BEIGE_GESTURE_PACK,
    gradientClass: 'from-sage-50 via-cream to-sunbeam-50',
    pillClass: 'bg-sage-100 text-emerald-800 border-emerald-200',
  },
  wed: {
    id: 'wed',
    dayName: 'Wed',
    koreanDay: '수요일',
    themeTitle: 'Maker Day',
    outfitStyle: '카키 캐주얼 블레이저 + 올리브 가디건',
    classroomSetting: 'STEAM 메이커 스페이스 (Creative Maker Studio)',
    whiteboardProps: '기어 · 로봇 모형 · 마인드맵 · 발명 아이디어 보드',
    badgeEmoji: '🛠️',
    portraitUrl: './assets/claire-wed.jpg',
    gradientClass: 'from-sunbeam-50 via-cream to-sage-50',
    pillClass: 'bg-sunbeam-100 text-amber-900 border-amber-200',
  },
  thu: {
    id: 'thu',
    dayName: 'Thu',
    koreanDay: '목요일',
    themeTitle: 'Space & Tech',
    outfitStyle: '차콜 가디건 + 소프트 블루 셔츠',
    classroomSetting: '천문학 & 컴퓨팅 교실 (Astronomy & Tech Room)',
    whiteboardProps: '우주 궤도 · 알고리즘 플로우차트 · 별자리 지도',
    badgeEmoji: '🚀',
    portraitUrl: './assets/claire-thu.jpg',
    gradientClass: 'from-skyjoy-100 via-cream to-indigo-50',
    pillClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  fri: {
    id: 'fri',
    dayName: 'Fri',
    koreanDay: '금요일',
    themeTitle: 'Project Presentation',
    outfitStyle: '체크 패턴 블레이저 + 니트',
    classroomSetting: '도서관 & 프리젠테이션 코너 (Boston Library Corner)',
    whiteboardProps: '토론 화이트보드 · 세계지도 · 독서 코너',
    badgeEmoji: '🎤',
    portraitUrl: './assets/claire-fri.jpg',
    gradientClass: 'from-coral-50 via-cream to-sunbeam-50',
    pillClass: 'bg-coral-100 text-rose-800 border-coral-200',
  },
  weekend: {
    id: 'weekend',
    dayName: 'Weekend',
    koreanDay: '주말',
    themeTitle: 'Weekend Wonder Lab',
    outfitStyle: '따뜻한 캐주얼 가디건',
    classroomSetting: '햇살 가득한 주말 아틀리에 (Sunlit Weekend Atelier)',
    whiteboardProps: '올리비아 자유 주제 & 발명 노트 · 스케치북',
    badgeEmoji: '🌈',
    portraitUrl: './assets/claire-weekend.jpg',
    gradientClass: 'from-sunbeam-50 via-coral-50 to-sage-50',
    pillClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
};

export function getTodayThemeId(): DayThemeId {
  // Default to Signature Boston Studio ('tue' beige blazer) which has the complete same-outfit multi-gesture pack!
  // Parents/kids can still pick any other daily outfit (Mon/Wed/Thu/Fri/Weekend) and it stays 100% locked to that outfit all day.
  return 'tue';
}

export const BIG_TECH_PILLARS: Record<
  BigTechPillar,
  {
    id: BigTechPillar;
    label: string;
    koreanLabel: string;
    emoji: string;
    description: string;
    sampleQuestion: string;
    badgeClass: string;
  }
> = {
  socratic: {
    id: 'socratic',
    label: 'Socratic Questioning',
    koreanLabel: '소크라테스식 문답',
    emoji: '💡',
    description:
      '정답을 바로 알려주기보다 스스로 관찰하고 "왜 그럴까?" 추론하도록 따뜻한 질문을 건네는 사고법이에요.',
    sampleQuestion: 'Why do you think that happens, and what if we changed one thing?',
    badgeClass: 'bg-sunbeam-100 text-amber-900 border-amber-200',
  },
  'first-principles': {
    id: 'first-principles',
    label: 'First Principles',
    koreanLabel: '제1원리 사고',
    emoji: '🧩',
    description:
      '당연해 보이는 관습을 잠시 내려놓고, 가장 기초가 되는 사실과 원리부터 차근차근 조립해 생각하는 힘이에요.',
    sampleQuestion: 'What are the most basic things we know are 100% true here?',
    badgeClass: 'bg-skyjoy-100 text-sky-900 border-sky-200',
  },
  maker: {
    id: 'maker',
    label: 'Maker Mindset',
    koreanLabel: '메이커 · 기획자 마인드',
    emoji: '🚀',
    description:
      '단순히 소비하는 사람이 아니라, 직접 문제를 발견하고 나만의 발명품이나 해결책을 설계해 보는 태도예요.',
    sampleQuestion: 'If you were to invent a helper for this, what would be your very first feature?',
    badgeClass: 'bg-coral-100 text-rose-900 border-coral-200',
  },
  evidence: {
    id: 'evidence',
    label: 'Evidence & Data',
    koreanLabel: '데이터 · 근거 추론',
    emoji: '📊',
    description:
      '막연한 추측을 넘어 "어떻게 측정해 볼 수 있을까?", "어떤 증거가 있을까?"를 즐겁게 탐구하는 습관이에요.',
    sampleQuestion: 'How could we test or measure that idea to be extra sure?',
    badgeClass: 'bg-sage-100 text-emerald-900 border-emerald-200',
  },
};
