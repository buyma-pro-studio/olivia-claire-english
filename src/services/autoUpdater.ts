import { APP_BUILD_INFO } from '../generated/buildInfo';

export interface RemoteVersionPayload {
  version: string;
  label: string;
  builtAt: string;
  gitSha?: string;
}

export type AutoUpdateState =
  | 'idle'
  | 'checking'
  | 'up-to-date'
  | 'waiting-idle'
  | 'updating';

export interface AutoUpdateStatus {
  state: AutoUpdateState;
  currentVersion: string;
  currentLabel: string;
  latestVersion?: string;
  latestLabel?: string;
  lastCheckedAt?: string;
}

const SESSION_RELOAD_GUARD_KEY = 'olivia_auto_updated_to_version_v1';

/**
 * Removes our one-time cache-busting query param (`?_v=...`) from the URL bar
 * after a fresh reload so bookmarks & links remain clean.
 */
export function cleanUpdateQueryParam(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('_v')) {
      url.searchParams.delete('_v');
      const cleaned = `${url.pathname}${url.search}${url.hash}`;
      window.history.replaceState(null, '', cleaned);
    }
  } catch {
    // ignore malformed URLs
  }
}

/**
 * Fetches `./version.json` bypassing HTTP & CDN cache (`no-store` + timestamp query).
 */
export async function fetchLatestBuildVersion(): Promise<RemoteVersionPayload | null> {
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<RemoteVersionPayload>;
    if (!data || typeof data.version !== 'string' || !data.version.trim()) {
      return null;
    }
    return {
      version: data.version.trim(),
      label: typeof data.label === 'string' && data.label.trim() ? data.label.trim() : data.version.trim(),
      builtAt: typeof data.builtAt === 'string' ? data.builtAt : new Date().toISOString(),
      gitSha: typeof data.gitSha === 'string' ? data.gitSha : undefined,
    };
  } catch {
    return null;
  }
}

/**
 * Clears browser Cache Storage / stale service workers and reloads the page
 * with a cache-busting `_v` parameter so mobile browsers (Galaxy Chrome /
 * Samsung Internet / Home Screen PWA) immediately fetch the newest index.html.
 */
export async function applyCacheBustingUpdate(targetVersion: string): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    sessionStorage.setItem(SESSION_RELOAD_GUARD_KEY, targetVersion);
  } catch {
    // ignore storage errors
  }

  try {
    if ('caches' in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // ignore cache cleanup errors
  }

  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((reg) => reg.unregister()));
    }
  } catch {
    // ignore SW errors
  }

  const url = new URL(window.location.href);
  url.searchParams.set('_v', targetVersion);
  window.location.replace(url.toString());
}

export interface AutoUpdateWatcherOptions {
  /** Return true while Olivia is speaking, recording, or waiting for Ms. Claire's reply. */
  isBusy: () => boolean;
  onStatusChange?: (status: AutoUpdateStatus) => void;
  /** Polling interval in ms while tab is visible (default: 45s). */
  pollIntervalMs?: number;
}

export interface AutoUpdateController {
  checkNow: (opts?: { forceReloadIfNewer?: boolean; allowInDev?: boolean }) => Promise<AutoUpdateStatus>;
  stop: () => void;
}

/**
 * Watches for newer deployed builds on GitHub Pages so smartphones & PWAs
 * automatically refresh to the latest code whenever the parent/child opens
 * or returns to the app—without ever interrupting an active voice turn.
 */
export function startAutoUpdateWatcher(options: AutoUpdateWatcherOptions): AutoUpdateController {
  const pollIntervalMs = options.pollIntervalMs ?? 45_000;
  let stopped = false;
  let pendingVersion: RemoteVersionPayload | null = null;
  let applyTimer: number | null = null;

  let currentStatus: AutoUpdateStatus = {
    state: 'idle',
    currentVersion: APP_BUILD_INFO.version,
    currentLabel: APP_BUILD_INFO.label,
  };

  const emit = (next: AutoUpdateStatus) => {
    currentStatus = next;
    options.onStatusChange?.(next);
  };

  const triggerReloadSoon = (remote: RemoteVersionPayload) => {
    if (stopped) return;
    emit({
      state: 'updating',
      currentVersion: APP_BUILD_INFO.version,
      currentLabel: APP_BUILD_INFO.label,
      latestVersion: remote.version,
      latestLabel: remote.label,
      lastCheckedAt: new Date().toISOString(),
    });
    if (applyTimer !== null) window.clearTimeout(applyTimer);
    applyTimer = window.setTimeout(() => {
      if (!stopped) {
        void applyCacheBustingUpdate(remote.version);
      }
    }, 900);
  };

  const checkNow = async (opts?: {
    forceReloadIfNewer?: boolean;
    allowInDev?: boolean;
  }): Promise<AutoUpdateStatus> => {
    if (stopped) return currentStatus;

    // Avoid interfering with local Vite HMR during development unless explicitly requested
    const isLocalDev =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (isLocalDev && !opts?.allowInDev) {
      const devStatus: AutoUpdateStatus = {
        state: 'up-to-date',
        currentVersion: APP_BUILD_INFO.version,
        currentLabel: APP_BUILD_INFO.label,
        latestVersion: APP_BUILD_INFO.version,
        latestLabel: APP_BUILD_INFO.label,
        lastCheckedAt: new Date().toISOString(),
      };
      emit(devStatus);
      return devStatus;
    }

    emit({ ...currentStatus, state: 'checking' });

    const remote = await fetchLatestBuildVersion();
    const checkedAt = new Date().toISOString();

    if (!remote) {
      const unchanged: AutoUpdateStatus = {
        ...currentStatus,
        state: 'up-to-date',
        lastCheckedAt: checkedAt,
      };
      emit(unchanged);
      return unchanged;
    }

    const isNewer = remote.version !== APP_BUILD_INFO.version;
    if (!isNewer) {
      pendingVersion = null;
      const upToDate: AutoUpdateStatus = {
        state: 'up-to-date',
        currentVersion: APP_BUILD_INFO.version,
        currentLabel: APP_BUILD_INFO.label,
        latestVersion: remote.version,
        latestLabel: remote.label,
        lastCheckedAt: checkedAt,
      };
      emit(upToDate);
      return upToDate;
    }

    // Prevent infinite reload loop if an edge CDN still briefly serves old index.html
    let alreadyTried = false;
    try {
      alreadyTried = sessionStorage.getItem(SESSION_RELOAD_GUARD_KEY) === remote.version;
    } catch {
      alreadyTried = false;
    }

    if (alreadyTried && !opts?.forceReloadIfNewer) {
      const upToDate: AutoUpdateStatus = {
        state: 'up-to-date',
        currentVersion: APP_BUILD_INFO.version,
        currentLabel: APP_BUILD_INFO.label,
        latestVersion: remote.version,
        latestLabel: remote.label,
        lastCheckedAt: checkedAt,
      };
      emit(upToDate);
      return upToDate;
    }

    // If Olivia is actively speaking/listening/thinking, wait gently until idle
    if (!opts?.forceReloadIfNewer && options.isBusy()) {
      pendingVersion = remote;
      const waiting: AutoUpdateStatus = {
        state: 'waiting-idle',
        currentVersion: APP_BUILD_INFO.version,
        currentLabel: APP_BUILD_INFO.label,
        latestVersion: remote.version,
        latestLabel: remote.label,
        lastCheckedAt: checkedAt,
      };
      emit(waiting);
      return waiting;
    }

    triggerReloadSoon(remote);
    return currentStatus;
  };

  // Initial check shortly after mount (catches stale cached phone tabs right away!)
  const bootTimer = window.setTimeout(() => {
    void checkNow();
  }, 600);

  // Check whenever parent/Olivia switches back to Chrome or reopens the Home Screen PWA
  const onVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      if (pendingVersion && !options.isBusy()) {
        triggerReloadSoon(pendingVersion);
      } else {
        void checkNow();
      }
    }
  };

  const onFocusOrOnline = () => {
    if (pendingVersion && !options.isBusy()) {
      triggerReloadSoon(pendingVersion);
    } else {
      void checkNow();
    }
  };

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('focus', onFocusOrOnline);
  window.addEventListener('online', onFocusOrOnline);

  // Background poll while visible + flush pending update once idle
  const pollTimer = window.setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (pendingVersion && !options.isBusy()) {
      triggerReloadSoon(pendingVersion);
      return;
    }
    void checkNow();
  }, pollIntervalMs);

  return {
    checkNow,
    stop: () => {
      stopped = true;
      window.clearTimeout(bootTimer);
      if (applyTimer !== null) window.clearTimeout(applyTimer);
      window.clearInterval(pollTimer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onFocusOrOnline);
      window.removeEventListener('online', onFocusOrOnline);
    },
  };
}
