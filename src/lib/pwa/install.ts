'use client';

import { useSyncExternalStore } from 'react';

/* ───────────── Install app (PWA) store ─────────────
 * The browser fires `beforeinstallprompt` only once and often BEFORE React mounts.
 * We capture it at module load so it is never missed, then expose it to any component.
 * If the event never fires (iOS, in-app browsers, already dismissed), the button still
 * works and opens step-by-step instructions instead.
 */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let appInstalled = false;
const installListeners = new Set<() => void>();

function notifyInstall() {
  installListeners.forEach((fn) => fn());
}

function subscribeInstall(fn: () => void) {
  installListeners.add(fn);
  return () => {
    installListeners.delete(fn);
  };
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyInstall();
  });
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    appInstalled = true;
    notifyInstall();
  });
}

export type Platform = 'ios' | 'android' | 'desktop';

/** Returns 'native' when the browser's own install dialog was shown, 'manual' when we need to show steps. */
export async function triggerInstall(): Promise<'native' | 'manual'> {
  const evt = deferredPrompt;
  if (!evt) return 'manual';
  // An event can only be used once, so clear it first.
  deferredPrompt = null;
  notifyInstall();
  try {
    await evt.prompt();
    const choice = await evt.userChoice;
    if (choice.outcome === 'accepted') return 'native';
    return 'native';
  } catch {
    return 'manual';
  }
}

type InstallEnvironment = Platform | 'standalone' | 'unknown';

function serverEnvironment(): InstallEnvironment {
  return 'unknown';
}

function readEnvironment(): InstallEnvironment {
  if (typeof window === 'undefined') return 'unknown';
  const nav = window.navigator as Navigator & { standalone?: boolean };
  if (window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true) return 'standalone';
  const ua = nav.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && nav.maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

function subscribeEnvironment(listener: () => void) {
  const mq = window.matchMedia?.('(display-mode: standalone)');
  mq?.addEventListener?.('change', listener);
  window.addEventListener('pageshow', listener);
  return () => {
    mq?.removeEventListener?.('change', listener);
    window.removeEventListener('pageshow', listener);
  };
}

export function useInstall() {
  const nativePrompt = useSyncExternalStore(
    subscribeInstall,
    () => deferredPrompt,
    () => null
  );
  const installedEvent = useSyncExternalStore(
    subscribeInstall,
    () => appInstalled,
    () => false
  );
  const env = useSyncExternalStore(subscribeEnvironment, readEnvironment, serverEnvironment);

  return {
    visible: env !== 'unknown' && env !== 'standalone' && !installedEvent,
    platform: env === 'unknown' || env === 'standalone' ? 'desktop' : env,
    hasNativePrompt: Boolean(nativePrompt),
  };
}
