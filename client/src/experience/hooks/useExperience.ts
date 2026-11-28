import {
  useCallback,
  useState,
} from "react";

import type {
  ExperienceScene,
} from "../data/experienceScenes";

export function useExperience() {
  const [scene, setScene] =
    useState<ExperienceScene>("exterior");

  const [
    isExperienceActive,
    setIsExperienceActive,
  ] = useState(true);

  const [
    isTransitioning,
    setIsTransitioning,
  ] = useState(false);

  const transitionTo = useCallback(
    (nextScene: ExperienceScene) => {
      if (nextScene === scene) {
        return;
      }

      setIsTransitioning(true);
      setScene(nextScene);

      window.setTimeout(() => {
        setIsTransitioning(false);
      }, 900);
    },
    [scene]
  );

  const enterRestaurant = useCallback(() => {
    transitionTo("entrance");
  }, [transitionTo]);

  const goInside = useCallback(() => {
    transitionTo("interior");
  }, [transitionTo]);

  const goToReception = useCallback(() => {
    transitionTo("reception");
  }, [transitionTo]);

  const startOrdering = useCallback(() => {
    transitionTo("ordering");
  }, [transitionTo]);

  const skipExperience = useCallback(() => {
    setIsExperienceActive(false);
    setIsTransitioning(false);
  }, []);

  const replayExperience = useCallback(() => {
    setScene("exterior");
    setIsExperienceActive(true);
    setIsTransitioning(false);
  }, []);

  return {
    scene,
    isExperienceActive,
    isTransitioning,

    transitionTo,

    enterRestaurant,
    goInside,
    goToReception,
    startOrdering,

    skipExperience,
    replayExperience,
  };
}