/**
 * Application shell. The real menu/game/results views are composed in later
 * commits; this keeps the entry point stable while the project is scaffolded.
 */
export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="font-display text-5xl tracking-wide text-gold-400">THE WRONG DOOR</h1>
      <p className="text-sm uppercase tracking-[0.35em] text-arcane-300">Loading the doors...</p>
    </main>
  );
}
