import { useEffect, useRef } from "react";
import gsap from "gsap";

interface ExperienceLoaderProps {
  visible: boolean;
}

function ExperienceLoader({
  visible,
}: ExperienceLoaderProps) {
  const loaderRef =
    useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loaderRef.current) {
      return;
    }

    const element = loaderRef.current;

    if (!visible) {
      gsap.to(element, {
        opacity: 0,
        duration: 0.5,
        pointerEvents: "none",
        onComplete: () => {
          element.style.display = "none";
        },
      });

      return;
    }

    element.style.display = "flex";

    gsap.fromTo(
      element,
      {
        opacity: 0,
      },
      {
        opacity: 1,
        duration: 0.5,
      }
    );
  }, [visible]);

  return (
    <div
      ref={loaderRef}
      className="experience-loader"
      aria-hidden={!visible}
    >
      <div className="experience-loader__content">
        <div className="experience-loader__logo">
          <span />
          <span />
          <span />
        </div>

        <p className="experience-loader__eyebrow">
          PIZZA PALACE
        </p>

        <h2 className="experience-loader__title">
          Preparing your experience
        </h2>

        <div className="experience-loader__line">
          <div className="experience-loader__progress" />
        </div>

        <p className="experience-loader__text">
          Welcome inside.
        </p>
      </div>
    </div>
  );
}

export default ExperienceLoader;