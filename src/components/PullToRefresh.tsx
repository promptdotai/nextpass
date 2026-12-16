import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RefreshCw, ArrowDown } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  disabled?: boolean;
  pullThreshold?: number;
}

export const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  disabled = false,
  pullThreshold = 65,
}) => {
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isThresholdReached, setIsThresholdReached] = useState(false);

  const startYRef = useRef(0);
  const isPullingRef = useRef(false);
  const hasVibratedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (disabled || isRefreshing) return;

      // Only allow pull if the window and document are at the top
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      if (scrollY <= 2) {
        startYRef.current = e.touches[0].clientY;
        isPullingRef.current = true;
        hasVibratedRef.current = false;
      }
    },
    [disabled, isRefreshing]
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isPullingRef.current || isRefreshing) return;

      const currentY = e.touches[0].clientY;
      const rawDelta = currentY - startYRef.current;

      const scrollY = window.scrollY || document.documentElement.scrollTop;
      if (scrollY > 5) {
        // User scrolled down instead of pulling
        isPullingRef.current = false;
        setPullDistance(0);
        return;
      }

      if (rawDelta > 0) {
        // Damped logarithmic pull resistance
        const damped = Math.min(Math.pow(rawDelta, 0.82) * 1.6, 95);
        setPullDistance(damped);

        const reached = damped >= pullThreshold;
        setIsThresholdReached(reached);

        // Subtle haptic feedback when passing the threshold
        if (reached && !hasVibratedRef.current) {
          hasVibratedRef.current = true;
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            try {
              navigator.vibrate(12);
            } catch {
              // quiet
            }
          }
        } else if (!reached && hasVibratedRef.current) {
          hasVibratedRef.current = false;
        }

        // Prevent browser's native overscroll if pulling down
        if (rawDelta > 15 && e.cancelable) {
          e.preventDefault();
        }
      } else {
        setPullDistance(0);
        setIsThresholdReached(false);
      }
    },
    [isRefreshing, pullThreshold]
  );

  const handleTouchEnd = useCallback(async () => {
    if (!isPullingRef.current || isRefreshing) return;
    isPullingRef.current = false;

    if (pullDistance >= pullThreshold) {
      setIsRefreshing(true);
      setPullDistance(52); // Keep spinner visible during refresh

      try {
        await onRefresh();
      } catch (err) {
        console.error('Pull-to-refresh failed:', err);
      } finally {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
          setIsThresholdReached(false);
          hasVibratedRef.current = false;
        }, 400);
      }
    } else {
      setPullDistance(0);
      setIsThresholdReached(false);
      hasVibratedRef.current = false;
    }
  }, [isRefreshing, pullDistance, pullThreshold, onRefresh]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    // Use passive: false on touchmove to allow preventing default rubber-banding
    node.addEventListener('touchstart', handleTouchStart, { passive: true });
    node.addEventListener('touchmove', handleTouchMove, { passive: false });
    node.addEventListener('touchend', handleTouchEnd, { passive: true });
    node.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      node.removeEventListener('touchstart', handleTouchStart);
      node.removeEventListener('touchmove', handleTouchMove);
      node.removeEventListener('touchend', handleTouchEnd);
      node.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  const rotation = Math.min((pullDistance / pullThreshold) * 360, 360);
  const opacity = Math.min(pullDistance / 25, 1);
  const scale = Math.min(0.5 + (pullDistance / pullThreshold) * 0.5, 1.05);

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Pull indicator spinner container */}
      <div
        className="pointer-events-none absolute left-0 right-0 top-0 flex justify-center z-30 transition-transform"
        style={{
          transform: `translateY(${pullDistance > 0 ? pullDistance - 44 : -50}px)`,
          transition: isPullingRef.current ? 'none' : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        aria-hidden="true"
      >
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center shadow-xl transition-all ${
            isThresholdReached || isRefreshing
              ? 'bg-blue-600 text-white shadow-blue-600/30 ring-2 ring-blue-400'
              : 'bg-white dark:bg-[#151F32] text-blue-600 dark:text-blue-400 border border-slate-200/80 dark:border-slate-700/80'
          }`}
          style={{
            opacity: isRefreshing ? 1 : opacity,
            transform: `scale(${scale})`,
          }}
        >
          {isRefreshing ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : isThresholdReached ? (
            <RefreshCw
              className="w-5 h-5 transition-transform duration-200"
              style={{ transform: `rotate(${rotation}deg)` }}
            />
          ) : (
            <ArrowDown
              className="w-5 h-5 transition-transform duration-100"
              style={{ transform: `rotate(${rotation * 0.5}deg)` }}
            />
          )}
        </div>
      </div>

      {/* Main children content, optionally shifted with subtle rubber-band effect during pull */}
      <div
        style={{
          transform: `translateY(${pullDistance > 0 ? pullDistance * 0.35 : 0}px)`,
          transition: isPullingRef.current ? 'none' : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {children}
      </div>
    </div>
  );
};
