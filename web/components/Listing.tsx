import Link from 'next/link';
import { getCollections, getSettings } from '@/lib/api';
import type { Product } from '@/lib/types';
import Grid from './Grid';
import { Card, Icon } from './ui';

export default async function Listing({ products, current }: { products: Product[]; current?: string }) {
  const [collections, { offer }] = await Promise.all([getCollections(), getSettings()]);
  return (
    <>
      <section className="w">
        <nav className="ch" aria-label="Type" style={{ paddingTop: 28, paddingBottom: 22 }}>
          <Link href="/jewellery" aria-current={current ? undefined : 'page'}>All</Link>
          {collections.map((c) => <Link key={c.slug} href={`/jewellery/${c.slug}`} aria-current={current === c.slug ? 'page' : undefined}>{c.name}</Link>)}
        </nav>
        {products.length ? <Grid prices={products.map((p) => p.price)} cards={products.map((p, i) => <Card key={p.slug} p={p} eager={i < 2} />)} /> : <div className="em"><h2>New pieces are on the way</h2><p>This shelf is empty today. Have a look at everything else.</p><Link className="bk" href="/jewellery">See all jewellery</Link></div>}
      </section>
      {offer.on && <section className="w cv" style={{ paddingTop: 64, paddingBottom: 12 }}><div className="off rv" style={{ margin: 0, justifyContent: 'center', flexWrap: 'wrap' }}><Icon name="box" /><span>Choosing is hard. <b style={{ fontWeight: 600 }}>Take {offer.label.toLowerCase()}</b> and skip the debate.</span><Link className="bk" href="/offers/3-for-999">Fill a box</Link></div></section>}
    </>
  );
}
