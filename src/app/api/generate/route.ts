import { NextResponse } from "next/server";
import fs from "node:fs/promises";

import { runAutomation } from "@/lib/pipeline";

export const maxDuration = 60;
export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { prompt } = (await req.json()) as { prompt?: string };

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "prompt is required" }, { status: 400 });
    }

    const result = await runAutomation({ prompt });
    const videoBuffer = await fs.readFile(result.tempVideoPath);

    return NextResponse.json({
      id: result.id,
      interpretation: result.interpretation,
      captions: result.captions,
      publishing: result.publishing,
      video: `data:video/mp4;base64,${videoBuffer.toString("base64")}`,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
