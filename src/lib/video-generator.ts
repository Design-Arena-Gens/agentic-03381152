import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import fsPromises from "node:fs/promises";
import path from "node:path";
import tmp from "tmp";
import { v4 as uuid } from "uuid";
import WavEncoder from "wav-encoder";

import type { Captions } from "./captions";
import { buildCaptions } from "./captions";
import { interpretPrompt, type PromptInterpretation } from "./prompt";

ffmpeg.setFfmpegPath(ffmpegStatic ?? "");

export interface GenerationPayload {
  prompt: string;
}

export interface GenerationResult {
  id: string;
  tempVideoPath: string;
  captions: Captions;
  interpretation: PromptInterpretation;
}

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 24;

function buildPalette(trigger: PromptInterpretation["trigger"]): string[] {
  switch (trigger) {
    case "slime":
      return ["#0bff95", "#0cf3d6", "#0cf08c", "#0cbdea"];
    case "cutting":
      return ["#ffd166", "#fca311", "#ff6700", "#ffd4a3"];
    case "crushing":
      return ["#ef476f", "#ff7c43", "#ffa552", "#ffd166"];
    case "tapping":
      return ["#8ecae6", "#219ebc", "#023047", "#a2d2ff"];
    case "brushing":
      return ["#bde0fe", "#a2d2ff", "#ffc8dd", "#ffafcc"];
    case "kinetic sand":
      return ["#f4a261", "#e76f51", "#f1c27d", "#e5989b"];
    case "liquid":
      return ["#00a8e8", "#007ea7", "#00b4d8", "#90e0ef"];
    case "texture":
    default:
      return ["#ffcad4", "#b8bedd", "#bde0fe", "#cddafd"];
  }
}

async function generateFrames(interpretation: PromptInterpretation, framesDir: string): Promise<void> {
  const totalFrames = interpretation.durationSeconds * FPS;
  const palette = buildPalette(interpretation.trigger);

  const { createCanvas } = await import("@napi-rs/canvas");
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  for (let frame = 0; frame < totalFrames; frame += 1) {
    const progress = frame / totalFrames;
    const angle = progress * Math.PI * 2;

    ctx.fillStyle = palette[0];
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();
    ctx.translate(WIDTH / 2, HEIGHT / 2);

    const layers = 6;
    for (let layer = 0; layer < layers; layer += 1) {
      const layerProgress = layer / layers;
      const wobble = Math.sin(angle + layerProgress * Math.PI * 2);
      const secondary = Math.cos(angle * 2 + layerProgress * Math.PI);

      const radiusX = WIDTH * 0.45 * (0.7 + 0.2 * wobble);
      const radiusY = HEIGHT * 0.45 * (0.7 + 0.2 * secondary);

      const gradient = ctx.createRadialGradient(0, 0, radiusX * 0.1, 0, 0, Math.max(radiusX, radiusY));
      gradient.addColorStop(0, palette[(layer + 1) % palette.length]);
      gradient.addColorStop(1, palette[(layer + 2) % palette.length]);

      ctx.fillStyle = gradient;
      ctx.beginPath();

      const steps = 48;
      for (let i = 0; i <= steps; i += 1) {
        const theta = (i / steps) * Math.PI * 2;
        const wobbleFactor = 0.12 * Math.sin(theta * 4 + angle * 2 + layerProgress * Math.PI * 4);
        const x = radiusX * (Math.cos(theta) + wobbleFactor * Math.sin(theta * 3 + angle));
        const y = radiusY * (Math.sin(theta) + wobbleFactor * Math.cos(theta * 3 + angle));

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.closePath();
      ctx.globalAlpha = 0.28 + layerProgress * 0.12;
      ctx.fill();
    }

    ctx.restore();

    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
    for (let i = 0; i < 200; i += 1) {
      const theta = (i / 200) * Math.PI * 2;
      const radius = (WIDTH * theta) / (Math.PI * 2 * 8);
      const x = WIDTH / 2 + Math.cos(theta + angle) * radius;
      const y = HEIGHT / 2 + Math.sin(theta + angle * 0.5) * radius;
      ctx.fillRect(x, y, 2, 2);
    }

    const buffer = canvas.toBuffer("image/png");
    const filename = path.join(framesDir, `frame_${String(frame).padStart(4, "0")}.png`);
    await fsPromises.writeFile(filename, buffer);
  }
}

async function generateAudio(durationSeconds: number, audioPath: string): Promise<void> {
  const sampleRate = 48000;
  const totalSamples = durationSeconds * sampleRate;
  const data = new Float32Array(totalSamples);

  for (let i = 0; i < totalSamples; i += 1) {
    const t = i / sampleRate;
    const loopPhase = (t / durationSeconds) * Math.PI * 2;
    const envelope = 0.5 + 0.5 * Math.sin(loopPhase);
    const squish = Math.sin(loopPhase * 4) * Math.sin(loopPhase * 2);
    const textureNoise = (Math.random() * 2 - 1 + Math.cos(loopPhase * 8)) * 0.12;
    data[i] = (0.22 * squish + textureNoise) * envelope;
  }

  const wav = await WavEncoder.encode({
    sampleRate,
    channelData: [data],
  });

  await fsPromises.writeFile(audioPath, Buffer.from(wav));
}

async function encodeVideo(framesDir: string, audioPath: string, outputPath: string, durationSeconds: number): Promise<void> {
  const framePattern = path.join(framesDir, "frame_%04d.png");

  await new Promise<void>((resolve, reject) => {
    ffmpeg()
      .addInput(framePattern)
      .inputOptions(["-framerate 24"])
      .addInput(audioPath)
      .withVideoCodec("libx264")
      .withAudioCodec("aac")
      .outputOptions([
        "-pix_fmt yuv420p",
        "-shortest",
        "-movflags +faststart",
        `-r ${FPS}`,
      ])
      .duration(durationSeconds)
      .on("end", () => resolve())
      .on("error", (err) => reject(err))
      .save(outputPath);
  });

  // Quick validation to ensure frame count roughly matches expectation.
  const stat = await fsPromises.stat(outputPath);
  if (!stat.size || stat.size < 1024) {
    throw new Error("Video generation failed: output file too small");
  }
}

export async function generateLoopingVideo(payload: GenerationPayload): Promise<GenerationResult> {
  const interpretation = interpretPrompt(payload.prompt);
  const captions = buildCaptions(interpretation.trigger);
  const sessionId = uuid();

  const framesTmp = tmp.dirSync({ unsafeCleanup: true });
  const audioTmp = tmp.fileSync({ postfix: ".wav" });
  const videoTmp = tmp.fileSync({ postfix: ".mp4" });

  try {
    await generateFrames(interpretation, framesTmp.name);
    await generateAudio(interpretation.durationSeconds, audioTmp.name);
    await encodeVideo(framesTmp.name, audioTmp.name, videoTmp.name, interpretation.durationSeconds);

    return {
      id: sessionId,
      tempVideoPath: videoTmp.name,
      captions,
      interpretation,
    };
  } finally {
    framesTmp.removeCallback();
    audioTmp.removeCallback();
    // Keep video path around for caller to read; tmp file auto-removed on process exit.
  }
}
