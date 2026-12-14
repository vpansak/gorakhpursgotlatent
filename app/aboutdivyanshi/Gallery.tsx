'use client';
import { useEffect, useRef, useState } from 'react';

export type ProfilePost = { id: string; thumbnailUrl?: string; caption: string };
export default function Gallery({ posts }: { posts: ProfilePost[] }) {
  const ids = ['DVi-2NNjwPN','DU6AiX4j0ZQ','DeT9PyZvNiy','Dg7cA39ygRE','Dg2hhOASRZ6','Dg1YcQfEqPa','Dgzv7AzEqTX','Dgzo_JfPRFL','DgumSz_vaEr','DgpqtKFEgnL','DgpoCW9vK7a','DgXlkpfPUfv'];
  const track = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const hovering = useRef(false);
  const touching = useRef(false);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) setPlaying(false);
    const timer = window.setInterval(() => {
      const el = track.current;
      if (!el || !playing || reduced.matches || hovering.current || touching.current || document.hidden || el.contains(document.activeElement)) return;
      const box = el.getBoundingClientRect();
      if (box.bottom <= 0 || box.top >= window.innerHeight) return;
      const step = (el.firstElementChild as HTMLElement | null)?.getBoundingClientRect().width || el.clientWidth;
      const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 5;
      el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step + 16, behavior: 'smooth' });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [playing]);
  const move = (direction: number) => track.current?.scrollBy({ left: direction * track.current.clientWidth * .85, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return <section className="mt-10" aria-label="Instagram posts">
    <div className="flex items-center justify-between gap-4">
      <div><p className="text-xs uppercase tracking-[.25em] text-amber-300">Creative moments</p><h2 className="mt-2 text-2xl font-bold">Instagram Posts</h2></div>
      {ids.length > 1 && <div className="flex gap-2"><button type="button" aria-label={playing ? "Pause slideshow" : "Play slideshow"} aria-pressed={!playing} onClick={() => setPlaying(value => !value)} className="rounded-full border border-amber-300/30 px-3 py-3 text-sm hover:bg-white/10">{playing ? "Pause" : "Play"}</button><button type="button" aria-label="Previous posts" onClick={() => move(-1)} className="rounded-full border border-amber-300/30 px-4 py-3 hover:bg-white/10">←</button><button type="button" aria-label="Next posts" onClick={() => move(1)} className="rounded-full border border-amber-300/30 px-4 py-3 hover:bg-white/10">→</button></div>}
    </div>
    <p className="mt-2 text-sm text-slate-400">12 available public posts · Swipe or use the arrows.</p>
    <div ref={track} onMouseEnter={() => { hovering.current = true; }} onMouseLeave={() => { hovering.current = false; }} onTouchStart={() => { touching.current = true; }} onTouchEnd={() => { touching.current = false; }} onTouchCancel={() => { touching.current = false; }} tabIndex={0} aria-label="Swipeable Instagram posts" className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
    {ids.map((id, index) => <article key={id} className="w-[min(88vw,400px)] shrink-0 snap-start overflow-hidden rounded-2xl border border-white/10 bg-white">
      <iframe src={'https://www.instagram.com/p/' + id + '/embed/'} title={'Divyanshi Instagram post ' + (index + 1)} loading="lazy" className="h-[540px] w-full border-0" allow="encrypted-media; fullscreen" />
    </article>)}
      <a href="https://www.instagram.com/divyanshiii._09/" target="_blank" rel="noopener noreferrer" aria-label="View all posts on Divyanshi’s Instagram" className="flex h-[540px] w-[min(88vw,400px)] shrink-0 snap-start flex-col items-center justify-center rounded-2xl border border-amber-300/30 bg-gradient-to-br from-red-950/40 to-black p-8 text-center transition hover:border-amber-300/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300">
        <span className="text-5xl font-bold text-amber-300">All</span>
        <span className="mt-4 text-base text-white">View all posts ↗</span>
        <span className="mt-2 text-sm text-slate-400">@divyanshiii._09</span>
      </a>
    </div>
  </section>;
}
