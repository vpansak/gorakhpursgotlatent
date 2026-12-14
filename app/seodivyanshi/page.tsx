import type { Metadata } from 'next';
import Gallery from '../aboutdivyanshi/Gallery';

const url = 'https://www.gkpgotlatent.in/seodivyanshi';
const instagram = 'https://www.instagram.com/divyanshiii._09/';
const photo = 'https://drive.google.com/thumbnail?id=1LDfJaEpwnELXSLxCSs3rnIUX899h0Ko7&sz=w1200';
const description = 'Meet Divyanshi Tripathi, a content creator from Gorakhpur and Team Member at Gorakhpur’s Got Latent (GGL). Find her Instagram @divyanshiii._09.';
export const metadata: Metadata = {
  title: 'Divyanshi Tripathi — Gorakhpur Content Creator & GGL Team Member',
  description,
  alternates: { canonical: url },
  robots: { index: true, follow: true },
  openGraph: { title: 'Divyanshi Tripathi | Gorakhpur • GGL', description, url, type: 'profile', images: [{ url: photo, alt: 'Divyanshi Tripathi from Gorakhpur' }] },
  twitter: { card: 'summary_large_image', title: 'Divyanshi Tripathi | GGL Team Member', description, images: [photo] },
};
const person = {
  '@type': 'Person', '@id': url + '#person', name: 'Divyanshi Tripathi',
  alternateName: 'दिव्यांशी त्रिपाठी', description, url, image: photo,
  homeLocation: { '@type': 'City', name: 'Gorakhpur' },
  jobTitle: 'Team Member',
  memberOf: { '@type': 'Organization', name: 'Gorakhpur’s Got Latent (GGL)', url: 'https://www.gkpgotlatent.in' },
  sameAs: [instagram],
};
export default function DivyanshiProfile() {
  return <div className="min-h-screen bg-[#05070d] px-4 py-12 text-white sm:px-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'ProfilePage', url, name: 'Divyanshi Tripathi — GGL Team Member from Gorakhpur', mainEntity: person }).replace(/</g, '\\u003c') }} />
    <div className="mx-auto max-w-4xl">
      <article className="rounded-[2rem] border border-amber-300/20 bg-gradient-to-br from-[#25130f] via-[#10131d] to-black p-6 sm:p-10">
        <img src={photo} alt="Divyanshi Tripathi, content creator from Gorakhpur and GGL team member" width={680} height={680} fetchPriority="high" className="mx-auto aspect-square w-full max-w-[340px] rounded-2xl border-2 border-amber-300/50 object-cover object-top" />
        <header className="mt-7 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Divyanshi Tripathi</h1>
          <p className="mt-3 text-amber-300">Team Member · Gorakhpur’s Got Latent (GGL)</p>
          <p className="mt-2 text-slate-400">Content creator from Gorakhpur</p>
        </header>
        <section className="mt-8 border-t border-white/10 pt-6">
          <h2 className="text-xl font-bold text-amber-300">Meet Divyanshi</h2>
          <p className="mt-3 leading-7 text-slate-300">Divyanshi Tripathi is a passionate content creator from Gorakhpur and a member of the Gorakhpur’s Got Latent team. Her interests include creative expression, exploring fresh ideas and sharing her perspective through content.</p>
          <p className="mt-4 leading-7 text-slate-300">At GGL, we value the hardworking spirit and enthusiasm she brings to the team. We’re happy to have Divyanshi as part of our journey celebrating talent, creativity and entertainment.</p>
          <p lang="hi" className="mt-4 leading-7 text-slate-300">दिव्यांशी त्रिपाठी गोरखपुर की कंटेंट क्रिएटर और Gorakhpur’s Got Latent (GGL) की टीम मेंबर हैं। उनका Instagram हैंडल @divyanshiii._09 है।</p>
        </section>
        <section className="mt-8">
          <h2 className="text-xl font-bold text-amber-300">Divyanshi Tripathi on Instagram</h2>
          <p className="mt-3 leading-7 text-slate-300">Explore Divyanshi’s public posts, reels and creative moments on her Instagram profile.</p>
          <a href={instagram} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-xl border border-pink-400/30 bg-pink-500/10 px-5 py-3 font-semibold text-pink-200 transition hover:bg-pink-500/20">@divyanshiii._09 ↗</a>
        </section>
      </article>
      <Gallery posts={[]} />
    </div>
  </div>;
}
