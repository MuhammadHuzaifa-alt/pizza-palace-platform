import {
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

interface ExperienceControlsProps {
  muted: boolean;
  onToggleMute: () => void;
  onSkip: () => void;
}

function ExperienceControls({
  muted,
  onToggleMute,
  onSkip,
}: ExperienceControlsProps) {
  return (
    <div className="experience-controls">
      <button
        type="button"
        className="experience-control"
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
          {muted ? "Sound off" : "Sound on"}
        </span>
      </button>

      <button
        type="button"
        className="experience-control"
        onClick={onSkip}
        aria-label="Skip experience"
      >
        <X size={16} />

        <span>
          Skip experience
        </span>
      </button>
    </div>
  );
}

export default ExperienceControls;