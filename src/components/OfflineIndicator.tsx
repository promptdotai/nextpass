import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { Language } from '../types';

interface OfflineIndicatorProps {
  currentLang: Language;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ currentLang }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  const labels = {
    en: 'Offline Mode – Reading cached articles & resources',
    am: 'ያለኢንተርኔት (Offline) ሁነታ – የተቀመጡ ጽሁፎችን እያነበቡ ነው',
    om: 'Haala Toora Malee – Barruulee kuufaman dubbisaa jirtu',
    ti: 'ዘይተወልዐ ኢንተርኔት – ዝተዓቀቡ ጽሑፋት የንብቡ ኣለዉ',
    ar: 'وضع عدم الاتصال – قراءة المقالات والبيانات المخزنة مؤقتاً',
  };

  const text = labels[currentLang] || labels.en;

  return (
    <aside
      aria-label="Offline Mode Notification"
      className="fixed top-14 left-1/2 -translate-x-1/2 z-40 px-3.5 py-1.5 rounded-full bg-amber-500 text-white text-xs font-semibold shadow-lg shadow-amber-500/25 flex items-center gap-2 animate-in fade-in slide-in-from-top-2"
    >
      <WifiOff className="w-3.5 h-3.5 animate-pulse" />
      <span>{text}</span>
    </aside>
  );
};
