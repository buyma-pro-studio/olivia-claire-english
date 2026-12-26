import type { TopicCard } from '../types';

export const TOPIC_CARDS: TopicCard[] = [
  // ==========================================
  // Olivia's Free-Choice Picks (5 topics, levelId: 'all')
  // ==========================================
  {
    id: 'olivia-my-day',
    title: 'My Day & Feelings',
    koreanTitle: '오늘 나의 하루와 기분 이야기',
    emoji: '🌤️',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Hi Olivia! Oh my goodness, I am SO happy to see your bright smile today! Here in Boston it's a cozy sunny day, and I couldn't wait to hear about your day in Korea. What was the best—or funniest—moment of your day so far?",
    koreanHint:
      '안녕 올리비아! 오늘도 반짝이는 미소를 보게 되어 너무 반가워! 오늘 하루 중에서 가장 좋았거나 재미있었던 순간이 뭐였어?',
    oliviaQuickReplies: [
      'Today I had so much fun with my friend!',
      'I felt a little tired, but now I feel happy!',
      'Something super funny happened at school today!',
    ],
    keyVocab: ['cheerful', 'cozy', 'favorite', 'moment'],
    pillarFocus: 'socratic',
    funFact: 'Talking about your feelings out loud actually helps your brain feel calmer and sharper!',
  },
  {
    id: 'olivia-dream-pets',
    title: 'Cute Animals & Dream Pets',
    koreanTitle: '귀여운 동물 친구 & 꿈꾸는 반려동물',
    emoji: '🐶',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Hey there, Olivia! Guess what? On my walk to our Boston classroom this morning, I saw the fluffiest golden puppy chasing a bright yellow leaf! It immediately made me wonder—if you could adopt ANY animal in the whole world as your dream pet, which one would you pick and why?",
    koreanHint:
      '안녕 올리비아! 오늘 아침 교실에 오다가 낙엽을 쫓아가는 복슬복슬한 강아지를 봤어! 만약 세상의 어떤 동물이든 반려동물로 키울 수 있다면 누굴 고르고 싶어?',
    oliviaQuickReplies: [
      'I want a fluffy puppy that loves playing with me!',
      'A tiny bunny or a baby cat would be so cute!',
      'What if I had a friendly mini dragon as a pet?',
    ],
    keyVocab: ['fluffy', 'habitat', 'curious', 'gentle'],
    pillarFocus: 'first-principles',
    funFact: 'Dogs can learn more than 150 words, and some even understand simple counting!',
  },
  {
    id: 'olivia-dream-invention',
    title: 'My Dream Invention',
    koreanTitle: '내가 만들고 싶은 마법 발명품',
    emoji: '🪄',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Welcome to our Maker Desk, Olivia! I brought my biggest sparkly notebook today because you always come up with the coolest ideas! If you could invent a brand-new gadget or cute robot to make life more fun for kids or families, what would your invention do first?",
    koreanHint:
      '메이커 책상에 온 걸 환영해, 올리비아! 아이들이나 가족을 더 행복하게 해 줄 새로운 발명품이나 로봇을 만든다면, 가장 먼저 어떤 기능을 넣고 싶어?',
    oliviaQuickReplies: [
      'I want to invent a homework-helper robot!',
      'A flying backpack that takes me anywhere!',
      'A machine that makes healthy rainbow snacks!',
    ],
    keyVocab: ['invent', 'prototype', 'design', 'feature'],
    pillarFocus: 'maker',
    funFact: 'A 11-year-old boy accidentally invented the Popsicle by leaving juice outside on a freezing night!',
  },
  {
    id: 'olivia-yummy-kitchen',
    title: 'Yummy Kitchen & Baking',
    koreanTitle: '달콤한 베이킹 & 맛있는 음식 연구소',
    emoji: '🧁',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Hi Olivia! My tummy is already giggling because today we're opening Claire & Olivia's Dream Bakery! Did you know baking is actually delicious chemistry and fraction math? Tell me—what is your absolute favorite yummy treat, and if we baked a special Olivia-style dessert together, what would we put in it?",
    koreanHint:
      '안녕 올리비아! 오늘은 클레어 & 올리비아의 꿈의 베이커리를 여는 날이야! 네가 제일 좋아하는 간식은 뭐야? 우리만의 특별 디저트를 만든다면 뭘 넣고 싶어?',
    oliviaQuickReplies: [
      'I love strawberry cake with whipped cream!',
      'Let us bake chocolate chip cookies together!',
      'Why do cakes get fluffy in the oven?',
    ],
    keyVocab: ['ingredient', 'measure', 'fluffy', 'recipe'],
    pillarFocus: 'evidence',
    funFact: 'Tiny bubbles of carbon dioxide gas from baking powder are what make cupcakes puff up light and fluffy!',
  },
  {
    id: 'olivia-art-stories',
    title: 'Art, Stories & Music',
    koreanTitle: '그림 · 동화 · 음악 상상 아틀리에',
    emoji: '🎨',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Ooh, welcome to our Sunlit Art Studio, Olivia! I love how creative your imagination is—every time we chat, it feels like opening a brand-new storybook! Today, would you rather paint a magical world, write a silly adventure story with me, or talk about your favorite music?",
    koreanHint:
      '햇살 가득한 예술 아틀리에에 온 걸 환영해, 올리비아! 오늘은 마법 세계를 그려 볼까, 재미있는 모험 이야기를 같이 만들어 볼까, 아니면 좋아하는 음악 이야기를 해 볼까?',
    oliviaQuickReplies: [
      'Let us make up a magical adventure story together!',
      'I love drawing cute characters and rainbows!',
      'I have a favorite song I love to listen to!',
    ],
    keyVocab: ['imagination', 'melody', 'character', 'palette'],
    pillarFocus: 'maker',
    funFact: 'Music and math are best friends—every musical rhythm is actually made of fractions!',
  },

  // ==========================================
  // US Grade 3~4 (Inquisitive Explorer) — 2 Math, 2 Science
  // ==========================================
  {
    id: 'g34-math-fractions',
    title: 'Fractions & Symmetry',
    koreanTitle: '분수와 대칭의 비밀 (피자 & 나비 날개)',
    emoji: '🍕',
    category: 'math',
    levelId: 'grade-3-4',
    starterGreeting:
      "Hey Olivia! Ready for some Boston Math Magic? Look at our board today—we have a warm cheese pizza AND a sparkly butterfly wing! Both of them love fair sharing and mirror shapes. Quick puzzle for my favorite explorer: if we cut a pizza into 8 equal slices and eat 2 slices, what fraction is left, and where else do you spot symmetry around you?",
    koreanHint:
      '안녕 올리비아! 오늘은 피자와 나비 날개 속 분수와 대칭을 탐험해 보자! 피자 8조각 중 2조각을 먹으면 얼마나 남을까? 주변에서 좌우 대칭인 물건도 찾아볼래?',
    oliviaQuickReplies: [
      'Six out of eight slices are left, like three-fourths!',
      'A butterfly wing and my face have symmetry!',
      'Wait, can we make a snowflake with symmetry?',
    ],
    keyVocab: ['fraction', 'symmetry', 'equal', 'mirror'],
    pillarFocus: 'socratic',
    funFact: 'Every real snowflake has 6-fold symmetry because water molecules link together in hexagons!',
  },
  {
    id: 'g34-math-fibonacci',
    title: 'Fibonacci in Nature',
    koreanTitle: '자연 속에 숨은 피보나치 수열',
    emoji: '🌻',
    category: 'math',
    levelId: 'grade-3-4',
    starterGreeting:
      "Hi Olivia! Wait until you hear this super cool nature secret! Flowers, pinecones, and even seashell spirals follow a magic number code: 1, 1, 2, 3, 5, 8... Every number is the sum of the two before it! Can you guess what number comes right after 8—and why do you think sunflowers love spirals so much?",
    koreanHint:
      '안녕 올리비아! 꽃잎과 솔방울, 조개껍데기에 1, 1, 2, 3, 5, 8... 마법 숫자 규칙이 숨어 있대! 8 다음에는 어떤 숫자가 올까? 해바라기는 왜 나선 모양을 좋아할까?',
    oliviaQuickReplies: [
      'Five plus eight equals thirteen!',
      'Maybe spirals help seeds fit neatly with no wasted space!',
      'Do pineapples and seashells use Fibonacci too?',
    ],
    keyVocab: ['pattern', 'spiral', 'sequence', 'observe'],
    pillarFocus: 'first-principles',
    funFact: 'Sunflowers pack hundreds of seeds in Fibonacci spirals so every single seed gets sunlight and room to grow!',
  },
  {
    id: 'g34-sci-ecosystems',
    title: 'Ecosystems & Food Webs',
    koreanTitle: '생태계의 사슬과 자연의 팀워크',
    emoji: '🦊',
    category: 'science',
    levelId: 'grade-3-4',
    starterGreeting:
      "Welcome to Tuesday's Science Corner, Olivia! Imagine a sunny forest where tiny green leaves soak up sunlight, hungry bunnies nibble the clover, and clever foxes tiptoe through the trees. Everything is connected like one big neighborhood! What do you think would happen to the whole forest if all the bees suddenly went on vacation?",
    koreanHint:
      '과학 코너에 온 걸 환영해, 올리비아! 햇빛, 식물, 토끼, 여우가 모두 연결된 숲속을 상상해 보자. 만약 숲의 꿀벌들이 갑자기 다 휴가를 떠나면 어떤 일이 생길까?',
    oliviaQuickReplies: [
      'Flowers could not get pollinated to make fruit!',
      'Plants are producers because they make food from sunlight!',
      'Every animal has an important job in the ecosystem!',
    ],
    keyVocab: ['ecosystem', 'photosynthesis', 'predator', 'habitat'],
    pillarFocus: 'socratic',
    funFact: 'Honeybees visit around 2 million flowers just to make one pound of sweet honey!',
  },
  {
    id: 'g34-sci-energy',
    title: 'Energy Transfer Lab',
    koreanTitle: '에너지 변환 실험실 (움직임과 열)',
    emoji: '⚡',
    category: 'science',
    levelId: 'grade-3-4',
    starterGreeting:
      "Hi Olivia! Rub your hands together super fast for three seconds right now—whoa, feel how warm they get? You just transformed motion energy into heat energy right at your desk! Can you think of another cool example where one kind of energy changes into another kind?",
    koreanHint:
      '안녕 올리비아! 지금 두 손을 3초만 쓱쓱 비벼 볼래? 따뜻해지지! 방금 운동 에너지를 열 에너지로 바꾼 거야. 에너지가 다른 모습으로 바뀌는 또 다른 예가 뭐가 있을까?',
    oliviaQuickReplies: [
      'A roller coaster uses height energy to go super fast!',
      'Sunlight turns into electricity in solar panels!',
      'The food I eat gives me energy to run and think!',
    ],
    keyVocab: ['energy', 'transfer', 'motion', 'hypothesis'],
    pillarFocus: 'evidence',
    funFact: 'Energy never disappears—it just changes costumes, like sunlight becoming food inside a green leaf!',
  },

  // ==========================================
  // US Grade 5~6 (Analytical Thinker) — 2 Math, 2 Science
  // ==========================================
  {
    id: 'g56-math-ratios',
    title: 'Ratios, Speed & Variables',
    koreanTitle: '비율 · 속력 · 변수의 비밀',
    emoji: '🚄',
    category: 'math',
    levelId: 'grade-5-6',
    starterGreeting:
      "Hey Olivia, great to see my sharp Analytical Thinker today! Picture Korea's super-fast KTX train zooming at 300 kilometers per hour while a cheerful cyclist rides at 20 kilometers per hour. That's a 15-to-1 speed ratio! If we changed ONE variable—like doubling the trip distance—how would you calculate the new travel time?",
    koreanHint:
      '안녕 올리비아! 시속 300km로 달리는 KTX와 시속 20km로 달리는 자전거는 속력 비율이 15 대 1이야! 만약 이동 거리라는 변수를 2배로 늘리면 걸리는 시간은 어떻게 변할까?',
    oliviaQuickReplies: [
      'If the distance doubles at the same speed, time doubles too!',
      'Speed equals distance divided by time!',
      'What variable slows a fast train down the most?',
    ],
    keyVocab: ['ratio', 'proportion', 'variable', 'acceleration'],
    pillarFocus: 'evidence',
    funFact: 'Engineers shape bullet train noses like a kingfisher bird beak to cut air resistance and noise!',
  },
  {
    id: 'g56-math-climate-data',
    title: 'Renewable Energy & Climate Data',
    koreanTitle: '재생 에너지와 기후 데이터 모델링',
    emoji: '🌬️',
    category: 'math',
    levelId: 'grade-5-6',
    starterGreeting:
      "Welcome back, Olivia! Today we're wearing our Green Engineer hats! Suppose our school puts solar panels on the roof that generate 40% of our electricity on sunny days, and a wind turbine adds another 35%. How much energy is still left to cover—and if you were designing a 100% clean-energy town, how would you handle cloudy, windless nights?",
    koreanHint:
      '다시 만나 반가워 올리비아! 학교 지붕 태양광이 전기의 40%, 풍력 발전기가 35%를 만든다면 나머지는 몇 %일까? 구름 끼고 바람 없는 밤에는 에너지를 어떻게 해결하면 좋을까?',
    oliviaQuickReplies: [
      'Twenty-five percent is left, and we need giant batteries!',
      'We could store extra daytime solar energy for nighttime!',
      'How can we measure which renewable source works best in Korea?',
    ],
    keyVocab: ['renewable', 'proportion', 'data', 'storage'],
    pillarFocus: 'maker',
    funFact: 'Just one hour of sunlight hitting Earth carries more energy than the whole world uses in an entire year!',
  },
  {
    id: 'g56-sci-solar-gravity',
    title: 'Solar System & Gravity',
    koreanTitle: '태양계와 중력의 법칙',
    emoji: '🪐',
    category: 'science',
    levelId: 'grade-5-6',
    starterGreeting:
      "Hey Olivia, ready to blast off from Boston into deep space? Here's a wild First Principles question for you: the Sun's gravity pulls Earth inward super hard, so why doesn't Earth just crash straight into the Sun—and why doesn't it fly off into dark space either?",
    koreanHint:
      '안녕 올리비아, 우주로 출발할 준비됐어? 태양의 중력이 지구를 아주 세게 끌어당기는데, 지구는 왜 태양에 부딪히지도 않고 우주 밖으로 날아가지도 않을까?',
    oliviaQuickReplies: [
      'Earth moves sideways super fast, balancing the pull of gravity!',
      'Is it like swinging a ball on a string in a circle?',
      'What would happen if the Sun suddenly had less gravity?',
    ],
    keyVocab: ['gravity', 'orbit', 'centrifugal force', 'velocity'],
    pillarFocus: 'first-principles',
    funFact: 'Earth zooms around the Sun at about 107,000 km/h—faster than any rocket we have ever launched!',
  },
  {
    id: 'g56-sci-cells-genetics',
    title: 'Cells & Genetics Mystery',
    koreanTitle: '세포와 유전자의 설계도',
    emoji: '🧬',
    category: 'science',
    levelId: 'grade-5-6',
    starterGreeting:
      "Hi Olivia! Put on your invisible microscope goggles—we're shrinking down inside a single tiny living cell! Inside every cell sits DNA, like a super-organized recipe book that tells your body how to grow. What basic parts do you think a living cell MUST have just to stay alive and do its job?",
    koreanHint:
      '안녕 올리비아! 투명 현미경 고글을 쓰고 아주 작은 세포 속으로 들어가 보자! 세포 안에는 DNA라는 레시피 책이 있대. 세포가 살아 움직이려면 꼭 필요한 기본 부품이 뭘까?',
    oliviaQuickReplies: [
      'A wall or membrane to protect it, and something to make energy!',
      'Mitochondria make power and the nucleus holds the DNA!',
      'How do traits pass from parents to kids?',
    ],
    keyVocab: ['cell', 'genetics', 'blueprint', 'ecosystem balance'],
    pillarFocus: 'first-principles',
    funFact: 'If you uncoiled all the DNA inside your body and laid it end to end, it could stretch to the Sun and back!',
  },

  // ==========================================
  // US Grade 7 / Middle School 1 (Critical Maker) — 2 Math, 2 Science
  // ==========================================
  {
    id: 'g7-math-probability',
    title: 'Probability & Algebraic Logic',
    koreanTitle: '확률과 대수학 방정식 탐험',
    emoji: '🎲',
    category: 'math',
    levelId: 'grade-7',
    starterGreeting:
      "Hey Olivia! Welcome to our Middle School Math Lab—I love how sharp your logical thinking is getting! Imagine we're designing a fair board game where rolling two dice decides who unlocks a secret rover upgrade. Why does rolling a sum of 7 happen way more often than rolling a 12, and how could we write a quick rule or equation to predict winning odds?",
    koreanHint:
      '안녕 올리비아! 중등 수학 랩에 온 걸 환영해! 주사위 두 개를 굴리는 보드게임을 만든다고 할 때, 왜 합이 12보다 7이 훨씬 자주 나올까? 이기는 확률을 식으로 어떻게 나타낼 수 있을까?',
    oliviaQuickReplies: [
      'Because there are 6 ways to make 7, but only 1 way to make 12!',
      'Out of 36 outcomes, 7 has a 1-in-6 probability!',
      'Let us design a game where variables make it super exciting!',
    ],
    keyVocab: ['probability', 'linear equation', 'variable', 'empirical evidence'],
    pillarFocus: 'evidence',
    funFact: 'Probability theory actually began in 1654 when two mathematicians wrote letters trying to solve a dice game puzzle!',
  },
  {
    id: 'g7-math-ecotech-coding',
    title: 'Eco-Tech & Coding Logic',
    koreanTitle: '친환경 기술 기획 & 코딩 알고리즘',
    emoji: '🤖',
    category: 'math',
    levelId: 'grade-7',
    starterGreeting:
      "Hi Olivia, Chief Product Engineer! Today's challenge comes straight from Silicon Valley & Boston tech labs: if you were designing an autonomous robot to clean plastic out of the ocean—or debris out of space—what is the very first engineering problem you would solve, and what IF-THEN algorithm would keep sea animals safe?",
    koreanHint:
      '안녕 올리비아, 꼬마 수석 엔지니어! 바다 플라스틱이나 우주 쓰레기를 청소하는 자율 로봇을 설계한다면 가장 먼저 해결할 문제는 뭘까? 바다 동물을 안전하게 지키는 IF-THEN 알고리즘을 짜 볼래?',
    oliviaQuickReplies: [
      'IF the camera detects a moving fish, THEN pause the net immediately!',
      'First, I would optimize battery life using solar wings!',
      'How would we test our algorithm before launching it in the real ocean?',
    ],
    keyVocab: ['algorithm', 'optimization', 'exponential growth', 'sensor'],
    pillarFocus: 'maker',
    funFact: 'Smart ocean drones use computer vision algorithms trained on thousands of photos to tell jellyfish apart from plastic bags!',
  },
  {
    id: 'g7-sci-orbital-rockets',
    title: 'Orbital Mechanics & Rockets',
    koreanTitle: '우주 물리 & 로켓 작용-반작용 역학',
    emoji: '🚀',
    category: 'science',
    levelId: 'grade-7',
    starterGreeting:
      "Welcome to Space & Tech Studio, Olivia! Here's a brilliant physics puzzle: in outer space, there is NO air to push against—it's a vacuum! So from First Principles, how does a rocket push itself forward in space, and why do engineers drop empty fuel stages on the way to orbit?",
    koreanHint:
      '우주 & 테크 스튜디오에 온 걸 환영해, 올리비아! 우주에는 밀어낼 공기가 전혀 없는데, 로켓은 제1원리로 어떻게 앞으로 나아갈까? 또 왜 빈 연료통을 중간에 떼어 낼까?',
    oliviaQuickReplies: [
      'Newton third law! Pushing exhaust backward pushes the rocket forward!',
      'Dropping heavy empty tanks reduces mass so it accelerates faster!',
      'Could reusable rockets make space travel way cheaper?',
    ],
    keyVocab: ['action-reaction', 'orbital mechanics', 'thermodynamics', 'optimization'],
    pillarFocus: 'first-principles',
    funFact: 'To stay in low Earth orbit, the International Space Station travels at about 28,000 km/h—circling Earth 16 times every day!',
  },
  {
    id: 'g7-sci-mendel-genetics',
    title: 'Mendelian Genetics & Adaptation',
    koreanTitle: '멘델의 유전법칙과 진화·적응',
    emoji: '🧬',
    category: 'science',
    levelId: 'grade-7',
    starterGreeting:
      "Hi Olivia! Imagine Gregor Mendel tending thousands of pea plants in his garden and noticing something astonishing: when he crossed a purple-flowered plant with a white-flowered one, ALL the babies were purple—yet white flowers magically reappeared in the grandchildren! What hypothesis would you propose to explain where the white trait was hiding?",
    koreanHint:
      '안녕 올리비아! 멘델이 보라색 완두콩과 흰색 완두콩을 교배했더니 자식은 모두 보라색이었는데, 손자 세대에서 흰색이 다시 나타났대! 흰색 유전자는 어디에 숨어 있었을까?',
    oliviaQuickReplies: [
      'Purple is dominant and white is recessive, hiding quietly in the genes!',
      'We can predict the 3-to-1 ratio with a Punnett square!',
      'Can genetic mutations ever help a species survive climate change?',
    ],
    keyVocab: ['dominant', 'recessive', 'genetic mutation', 'empirical evidence'],
    pillarFocus: 'socratic',
    funFact: 'Mendel grew over 28,000 pea plants over eight years so his data would be rock-solid evidence!',
  },
];

export function createCustomOliviaTopic(customTitle: string): TopicCard {
  const clean = customTitle.trim() || 'My Special Topic';
  return {
    id: `custom-${Date.now()}`,
    title: clean,
    koreanTitle: '올리비아가 직접 고른 오늘의 주제',
    emoji: '💖',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting: `Oh, I LOVE that you picked "${clean}", Olivia! My eyes just lit up—you always bring the most wonderful topics to our Boston classroom! Tell me everything: what made you want to talk about "${clean}" today?`,
    koreanHint: `우와, 올리비아가 직접 "${clean}" 주제를 골라줘서 정말 신나! 오늘 왜 이 이야기를 하고 싶었는지 선생님에게 들려줄래?`,
    oliviaQuickReplies: [
      `I really like ${clean} because it's so fun!`,
      `Today something cool happened with ${clean}!`,
      `Ms. Claire, do you like ${clean} too?`,
    ],
    keyVocab: ['favorite', 'curious', 'wonder', 'discover'],
    pillarFocus: 'socratic',
    funFact: 'Learning English through topics you genuinely love helps your brain remember new words 3x faster!',
  };
}
