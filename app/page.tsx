import { NeonPlayer } from "../components/neon-player";

export default function Home() {
  return (
    <main className="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-12 px-6 py-16 sm:px-10">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-neon-pink/30 blur-3xl" />
        <div className="absolute top-40 right-0 h-96 w-96 -translate-y-1/2 translate-x-1/3 rounded-full bg-neon-blue/25 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-96 w-96 -translate-x-1/3 translate-y-1/3 rounded-full bg-neon-green/20 blur-3xl" />
      </div>
      <NeonPlayer />
    </main>
  );
}
