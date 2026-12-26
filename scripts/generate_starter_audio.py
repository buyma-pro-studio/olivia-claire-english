import asyncio
import os
import re
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
TOPICS_TS = ROOT / "src" / "data" / "topics.ts"
OUT_DIR = ROOT / "public" / "audio"
VOICE = "en-US-AvaNeural"

LEVEL_RATES = {
    "all": "+0%",
    "grade-3-4": "-4%",
    "grade-5-6": "+2%",
    "grade-7": "+7%",
}


def parse_topics():
    src = TOPICS_TS.read_text(encoding="utf-8")
    # Match each topic object id, levelId, and starterGreeting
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


async def generate_all():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    items = parse_topics()
    print(f"Found {len(items)} topic greetings to synthesize with {VOICE}")

    # Voice preview clip
    preview_text = (
        "Hi Olivia! I'm Ms. Claire from Boston! "
        "I am SO proud of how curious and bright you are today. "
        "Ready to discover something amazing together?"
    )
    await edge_tts.Communicate(preview_text, VOICE, rate="+0%").save(
        str(OUT_DIR / "voice-preview.mp3")
    )
    print("Generated voice-preview.mp3")

    for topic_id, level_id, text in items:
        rate = LEVEL_RATES.get(level_id, "+0%")
        out_path = OUT_DIR / f"{topic_id}.mp3"
        await edge_tts.Communicate(text, VOICE, rate=rate).save(str(out_path))
        print(f"Generated {out_path.name} ({out_path.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    asyncio.run(generate_all())
