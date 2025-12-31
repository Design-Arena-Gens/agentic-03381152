import fs from "node:fs/promises";

export interface PublishResult {
  platform: "tiktok" | "youtube";
  status: "uploaded" | "skipped";
  message: string;
  url?: string;
}

interface BasePublishPayload {
  videoPath: string;
  caption: string;
}

async function readVideoBase64(videoPath: string): Promise<string> {
  const data = await fs.readFile(videoPath);
  return data.toString("base64");
}

export async function publishToTikTok(payload: BasePublishPayload): Promise<PublishResult> {
  const { TIKTOK_ACCESS_TOKEN, TIKTOK_AD_ACCOUNT_ID } = process.env;

  if (!TIKTOK_ACCESS_TOKEN || !TIKTOK_AD_ACCOUNT_ID) {
    return {
      platform: "tiktok",
      status: "skipped",
      message: "TikTok credentials missing. Set TIKTOK_ACCESS_TOKEN and TIKTOK_AD_ACCOUNT_ID to enable uploads.",
    };
  }

  const videoBase64 = await readVideoBase64(payload.videoPath);

  // TikTok's official API requires multi-step uploads. We provide a single request placeholder
  // so that credentials owners can wire the workflow without storing raw files on disk.
  const response = await fetch("https://open.tiktokapis.com/v2/video/upload/", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TIKTOK_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ad_account_id: TIKTOK_AD_ACCOUNT_ID,
      video: videoBase64,
      caption: payload.caption,
    }),
  });

  if (!response.ok) {
    return {
      platform: "tiktok",
      status: "skipped",
      message: `TikTok upload failed with status ${response.status}`,
    };
  }

  const data = (await response.json()) as { data?: { video_id?: string; share_url?: string } };
  return {
    platform: "tiktok",
    status: "uploaded",
    message: "TikTok upload succeeded",
    url: data?.data?.share_url,
  };
}

export async function publishToYouTube(payload: BasePublishPayload): Promise<PublishResult> {
  const { GOOGLE_ACCESS_TOKEN, YOUTUBE_CHANNEL_ID } = process.env;

  if (!GOOGLE_ACCESS_TOKEN || !YOUTUBE_CHANNEL_ID) {
    return {
      platform: "youtube",
      status: "skipped",
      message: "YouTube credentials missing. Set GOOGLE_ACCESS_TOKEN and YOUTUBE_CHANNEL_ID to enable uploads.",
    };
  }

  const metadata = {
    snippet: {
      channelId: YOUTUBE_CHANNEL_ID,
      title: payload.caption.slice(0, 95),
      description: payload.caption,
      categoryId: "22",
    },
    status: {
      privacyStatus: "public",
      selfDeclaredMadeForKids: false,
    },
  };

  const boundary = "----asmr-autoloop-boundary";
  const delimiter = `--${boundary}`;
  const closeDelimiter = `--${boundary}--`;
  const videoData = await fs.readFile(payload.videoPath);

  const bodyParts = [
    `${delimiter}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`,
    `${delimiter}\r\nContent-Type: video/mp4\r\n\r\n`,
    videoData,
    `\r\n${closeDelimiter}`,
  ];

  const response = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?part=snippet,status", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${GOOGLE_ACCESS_TOKEN}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
    },
    body: Buffer.concat(
      bodyParts.map((part) => (typeof part === "string" ? Buffer.from(part) : part)),
    ),
  });

  if (!response.ok) {
    return {
      platform: "youtube",
      status: "skipped",
      message: `YouTube upload failed with status ${response.status}`,
    };
  }

  const data = (await response.json()) as { id?: string };

  return {
    platform: "youtube",
    status: "uploaded",
    message: "YouTube upload succeeded",
    url: data?.id ? `https://youtube.com/shorts/${data.id}` : undefined,
  };
}
