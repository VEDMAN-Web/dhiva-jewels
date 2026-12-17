'use client';
import { useRef, useState, type ReactNode } from 'react';
import { media } from '@/lib/format';
import type { Img } from '@/lib/types';

const Ic = ({ d }: { d: string }) => <svg className="ic" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const down = 'm7 10 5 5 5-5';

export default function Gallery({ images, children }: { images: Img[]; children?: ReactNode }) {
  const [i, setI] = useState(0);
  const [turned, setTurned] = useState(false);
  const [big, setBig] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const img = images[i];
  const many = images.length > 1;
  const set = (id: string) => [320, 640, 960, 1440].map((w) => `${media(id, w)} ${w}w`).join(', ');
  const go = (n: number) => { setTurned(true); setI((n + images.length) % images.length); };
  return (
    <div className={many ? 'ga' : undefined}>
      {many && <div className="tn" role="group" aria-label="Photos">{images.map((x, n) => <button key={x.id} aria-pressed={n === i} aria-label={`Photo ${n + 1}`} onClick={() => go(n)}><img src={media(x.id, 160)} alt="" width={78} height={78} /></button>)}</div>}
      <div className="fr"><span><img key={img.id} className={turned ? 'next' : undefined} src={media(img.id, 640)} srcSet={set(img.id)} sizes="(max-width:820px) 92vw, 494px" alt={img.alt} width={640} height={640} fetchPriority="high" style={{ objectPosition: img.pos }} /></span>
        <button className="zo" aria-label="See this photo bigger" onClick={() => { setBig(true); box.current?.showModal(); }} />{children}</div>
      <dialog ref={box} className="zoom" aria-label="Photo" onClose={() => setBig(false)} onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }} onKeyDown={(e) => { if (many && e.key === 'ArrowRight') go(i + 1); if (many && e.key === 'ArrowLeft') go(i - 1); }}>
        {big && <><img key={img.id} src={media(img.id, 1440)} alt={img.alt} /><button className="x1" aria-label="Close" onClick={() => box.current?.close()}><Ic d="m6 6 12 12M18 6 6 18" /></button>
          {many && <><button className="x2" aria-label="Photo before" onClick={() => go(i - 1)}><Ic d={down} /></button><button className="x3" aria-label="Next photo" onClick={() => go(i + 1)}><Ic d={down} /></button></>}</>}
      </dialog>
    </div>
  );
}
