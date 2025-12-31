export type AsmrTrigger =
  | "slime"
  | "cutting"
  | "crushing"
  | "tapping"
  | "brushing"
  | "kinetic sand"
  | "liquid"
  | "texture";

export interface PromptInterpretation {
  trigger: AsmrTrigger;
  visualHook: string;
  durationSeconds: number;
}

const TRIGGER_KEYWORDS: Record<AsmrTrigger, string[]> = {
  slime: ["slime", "goo", "gel"],
  cutting: ["cut", "slice", "carve"],
  crushing: ["crush", "squish", "press"],
  tapping: ["tap", "tapping", "click"],
  brushing: ["brush", "bristle", "comb"],
  "kinetic sand": ["kinetic sand", "sand"],
  liquid: ["liquid", "pour", "drip"],
  texture: ["texture", "pattern", "satisfying"],
};

const VISUAL_HOOKS: Record<AsmrTrigger, string> = {
  slime: "viscous neon slime folding endlessly",
  cutting: "precision blade slicing loops",
  crushing: "slow hydraulic press on soft material",
  tapping: "perfectly timed acrylic tapping",
  brushing: "macro brush strokes over plush fibers",
  "kinetic sand": "looping carve through kinetic sand block",
  liquid: "looping swirl of shimmering liquid",
  texture: "hypnotic looping texture morph",
};

export function interpretPrompt(prompt: string): PromptInterpretation {
  const normalized = prompt.toLowerCase();

  for (const [trigger, keywords] of Object.entries(TRIGGER_KEYWORDS)) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return {
        trigger: trigger as AsmrTrigger,
        visualHook: VISUAL_HOOKS[trigger as AsmrTrigger],
        durationSeconds: 6,
      };
    }
  }

  return {
    trigger: "slime",
    visualHook: VISUAL_HOOKS.slime,
    durationSeconds: 6,
  };
}
