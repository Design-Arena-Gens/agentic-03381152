import type { AsmrTrigger } from "./prompt";

const TIKTOK_TEMPLATES: Record<AsmrTrigger, { caption: string; tags: string[] }> = {
  slime: { caption: "watch the slime loop twice", tags: ["#asmr", "#slimeloop", "#oddlysatisfying"] },
  cutting: { caption: "looping slice perfection", tags: ["#asmr", "#satisfying", "#loop"] },
  crushing: { caption: "endless crush loop", tags: ["#asmr", "#crush", "#loop"] },
  tapping: { caption: "tap loop hits different", tags: ["#asmr", "#tapping", "#loop"] },
  brushing: { caption: "brush strokes never stop", tags: ["#asmr", "#brushing", "#loop"] },
  "kinetic sand": { caption: "sand pass on repeat", tags: ["#asmr", "#kineticsand", "#loop"] },
  liquid: { caption: "liquid swirl forever", tags: ["#asmr", "#liquid", "#loop"] },
  texture: { caption: "texture loop bliss", tags: ["#asmr", "#texture", "#loop"] },
};

const YOUTUBE_TEMPLATES: Record<AsmrTrigger, { caption: string; tags: string[] }> = {
  slime: { caption: "Macro slime fold ASMR loop", tags: ["#ASMR", "#Slime"] },
  cutting: { caption: "Precision cutting loop ASMR", tags: ["#ASMR", "#Satisfying"] },
  crushing: { caption: "Slow crushing loop ASMR", tags: ["#ASMR", "#Crushing"] },
  tapping: { caption: "Macro tapping rhythm ASMR", tags: ["#ASMR", "#Tapping"] },
  brushing: { caption: "Soft brushing fibers ASMR", tags: ["#ASMR", "#Brushing"] },
  "kinetic sand": { caption: "Kinetic sand carve loop ASMR", tags: ["#ASMR", "#KineticSand"] },
  liquid: { caption: "Shimmering liquid loop ASMR", tags: ["#ASMR", "#Liquid"] },
  texture: { caption: "Texture morph loop ASMR", tags: ["#ASMR", "#Texture"] },
};

export interface Captions {
  tiktok: string;
  youtube: string;
}

export function buildCaptions(trigger: AsmrTrigger): Captions {
  const tiktok = TIKTOK_TEMPLATES[trigger];
  const youtube = YOUTUBE_TEMPLATES[trigger];

  return {
    tiktok: `${tiktok.caption} ${tiktok.tags.join(" ")}`.trim(),
    youtube: `${youtube.caption} ${youtube.tags.join(" ")}`.trim(),
  };
}
