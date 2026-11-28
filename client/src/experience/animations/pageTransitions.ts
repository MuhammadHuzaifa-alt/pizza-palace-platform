import gsap from "gsap";

export interface TransitionElements {
  overlay: HTMLElement | null;
  currentScene: HTMLElement | null;
  nextScene: HTMLElement | null;
}

export function createSceneTransition(
  elements: TransitionElements,
  onComplete?: () => void
) {
  const {
    overlay,
    currentScene,
    nextScene,
  } = elements;

  if (!overlay) {
    onComplete?.();
    return;
  }

  const timeline = gsap.timeline({
    defaults: {
      ease: "power3.inOut",
    },
    onComplete,
  });

  gsap.set(overlay, {
    opacity: 0,
    scaleY: 0,
    transformOrigin: "center bottom",
  });

  if (nextScene) {
    gsap.set(nextScene, {
      opacity: 0,
      scale: 1.04,
    });
  }

  timeline
    .to(overlay, {
      opacity: 1,
      scaleY: 1,
      duration: 0.65,
    })
    .to(
      currentScene,
      {
        opacity: 0,
        scale: 1.03,
        duration: 0.35,
      },
      "<"
    )
    .set(currentScene, {
      display: "none",
    })
    .set(nextScene, {
      display: "block",
    })
    .to(nextScene, {
      opacity: 1,
      scale: 1,
      duration: 0.55,
    })
    .to(overlay, {
      opacity: 0,
      scaleY: 0,
      transformOrigin: "center top",
      duration: 0.7,
    });

  return timeline;
}