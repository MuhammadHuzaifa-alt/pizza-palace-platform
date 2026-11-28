import {
  useCallback,
  useRef,
  useState,
} from "react";

import gsap from "gsap";

import {
  ArrowRight,
  Volume2,
  VolumeX,
} from "lucide-react";

import { useGsapTimeline } from "../hooks/useGsapTimeline";

import "../styles/experience.css";
import "../styles/exterior.css";

interface ExteriorSceneProps {
  videoSrc: string;
  posterSrc: string;
  muted: boolean;
  onToggleMute: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

function ExteriorScene({
  videoSrc,
  posterSrc,
  muted,
  onToggleMute,
  onComplete,
  onSkip,
}: ExteriorSceneProps) {
  const scopeRef =
    useRef<HTMLDivElement | null>(null);

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const [isReady, setIsReady] =
    useState(false);

  const [isEntering, setIsEntering] =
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

      const eyebrow =
        scope.querySelector(
          ".exterior-scene__eyebrow"
        );

      const title =
        scope.querySelector(
          ".exterior-scene__title"
        );

      const description =
        scope.querySelector(
          ".exterior-scene__description"
        );

      const hint =
        scope.querySelector(
          ".exterior-scene__hint"
        );

      const enter =
        scope.querySelector(
          ".exterior-scene__enter"
        );

      const controls =
        scope.querySelector(
          ".exterior-scene__controls"
        );

      if (reducedMotion) {
        gsap.set(
          [
            eyebrow,
            title,
            description,
            hint,
            enter,
            controls,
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
          eyebrow,
          title,
          description,
          hint,
          enter,
          controls,
        ],
        {
          opacity: 0,
        }
      );

      gsap.set(title, {
        y: 30,
      });

      gsap.set(description, {
        y: 20,
      });

      gsap.set(hint, {
        y: 15,
      });

      gsap.set(enter, {
        scale: 0.92,
        y: 15,
      });

      gsap.set(controls, {
        y: 10,
      });

      timeline
        .to(eyebrow, {
          opacity: 1,
          duration: 0.4,
          ease: "power2.out",
        })
        .to(
          title,
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
          },
          "-=0.15"
        )
        .to(
          description,
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power3.out",
          },
          "-=0.35"
        )
        .to(
          hint,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
          },
          "-=0.2"
        )
        .to(
          enter,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: "back.out(1.5)",
          },
          "-=0.15"
        )
        .to(
          controls,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: "power2.out",
          },
          "-=0.25"
        );
    },
    []
  );

  useGsapTimeline({
    scope: scopeRef,
    build: buildTimeline,
  });

  const handleVideoReady = () => {
    setIsReady(true);
  };

  const handleEnter = () => {
    if (isEntering) {
      return;
    }

    setIsEntering(true);

    const scope =
      scopeRef.current;

    if (!scope) {
      onComplete();
      return;
    }

    const timeline =
      gsap.timeline({
        onComplete,
      });

    timeline
      .to(
        ".exterior-scene__content",
        {
          opacity: 0,
          y: -30,
          duration: 0.45,
          ease: "power2.in",
        }
      )
      .to(
        ".exterior-scene__entrance",
        {
          opacity: 0,
          scale: 1.12,
          duration: 0.4,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        ".exterior-scene__controls",
        {
          opacity: 0,
          y: 15,
          duration: 0.3,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        ".exterior-scene__media",
        {
          scale: 1.08,
          duration: 1,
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
        "-=0.35"
      );
  };

  const handleSkip = () => {
    if (isEntering) {
      return;
    }

    setIsEntering(true);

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
      className="exterior-scene"
    >
      {/* Background video */}
      <div className="exterior-scene__media">
        <video
          ref={videoRef}
          className="exterior-scene__video"
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted={muted}
          playsInline
          preload="auto"
          onCanPlay={handleVideoReady}
        />

        <div className="exterior-scene__vignette" />

        <div className="exterior-scene__gradient" />
      </div>

      {/* Cinematic introduction */}
      <div className="exterior-scene__content">
        <p className="exterior-scene__eyebrow">
          WELCOME TO
        </p>

        <h1 className="exterior-scene__title">
          Pizza
          <br />
          Palace
        </h1>

        <p className="exterior-scene__description">
          Where every visit becomes
          a delicious memory.
        </p>
      </div>

      {/* Entrance interaction */}
      <div className="exterior-scene__entrance">
        <div className="exterior-scene__hint">
          <span className="exterior-scene__hint-dot" />

          <span>
            Entrance
          </span>
        </div>

        <button
          type="button"
          className="exterior-scene__enter"
          onClick={handleEnter}
          disabled={
            !isReady || isEntering
          }
          aria-label="Enter Pizza Palace"
        >
          <span className="exterior-scene__enter-icon">
            <ArrowRight size={18} />
          </span>

          <span>
            Enter
          </span>
        </button>
      </div>

      {/* Scene controls */}
      <div className="exterior-scene__controls">
        <button
          type="button"
          className="exterior-scene__control"
          onClick={onToggleMute}
          aria-label={
            muted
              ? "Turn sound on"
              : "Mute experience"
          }
        >
          {muted ? (
            <VolumeX size={16} />
          ) : (
            <Volume2 size={16} />
          )}

          <span>
            {muted
              ? "Sound off"
              : "Sound on"}
          </span>
        </button>

        <button
          type="button"
          className="exterior-scene__control"
          onClick={handleSkip}
          disabled={isEntering}
        >
          Skip experience
        </button>
      </div>
    </section>
  );
}

export default ExteriorScene;