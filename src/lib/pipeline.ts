import { generateLoopingVideo } from "./video-generator";
import type { GenerationPayload, GenerationResult } from "./video-generator";
import { publishToTikTok, publishToYouTube } from "./publishers";

export interface PipelineResult extends GenerationResult {
  publishing: Awaited<ReturnType<typeof publishToTikTok>>[];
}

export async function runAutomation(payload: GenerationPayload): Promise<PipelineResult> {
  const generation = await generateLoopingVideo(payload);

  const publishResults = await Promise.all([
    publishToTikTok({ videoPath: generation.tempVideoPath, caption: generation.captions.tiktok }),
    publishToYouTube({ videoPath: generation.tempVideoPath, caption: generation.captions.youtube }),
  ]);

  return {
    ...generation,
    publishing: publishResults,
  };
}
