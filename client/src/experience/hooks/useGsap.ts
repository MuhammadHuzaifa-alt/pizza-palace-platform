import {
  useLayoutEffect,
  type RefObject,
} from "react";

import gsap from "gsap";

interface UseGsapOptions {
  scope: RefObject<HTMLElement | null>;

  animation: (
    context: gsap.Context
  ) => void;
}

export function useGsap({
  scope,
  animation,
}: UseGsapOptions) {
  useLayoutEffect(() => {
    const element = scope.current;

    if (!element) {
      return;
    }

    const context = gsap.context(() => {
      animation(context);
    }, element);

    return () => {
      context.revert();
    };
  }, [scope, animation]);
}