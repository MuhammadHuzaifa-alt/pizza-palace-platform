import {
  useEffect,
  useRef,
} from "react";

import gsap from "gsap";

import type {
  ExperienceScene,
} from "../data/experienceScenes";

interface ExperienceOverlayProps {
  scene: ExperienceScene;
}

const sceneContent = {
  exterior: {
    eyebrow: "WELCOME",
    title: "Pizza Palace",
    description:
      "Where every visit becomes a memory.",
  },

  entrance: {
    eyebrow: "STEP INSIDE",
    title: "Welcome",
    description:
      "A place made for great food and great company.",
  },

  interior: {
    eyebrow: "THE PALACE",
    title: "Feel at home",
    description:
      "Warm lights. Fresh pizza. Unforgettable moments.",
  },

  reception: {
    eyebrow: "WELCOME",
    title: "Your table is ready",
    description:
      "Our kitchen is ready to serve you.",
  },

  ordering: {
    eyebrow: "PIZZA PALACE",
    title: "What would you like?",
    description:
      "Choose something delicious from our menu.",
  },
} satisfies Record<
  ExperienceScene,
  {
    eyebrow: string;
    title: string;
    description: string;
  }
>;

function ExperienceOverlay({
  scene,
}: ExperienceOverlayProps) {
  const overlayRef =
    useRef<HTMLDivElement>(null);

  const content = sceneContent[scene];

  useEffect(() => {
    if (!overlayRef.current) {
      return;
    }

    const context = gsap.context(() => {
      gsap.fromTo(
        ".experience-overlay__eyebrow",
        {
          opacity: 0,
          y: 18,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        ".experience-overlay__title",
        {
          opacity: 0,
          y: 35,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay: 0.08,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        ".experience-overlay__description",
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          delay: 0.2,
          ease: "power3.out",
        }
      );
    }, overlayRef);

    return () => {
      context.revert();
    };
  }, [scene]);

  return (
    <div
      ref={overlayRef}
      className="experience-overlay"
    >
      <div className="experience-overlay__content">
        <p className="experience-overlay__eyebrow">
          {content.eyebrow}
        </p>

        <h1 className="experience-overlay__title">
          {content.title}
        </h1>

        <p className="experience-overlay__description">
          {content.description}
        </p>
      </div>
    </div>
  );
}

export default ExperienceOverlay;