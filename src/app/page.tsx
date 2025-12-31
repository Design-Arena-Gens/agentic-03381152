import { ClientForm } from "./client-form";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-20">
        <header className="space-y-4">
          <p className="text-xs uppercase tracking-[0.4em] text-emerald-300">Loopforge</p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Autonomous ASMR loop automation
          </h1>
          <p className="max-w-2xl text-lg text-slate-300">
            Feed a single prompt. We interpret the trigger, forge a hypnotic 6s macro loop,
            synthesize organic audio, and push to TikTok &amp; YouTube Shorts with platform-native
            captions.
          </p>
        </header>

        <ClientForm />
      </section>
    </main>
  );
}
