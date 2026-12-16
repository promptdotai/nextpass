import { useRef, useCallback } from 'react';
import { ActiveTab } from '../types';

interface UseSwipeableTabsProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  isRtl?: boolean;
  disabled?: boolean;
}

const TABS: ActiveTab[] = ['recent', 'category', 'video_pdf', 'favorite'];

export function useSwipeableTabs({
  activeTab,
  onTabChange,
  isRtl = false,
  disabled = false,
}: UseSwipeableTabsProps) {
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || e.touches.length > 1) {
        touchStartRef.current = null;
        return;
      }
      const touch = e.touches[0];
      touchStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
      };
    },
    [disabled]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || !touchStartRef.current) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      const deltaTime = Date.now() - touchStartRef.current.time;

      touchStartRef.current = null;

      // Ignore slow gestures (> 600ms) or short swipes (< 55px)
      if (deltaTime > 600 || Math.abs(deltaX) < 55) return;

      // Must be predominantly horizontal swipe (at least 1.6x vertical movement)
      if (Math.abs(deltaX) < Math.abs(deltaY) * 1.6) return;

      const currentIndex = TABS.indexOf(activeTab);
      if (currentIndex === -1) return;

      // Direction:
      // In LTR: deltaX < 0 is swipe left (advance to next tab), deltaX > 0 is swipe right (previous)
      // In RTL: deltaX > 0 is swipe right (advance in Arabic visual flow), deltaX < 0 is swipe left
      const isSwipeForward = isRtl ? deltaX > 0 : deltaX < 0;

      if (isSwipeForward) {
        if (currentIndex < TABS.length - 1) {
          onTabChange(TABS[currentIndex + 1]);
        }
      } else {
        if (currentIndex > 0) {
          onTabChange(TABS[currentIndex - 1]);
        }
      }
    },
    [activeTab, disabled, isRtl, onTabChange]
  );

  return {
    touchHandlers: {
      onTouchStart,
      onTouchEnd,
    },
  };
}
