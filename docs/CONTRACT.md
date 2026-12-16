# API contract (store and admin both build against this)

Base URL: `API_URL` (local `http://localhost:4000`). JSON in and out. Errors: `{ "error": "Plain English message", "fields": { "price": "Must be more than 0" } }` with 400/401/403/404/409/429.
All documents have `id` (string), `createdAt`, `updatedAt`.

## Shapes
```ts
type Img = { id: string; alt: string; pos?: string }        // pos = CSS object-position, e.g. "50% 20%"
// file addresses: `${MEDIA_URL}/media/${id}-${w}.webp`, w = 160 | 320 | 640 | 960 | 1440 (never larger than original; API falls back to the biggest that exists)
type Seo = { title?: string; description?: string; image?: Img; noindex?: boolean }
type Status = 'draft' | 'live'
type Product = { id; slug; name; sku; hook; description; price: number; mrp?: number; category: string /* collection slug of kind 'category' */;
  collections: string[] /* other collection slugs */; tone: 'gold'|'silver'|'mixed'; images: Img[]; stock: number; status: Status; isNew: boolean;
  details: { label: string; value: string }[]; material?: string; order: number; seo: Seo }
type Collection = { id; slug; name; h1; hook; intro; body /* markdown */; kind: 'category'|'collection'; image?: Img; status; order; seo;
  rule?: { maxPrice?: number; tone?: string } /* auto-fills with matching products besides hand-picked ones */ }
type Post = { id; slug; title; hook; topic: 'Styling'|'Care'|'Gifting'; image?: Img; blocks: { heading: string; text: string }[]; tip: string; products: string[] /* slugs */; collection?: string; status; publishedAt; seo }
type Section = { id: string; type: string; live: boolean; props: Record<string, any> }
type Page = { id; key: string; path: string; name: string; system: boolean /* cannot be deleted */; sections: Section[]; status; seo }
type Settings = { storeName; tagline; whatsapp; instagram; email; address; ribbon: string[]; nav: {label;href}[]; footer: { title; links: {label;href}[] }[]; footerText;
  offer: { on: boolean; count: number; price: number; label: string }; delivery: { fee: number; freeAbove: number /* 0 = never */; minDays: number; maxDays: number /* 0 = not shown */ }; returnsDays: number; cod: boolean; giftBox: boolean; motion: boolean; indexable: boolean; seo: Seo }
type Order = { id; number: string /* DH-1042 */; status: 'placed'|'packed'|'shipped'|'delivered'|'cancelled'|'returned'; items: {slug;name;price;qty;image?:Img}[];
  customer: { name; phone; house; landmark; pincode; city; state }; note; payment: { method: 'cod'|'online'; paid: boolean }; subtotal; discount; delivery; total; tracking?: { courier; url }; history: { status; at; by }[]; adminNote }
type Media = { id; alt; width; height; bytes; widths: number[]; name; createdAt }
type Redirect = { id; from: string; to: string }
type Subscriber = { id; phone; source; active: boolean }
type Message = { id; orderNumber; text; phone; status: 'new'|'done' }
type Admin = { id; name; email; role: 'owner'|'editor'; active: boolean }
```

## Public
| Call | Returns |
|---|---|
| `GET /settings` | Settings |
| `GET /pages/:key` | Page with live sections only (404 if draft) |
| `GET /pages` | `[{key,path,updatedAt,seo}]` live only |
| `GET /products?collection=&ids=a,b&q=&limit=` | `Product[]` live only, in order |
| `GET /products/:slug` | Product |
| `GET /collections`, `GET /collections/:slug` | live only; list includes `count` |
| `GET /posts?limit=`, `GET /posts/:slug` | live only |
| `GET /redirects` | Redirect[] |
| `POST /quote` `{items:[{slug,qty}]}` | `{ items:[{slug,name,price,qty,image,stock}], count, subtotal, discount, delivery, total, toNext }` (toNext = pieces until the next offer box) |
| `POST /orders` `{items, customer, note, method}` | `{ number, total }` |
| `POST /orders/track` `{number, phone}` | Order without adminNote |
| `POST /subscribe` `{phone, source}` | `{ok:true}` |
| `POST /messages` `{orderNumber, text, phone}` | `{ok:true}` |

## Admin (header `Authorization: Bearer <token>`)
| Call | Notes |
|---|---|
| `POST /admin/login` `{email,password}` | `{ token, admin }`, token lasts 7 days; 5 wrong tries = 15 min wait |
| `GET /admin/me`, `POST /admin/logout`, `POST /admin/password` `{current,next}` | |
| `GET /admin/stats` | `{ ordersToday, salesToday, salesWeek:[{date,total,orders}] (7 days), toPack, lowStock:Product[], newMessages, subscribers, recentOrders:Order[] }` |
| `GET /admin/section-types` | `[{ type, name, help, fields: Field[] }]`, drives the section editor |
| `GET/POST /admin/{products,collections,posts,pages,redirects,admins}` | list supports `?q=&status=&page=&limit=` -> `{ items, total }` |
| `GET/PUT/DELETE /admin/{...}/:id` | PUT takes the full editable object |
| `POST /admin/{products,collections,posts}/reorder` `{ids:[...]}` | saves the order |
| `PUT /admin/pages/:id/sections` `{sections: Section[]}` | add, remove, edit, hide and **move up/down** in one save |
| `GET/PUT /admin/settings` | owner only for PUT |
| `GET /admin/orders?q=&status=&page=`, `GET /admin/orders/:id`, `PUT /admin/orders/:id` `{status?,tracking?,adminNote?,paid?}` | status changes are written to history; cancelling puts stock back |
| `GET /admin/media?page=`, `POST /admin/media` (multipart `file`, `alt`), `PUT /admin/media/:id` `{alt}`, `DELETE` | DELETE answers 409 with `usedIn:[...]` when still used |
| `GET /admin/subscribers` (`?format=csv`), `GET /admin/messages`, `PUT /admin/messages/:id` `{status}` | |
| `admins` | owner only |

`Field = { key, label, help?, kind: 'text'|'longtext'|'number'|'toggle'|'select'|'image'|'link'|'color'|'products'|'collection'|'collections'|'posts'|'list', options?: {value,label}[], fields?: Field[] /* for list */, max?: number, required?: boolean }`
Values: image -> Img, link -> `{label,href}`, products/posts/collections -> slug[], collection -> slug, list -> object[].

## Notes added while building the admin
- On a full save (PUT), an optional value that is left out keeps its old value. Send `null` to clear it (`mrp`, `image`, `rule`).
- `POST /admin/welcome` `{ code, password }`: the one-time owner link. Answers like `/admin/login`.
- `Post` also has `order`, changed with `/admin/posts/reorder`.
- The store allows only the admin address to show it in a frame (set in `deploy/nginx-store.conf`).
