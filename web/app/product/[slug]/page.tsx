import type { Metadata } from 'next';
import Link from 'next/link';
import { BigAdd, BuyNow } from '@/components/buttons';
import Gallery from '@/components/Gallery';
import { Cards, Crumbs, Heading, Icon, Json, Paragraphs, Price } from '@/components/ui';
import { getCollections, getProduct, getProducts, getSettings, movedOrMissing } from '@/lib/api';
import { rupees } from '@/lib/format';
import { autoProductMeta, crumbSchema, meta, productSchema } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };
export const dynamic = 'force-static';
export const generateStaticParams = () => [];

async function load({ params }: Props) {
  const { slug } = await params;
  const p = (await getProduct(slug)) ?? (await movedOrMissing(`/product/${slug}`));
  return { p, c: (await getCollections()).find((x) => x.slug === p.category) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { p, c } = await load(props);
  return meta({ path: `/product/${p.slug}`, ...autoProductMeta(p, c), share: p.share, seo: p.seo, settings: await getSettings() });
}

export default async function ProductPage(props: Props) {
  const { p, c } = await load(props);
  const s = await getSettings();
  const others = (await getProducts()).filter((x) => x.slug !== p.slug && x.stock > 0);
  const score = (x: (typeof others)[number]) => (x.tone === p.tone ? 2 : 0) + x.collections.filter((k) => p.collections.includes(k)).length * 2 + (x.category !== p.category ? 1 : 0);
  const goesWith = [...others].sort((a, b) => score(b) - score(a)).slice(0, 5);
  const trail = [{ name: 'Home', path: '/' }, ...(c ? [{ name: c.name, path: `/jewellery/${c.slug}` }] : []), { name: p.name, path: `/product/${p.slug}` }];
  const item = { slug: p.slug, name: p.name, image: p.images[0] };
  const tone = p.tone === 'mixed' ? 'Gold and silver colour' : p.tone === 'gold' ? 'Gold colour' : 'Silver colour';
  const facts = [['Colour', tone], ...(p.material ? [['Material', p.material]] : []), ...p.details.map((d) => [d.label, d.value]), ['Type', `Imitation ${c?.name.toLowerCase() ?? 'jewellery'}`], ['Product code', p.sku]];
  const { offer, delivery, returnsDays } = s;
  const shipping = [
    s.cod ? 'Pay in cash when the box reaches you.' : '', delivery.fee ? `Delivery costs ${rupees(delivery.fee)}${delivery.freeAbove ? ` and is free on orders of ${rupees(delivery.freeAbove)} or more` : ''}.` : 'Delivery is free.',
    delivery.maxDays ? `Your order reaches you in ${delivery.minDays} to ${delivery.maxDays} days.` : '', returnsDays ? `If it does not feel right, send it back within ${returnsDays} days in its original box.` : '',
  ].filter(Boolean).join(' ');
  return (
    <>
      <Crumbs trail={trail} />
      <section className="w pd">
        <Gallery images={p.images}>{offer.on && <Link className="mg" href="/offers/3-for-999"><span>{offer.count} for</span><b>{rupees(offer.price)}</b></Link>}</Gallery>
        <div className="pi">
          {p.hook && <p className="hq">{p.hook}</p>}
          <h1>{p.name}</h1>
          <p className="pr"><Price p={p} /></p>
          <Paragraphs text={p.description} />
          {offer.on && <Link className="off" href="/offers/3-for-999"><Icon name="box" /><span className="j" lang="en-GB">Add any {offer.count - 1} more pieces and pay {rupees(offer.price)} for all {offer.count}. The offer applies by itself in your bag.</span></Link>}
          {p.stock > 0 ? <div className="ac"><BigAdd item={item} /><BuyNow item={item} /></div> : <p className="note">This piece is sold out right now. <Link href={`/jewellery/${p.category}`} style={{ textDecoration: 'underline' }}>See similar pieces</Link></p>}
          <div style={{ marginTop: 26 }}>
            <details open><summary><h2 style={{ font: 'inherit', margin: 0 }}>Details</h2><Icon name="down" /></summary><table className="spec"><tbody>{facts.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table></details>
            <details><summary><h2 style={{ font: 'inherit', margin: 0 }}>Keep it shining</h2><Icon name="down" /></summary><p className="j" lang="en-GB">Put it on last, after perfume and cream have dried. Take it off before a bath or the gym, wipe it with a soft cloth and keep it in its box. <Link href="/jewellery-care" style={{ textDecoration: 'underline' }}>Read the care guide</Link></p></details>
            <details><summary><h2 style={{ font: 'inherit', margin: 0 }}>Delivery and returns</h2><Icon name="down" /></summary><p className="j" lang="en-GB">{shipping} <Link href="/shipping-and-returns" style={{ textDecoration: 'underline' }}>Full details</Link></p></details>
          </div>
        </div>
      </section>
      {goesWith.length > 0 && <section className="w sec cv" style={{ paddingBottom: 76 }}><Heading title="Iske saath pehno" text={offer.on ? `Good company for this piece. ${offer.count - 1} of these and your box is full.` : 'Good company for this piece.'} /><Cards items={goesWith} /></section>}
      <Json data={crumbSchema(trail)} /><Json data={productSchema(p, s, c?.name ?? 'Jewellery')} />
    </>
  );
}
