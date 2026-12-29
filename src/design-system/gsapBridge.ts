import gsap from 'gsap';
import { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Deterministic GSAP-to-Remotion bridge.
 * Seeks a paused GSAP timeline to the exact Remotion frame time so renders
 * are 100% frame-accurate at 60fps across parallel Chromium workers.
 */
export function useGsapTimeline<T extends Record<string, number>>(
  initialState: T,
  buildTimeline: (tl: gsap.core.Timeline, target: T) => void,
  deps: React.DependencyList = [],
): T {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { tl, state } = useMemo(() => {
    const target = { ...initialState };
    const timeline = gsap.timeline({ paused: true });
    buildTimeline(timeline, target);
    return { tl: timeline, state: target };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  tl.seek(frame / fps, false);
  return state;
}
