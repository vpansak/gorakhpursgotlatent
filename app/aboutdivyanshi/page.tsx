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

const instagramPost = 'https://www.instagram.com/p/DXQOPpgjxp2/';
const instagramProfile = 'https://www.instagram.com/divyanshiii._09/';

export default function AboutDivyanshiPage() {
  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-10 text-white sm:px-8 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <section className="overflow-hidden rounded-[2rem] border border-amber-300/20 bg-gradient-to-br from-[#25130f] via-[#10131d] to-black p-6 shadow-2xl sm:p-10">
          <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,1fr)_minmax(260px,340px)]">
            <div className="text-center sm:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">Gorakhpur’s Got Latent</p>
              <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Divyanshi</h1>
              <p className="mt-3 inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-sm font-semibold text-amber-200">Team Member</p>
              <div className="mt-8 border-t border-white/10 pt-6">
                <h2 className="text-lg font-bold text-amber-300">About</h2>
                <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
                  Divyanshi is a hardworking and passionate content creator who brings creativity,
                  dedication and a fresh perspective to the GGL team. She believes in expressing
                  ideas through meaningful and engaging content.
                </p>
              </div>
              <a href={instagramProfile} target="_blank" rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 rounded-xl border border-pink-400/30 bg-pink-500/10 px-5 py-3 text-sm font-bold text-pink-200 transition hover:bg-pink-500/20">
                Instagram · @divyanshiii._09 ↗
              </a>
            </div>
            <div className="mx-auto w-full max-w-[340px]">
              <div className="aspect-square overflow-hidden rounded-2xl border-2 border-amber-300/60 bg-white/5 shadow-xl">
                <img src="https://www.instagram.com/p/DXQOPpgjxp2/media/?size=l"
                  alt="Divyanshi by the riverside" className="h-full w-full object-cover" />
              </div>
              <p className="mt-3 text-center text-xs text-slate-500">GGL Team Profile</p>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300">Gallery</p>
              <h2 className="mt-2 text-2xl font-black sm:text-3xl">Instagram Posts</h2>
              <p className="mt-2 text-sm text-slate-400">A featured post from Divyanshi’s profile.</p>
            </div>
            <a href={instagramProfile} target="_blank" rel="noopener noreferrer"
              className="shrink-0 text-sm font-semibold text-pink-300 underline underline-offset-4">View all posts ↗</a>
          </div>
          <div className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
            <article className="w-[min(82vw,520px)] shrink-0 snap-center overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:p-5">
              <div className="overflow-hidden rounded-xl bg-black">
                <img src="https://www.instagram.com/p/DXQOPpgjxp2/media/?size=l"
                  alt="Divyanshi’s riverside Instagram post" className="aspect-square w-full object-cover" />
              </div>
              <p className="mt-4 text-center text-xs text-slate-400">Featured post · @divyanshiii._09</p>
            </article>
            <a href={instagramProfile} target="_blank" rel="noopener noreferrer"
              className="flex min-h-[260px] w-[min(72vw,360px)] shrink-0 snap-center flex-col items-center justify-center rounded-2xl border border-pink-400/20 bg-pink-500/[0.07] p-8 text-center">
              <span className="text-3xl text-pink-300">◎</span>
              <span className="mt-4 text-lg font-bold text-white">Explore more posts</span>
              <span className="mt-2 text-sm text-slate-400">Open @divyanshiii._09 on Instagram</span>
              <span className="mt-5 text-sm font-semibold text-pink-300">View Instagram ↗</span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
