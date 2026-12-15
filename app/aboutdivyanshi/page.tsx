import type { Metadata } from 'next';
import Gallery, { type ProfilePost } from './Gallery';
import { fetchInstagramAccount } from './instagram';
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Divyanshi Tripathi | GGL Team Member',
  description: 'Meet Divyanshi Tripathi from Gorakhpur, a member of the GGL team.',
  alternates: { canonical: 'https://www.gkpgotlatent.in/aboutdivyanshi' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

const profilePhoto = '/divyanshi/divyanshi-tripathi-riverside-portrait.jpg';
const instagramProfile = 'https://www.instagram.com/divyanshiii._09/';

export default async function AboutDivyanshiPage() {
  let posts: ProfilePost[] = [];
  try {
    const token = process.env.DIVYANSHI_INSTAGRAM_ACCESS_TOKEN;
    const userId = process.env.DIVYANSHI_INSTAGRAM_USER_ID;
    const version = process.env.DIVYANSHI_INSTAGRAM_API_VERSION;
    if (token && userId && version) {
      const feed = await fetchInstagramAccount({ token, userId, version });
      posts = feed.posts.filter(post => !!post.thumbnailUrl);
    }
  } catch { /* Keep the profile available during connection failures. */ }
  return (
    <main className="min-h-screen bg-[#05070d] px-4 py-10 text-white sm:px-8 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <section className="overflow-hidden rounded-[2rem] border border-amber-300/20 bg-gradient-to-br from-[#25130f] via-[#10131d] to-black p-6 shadow-2xl sm:p-10">
          <div className="mx-auto max-w-[340px]">
            <div className="aspect-square overflow-hidden rounded-2xl border-2 border-amber-300/60 bg-white/5 shadow-xl">
              <img src={profilePhoto} alt="Divyanshi Tripathi sitting in a boat beside the river" width={1080} height={1080} fetchPriority="high" className="h-full w-full object-cover object-top" />
            </div>
          </div>
          <div className="mx-auto mt-7 max-w-2xl text-center">
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Divyanshi Tripathi</h1>
            <p className="mt-3 inline-flex rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-sm font-semibold text-amber-200">Team Member</p>
            <p className="mt-4 text-sm tracking-wide text-amber-100/70">Gorakhpur’s Got Latent (GGL)</p>
            <div className="mt-8 border-t border-white/10 pt-6 text-left">
              <h2 className="text-lg font-bold text-amber-300">About Divyanshi</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300 sm:text-base">
                Meet Divyanshi Tripathi, a passionate content creator from Gorakhpur and a valued member of the Gorakhpur’s Got Latent (GGL) team. With a hardworking spirit and a love for creative expression, she enjoys exploring fresh ideas and bringing her own perspective to the content she creates.
              </p>
              <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
                At GGL, we celebrate the individuality and enthusiasm each team member brings. We’re happy to have Divyanshi as part of our journey as we continue to celebrate talent, creativity and entertainment.
              </p>
            </div>
            <a href={instagramProfile} target="_blank" rel="noopener noreferrer"
              className="mt-7 inline-flex items-center gap-2 rounded-xl border border-pink-400/30 bg-pink-500/10 px-5 py-3 text-sm font-bold text-pink-200 transition hover:bg-pink-500/20">
              Instagram · @divyanshiii._09 ↗
            </a>
          </div>
        </section>

        <Gallery posts={posts} />
      </div>
    </main>
  );
}
