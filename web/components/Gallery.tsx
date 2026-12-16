'use client';
import { useState, type ReactNode } from 'react';
import { media } from '@/lib/format';
import type { Img } from '@/lib/types';

export default function Gallery({ images, children }: { images: Img[]; children?: ReactNode }) {
  const [i, setI] = useState(0);
  const img = images[i];
  const set = (id: string) => [320, 640, 960, 1440].map((w) => `${media(id, w)} ${w}w`).join(', ');
  return (
    <div className={images.length > 1 ? 'ga' : undefined}>
      {images.length > 1 && <div className="tn" role="group" aria-label="Photos">{images.map((x, n) => <button key={x.id} aria-pressed={n === i} aria-label={`Photo ${n + 1}`} onClick={() => setI(n)}><img src={media(x.id, 160)} alt="" width={78} height={78} /></button>)}</div>}
      <div className="fr"><span><img key={img.id} src={media(img.id, 640)} srcSet={set(img.id)} sizes="(max-width:820px) 92vw, 494px" alt={img.alt} width={640} height={640} fetchPriority="high" style={{ objectPosition: img.pos }} /></span>{children}</div>
    </div>
  );
}
