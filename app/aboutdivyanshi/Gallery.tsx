'use client';
import { useRef } from 'react';

export type ProfilePost = { id: string; thumbnailUrl?: string; caption: string };
export default function Gallery({ posts }: { posts: ProfilePost[] }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (direction: number) => track.current?.scrollBy({ left: direction * track.current.clientWidth * .85, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return <section className="mt-10" aria-label="Instagram posts">
    <div className="flex items-center justify-between gap-4">
      <div><p className="text-xs uppercase tracking-[.25em] text-amber-300">Creative moments</p><h2 className="mt-2 text-2xl font-bold">Instagram Posts</h2></div>
      {posts.length > 1 && <div className="flex gap-2"><button type="button" aria-label="Previous posts" onClick={() => move(-1)} className="rounded-full border border-amber-300/30 px-4 py-3 hover:bg-white/10">←</button><button type="button" aria-label="Next posts" onClick={() => move(1)} className="rounded-full border border-amber-300/30 px-4 py-3 hover:bg-white/10">→</button></div>}
    </div>
    {posts.length ? <><p className="mt-2 text-sm text-slate-400">Swipe or use the arrows to explore.</p><div ref={track} tabIndex={0} aria-label="Swipeable photo gallery" className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
      {posts.map(post => <figure key={post.id} className="w-[82%] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:w-[46%] lg:w-[31%]">
        <img src={post.thumbnailUrl} alt={post.caption || 'Instagram post by Divyanshi Tripathi'} width={600} height={600} loading="lazy" decoding="async" className="aspect-square w-full object-cover" />
        {post.caption && <figcaption className="line-clamp-3 p-4 text-sm leading-6 text-slate-300">{post.caption}</figcaption>}
      </figure>)}
    </div></> : <div role="status" className="mt-5 rounded-2xl border border-white/10 bg-white/[.03] p-8 text-center text-slate-400">Instagram posts are currently unavailable. Please check back soon.</div>}
  </section>;
}
