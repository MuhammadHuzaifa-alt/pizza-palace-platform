export type ExperienceScene =
  | "exterior"
  | "entrance"
  | "interior"
  | "reception"
  | "ordering";

export interface ExperienceSceneConfig {
  id: ExperienceScene;
  title: string;
  subtitle: string;
  video?: string;
}

export const experienceScenes: ExperienceSceneConfig[] = [
  {
    id: "exterior",
    title: "Pizza Palace",
    subtitle: "Where every visit becomes a memory.",
  },

  {
    id: "entrance",
    title: "Welcome",
    subtitle: "Step inside Pizza Palace.",
  },

  {
    id: "interior",
    title: "Inside Pizza Palace",
    subtitle: "Good food. Warm atmosphere. Great company.",
  },

  {
    id: "reception",
    title: "Welcome to your table",
    subtitle: "Our kitchen is ready for you.",
  },

  {
    id: "ordering",
    title: "What would you like to order?",
    subtitle: "Explore our menu.",
  },
];

export function getExperienceScene(
  scene: ExperienceScene
) {
  return experienceScenes.find(
    (item) => item.id === scene
  );
}