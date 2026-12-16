# Dhiva store

Online store for everyday imitation jewellery. The admin panel lives in the `dhiva-jewels-admin` repo.

| Folder | What it is |
|---|---|
| `web` | The store people visit (Next.js) |
| `api` | Orders, products, pages, photos and logins (Node.js, MongoDB) |
| `deploy` | How it runs on the server and updates itself from GitHub |
| `docs` | Plan, SEO plan and the contract between store, API and admin |

## Run it on your computer
You need Node 22 and MongoDB.

```
cd api && cp .env.example .env && npm ci && npm run seed && npm run dev
cd web && cp .env.example .env.local && npm ci && npm run dev
```

## Checks
```
cd api && npm test                                  # prices, stock, logins, page sections
cd web && npm run check && npm run build            # code
cd web && SITE=http://localhost:3000 npm test       # opens every page and checks SEO
```
