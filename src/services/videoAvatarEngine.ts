// IndexedDB cache + Gemini Omni 1.2 Flash Seamless Real-Human Video Loop Generator
// Generates 3 genuine photorealistic looping MP4 clips of Ms. Claire (listening, talking, cheering)
// directly from her reference portrait using the user's Gemini API key (cached locally for ₩0 replay!).

export type AvatarVideoState = 'listening' | 'talking' | 'cheering';

const DB_NAME = 'olivia_claire_video_cache_v1';
const STORE_NAME = 'videos';

function openVideoDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCachedAvatarVideo(
  state: AvatarVideoState,
  blob: Blob,
): Promise<void> {
  const db = await openVideoDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, state);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadCachedAvatarVideos(): Promise<
  Partial<Record<AvatarVideoState, string>>
> {
  try {
    const db = await openVideoDB();
    const states: AvatarVideoState[] = ['listening', 'talking', 'cheering'];
    const result: Partial<Record<AvatarVideoState, string>> = {};
    for (const st of states) {
      const blob = await new Promise<Blob | undefined>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(st);
        req.onsuccess = () => resolve(req.result as Blob | undefined);
        req.onerror = () => resolve(undefined);
      });
      if (blob) {
        result[st] = URL.createObjectURL(blob);
      }
    }
    return result;
  } catch {
    return {};
  }
}

export async function clearCachedAvatarVideos(): Promise<void> {
  try {
    const db = await openVideoDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
}

const VIDEO_PROMPTS: Record<AvatarVideoState, string> = {
  listening:
    'Natural candid video-call shot of the friendly blonde female teacher from the reference frame sitting in her sunlit Boston classroom. She blinks naturally, breathes gently, nods warmly with a soft attentive smile, and subtly tilts her head while listening lovingly to a child. Smooth seamless loop back to the exact starting frame, static camera, photorealistic real human motion, no text.',
  talking:
    'Natural candid video-call shot of the friendly blonde female teacher from the reference frame speaking warmly and enthusiastically to a child in her sunlit Boston classroom. Authentic natural lip movement, expressive eyebrows, natural blinking, and warm relaxed conversational hand gestures while smiling brightly. Smooth seamless loop back to the starting frame, static camera, photorealistic real human motion, no text.',
  cheering:
    'Natural candid video-call shot of the friendly blonde female teacher from the reference frame reacting with pure joy and pride in her sunlit Boston classroom. She laughs warmly with sparkling crinkled eyes, beams with a huge encouraging smile, and claps her hands softly in celebration for a child. Smooth seamless loop back to the starting frame, static camera, photorealistic real human motion, no text.',
};

async function fetchPortraitBase64(url: string): Promise<string> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      const idx = dataUrl.indexOf(',');
      resolve(idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function generateRealHumanVideoLoop(params: {
  apiKey: string;
  state: AvatarVideoState;
  referencePortraitUrl: string;
  onStatus?: (msg: string) => void;
}): Promise<{ ok: boolean; blobUrl?: string; error?: string }> {
  const { apiKey, state, referencePortraitUrl, onStatus } = params;
  const key = apiKey.trim();
  if (!key) {
    return { ok: false, error: '먼저 Gemini API 키를 입력해 주세요.' };
  }

  try {
    onStatus?.(`Ms. Claire "${state}" 실제 동작 영상 생성 요청 중...`);
    const base64Img = await fetchPortraitBase64(referencePortraitUrl);

    const createRes = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify({
          model: 'gemini-omni-1.2-flash',
          background: true,
          input: [
            {
              type: 'user_input',
              content: [
                {
                  type: 'image',
                  data: base64Img,
                  mime_type: 'image/jpeg',
                },
                {
                  type: 'text',
                  text: VIDEO_PROMPTS[state],
                },
              ],
            },
          ],
          response_format: {
            type: 'video',
            aspect_ratio: '9:16',
            resolution: '360p',
            duration_seconds: 5,
          },
        }),
      },
    );

    if (!createRes.ok) {
      let detail = '';
      try {
        const err = (await createRes.json()) as { error?: { message?: string } };
        detail = err.error?.message ? `: ${err.error.message.slice(0, 100)}` : '';
      } catch {
        // ignore
      }
      return {
        ok: false,
        error: `AI 영상 생성 API가 현재 키 등급에서 제한됐어요 (HTTP ${createRes.status}${detail}). 대신 고화질 실사 다중 제스처 포즈가 자동 적용됩니다!`,
      };
    }

    const created = (await createRes.json()) as {
      id?: string;
      status?: string;
      output_video?: { data?: string; uri?: string; mime_type?: string };
      steps?: Array<{
        content?: Array<{ type?: string; data?: string; uri?: string; mime_type?: string }>;
      }>;
    };

    let finalData = created;
    if (created.id && created.status !== 'completed' && created.status !== 'failed') {
      for (let poll = 0; poll < 45; poll += 1) {
        onStatus?.(`실제 사람 움직임 영상 렌더링 중... (${(poll + 1) * 4}초)`);
        await new Promise((r) => window.setTimeout(r, 4000));
        const pollRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/interactions/${encodeURIComponent(created.id)}`,
          {
            headers: { 'x-goog-api-key': key },
          },
        );
        if (!pollRes.ok) continue;
        finalData = (await pollRes.json()) as typeof created;
        if (finalData.status === 'completed' || finalData.status === 'failed') {
          break;
        }
      }
    }

    let videoBase64 = finalData.output_video?.data;
    let videoUri = finalData.output_video?.uri;
    if (!videoBase64 && !videoUri && Array.isArray(finalData.steps)) {
      for (let i = finalData.steps.length - 1; i >= 0; i -= 1) {
        const vid = finalData.steps[i].content?.find((c) => c.type === 'video');
        if (vid?.data) {
          videoBase64 = vid.data;
          break;
        }
        if (vid?.uri) {
          videoUri = vid.uri;
          break;
        }
      }
    }

    let blob: Blob | null = null;
    if (videoBase64) {
      const bin = window.atob(videoBase64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
      blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'video/mp4' });
    } else if (videoUri) {
      const dl = await fetch(videoUri, { headers: { 'x-goog-api-key': key } });
      if (dl.ok) blob = await dl.blob();
    }

    if (!blob) {
      return { ok: false, error: '영상 데이터를 받지 못했어요. 잠시 후 다시 시도해 주세요.' };
    }

    await saveCachedAvatarVideo(state, blob);
    return { ok: true, blobUrl: URL.createObjectURL(blob) };
  } catch {
    return { ok: false, error: '네트워크 오류로 영상 생성에 실패했어요.' };
  }
}
