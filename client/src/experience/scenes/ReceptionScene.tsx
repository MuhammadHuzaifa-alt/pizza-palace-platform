import {
  useCallback,
  useRef,
  useState,
} from "react";

import gsap from "gsap";

import {
  ArrowRight,
  MapPin,
  Sparkles,
} from "lucide-react";

import { useGsapTimeline } from "../hooks/useGsapTimeline";

import "../styles/experience.css";
import "../styles/reception.css";

interface ReceptionSceneProps {
  onStartOrdering: () => void;
  onSkip: () => void;
}

function ReceptionScene({
  onStartOrdering,
  onSkip,
}: ReceptionSceneProps) {
  const scopeRef =
    useRef<HTMLDivElement | null>(null);

  const [isLeaving, setIsLeaving] =
    useState(false);

  const buildTimeline = useCallback(
    (
      timeline: gsap.core.Timeline,
      reducedMotion: boolean
    ) => {
      const scope =
        scopeRef.current;

      if (!scope) {
        return;
      }

      const location =
        scope.querySelector(
          ".reception-scene__location"
        );

      const eyebrow =
        scope.querySelector(
          ".reception-scene__eyebrow"
        );

      const title =
        scope.querySelector(
          ".reception-scene__title"
        );

      const description =
        scope.querySelector(
          ".reception-scene__description"
        );

      const card =
        scope.querySelector(
          ".reception-scene__card"
        );

      const backgroundGlow =
        scope.querySelector(
          ".reception-scene__background-glow"
        );

      if (reducedMotion) {
        gsap.set(
          [
            location,
            eyebrow,
            title,
            description,
            card,
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
          }
        );

        return;
      }

      gsap.set(
        [
          location,
          eyebrow,
          title,
          description,
          card,
        ],
        {
          opacity: 0,
        }
      );

      gsap.set(location, {
        y: 15,
      });

      gsap.set(eyebrow, {
        y: 15,
      });

      gsap.set(title, {
        y: 50,
        scale: 0.97,
      });

      gsap.set(description, {
        y: 25,
      });

      gsap.set(card, {
        y: 50,
        scale: 0.94,
      });

      gsap.set(backgroundGlow, {
        opacity: 0,
        scale: 0.7,
      });

      timeline
        .to(backgroundGlow, {
          opacity: 1,
          scale: 1,
          duration: 1.1,
          ease: "power3.out",
        })
        .to(
          location,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: "power2.out",
          },
          "-=0.65"
        )
        .to(
          eyebrow,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: "power2.out",
          },
          "-=0.15"
        )
        .to(
          title,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.2"
        )
        .to(
          description,
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power3.out",
          },
          "-=0.3"
        )
        .to(
          card,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.7,
            ease: "back.out(1.25)",
          },
          "-=0.15"
        );
    },
    []
  );

  useGsapTimeline({
    scope: scopeRef,
    build: buildTimeline,
  });

  const handleStartOrdering = () => {
    if (isLeaving) {
      return;
    }

    setIsLeaving(true);

    const scope =
      scopeRef.current;

    if (!scope) {
      onStartOrdering();
      return;
    }

    const timeline =
      gsap.timeline({
        onComplete:
          onStartOrdering,
      });

    timeline
      .to(
        ".reception-scene__location",
        {
          opacity: 0,
          y: -10,
          duration: 0.25,
          ease: "power2.in",
        }
      )
      .to(
        ".reception-scene__title",
        {
          opacity: 0,
          y: -30,
          duration: 0.4,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        ".reception-scene__description",
        {
          opacity: 0,
          y: -15,
          duration: 0.3,
          ease: "power2.in",
        },
        "<0.05"
      )
      .to(
        ".reception-scene__card",
        {
          opacity: 0,
          y: 25,
          scale: 0.94,
          duration: 0.45,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        ".reception-scene__background-glow",
        {
          opacity: 0,
          scale: 1.5,
          duration: 0.7,
          ease: "power3.inOut",
        },
        "<"
      )
      .to(
        scope,
        {
          opacity: 0,
          scale: 1.02,
          duration: 0.5,
          ease: "power3.inOut",
        },
        "-=0.25"
      );
  };

  const handleSkip = () => {
    if (isLeaving) {
      return;
    }

    setIsLeaving(true);

    const scope =
      scopeRef.current;

    if (!scope) {
      onSkip();
      return;
    }

    gsap.to(scope, {
      opacity: 0,
      duration: 0.4,
      ease: "power2.in",
      onComplete: onSkip,
    });
  };

  return (
    <section
      ref={scopeRef}
      className="reception-scene"
    >
      <div className="reception-scene__background" />

      <div className="reception-scene__background-glow" />

      <div className="reception-scene__grid" />

      <div className="reception-scene__content">
        <div className="reception-scene__location">
          <MapPin size={13} />

          <span>
            PIZZA PALACE
          </span>
        </div>

        <p className="reception-scene__eyebrow">
          WELCOME
        </p>

        <h1 className="reception-scene__title">
          Your table
          <br />
          is waiting.
        </h1>

        <p className="reception-scene__description">
          Freshly prepared food,
          warm hospitality and
          great moments start here.
        </p>

        <div className="reception-scene__card">
          <div className="reception-scene__card-icon">
            <Sparkles size={20} />
          </div>

          <div className="reception-scene__card-content">
            <span className="reception-scene__card-label">
              READY WHEN YOU ARE
            </span>

            <h2>
              What would you
              like to order?
            </h2>

            <p>
              Explore our menu and
              discover something
              delicious.
            </p>

            <button
              type="button"
              className="reception-scene__order-button"
              onClick={
                handleStartOrdering
              }
              disabled={isLeaving}
            >
              <span>
                Explore Menu
              </span>

              <span className="reception-scene__order-icon">
                <ArrowRight size={17} />
              </span>
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="reception-scene__skip"
        onClick={handleSkip}
        disabled={isLeaving}
      >
        Skip experience
      </button>
    </section>
  );
}

export default ReceptionScene;