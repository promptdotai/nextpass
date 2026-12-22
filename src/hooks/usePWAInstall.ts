import { useState, useEffect } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

// Module-level cache so the native event is never missed if it fired before a component mounted
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalIsInstalled = false;

if (typeof window !== 'undefined') {
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.includes('android-app://');
  if (isStandalone) {
    globalIsInstalled = true;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    window.dispatchEvent(new CustomEvent('nextpass:pwa-prompt-ready'));
  });

  window.addEventListener('appinstalled', () => {
    globalIsInstalled = true;
    globalDeferredPrompt = null;
    window.dispatchEvent(new CustomEvent('nextpass:pwa-installed'));
  });
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => globalDeferredPrompt
  );
  const [isInstallable, setIsInstallable] = useState<boolean>(() => Boolean(globalDeferredPrompt));
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      globalIsInstalled ||
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  });
  const [isIOS, setIsIOS] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent.toLowerCase();
    return /iphone|ipad|ipod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
  });
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const ua = window.navigator.userAgent.toLowerCase();
    return /android|iphone|ipad|ipod|mobile/i.test(ua) || window.innerWidth <= 768;
  });

  useEffect(() => {
    const handlePromptReady = () => {
      setDeferredPrompt(globalDeferredPrompt);
      setIsInstallable(Boolean(globalDeferredPrompt));
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setIsInstallable(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('nextpass:pwa-prompt-ready', handlePromptReady);
    window.addEventListener('nextpass:pwa-installed', handleInstalled);

    if (globalDeferredPrompt && !deferredPrompt) {
      setDeferredPrompt(globalDeferredPrompt);
      setIsInstallable(true);
    }

    return () => {
      window.removeEventListener('nextpass:pwa-prompt-ready', handlePromptReady);
      window.removeEventListener('nextpass:pwa-installed', handleInstalled);
    };
  }, [deferredPrompt]);

  const promptInstall = async (): Promise<boolean> => {
    const promptEvent = deferredPrompt || globalDeferredPrompt;
    if (!promptEvent) return false;
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice && choice.outcome === 'accepted') {
        setIsInstalled(true);
        setIsInstallable(false);
        setDeferredPrompt(null);
        globalDeferredPrompt = null;
        globalIsInstalled = true;
        return true;
      }
      return false;
    } catch (err) {
      console.warn('PWA prompt failed or was already triggered:', err);
      return false;
    }
  };

  return {
    isInstallable,
    isInstalled,
    isIOS,
    isMobile,
    promptInstall,
  };
}
