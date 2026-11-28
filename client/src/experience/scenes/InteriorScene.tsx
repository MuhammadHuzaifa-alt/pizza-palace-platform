import {
  useCallback,
  useEffect,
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
import "../styles/interior.css";

interface InteriorSceneProps {
  videoSrc: string;
  posterSrc: string;
  muted: boolean;
  onToggleMute: () => void;
  onComplete: () => void;
  onSkip: () => void;
}

function InteriorScene({
  videoSrc,
  posterSrc,
  muted,
  onToggleMute,
  onComplete,
  onSkip,
}: InteriorSceneProps) {
  const scopeRef =
    useRef<HTMLDivElement | null>(null);

  const videoRef =
    useRef<HTMLVideoElement | null>(null);

  const [videoReady, setVideoReady] =
    useState(false);

  const [isFinishing, setIsFinishing] =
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
          ".interior-scene__eyebrow"
        );

      const title =
        scope.querySelector(
          ".interior-scene__title"
        );

      const description =
        scope.querySelector(
          ".interior-scene__description"
        );

      const location =
        scope.querySelector(
          ".interior-scene__location"
        );

      const controls =
        scope.querySelector(
          ".interior-scene__controls"
        );

      if (reducedMotion) {
        gsap.set(
          [
            eyebrow,
            title,
            description,
            location,
            controls,
          ],
          {
            opacity: 1,
            y: 0,
          }
        );

        return;
      }

      gsap.set(
        [
          eyebrow,
          title,
          description,
          location,
          controls,
        ],
        {
          opacity: 0,
        }
      );

      gsap.set(
        [title, description],
        {
          y: 35,
        }
      );

      gsap.set(location, {
        y: 15,
      });

      gsap.set(controls, {
        y: -15,
      });

      timeline
        .to(eyebrow, {
          opacity: 1,
          duration: 0.45,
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
          "-=0.2"
        )
        .to(
          description,
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
          },
          "-=0.3"
        )
        .to(
          location,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
          },
          "-=0.2"
        )
        .to(
          controls,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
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

  useEffect(() => {
    const video =
      videoRef.current;

    if (!video) {
      return;
    }

    video.muted = muted;
  }, [muted]);

  useEffect(() => {
    const video =
      videoRef.current;

    if (!video) {
      return;
    }

    const handleCanPlay = () => {
      setVideoReady(true);

      void video.play().catch(() => {
        // Browser prevented playback.
      });
    };

    const handleEnded = () => {
      if (isFinishing) {
        return;
      }

      setIsFinishing(true);

      const scope =
        scopeRef.current;

      if (!scope) {
        onComplete();
        return;
      }

      gsap
        .timeline({
          onComplete,
        })
        .to(
          ".interior-scene__content",
          {
            opacity: 0,
            y: -25,
            duration: 0.45,
            ease: "power2.in",
          }
        )
        .to(
          ".interior-scene__controls",
          {
            opacity: 0,
            duration: 0.25,
          },
          "<"
        )
        .to(
          scope,
          {
            scale: 1.025,
            opacity: 0,
            duration: 0.65,
            ease: "power3.inOut",
          },
          "-=0.15"
        );
    };

    video.addEventListener(
      "canplay",
      handleCanPlay
    );

    video.addEventListener(
      "ended",
      handleEnded
    );

    return () => {
      video.removeEventListener(
        "canplay",
        handleCanPlay
      );

      video.removeEventListener(
        "ended",
        handleEnded
      );
    };
  }, [isFinishing, onComplete]);

  const continueInside = () => {
    if (isFinishing) {
      return;
    }

    setIsFinishing(true);

    const scope =
      scopeRef.current;

    if (!scope) {
      onComplete();
      return;
    }

    gsap
      .timeline({
        onComplete,
      })
      .to(
        ".interior-scene__content",
        {
          opacity: 0,
          y: -25,
          duration: 0.4,
          ease: "power2.in",
        }
      )
      .to(
        scope,
        {
          scale: 1.025,
          opacity: 0,
          duration: 0.6,
          ease: "power3.inOut",
        },
        "-=0.1"
      );
  };

  const skipExperience = () => {
    if (isFinishing) {
      return;
    }

    setIsFinishing(true);

    const scope =
      scopeRef.current;

    if (!scope) {
      onComplete();
      return;
    }

    gsap
      .timeline({
        onComplete: onSkip,
      })
      .to(scope, {
        opacity: 0,
        duration: 0.4,
        ease: "power2.in",
      });
  };

  return (
    <section
      ref={scopeRef}
      className="interior-scene"
    >
      <div className="interior-scene__media">
        {!videoReady && (
          <img
            className="interior-scene__poster"
            src={posterSrc}
            alt="Inside Pizza Palace"
          />
        )}

        <video
          ref={videoRef}
          className="interior-scene__video"
          src={videoSrc}
          poster={posterSrc}
          autoPlay
          muted={muted}
          playsInline
          preload="auto"
        />
      </div>

      <div className="interior-scene__vignette" />

      <div className="interior-scene__content">
        <p className="interior-scene__eyebrow">
          INSIDE PIZZA PALACE
        </p>

        <h2 className="interior-scene__title">
          Good food.
          <br />
          Warm atmosphere.
        </h2>

        <p className="interior-scene__description">
          Take a moment to look around.
          Your experience starts here.
        </p>

        <div className="interior-scene__location">
          <span className="interior-scene__location-dot" />

          <span>
            Dining room
          </span>
        </div>
      </div>

      <div className="interior-scene__continue">
        <button
          type="button"
          className="interior-scene__continue-button"
          onClick={continueInside}
          disabled={isFinishing}
        >
          <span>
            Continue
          </span>

          <span className="interior-scene__continue-icon">
            <ArrowRight size={17} />
          </span>
        </button>
      </div>

      <div className="interior-scene__controls">
        <button
          type="button"
          className="interior-scene__control"
          onClick={onToggleMute}
        >
          {muted ? (
            <VolumeX size={17} />
          ) : (
            <Volume2 size={17} />
          )}

          <span>
            {muted
              ? "Sound off"
              : "Sound on"}
          </span>
        </button>

        <button
          type="button"
          className="interior-scene__control"
          onClick={skipExperience}
        >
          Skip experience
        </button>
      </div>
    </section>
  );
}

export default InteriorScene;