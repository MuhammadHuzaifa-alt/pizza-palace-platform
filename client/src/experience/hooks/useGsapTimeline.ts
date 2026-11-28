import {
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";

import gsap from "gsap";

import { useReducedMotion } from "./useReducedMotion";

interface UseGsapTimelineOptions {
  scope: RefObject<HTMLElement | null>;

  build: (
    timeline: gsap.core.Timeline,
    reducedMotion: boolean
  ) => void;

  paused?: boolean;
}

export function useGsapTimeline({
  scope,
  build,
  paused = false,
}: UseGsapTimelineOptions) {
  const timelineRef =
    useRef<gsap.core.Timeline | null>(null);

  const reducedMotion =
    useReducedMotion();

  useLayoutEffect(() => {
    const element = scope.current;

    if (!element) {
      return;
    }

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        paused,
      });

      timelineRef.current = timeline;

      build(
        timeline,
        reducedMotion
      );
    }, element);

    return () => {
      timelineRef.current?.kill();

      timelineRef.current = null;

      context.revert();
    };
  }, [
    scope,
    build,
    paused,
    reducedMotion,
  ]);

  return timelineRef;
}