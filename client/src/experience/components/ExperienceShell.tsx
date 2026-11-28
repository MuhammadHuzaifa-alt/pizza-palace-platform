import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import gsap from "gsap";

import {
  useExperience,
} from "../hooks/useExperience";

import ExteriorScene from "../scenes/ExteriorScene";
import EntranceScene from "../scenes/EntranceScene";
import InteriorScene from "../scenes/InteriorScene";
import ReceptionScene from "../scenes/ReceptionScene";
import OrderingScene from "../scenes/OrderingScene";

import ExperienceLoader from "./ExperienceLoader";

import exteriorVideo from "../../assets/experience/exterior/exterior.mp4";
import exteriorPoster from "../../assets/experience/exterior/pizza-palace-exterior-master.jpg";

import entranceVideo from "../../assets/experience/entrance/entrance.mp4";
import entrancePoster from "../../assets/experience/entrance/pizza-palace-entrance-master.jpg";

import interiorVideo from "../../assets/experience/interior/interior.mp4";
import interiorPoster from "../../assets/experience/interior/pizza-palace-interior-master.jpg";

import "../styles/experience.css";

function ExperienceShell() {
  const {
    scene,
    isExperienceActive,
    isTransitioning,
    enterRestaurant,
    goInside,
    goToReception,
    startOrdering,
    skipExperience,
  } = useExperience();

  const [isLoading, setIsLoading] =
    useState(true);

  const [muted, setMuted] =
    useState(true);

  const [showExperience, setShowExperience] =
    useState(true);

  const transitionRef =
    useRef<HTMLDivElement | null>(null);

  const previousSceneRef =
    useRef(scene);

  /*
   * ----------------------------------------
   * LOADER
   * ----------------------------------------
   */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 1200);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  /*
   * ----------------------------------------
   * SCENE TRANSITION
   * ----------------------------------------
   */

  useEffect(() => {
    if (
      previousSceneRef.current === scene ||
      !transitionRef.current
    ) {
      previousSceneRef.current = scene;
      return;
    }

    const overlay =
      transitionRef.current;

    const context =
      gsap.context(() => {
        const timeline =
          gsap.timeline();

        gsap.set(overlay, {
          opacity: 0,
          scaleY: 0,
          transformOrigin:
            "center bottom",
        });

        timeline
          .to(overlay, {
            opacity: 1,
            scaleY: 1,
            duration: 0.55,
            ease: "power3.inOut",
          })
          .to(overlay, {
            opacity: 0,
            scaleY: 0,
            transformOrigin:
              "center top",
            duration: 0.65,
            ease: "power3.inOut",
          });
      });

    previousSceneRef.current = scene;

    return () => {
      context.revert();
    };
  }, [scene]);

  /*
   * ----------------------------------------
   * VIDEO HANDLERS
   * ----------------------------------------
   */

  const handleExteriorComplete =
    useCallback(() => {
      enterRestaurant();
    }, [enterRestaurant]);

  const handleEntranceComplete =
    useCallback(() => {
      goInside();
    }, [goInside]);

  const handleInteriorComplete =
    useCallback(() => {
      goToReception();
    }, [goToReception]);

  /*
   * ----------------------------------------
   * SKIP
   * ----------------------------------------
   */

  const handleSkip = useCallback(() => {
    setShowExperience(false);
    skipExperience();
  }, [skipExperience]);

  /*
   * ----------------------------------------
   * EXPERIENCE CLOSED
   * ----------------------------------------
   */

  if (
    !isExperienceActive ||
    !showExperience
  ) {
    return null;
  }

  /*
   * ----------------------------------------
   * LOADER
   * ----------------------------------------
   */

  if (isLoading) {
    return (
      <div className="experience-shell">
        <ExperienceLoader
          visible={isLoading}
        />
      </div>
    );
  }

  /*
   * ----------------------------------------
   * MAIN EXPERIENCE
   * ----------------------------------------
   */

  return (
    <div
      className={`experience-shell ${
        isTransitioning
          ? "experience-shell--transitioning"
          : ""
      }`}
    >
      {/* Scene transition overlay */}
      <div
        ref={transitionRef}
        className="experience-shell__transition"
      />

      {/* Active scene */}
      <div className="experience-shell__scene">

        {/* -------------------------------- */}
        {/* EXTERIOR */}
        {/* -------------------------------- */}

        {scene === "exterior" && (
          <ExteriorScene
            videoSrc={exteriorVideo}
            posterSrc={exteriorPoster}
            muted={muted}
            onToggleMute={() =>
              setMuted(
                (value) => !value
              )
            }
            onComplete={
              handleExteriorComplete
            }
            onSkip={handleSkip}
          />
        )}

        {/* -------------------------------- */}
        {/* ENTRANCE */}
        {/* -------------------------------- */}

        {scene === "entrance" && (
          <EntranceScene
            videoSrc={entranceVideo}
            posterSrc={entrancePoster}
            muted={muted}
            onToggleMute={() =>
              setMuted(
                (value) => !value
              )
            }
            onComplete={
              handleEntranceComplete
            }
            onSkip={handleSkip}
          />
        )}

        {/* -------------------------------- */}
        {/* INTERIOR */}
        {/* -------------------------------- */}

        {scene === "interior" && (
          <InteriorScene
            videoSrc={interiorVideo}
            posterSrc={interiorPoster}
            muted={muted}
            onToggleMute={() =>
              setMuted(
                (value) => !value
              )
            }
            onComplete={
              handleInteriorComplete
            }
            onSkip={handleSkip}
          />
        )}

        {/* -------------------------------- */}
        {/* RECEPTION */}
        {/* -------------------------------- */}

        {scene === "reception" && (
          <ReceptionScene
            onStartOrdering={
              startOrdering
            }
            onSkip={handleSkip}
          />
        )}

        {/* -------------------------------- */}
        {/* ORDERING */}
        {/* -------------------------------- */}

        {scene === "ordering" && (
          <OrderingScene
            onSkip={handleSkip}
          />
        )}

      </div>
    </div>
  );
}

export default ExperienceShell;