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
import "../styles/entrance.css";

interface EntranceSceneProps {
  videoSrc: string;
  posterSrc: string;
  muted: boolean;
  onToggleMute: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

function EntranceScene({
  videoSrc,
  posterSrc,
  muted,
  onToggleMute,
  onComplete,
  onSkip,
}: EntranceSceneProps) {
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
          ".entrance-scene__eyebrow"
        );

      const title =
        scope.querySelector(
          ".entrance-scene__title"
        );

      const description =
        scope.querySelector(
          ".entrance-scene__description"
        );

      const action =
        scope.querySelector(
          ".entrance-scene__action"
        );

      const controls =
        scope.querySelector(
          ".entrance-scene__controls"
        );

      if (reducedMotion) {
        gsap.set(
          [
            eyebrow,
            title,
            description,
            action,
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
          action,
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

      gsap.set(action, {
        y: 20,
        scale: 0.94,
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
            duration: 0.75,
            ease: "power3.out",
          },
          "-=0.15"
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
          action,
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            ease: "back.out(1.35)",
          },
          "-=0.15"
        )
        .to(
          controls,
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: "power2.out",
          },
          "-=0.2"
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

  const handleContinue = () => {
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
        ".entrance-scene__content",
        {
          opacity: 0,
          y: -35,
          duration: 0.4,
          ease: "power2.in",
        }
      )
      .to(
        ".entrance-scene__action",
        {
          opacity: 0,
          scale: 1.1,
          duration: 0.35,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        ".entrance-scene__controls",
        {
          opacity: 0,
          y: 15,
          duration: 0.3,
          ease: "power2.in",
        },
        "<"
      )
      .to(
        ".entrance-scene__media",
        {
          scale: 1.12,
          duration: 1,
          ease: "power3.inOut",
        },
        "<"
      )
      .to(
        scope,
        {
          opacity: 0,
          scale: 1.03,
          duration: 0.55,
          ease: "power3.inOut",
        },
        "-=0.4"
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
      className="entrance-scene"
    >
      {/* Video */}
      <div className="entrance-scene__media">
        <video
          ref={videoRef}
          className="entrance-scene__video"
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted={muted}
          playsInline
          preload="auto"
          onCanPlay={handleVideoReady}
        />

        <div className="entrance-scene__vignette" />

        <div className="entrance-scene__gradient" />
      </div>

      {/* Cinematic content */}
      <div className="entrance-scene__content">
        <p className="entrance-scene__eyebrow">
          STEP INSIDE
        </p>

        <h1 className="entrance-scene__title">
          Welcome
          <br />
          inside.
        </h1>

        <p className="entrance-scene__description">
          Come in, get comfortable,
          and let us take care of
          the rest.
        </p>

        <div className="entrance-scene__action">
          <button
            type="button"
            className="entrance-scene__continue"
            onClick={handleContinue}
            disabled={
              !isReady || isEntering
            }
          >
            <span>
              Continue inside
            </span>

            <span className="entrance-scene__continue-icon">
              <ArrowRight size={17} />
            </span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="entrance-scene__controls">
        <button
          type="button"
          className="entrance-scene__control"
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
          className="entrance-scene__control"
          onClick={handleSkip}
          disabled={isEntering}
        >
          Skip experience
        </button>
      </div>
    </section>
  );
}

export default EntranceScene;