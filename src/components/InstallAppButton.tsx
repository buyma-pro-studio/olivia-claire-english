import React, { useEffect, useState } from 'react';
import { Download, Smartphone, X, CheckCircle2, Share, MoreVertical } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const InstallAppButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    // Hide button automatically when already running as an installed standalone phone/iPad app
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return undefined;
    }

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setJustInstalled(true);
      setShowGuideModal(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (isInstalled && !justInstalled) {
    return null;
  }

  const handleClickInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setJustInstalled(true);
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {justInstalled ? (
        <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sage-100 text-sage-700 text-xs font-extrabold border border-sage-200">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>앱 설치 완료!</span>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => void handleClickInstall()}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-sage-500 to-emerald-500 hover:from-sage-600 hover:to-emerald-600 text-white text-xs sm:text-sm font-bold shadow-sm transition active:scale-95"
          title="핸드폰 바탕화면에 바로가기 앱 아이콘 설치하기"
        >
          <Download className="w-4 h-4" />
          <span>앱 설치</span>
        </button>
      )}

      {/* Friendly Visual Guide Modal (when browser doesn't trigger native prompt directly, e.g., iOS Safari or Samsung Internet) */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="핸드폰 바탕화면 앱 설치 안내"
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white border-2 border-coral-100 shadow-2xl p-6 space-y-5 animate-popIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="./icons/icon-192.png"
                  alt="Claire & Olivia App Icon"
                  className="w-14 h-14 rounded-2xl shadow-md ring-2 ring-coral-200 object-cover shrink-0"
                />
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-800">
                    핸드폰 바탕화면에 앱으로 추가! 📱
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    아이콘을 만들면 주소창 없이 <strong>진짜 앱처럼 전체화면</strong>으로 바로 열려요.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="닫기"
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-[13px] text-slate-700">
              {/* Galaxy Chrome */}
              <div className="rounded-2xl bg-sage-50/70 border border-sage-200 p-3.5 space-y-1.5">
                <div className="font-extrabold text-sage-700 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4" />
                  1. 갤럭시 (Chrome 브라우저 · 추천!)
                </div>
                <p className="leading-relaxed">
                  오른쪽 위 <strong className="inline-flex items-center px-1.5 py-0.5 rounded bg-white border border-slate-200"><MoreVertical className="w-3 h-3" /> 메뉴</strong> →{' '}
                  <strong>&ldquo;홈 화면에 추가&rdquo;</strong> → <strong>&ldquo;설치&rdquo;</strong>를 누르면 바탕화면과 앱 서랍에 Claire 선생님 아이콘이 생깁니다!
                </p>
              </div>

              {/* Samsung Internet */}
              <div className="rounded-2xl bg-skyjoy-50/70 border border-skyjoy-200 p-3.5 space-y-1.5">
                <div className="font-extrabold text-sky-700">
                  2. 갤럭시 (삼성 인터넷 브라우저)
                </div>
                <p className="leading-relaxed">
                  오른쪽 아래 <strong>≡ 메뉴</strong> → <strong>&ldquo;현재 페이지 추가&rdquo;</strong> →{' '}
                  <strong>&ldquo;홈 화면&rdquo;</strong> 선택 → <strong>&ldquo;추가&rdquo;</strong>!
                </p>
              </div>

              {/* iPad / iPhone Safari */}
              <div className="rounded-2xl bg-coral-50/70 border border-coral-200 p-3.5 space-y-1.5">
                <div className="font-extrabold text-coral-600 flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5" />
                  3. 아이패드 / 아이폰 (Safari)
                </div>
                <p className="leading-relaxed">
                  상단(또는 하단) <strong>공유 버튼(□↑)</strong> → 아래로 내려{' '}
                  <strong>&ldquo;홈 화면에 추가&rdquo;</strong> → <strong>&ldquo;추가&rdquo;</strong>!
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full py-3 rounded-2xl bg-coral-500 hover:bg-coral-600 text-white font-display font-bold text-sm shadow-sm transition"
            >
              확인했어요! 바로 설치해 볼게요 ✨
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default InstallAppButton;
