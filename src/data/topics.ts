import type { TopicCard } from '../types';

export const TOPIC_CARDS: TopicCard[] = [
  // ==========================================
  // #1 Default: Zero-Topic Free Talk (Start talking about ANYTHING immediately!)
  // ==========================================
  {
    id: 'olivia-free-chat',
    title: 'Free Talk — Anything on Your Mind!',
    koreanTitle: '주제 선택 없이 바로 자유 수다! (뭐든지 말해보세요)',
    emoji: '🎙️',
    category: 'imagination',
    levelId: 'all',
    starterGreeting:
      "Hey Olivia! I'm SO happy to see you today! You don't even have to pick a topic—just tell me literally anything on your mind right now! A funny story, Chiikawa, a dream, a book, or whatever happened today—I'm all ears!",
    koreanHint:
      '안녕 올리비아! 오늘 만나서 정말 반가워! 주제를 안 골라도 괜찮아—치이카와, 웃긴 이야기, 꿈, 읽은 책, 오늘 있었던 일 뭐든지 지금 떠오르는 걸 바로 말해줘!',
    oliviaQuickReplies: [
      'Guess what happened to me today, Ms. Claire!',
      'I wanna talk about Chiikawa and Usagi!',
      'Can I tell you about a super funny dream or story?',
    ],
    keyVocab: ['spontaneous', 'hilarious', 'wonder', 'imagine'],
    pillarFocus: 'socratic',
    funFact: 'Free-flowing conversation builds real native listening reflexes faster than memorizing any word list!',
  },

  // ==========================================
  // Olivia's Imagination World: Chiikawa, Comics, Books & Roleplay
  // ==========================================
  {
    id: 'olivia-chiikawa',
    title: 'Chiikawa & Friends Adventure',
    koreanTitle: '치이카와 · 하치와레 · 우사기 상상 수다',
    emoji: '🐹',
    category: 'imagination',
    levelId: 'all',
    starterGreeting:
      "Oh my gosh, Olivia, wait—did you just bring Chiikawa into our Boston classroom?! I LOVE Chiikawa, Hachiware, and wild little Usagi! Okay, imagine this: if Chiikawa and Usagi suddenly popped out of your backpack right here in Boston, what's the very first crazy thing they'd do?",
    koreanHint:
      '우와 올리비아, 우리 보스턴 교실에 치이카와를 데려왔어?! 치이카와, 하치와레, 장난꾸러기 우사기 너무 귀엽잖아! 만약 가방 속에서 치이카와랑 우사기가 뿅 튀어나오면 제일 먼저 무슨 엉뚱한 일을 벌일까?',
    oliviaQuickReplies: [
      'Usagi would scream Yaha and run straight for giant snacks!',
      'Hachiware would cheer up Chiikawa and make friends with everyone!',
      'Wait—which Chiikawa character is your favorite, Ms. Claire?',
    ],
    keyVocab: ['adorable', 'adventure', 'mischievous', 'sidekick'],
    pillarFocus: 'maker',
    funFact: 'Chiikawa’s name comes from Japanese words meaning "something small and cute"!',
  },
  {
    id: 'olivia-comics-manga',
    title: 'My Favorite Comics & Cartoons',
    koreanTitle: '내가 좋아하는 만화 · 웹툰 · 캐릭터 이야기',
    emoji: '💬',
    category: 'imagination',
    levelId: 'all',
    starterGreeting:
      "Hey Olivia! I've been dying to hear what comic or cartoon you're totally into right now! You always notice the funniest details in every episode. Tell me—which comic character would you totally want as your real-life best friend, and what superpower'd you two share?",
    koreanHint:
      '안녕 올리비아! 요즘 푹 빠진 만화나 웹툰 이야기 너무 궁금해! 어떤 만화 캐릭터를 현실 베스트 프렌드로 삼고 싶고, 둘이 어떤 초능력을 나누고 싶어?',
    oliviaQuickReplies: [
      'I love funny comics where cute characters go on secret missions!',
      'Let’s invent our own comic hero with a magic sketchbook!',
      'Wait, can I tell you about a super funny scene I saw?',
    ],
    keyVocab: ['episode', 'plot twist', 'heroine', 'speech bubble'],
    pillarFocus: 'socratic',
    funFact: 'Drawing comics uses both art and engineering—storyboard artists plan every scene like a blueprint!',
  },
  {
    id: 'olivia-favorite-books',
    title: 'Book Club: Stories I Read!',
    koreanTitle: '내가 읽은 책 · 동화책 뒷이야기 만들기',
    emoji: '📖',
    category: 'imagination',
    levelId: 'all',
    starterGreeting:
      "Welcome to our cozy Boston Book Club, Olivia! I brought my cup of tea and I'm all ears—what's a really awesome book or story you read lately? Even better: if you got to rewrite the ending or add a secret chapter, what'd happen next?",
    koreanHint:
      '보스턴 북클럽에 온 걸 환영해, 올리비아! 최근에 재미있게 읽은 책이나 동화가 뭐야? 만약 올리비아가 결말을 바꾸거나 비밀 챕터를 추가한다면 어떤 일이 벌어질까?',
    oliviaQuickReplies: [
      'I read a magical adventure book and loved the brave main character!',
      'I’d add a secret hidden door that leads to a flying island!',
      'Ms. Claire, let’s make up a sequel chapter together right now!',
    ],
    keyVocab: ['chapter', 'sequel', 'mysterious', 'imagination'],
    pillarFocus: 'socratic',
    funFact: 'Reading imaginative stories lights up the exact same brain areas as actually living the adventure!',
  },
  {
    id: 'olivia-magic-world',
    title: 'Secret Magic Kingdom',
    koreanTitle: '올리비아만의 비밀 마법 왕국 만들기',
    emoji: '🦄',
    category: 'imagination',
    levelId: 'all',
    starterGreeting:
      "Psst, Olivia—imagine we just unlocked a glowing golden door to a brand-new Magic Kingdom that ONLY you get to design! What's the name of your kingdom, who lives there, and what's the #1 fun rule everyone has to follow?",
    koreanHint:
      '쉿 올리비아! 오직 올리비아만 디자인할 수 있는 반짝이는 비밀 마법 왕국 문이 열렸대! 왕국 이름은 뭐로 짓고, 누가 살고, 모두가 지켜야 할 제일 재미있는 규칙 1번은 뭘까?',
    oliviaQuickReplies: [
      'It’s Cloudberry Kingdom where tiny flying bunnies deliver candy!',
      'Rule number one: every kid gets a pet mini-dragon on their birthday!',
      'What happens if someone accidentally casts a silly upside-down spell?',
    ],
    keyVocab: ['kingdom', 'enchanted', 'creature', 'portal'],
    pillarFocus: 'first-principles',
    funFact: 'World-building in fantasy stories works just like designing a real city—you need rules that fit together!',
  },
  {
    id: 'olivia-roleplay-cafe',
    title: "Roleplay: Olivia's Cute Cafe",
    koreanTitle: '역할놀이: 올리비아의 마법 디저트 카페',
    emoji: '🍓',
    category: 'imagination',
    levelId: 'all',
    starterGreeting:
      "Ding-a-ling! Hi there, Chef Olivia! I just walked into your famous cute cafe all the way from Boston, and it smells AMAZING in here! What's your #1 special magical dessert on today's menu—and how much does it cost?",
    koreanHint:
      '딸랑~ 안녕하세요 셰프 올리비아! 보스턴에서 소문난 올리비아 카페에 놀러 왔어요! 오늘의 1등 마법 디저트 메뉴는 뭐고, 가격은 얼마인가요?',
    oliviaQuickReplies: [
      'Welcome! Today’s special is a sparkling strawberry cloud parfait!',
      'It costs three golden stars, and it makes you giggle when you eat it!',
      'Would you like a cute Chiikawa latte art on top, Ms. Claire?',
    ],
    keyVocab: ['menu', 'specialty', 'sparkling', 'customer'],
    pillarFocus: 'maker',
    funFact: 'Pretend roleplay in English is one of the fastest ways kids build real native fluency!',
  },

  // ==========================================
  // Olivia's Free-Choice Picks (5 topics, levelId: 'all')
  // Written in natural, lively spoken Boston/East Coast conversational cadence
  // ==========================================
  {
    id: 'olivia-my-day',
    title: 'My Day & Feelings',
    koreanTitle: '오늘 나의 하루와 기분 이야기',
    emoji: '🌤️',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Hey Olivia! Oh my gosh, I'm SO glad to see you! It's actually super sunny here in Boston right now, and I've been waiting all day to hear how your day's going. So tell me—what's been the best or funniest part of your day so far?",
    koreanHint:
      '안녕 올리비아! 오늘도 만나서 정말 반가워! 보스턴은 지금 햇살이 반짝반짝해. 오늘 하루 중에서 제일 좋았거나 웃겼던 순간이 뭐였어?',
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
      "Hey Olivia! Okay, you're gonna love this—on my walk to class this morning, I saw the fluffiest golden puppy chasing a giant yellow leaf down the street! It totally made me wonder: if you could adopt any animal in the whole world as your dream pet, who'd you pick?",
    koreanHint:
      '안녕 올리비아! 오늘 아침 교실 오는 길에 복슬복슬한 강아지가 낙엽을 쫓아가는 걸 봤어! 세상 어떤 동물이든 반려동물로 키울 수 있다면 누굴 고르고 싶어?',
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
      "Welcome to the Maker Desk, Olivia! I grabbed my big sketchbook 'cause you always come up with the coolest ideas. Alright, imagine you're a young inventor—if you could build a brand-new gadget or cute robot to make life way more fun, what's the very first thing it'd do?",
    koreanHint:
      '메이커 책상에 온 걸 환영해, 올리비아! 생활을 훨씬 즐겁게 만들어 줄 새로운 발명품이나 로봇을 만든다면, 가장 먼저 어떤 기능을 넣고 싶어?',
    oliviaQuickReplies: [
      'I want to invent a homework-helper robot!',
      'A flying backpack that takes me anywhere!',
      'A machine that translates what puppies are saying!',
    ],
    keyVocab: ['invent', 'prototype', 'design', 'creative'],
    pillarFocus: 'maker',
    funFact: 'Popsicles, trampolines, and earmuffs were ALL invented by kids!',
  },
  {
    id: 'olivia-yummy-kitchen',
    title: 'Yummy Kitchen & Baking',
    koreanTitle: '맛있는 간식 & 부엌 속 과학 마법',
    emoji: '🧁',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Ooh, Olivia, I'm getting hungry just thinking about today's topic! Last weekend I baked warm chocolate chip cookies, and it felt like real kitchen magic watching the dough puff right up. What's a yummy treat or snack you'd love for us to bake together?",
    koreanHint:
      '우와 올리비아, 생각만 해도 배고파진다! 지난 주말에 초코칩 쿠키를 구웠는데 반죽이 부풀어 오르는 게 마법 같았어. 선생님과 같이 만들어 보고 싶은 간식이 있어?',
    oliviaQuickReplies: [
      'Let’s bake strawberry cupcakes with pink frosting!',
      'I love fluffy pancakes with honey and berries!',
      'Why does cake dough get puffy in the oven?',
    ],
    keyVocab: ['recipe', 'ingredient', 'bubble', 'measure'],
    pillarFocus: 'evidence',
    funFact: 'Baking is delicious chemistry—tiny bubbles of carbon dioxide gas make cakes light and fluffy!',
  },
  {
    id: 'olivia-art-stories',
    title: 'Art, Stories & Music',
    koreanTitle: '그림 · 동화 · 음악으로 상상 펼치기',
    emoji: '🎨',
    category: 'olivia-pick',
    levelId: 'all',
    starterGreeting:
      "Hey there, creative star! I just love hearing about the songs you're humming and the characters you're drawing. If we teamed up to make a brand-new storybook or animated movie today, who'd our main hero be?",
    koreanHint:
      '안녕, 창의력 천재 올리비아! 오늘 선생님과 함께 새로운 동화책이나 애니메이션을 만든다면, 주인공은 어떤 캐릭터로 하고 싶어?',
    oliviaQuickReplies: [
      'A brave girl who travels to a starry island!',
      'A musical kitty who plays the piano!',
      'Let’s draw a magical treehouse classroom!',
    ],
    keyVocab: ['imagine', 'rhythm', 'character', 'palette'],
    pillarFocus: 'maker',
    funFact: 'Music and math are best friends—every musical beat is built from fractions!',
  },

  // ==========================================
  // Level 1: US Elementary Grades 3~4 (2 Math + 2 Science)
  // ==========================================
  {
    id: 'g34-math-fractions',
    title: 'Pizza Fractions & Symmetry',
    koreanTitle: '피자 분수와 자연 속 대칭 패턴',
    emoji: '🍕',
    category: 'math',
    levelId: 'grade-3-4',
    starterGreeting:
      "Alright Olivia, picture this—we just ordered a giant hot cheese pizza for our classroom party, and we cut it into eight equal slices! If you grab two slices and I grab two slices, how much of the whole pizza'd we eat together?",
    koreanHint:
      '자 올리비아, 교실 파티용 피자를 8조각으로 똑같이 나눴다고 상상해 봐! 올리비아가 2조각, 선생님이 2조각 먹으면 전체 피자의 얼마를 먹은 걸까?',
    oliviaQuickReplies: [
      'Four out of eight slices—that’s half the pizza!',
      'Is two-eighths the same as one-fourth?',
      'Wait, what if we shared it with four friends?',
    ],
    keyVocab: ['fraction', 'equal', 'symmetry', 'equivalent'],
    pillarFocus: 'socratic',
    funFact: 'A butterfly’s wings and a snowflake both use symmetry so they stay balanced in the air!',
  },
  {
    id: 'g34-math-fibonacci',
    title: "Nature's Secret Fibonacci Code",
    koreanTitle: '꽃잎과 소라 속 피보나치 수열 비밀',
    emoji: '🌻',
    category: 'math',
    levelId: 'grade-3-4',
    starterGreeting:
      "Psst, Olivia—wanna hear nature's coolest secret math code? Check out these numbers: one, one, two, three, five, eight! Sunflowers and seashells actually use this exact pattern to grow. Can you spot how to get the next number?",
    koreanHint:
      '쉿, 올리비아! 자연 속 비밀 수학 암호 들어볼래? 1, 1, 2, 3, 5, 8! 해바라기와 소라 껍데기가 이 패턴으로 자란대. 다음 숫자는 어떻게 찾을 수 있을까?',
    oliviaQuickReplies: [
      'You add the last two numbers! Five plus eight is thirteen!',
      'Why do sunflowers love that spiral pattern?',
      'Let’s count petals on daisies and lilies!',
    ],
    keyVocab: ['pattern', 'spiral', 'sequence', 'predict'],
    pillarFocus: 'first-principles',
    funFact: 'Most daisies have 21, 34, or 55 petals—every single one is a Fibonacci number!',
  },
  {
    id: 'g34-sci-ecosystems',
    title: 'Forest Ecosystems & Food Webs',
    koreanTitle: '숲 생태계의 먹이사슬과 균형',
    emoji: '🦋',
    category: 'science',
    levelId: 'grade-3-4',
    starterGreeting:
      "Hey explorer Olivia! Imagine we're peeking inside a sunny forest where green leaves soak up sunlight, little caterpillars munch on the leaves, and bluebirds swoop in for lunch. Wait—what'd happen to the whole forest if every caterpillar vanished overnight?",
    koreanHint:
      '탐험가 올리비아! 햇빛을 받는 나뭇잎, 잎을 먹는 애벌레, 애벌레를 먹는 파랑새가 사는 숲을 상상해 봐. 만약 하룻밤 사이에 애벌레가 다 사라지면 숲은 어떻게 될까?',
    oliviaQuickReplies: [
      'The bluebirds wouldn’t have enough food to eat!',
      'Plants would grow super wild without caterpillars!',
      'How do plants make food from sunlight?',
    ],
    keyVocab: ['ecosystem', 'photosynthesis', 'predator', 'habitat'],
    pillarFocus: 'socratic',
    funFact: 'Trees in a forest actually share water and nutrients underground through tiny mushroom networks!',
  },
  {
    id: 'g34-sci-energy',
    title: 'Rollercoaster Energy Transfer',
    koreanTitle: '롤러코스터로 배우는 에너지 변환',
    emoji: '🎢',
    category: 'science',
    levelId: 'grade-3-4',
    starterGreeting:
      "Buckle up, Olivia! Picture us climbing to the tippy-top of the tallest wooden rollercoaster—click, click, click—and then WHOOSH! We zoom straight down with no engine at all! Wait... where'd all that zooming speed come from?",
    koreanHint:
      '안전벨트 꽉 매, 올리비아! 롤러코스터 꼭대기까지 올라갔다가 엔진도 없이 쌩~ 하고 내려오잖아! 그 엄청난 속도의 에너지는 대체 어디서 온 걸까?',
    oliviaQuickReplies: [
      'Gravity pulls us down and turns height into speed!',
      'Height stores energy like a stretched rubber band!',
      'Can a rollercoaster go higher than its first hill?',
    ],
    keyVocab: ['energy', 'gravity', 'motion', 'hypothesis'],
    pillarFocus: 'first-principles',
    funFact: 'Most rollercoasters don’t have an engine on the cars—gravity powers almost the entire ride!',
  },

  // ==========================================
  // Level 2: US Elementary Grades 5~6 (2 Math + 2 Science)
  // ==========================================
  {
    id: 'g56-math-ratios',
    title: 'Speed, Ratios & Race Lab',
    koreanTitle: '비율 · 속력 · 변수로 푸는 레이스 실험',
    emoji: '🏎️',
    category: 'math',
    levelId: 'grade-5-6',
    starterGreeting:
      "Welcome to the Boston Speed Lab, Olivia! Say a cheetah sprints 60 meters in just 2 seconds, while your custom solar robot zips 45 meters in 1.5 seconds. Hold on—before you guess, how can we compare their exact speed fairly?",
    koreanHint:
      '보스턴 스피드 연구소에 온 걸 환영해! 치타는 2초에 60m, 올리비아의 태양광 로봇은 1.5초에 45m를 달린대. 누가 더 빠른지 공정하게 비교하려면 어떻게 계산하면 좋을까?',
    oliviaQuickReplies: [
      'Divide distance by time! Both go 30 meters per second—it’s a tie!',
      'What if the robot accelerates faster on a longer track?',
      'Let’s test how battery weight changes the ratio!',
    ],
    keyVocab: ['ratio', 'proportion', 'variable', 'acceleration'],
    pillarFocus: 'evidence',
    funFact: 'A cheetah can go from 0 to 100 km/h in 3 seconds—faster than many sports cars!',
  },
  {
    id: 'g56-math-climate-data',
    title: 'Solar City & Climate Modeling',
    koreanTitle: '재생 에너지 도시와 기후 변화 데이터',
    emoji: '☀️',
    category: 'math',
    levelId: 'grade-5-6',
    starterGreeting:
      "Chief City Designer Olivia, we need your brain! We're designing a 100% clean-energy neighborhood powered by sunshine and wind, and right now one solar roof powers four cozy homes. If we wanna power 100 homes—even on cloudy days—what's the first problem you'd tackle?",
    koreanHint:
      '도시 디자이너 올리비아! 태양광 지붕 1개로 집 4채에 전기를 줄 수 있대. 흐린 날에도 100채에 깨끗한 전기를 안정적으로 공급하려면 가장 먼저 어떤 문제를 해결해야 할까?',
    oliviaQuickReplies: [
      'We’d need 25 solar roofs plus giant batteries for cloudy days!',
      'We can mix wind turbines with solar panels for balance!',
      'How could we measure which roof gets the most sunlight?',
    ],
    keyVocab: ['renewable', 'proportion', 'ecosystem balance', 'variable'],
    pillarFocus: 'maker',
    funFact: 'Just one hour of sunlight hitting Earth carries more energy than the whole world uses in a year!',
  },
  {
    id: 'g56-sci-solar-gravity',
    title: 'Solar System & Gravity Slingshot',
    koreanTitle: '태양계 궤도와 중력 새총의 원리',
    emoji: '🪐',
    category: 'science',
    levelId: 'grade-5-6',
    starterGreeting:
      "Hey Space Captain Olivia! Here's a fun puzzle—the Sun's gravity is constantly pulling Earth inward, yet we never crash into it! Instead, we keep spinning smoothly in orbit year after year. What invisible balance keeps Earth right on track?",
    koreanHint:
      '우주 선장 올리비아! 태양의 중력이 지구를 계속 끌어당기는데도 지구가 태양에 부딪히지 않고 궤도를 도는 이유는 어떤 힘들의 균형 덕분일까?',
    oliviaQuickReplies: [
      'Earth moves forward super fast while gravity curves its path!',
      'It’s like swinging a ball on a string in a circle!',
      'What would happen if Earth suddenly slowed down?',
    ],
    keyVocab: ['gravity', 'orbit', 'centrifugal force', 'velocity'],
    pillarFocus: 'first-principles',
    funFact: 'Earth zooms around the Sun at about 107,000 kilometers per hour—and we don’t even feel a breeze!',
  },
  {
    id: 'g56-sci-cells-genetics',
    title: 'Tiny Cells & Secret DNA Code',
    koreanTitle: '세포 속 발전소와 생명의 설계도 DNA',
    emoji: '🧬',
    category: 'science',
    levelId: 'grade-5-6',
    starterGreeting:
      "Grab your microscope, Olivia! Every single cell in your body is like a bustling mini city—with power plants, delivery trucks, and a secret instruction book called DNA right inside the nucleus. If you were running this cell city, which part would you protect first?",
    koreanHint:
      '현미경을 들여다볼까, 올리비아? 우리 몸의 세포 하나하나는 발전소와 DNA 설계도가 있는 작은 도시 같아. 네가 이 세포 도시의 시장이라면 가장 먼저 어느 곳을 지킬래?',
    oliviaQuickReplies: [
      'I’d protect the DNA library so the cell knows its recipes!',
      'Without mitochondria power plants, the whole city stops!',
      'How does DNA decide eye color or curly hair?',
    ],
    keyVocab: ['nucleus', 'cell', 'mitochondria', 'algorithm'],
    pillarFocus: 'socratic',
    funFact: 'If you uncoiled all the DNA inside your body, it would stretch to Pluto and back!',
  },

  // ==========================================
  // Level 3: US Middle School Grade 1 / Grade 7 (2 Math + 2 Science)
  // ==========================================
  {
    id: 'g7-math-probability',
    title: 'Probability & Fair Game Design',
    koreanTitle: '확률과 대수학으로 설계하는 공정한 게임',
    emoji: '🎲',
    category: 'math',
    levelId: 'grade-7',
    starterGreeting:
      "Hey Olivia, let's put on our game-designer hats! Suppose you roll two dice—you win if the sum's seven, and I win if it's twelve. Wait a second... would you take that deal, and how could you prove with real math whether it's fair?",
    koreanHint:
      '게임 디자이너 올리비아! 주사위 두 개를 굴려 합이 7이면 올리비아 승리, 12면 선생님 승리라면 이 게임은 공정할까? 수학적 확률로 증명해 볼래?',
    oliviaQuickReplies: [
      'Definitely take it! There are 6 ways to roll 7, but only 1 way to roll 12!',
      'Let’s model the exact odds with a 6-by-6 grid!',
      'How can we rewrite the rules using a linear equation so it’s 50-50?',
    ],
    keyVocab: ['probability', 'linear equation', 'empirical evidence', 'optimization'],
    pillarFocus: 'evidence',
    funFact: 'Data scientists run thousands of probability simulations before launching new rockets or games!',
  },
  {
    id: 'g7-math-ecotech-coding',
    title: 'Space-Debris Robot & Algorithms',
    koreanTitle: '우주 쓰레기 청소 로봇과 알고리즘 설계',
    emoji: '🤖',
    category: 'math',
    levelId: 'grade-7',
    starterGreeting:
      "Chief Engineer Olivia, mission briefing time! Thousands of tiny bits of space junk are whipping around Earth at bullet speed. Breaking this down from first principles—if you're designing an eco-robot to clean up orbit, what's the very first physics or coding problem you'd solve?",
    koreanHint:
      '수석 엔지니어 올리비아! 우주 쓰레기를 청소하는 친환경 로봇을 제1원리부터 설계한다면, 가장 먼저 어떤 물리학 또는 코딩 알고리즘 문제를 해결해야 할까?',
    oliviaQuickReplies: [
      'Matching the debris’s orbital speed so the robot doesn’t crash!',
      'Designing a smart sensor algorithm to sort real satellites from junk!',
      'Using magnetic nets or solar sails to save rocket fuel!',
    ],
    keyVocab: ['algorithm', 'optimization', 'exponential growth', 'first principles'],
    pillarFocus: 'maker',
    funFact: 'Even a tiny 1-centimeter paint fleck in orbit moves fast enough to dent a satellite!',
  },
  {
    id: 'g7-sci-orbital-rockets',
    title: 'Rocket Physics & Action-Reaction',
    koreanTitle: '우주 물리 · 작용-반작용과 로켓 역학',
    emoji: '🚀',
    category: 'science',
    levelId: 'grade-7',
    starterGreeting:
      "Hey Rocket Scientist Olivia! People always ask this trick question: out in deep space there's zero air to push against—so how on earth does a rocket still blast forward? Let's strip it down to Newton's basic laws!",
    koreanHint:
      '로켓 과학자 올리비아! 우주에는 밀어낼 공기가 전혀 없는데, 로켓은 도대체 어떻게 앞으로 추진력을 얻을까? 뉴턴의 기초 물리 법칙으로 풀어보자!',
    oliviaQuickReplies: [
      'Action-reaction! Pushing exhaust gas backward pushes the rocket forward!',
      'Why do rockets drop empty fuel tanks in stages to optimize mass?',
      'How fast do you need to go to stay in orbit instead of falling back?',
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
      "Hey Olivia, wait till you hear this wild mystery! A scientist named Mendel crossed purple pea flowers with white ones, and every single baby flower came out purple—not even one white! Yet in the grandchildren, white flowers suddenly popped right back up! Where'd that white trait hide?",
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
    starterGreeting: `Oh, I LOVE that you picked "${clean}", Olivia! Seriously, you always bring the best topics to our Boston classroom! Tell me everything—what made you wanna chat about "${clean}" today?`,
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
