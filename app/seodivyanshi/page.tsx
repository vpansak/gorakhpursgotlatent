import type { Metadata } from 'next';
import { photos } from './photos';

const url = 'https://www.gkpgotlatent.in/seodivyanshi';
const instagram = 'https://www.instagram.com/divyanshiii._09/';
const photo = 'https://www.gkpgotlatent.in' + photos[0].src;
const description = 'Discover Divyanshi Tripathi from Gorakhpur, a Gorakhpur’s Got Latent (GGL) team member. Find Divyanshi Gorakhpur Instagram profile @divyanshiii._09, photos, public posts and updates.';
export const metadata: Metadata = {
  title: 'Divyanshi Gorakhpur | GGL Team Member & Instagram @divyanshiii._09',
  keywords: [
    'Divyanshi Gorakhpur', 'Divyanshi Gorakhpur’s Got Latent', 'Divyanshi Gorakhpur Got Latent',
    'Divyanshi GGL team', 'Divyanshi GGL team member', 'Divyanshi Gorakhpur Instagram',
    'Divyanshi Instagram', 'Divyanshi Tripathi', 'Divyanshi Tripathi Gorakhpur',
    'divyanshiii._09', '@divyanshiii._09', 'Divyanshi Instagram ID', 'Divyanshi photos',
    'Divyanshi pictures', 'Divyanshi public Instagram posts', 'Divyanshi reels',
    'Divyanshi GGL', 'Gorakhpur GGL team member', 'दिव्यांशी गोरखपुर',
    'दिव्यांशी गोरखपुर गॉट लेटेंट', 'दिव्यांशी GGL टीम', 'दिव्यांशी इंस्टाग्राम'
  ],
  description,
  alternates: { canonical: url },
  robots: { index: true, follow: true },
  openGraph: { title: 'Divyanshi Tripathi | Gorakhpur • GGL', description, url, type: 'profile', images: [{ url: photo, alt: 'Divyanshi Tripathi from Gorakhpur' }] },
  twitter: { card: 'summary_large_image', title: 'Divyanshi Tripathi | GGL Team Member', description, images: [photo] },
};
const person = {
  '@type': 'Person', '@id': url + '#person', name: 'Divyanshi Tripathi',
  alternateName: 'दिव्यांशी त्रिपाठी', description, url, image: photos.map(image => 'https://www.gkpgotlatent.in' + image.src),
  homeLocation: { '@type': 'City', name: 'Gorakhpur' },
  jobTitle: 'Team Member',
  memberOf: { '@type': 'Organization', name: 'Gorakhpur’s Got Latent (GGL)', url: 'https://www.gkpgotlatent.in' },
  sameAs: [instagram],
};
const questions = [
  { q: 'Who is Divyanshi Tripathi?', a: 'Divyanshi Tripathi is a content creator from Gorakhpur and a Team Member at Gorakhpur’s Got Latent (GGL). She enjoys creative expression and exploring fresh ideas.' },
  { q: 'Where is Divyanshi Tripathi from?', a: 'Divyanshi Tripathi is from Gorakhpur, Uttar Pradesh.' },
  { q: 'Who is Divyanshi from Gorakhpur’s Got Latent?', a: 'Divyanshi Tripathi is listed on this profile as a team member of Gorakhpur’s Got Latent (GGL), a talent and entertainment platform in Gorakhpur.' },
  { q: 'Is Divyanshi part of the GGL team in Gorakhpur?', a: 'Yes. Divyanshi is a team member of Gorakhpur’s Got Latent (GGL).' },
  { q: 'What is Divyanshi’s role at GGL?', a: 'Divyanshi is a Team Member of Gorakhpur’s Got Latent. GGL is a platform that celebrates talent, creativity and entertainment.' },
  { q: 'How can I find Divyanshi Gorakhpur Instagram?', a: 'Search for @divyanshiii._09 to find Divyanshi’s Instagram profile and available public updates.', link: true },
  { q: 'What is Divyanshi Tripathi’s Instagram ID?', a: 'Her Instagram handle is @divyanshiii._09. Use the profile link below to find her posts and reels.', link: true },
  { q: 'Where can I see Divyanshi’s latest posts and reels?', a: 'Visit @divyanshiii._09 on Instagram to explore her available public posts, reels and latest updates.', link: true },
  { q: 'दिव्यांशी त्रिपाठी कौन हैं और GGL से कैसे जुड़ी हैं?', a: 'दिव्यांशी त्रिपाठी गोरखपुर की कंटेंट क्रिएटर हैं और Gorakhpur’s Got Latent (GGL) की टीम मेंबर हैं। उनका Instagram हैंडल @divyanshiii._09 है।', hindi: true },
];
export default function DivyanshiQuestions() {
  const schema = { '@context': 'https://schema.org', '@graph': [
    person,
    { '@type': 'ImageGallery', '@id': url + '#photos', url: url + '#photos', name: 'Divyanshi Tripathi Photo Gallery',
      about: { '@id': url + '#person' },
      image: photos.map(image => ({ '@type': 'ImageObject', contentUrl: 'https://www.gkpgotlatent.in' + image.src,
        name: image.caption, caption: image.alt, width: image.width, height: image.height,
        about: { '@id': url + '#person' } })) },
    { '@type': 'FAQPage', '@id': url + '#faq', url, name: 'Divyanshi Tripathi — Questions & Answers', about: { '@id': url + '#person' },
      mainEntity: questions.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) }
  ] };
  return <div className="min-h-screen bg-[#08090d] px-5 py-12 text-white sm:px-8 sm:py-16">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <div className="mx-auto max-w-3xl">
      <header className="border-b border-amber-300/20 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[.25em] text-amber-300">GGL · Questions & Answers</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">About Divyanshi Tripathi</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-slate-400">Quick answers about Divyanshi from Gorakhpur, her place in the GGL team and where to find her on Instagram.</p>
      </header>
      <section aria-label="Divyanshi Gorakhpur profile search information" className="mt-8 rounded-2xl border border-amber-300/20 bg-white/[.03] p-6">
        <h2 className="text-xl font-semibold text-amber-100">Divyanshi Gorakhpur — GGL Team Profile</h2>
        <p className="mt-3 text-base leading-7 text-slate-300">
          This profile is about Divyanshi Tripathi Gorakhpur and her association with Divyanshi Gorakhpur's Got Latent, also known as Divyanshi GGL and Gorakhpur GGL. Divyanshi is a GGL Team Member of Gorakhpur’s Got Latent. People looking for Divyanshi Gorakhpur Instagram, Divyanshi Instagram ID, Divyanshi photos and pictures, or Divyanshi Instagram reels can find her public profile using the Instagram ID @divyanshiii._09.
        </p>
        <p lang="hi" className="mt-3 text-base leading-7 text-slate-300">
          दिव्यांशी गोरखपुर और दिव्यांशी गोरखपुर गॉट लेटेंट (GGL) की टीम मेंबर हैं। दिव्यांशी त्रिपाठी गोरखपुर से जुड़ी जानकारी और उनका Instagram ID @divyanshiii._09 इस प्रोफाइल पर दिया गया है।
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Related searches: Divyanshi Gorakhpur · Divyanshi Gorakhpur's Got Latent · Divyanshi GGL Team · Divyanshi GGL Team Member · Divyanshi Gorakhpur Instagram · Divyanshi Tripathi Gorakhpur · Divyanshi GGL · Gorakhpur GGL Team Member · Divyanshi Instagram ID · Divyanshi Photos & Pictures · Divyanshi Instagram Reels · दिव्यांशी गोरखपुर · दिव्यांशी गोरखपुर गॉट लेटेंट
        </p>
      </section>
      <section id="photos" aria-labelledby="photos-heading" className="mt-10">
        <h2 id="photos-heading" className="text-2xl font-semibold text-amber-100">Divyanshi Tripathi Photos</h2>
        <p className="mt-3 text-base leading-7 text-slate-300">Explore six portraits of Divyanshi Tripathi, a Gorakhpur’s Got Latent team member.</p>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {photos.map(image => <figure key={image.src} className="overflow-hidden rounded-2xl border border-amber-300/20 bg-white/[.03]">
            <a href={image.src} aria-label={'View full photo: ' + image.alt} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300">
              <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" className="h-auto w-full" />
            </a>
            <figcaption className="px-4 py-3 text-sm text-slate-300">{image.caption}</figcaption>
          </figure>)}
        </div>
      </section>
      <div className="mt-2">
        {questions.map((item, index) => <section key={item.q} lang={item.hindi ? 'hi' : 'en'} className="border-b border-white/10 py-7">
          <div className="flex gap-4">
            <span aria-hidden="true" className="pt-1 text-sm font-semibold text-amber-300/60">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h2 className="text-xl font-semibold leading-7 text-amber-100">{item.q}</h2>
              <p className="mt-3 text-base leading-7 text-slate-300">{item.a}</p>
              {item.link && <a href={instagram} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-medium text-pink-300 underline underline-offset-4 hover:text-pink-200">View @divyanshiii._09 on Instagram ↗</a>}
            </div>
          </div>
        </section>)}
      </div>
    </div>
  </div>;
}
