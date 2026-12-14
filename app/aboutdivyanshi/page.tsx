import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Divyanshi | GGL Team Member',
  description: 'Meet Divyanshi, a team member of Gorakhpur’s Got Latent.',
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function AboutDivyanshiPage() {
  return (
    <main className="min-h-screen bg-[#05070d] px-5 py-14 text-white sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <div className="w-full overflow-hidden rounded-[2rem] border border-amber-300/20 bg-gradient-to-br from-[#25130f] via-[#10131d] to-black p-8 shadow-2xl sm:p-12">
          <div className="mx-auto flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border-4 border-amber-300/70 bg-white/5 text-5xl font-black text-amber-300 shadow-xl">
            D
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
            Gorakhpur’s Got Latent
          </p>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
            Divyanshi
          </h1>
          <p className="mt-3 inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-sm font-semibold text-amber-200">
            Team Member
          </p>

          <div className="mx-auto mt-9 max-w-xl border-t border-white/10 pt-7">
            <h2 className="text-left text-lg font-bold text-amber-300">About</h2>
            <p className="mt-3 text-left text-sm leading-7 text-slate-300 sm:text-base">
              Divyanshi is a hardworking and passionate content creator who
              brings creativity, dedication and a fresh perspective to the
              GGL team. She believes in expressing ideas through meaningful
              and engaging content.
            </p>
          </div>

          <a
            href="https://www.instagram.com/divyanshiii._09/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-xl border border-pink-400/30 bg-pink-500/10 px-5 py-3 text-sm font-bold text-pink-200 transition hover:bg-pink-500/20"
          >
            Instagram · @divyanshiii._09
          </a>
        </div>
        <p className="mt-6 text-xs text-slate-500">
          GGL Team Profile
        </p>
      </div>
    </main>
  );
}
