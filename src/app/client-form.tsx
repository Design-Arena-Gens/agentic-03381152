'use client';

import { useState } from "react";

interface ResultPayload {
  video: string;
  captions: { tiktok: string; youtube: string };
  interpretation: { trigger: string; visualHook: string; durationSeconds: number };
  publishing: { platform: string; status: string; message: string; url?: string }[];
}

export function ClientForm() {
  const [prompt, setPrompt] = useState("Crunchy kinetic sand ASMR");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResultPayload | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const { error: message } = await response.json();
        throw new Error(message ?? "Generation failed");
      }

      const data = (await response.json()) as ResultPayload;
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr,1.1fr]">
      <form
        className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur"
        onSubmit={handleSubmit}
      >
        <div className="space-y-2">
          <label className="text-sm uppercase tracking-[0.3em] text-emerald-200">
            Prompt interpretation
          </label>
          <textarea
            className="h-32 w-full rounded-xl border border-white/10 bg-slate-950/80 p-4 text-base text-slate-50 outline-none ring-emerald-400 transition focus:ring"
            placeholder="Describe the ASMR you want"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="inline-flex h-14 items-center justify-center rounded-full bg-emerald-400 px-8 text-lg font-semibold text-slate-900 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-emerald-400/40"
          disabled={isLoading}
        >
          {isLoading ? "Forging loop…" : "Generate & publish"}
        </button>

        {error && <p className="text-sm text-rose-300">{error}</p>}
        {result && <ResultPanel result={result} />}
      </form>

      <div className="flex flex-col gap-6">
        <div className="aspect-[9/16] w-full overflow-hidden rounded-3xl border border-emerald-400/40 bg-slate-900 shadow-[0_0_80px_rgba(16,185,129,0.25)]">
          {result ? (
            <video
              key={result.video}
              src={result.video}
              muted
              autoPlay
              loop
              playsInline
              controls
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              Video output renders here
            </div>
          )}
        </div>
        <div className="rounded-3xl border border-white/10 bg-black/40 p-6 shadow-lg shadow-emerald-500/10">
          <h2 className="text-sm uppercase tracking-[0.3em] text-emerald-300">Pipeline</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-300">
            <li>1. Interpret ASMR trigger &amp; mood profile</li>
            <li>2. Forge loop-safe 6s macro animation + texture noise audio</li>
            <li>3. Encode 1080×1920 H.264 + AAC pack</li>
            <li>4. Draft platform-native captions</li>
            <li>5. Push to TikTok &amp; YouTube APIs when credentials exist</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ResultPanel({ result }: { result: ResultPayload }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/40 p-6 text-sm text-slate-200">
      <h2 className="text-base font-semibold text-emerald-200">Interpretation</h2>
      <dl className="mt-3 space-y-2">
        <div>
          <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">Trigger</dt>
          <dd className="text-base capitalize">{result.interpretation.trigger}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">Visual hook</dt>
          <dd className="text-base">{result.interpretation.visualHook}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-[0.3em] text-slate-400">Duration</dt>
          <dd className="text-base">{result.interpretation.durationSeconds}s</dd>
        </div>
      </dl>
      <div className="mt-6 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-emerald-200">TikTok caption</h3>
          <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
            {result.captions.tiktok}
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-emerald-200">YouTube Shorts caption</h3>
          <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
            {result.captions.youtube}
          </p>
        </div>
      </div>
      <div className="mt-6 space-y-2">
        <h3 className="text-sm font-semibold text-emerald-200">Publishing</h3>
        <ul className="space-y-2 text-sm">
          {result.publishing.map((entry) => (
            <li
              key={entry.platform}
              className="rounded-lg border border-white/10 bg-white/5 p-3 text-xs uppercase tracking-[0.3em]"
            >
              <span className="font-semibold">{entry.platform}</span>: {entry.status} —{" "}
              {entry.message}
              {entry.url ? (
                <a
                  href={entry.url}
                  className="ml-2 text-emerald-300 underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  View
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
