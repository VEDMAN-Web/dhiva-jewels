import Motion from '@/components/Motion';
import Smooth from '@/components/Smooth';
import Visit from '@/components/Visit';
import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import Link from 'next/link';
import type { ReactNode } from 'react';
import '../styles/design.css';
import '../styles/light.css';
import '../styles/motion.css';
import { BagLink, BagMessage, Menu, Nav, TabBar } from '@/components/Shell';
import { Icon, Json } from '@/components/ui';
import { getCollections, getSettings } from '@/lib/api';
import { siteUrl, storeSchema } from '@/lib/seo';

const serif = localFont({ src: '../styles/fonts/cormorant.woff2', weight: '600 700', variable: '--font-serif', display: 'swap', fallback: ['Georgia', 'serif'], adjustFontFallback: 'Times New Roman' });
const sans = localFont({ src: '../styles/fonts/montserrat.woff2', weight: '400 600', variable: '--font-sans', display: 'swap', fallback: ['Arial', 'sans-serif'] });

export const metadata: Metadata = { metadataBase: new URL(siteUrl), applicationName: 'Dhiva', appleWebApp: { title: 'Dhiva' } };
export const viewport: Viewport = { themeColor: '#2C040D', width: 'device-width', initialScale: 1 };

export default async function Layout({ children }: { children: ReactNode }) {
  const [s, collections] = await Promise.all([getSettings(), getCollections()]);
  const menu = [
    ...collections.slice(0, 6).map((c) => ({ label: c.name, href: `/jewellery/${c.slug}`, image: c.image?.id, note: `${c.count} pieces` })),
    ...(s.offer.on ? [{ label: s.offer.label, href: '/offers/3-for-999', note: 'Fill a box' }] : []),
  ];
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable}`} data-motion={s.motion ? undefined : 'off'}>
      <body>
        <div className="k" style={{ position: 'relative' }}>
          <a className="skip" href="#main">Skip to the page</a>
          <header className="hd"><div className="hr">
            <div><Menu items={menu} more={[{ label: 'All jewellery', href: '/jewellery' }, { label: 'Saved pieces', href: '/saved' }, { label: 'Track order', href: '/track' }, { label: 'Our story', href: '/our-story' }, { label: 'Help', href: '/help' }, { label: 'Blog', href: '/blog' }]} /><Nav links={s.nav} /></div>
            <Link className="lo foil" href="/" aria-label={`${s.storeName} home`}>dhiva</Link>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginRight: -11 }}>
              <Link className="ib" href="/search" aria-label="Search"><Icon name="search" /></Link>
              <Link className="ib d" href="/saved" aria-label="Saved pieces"><Icon name="heart" /></Link>
              <Link className="ib d" href="/track" aria-label="Track your order"><Icon name="truck" /></Link>
              <BagLink />
            </div>
          </div></header>
          <main id="main">{children}</main>
          <Smooth />
          <Motion />
          <Visit />
          <footer className="ft"><div className="w fg">
            <div><Link className="lo foil" href="/" style={{ display: 'inline-block' }}>dhiva</Link><p className="j" lang="en-GB" style={{ marginTop: 8, maxWidth: 340 }}>{s.footerText}</p></div>
            {s.footer.map((f) => <div key={f.title}><h2>{f.title}</h2><ul>{f.links.map((l) => <li key={l.href + l.label}><Link href={l.href} prefetch={false}>{l.label}</Link></li>)}{f.title === s.footer.at(-1)?.title && s.instagram && <li><a href={s.instagram} rel="me noopener">Instagram</a></li>}{f.title === s.footer.at(-1)?.title && s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp}`} rel="noopener">WhatsApp</a></li>}</ul></div>)}
          </div><div className="w fb"><span>© {new Date().getFullYear()} {s.storeName}. All Rights Reserved.</span><span><Link href="/privacy-policy" prefetch={false}>Privacy policy</Link><Link href="/terms-and-conditions" prefetch={false}>Terms and conditions</Link></span></div></footer>
          <TabBar />
          <BagMessage offer={s.offer} />
        </div>
        <Json data={storeSchema(s)} />
      </body>
    </html>
  );
}
