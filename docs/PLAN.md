# Dhiva build plan

## What we are building
| Part | Folder / repo | Tech | Lives on |
|---|---|---|---|
| Store (customers see this) | `dhiva-jewels/web` | Next.js, TypeScript | DigitalOcean droplet |
| API and database | `dhiva-jewels/api` | Node.js, Express, MongoDB | DigitalOcean droplet |
| Admin panel | `dhiva-jewels-admin` | Next.js, TypeScript | DigitalOcean droplet |
| Photos | made into small sizes by the API | sharp, WebP | Droplet, cached by Cloudflare |

Admin saves -> API stores it -> API tells the store which pages changed -> only those pages are rebuilt.
Customers always get a ready-made page, never one that waits for the database. This is how the site is fully controlled from admin **and** fast.

## Assumptions (change any of them by saying so)
1. Guest checkout. Orders are tracked with order number + phone, so no password and no OTP service is needed to launch.
2. Cash on delivery works from day one. Online payment is added when Razorpay keys exist.
3. One offer engine: any N pieces for a fixed price (default 3 for 999). N, price and on/off are set in admin.
4. Saved hearts and the bag live in the shopper's browser. Prices are always recalculated on the server.
5. No reviews are shown until real ones exist. We never invent them.

## Sections
Every page is a list of sections stored in the database. Admin can add, hide, edit, delete and move them up or down.
Adding a section type = one entry in `api/src/sections.js` and one component in `web/components/sections`.

## Steps and how each is checked
1. API + seed data -> automated tests: login, roles, reorder, price maths, orders, stock
2. Store reads everything from the API -> change a title in admin data, page changes without a deploy
3. Admin panel -> create a product, move a section, see both on the store
4. SEO -> every page type has title, description, canonical, structured data, sitemap entry; tested by script
5. Speed -> Lighthouse mobile on home, collection, product: see budget below
6. Deploy: store, admin, API and database on one droplet in Bangalore next to the existing sites (nginx, HTTPS), Cloudflare in front once we have a domain. See `deploy/README.md`

## Speed budget (mobile)
| Check | Limit |
|---|---|
| Main picture visible (LCP) | 2.5 s |
| Layout jumping (CLS) | 0.1 |
| Our own JavaScript on home | 60 KB compressed, on top of the framework |
| Home page pictures at first view | 250 KB |

How we keep the animations and stay light:
- No animation libraries. Everything is CSS using only move, scale and fade, which phones do cheaply.
- Only the first hero photo loads at the start. The others load after the page is usable.
- Animations look exactly like the approved design. Only the way they are drawn is cheaper: patterns and shimmer move as ready-made layers instead of being repainted.
- Sections off screen are not drawn and their animations pause.
- Real blur is kept where something passes behind the glass (menu, bottom bar, bubble, messages). Over a plain soft background it changes nothing you can see, so it is left out there.
- Photos are cut to the size the screen needs and sent as WebP.
- Pages are made on the server. Only the slider, bag, filters and box builder send JavaScript.

## Hosting limits to respect
- DigitalOcean total must stay under 48 USD a month, existing droplets included.
- Cloudflare needs a domain we own. Until then the site runs on a free test link made from the droplet's own number.
- The test link stays hidden from Google until the real domain is connected, so it never competes with it. The switch is in admin, Settings.
