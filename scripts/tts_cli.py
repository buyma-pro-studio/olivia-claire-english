import asyncio
import sys
import edge_tts


async def synthesize(text: str, voice: str, rate: str) -> bytes:
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    chunks = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            chunks.append(chunk["data"])
    return b"".join(chunks)


def main() -> None:
    if len(sys.argv) < 2:
        sys.exit(1)
    voice = sys.argv[1] if len(sys.argv) > 1 else "en-US-AvaNeural"
    rate = sys.argv[2] if len(sys.argv) > 2 else "+0%"
    text = sys.stdin.read().strip()
    if not text:
        sys.exit(1)
    audio_bytes = asyncio.run(synthesize(text, voice, rate))
    sys.stdout.buffer.write(audio_bytes)
    sys.stdout.buffer.flush()


if __name__ == "__main__":
    main()
