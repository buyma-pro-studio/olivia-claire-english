import asyncio
import re
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
TOPICS_TS = ROOT / "src" / "data" / "topics.ts"
OUT_DIR = ROOT / "public" / "audio"

# en-US-EmmaMultilingualNeural: Microsoft's newest, most natural conversational American female neural voice!
VOICE = "en-US-EmmaMultilingualNeural"

# Authentic native American conversational cadence (NEVER slowed down to -4% textbook reading!)
LEVEL_RATES = {
    "all": "+7%",
    "grade-3-4": "+6%",
    "grade-5-6": "+10%",
    "grade-7": "+14%",
}

DEMO_REPLY_SCRIPTS = {
    "voice-preview": (
        "+8%",
        "Hey Olivia! It's Ms. Claire from Boston! Oh my gosh, I am SO proud of how curious and bright you are today—ready to discover something super cool together?",
    ),
    "demo-chiikawa": (
        "+8%",
        "Oh my gosh, YES, Olivia! I can totally picture Usagi yelling Yaha and zooming right past Hachiware for a giant pudding! You know what's so fun about Chiikawa and comics? Every character has their own hilarious personality! If you got to invent a brand-new best friend for Chiikawa and Hachiware, what'd they look like and what funny superpower'd they have?",
    ),
    "demo-books": (
        "+8%",
        "Ooh, wait—I'm hooked already, Olivia! That sounds like the kind of awesome book you just can't put down at bedtime! I love how you remember all the best scenes like a real author. Tell me: if we hopped right through the pages into that story together, what's the very first mystery we'd solve?",
    ),
    "demo-magic": (
        "+8%",
        "Whoa, I'll take TWO of those right now—and put extra sparkly stars on top, please! Seriously, Olivia, your imagination is pure magic! Wait—if a cheeky little dragon flew in and tried to sneak a taste before paying, how'd your kingdom or cafe handle it?",
    ),
    "demo-empathy": (
        "+4%",
        "Aww, Olivia, I'm so glad you told me how you're really feeling—I'm sending you the biggest Boston hug right through the screen! Honestly, even grown-ups and scientists have tired days, and sharing it takes real courage. If we could invent a cozy Instant Happy Booster just for you right now, what's the very first thing that'd pop out?",
    ),
    "demo-happy-1": (
        "+7%",
        "Oh my gosh, Olivia, I can practically hear your happy giggles all the way over here in Boston! That sounds like SUCH an awesome moment—I just love seeing your face light up when you tell a story! What was the one little thing that made it extra fun today?",
    ),
    "demo-happy-2": (
        "+7%",
        "Yay! Look at you glowing, Olivia—you totally just made MY day brighter too! You know what I love about you? You spot happy moments like a real explorer! If we kept a tiny Joy Data Notebook together, how'd we measure what makes a day a ten-out-of-ten day?",
    ),
    "demo-pet": (
        "+6%",
        "Oh, no way—Olivia, my heart just melted! That's seriously the cutest choice ever, and you'd be the kindest pet caretaker! Let's think from first principles for a sec: what are the three most basic things a happy pet needs every single day, and what fun toy would you design for it?",
    ),
    "demo-baking": (
        "+6%",
        "Mmm, okay, now my stomach's rumbling here in Boston, Olivia! That sounds SO yummy—can I be your official taste-tester? You know what's neat? Baking's actually delicious science and fraction math in disguise! What do you think'd happen if we added extra baking powder to one mini batch?",
    ),
    "demo-maker": (
        "+8%",
        "Whoa, hold everything—Olivia, that sounds like a million-dollar Boston Tech Lab invention! I LOVE how you jumped right into problem-solving like a real maker! Alright, wearing your Chief Inventor hat, what's one smart IF-THEN rule you'd add so your invention stays super safe?",
    ),
    "demo-math": (
        "+7%",
        "BOOM! High-five across the ocean, Olivia! Your math brain's on fire today—you didn't just guess, you spotted the exact pattern! Okay, let's level it up: where else in real life—like cooking, music, or games—could we use this exact same rule?",
    ),
    "demo-science": (
        "+7%",
        "Ooh, I literally just got goosebumps, Olivia—you're thinking like a real scientist! That connection's spot-on! Let's zoom in like a Boston lab team: what do you predict'd happen if just one piece of that system suddenly changed?",
    ),
    "demo-art": (
        "+6%",
        "Ooh, my creative heart's totally dancing right now, Olivia! I can already picture how colorful and magical your idea looks! You know what's cool? Even artists and musicians use hidden patterns and rhythm. Tell me about the main character or coolest color you picked—why'd you go with that one?",
    ),
    "demo-question": (
        "+7%",
        "Ooh, WHAT a great question, Olivia! You know what? Asking curious questions is literally the number one superpower of the world's coolest scientists and inventors! Before I tell you my guess, what's YOUR best hypothesis—why do you think it works that way?",
    ),
    "demo-general-1": (
        "+6%",
        "Oh, I love how you said that, Olivia! You always bring such fresh, creative energy to our Boston classroom! Let's put on our curious scientist hats for a second—why do you think that happens, and what'd change if we tweaked just one thing?",
    ),
    "demo-general-2": (
        "+7%",
        "Wait a second—that's actually such a clever point, Olivia! I'm grinning ear to ear right now! If we teamed up to design a fun mini experiment or cool invention around your idea, where'd you wanna start first?",
    ),
}


def parse_topics():
    src = TOPICS_TS.read_text(encoding="utf-8")
    blocks = re.split(r"\n  \{\n", src)
    items = []
    for block in blocks[1:]:
        id_m = re.search(r"id:\s*'([^']+)'", block)
        lvl_m = re.search(r"levelId:\s*'([^']+)'", block)
        greet_m = re.search(
            r'starterGreeting:\s*(?:\n\s*)?(["\'])(.*?)\1,\s*\n\s*koreanHint:',
            block,
            re.DOTALL,
        )
        if id_m and greet_m:
            topic_id = id_m.group(1)
            level_id = lvl_m.group(1) if lvl_m else "all"
            text = greet_m.group(2).replace("\\'", "'").replace('\\"', '"')
            text = re.sub(r"\s+", " ", text).strip()
            items.append((topic_id, level_id, text))
    return items


async def generate_one(name: str, text: str, rate: str):
    out_path = OUT_DIR / f"{name}.mp3"
    await edge_tts.Communicate(text, VOICE, rate=rate).save(str(out_path))
    print(f"Generated {out_path.name} ({out_path.stat().st_size // 1024} KB, rate={rate})")


async def generate_all():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    items = parse_topics()
    tasks = []
    for clip_id, (rate, text) in DEMO_REPLY_SCRIPTS.items():
        tasks.append((clip_id, text, rate))
    for topic_id, level_id, text in items:
        tasks.append((topic_id, text, LEVEL_RATES.get(level_id, "+5%")))

    print(f"Synthesizing {len(tasks)} conversational native East Coast clips with {VOICE}...")
    sem = asyncio.Semaphore(5)

    async def bounded(name, text, rate):
        async with sem:
            await generate_one(name, text, rate)

    await asyncio.gather(*(bounded(n, t, r) for n, t, r in tasks))
    print("ALL 30 CONVERSATIONAL CLIPS DONE!")


if __name__ == "__main__":
    asyncio.run(generate_all())
