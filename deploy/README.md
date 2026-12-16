# Going live

**Push to `main` and it goes live by itself**, usually within 3 minutes. The server looks at GitHub every minute, builds the new code aside,
tests that it opens, then switches. If the build or the test fails, the old version keeps running.

Everything on the server is called `dhiva` and lives in `/opt/dhiva`. Other sites on the same server are not touched.

| I want to | Run on the server |
|---|---|
| See what the last update did | `journalctl -u dhiva-update -n 50` |
| Build again now | `dhiva-update force` |
| See errors of the API, store or admin | `journalctl -u dhiva-api -n 50` (or `dhiva-store`, `dhiva-admin`) |
| Make a new owner password link | `cd /opt/dhiva/live/api && runuser -u dhiva -- sh -c '. /opt/dhiva/env/api.env; export MONGO_URL DB_NAME MEDIA_DIR STORE_ORIGINS STORE_URL REVALIDATE_SECRET ADMIN_URL; /opt/node24/bin/node seed/owner-link.js name@example.com'` |

Backups: the database every night, photos every Sunday, in `/opt/dhiva/backups`.

First setup, or after changing a file in this folder: copy the repo to the server and run
`bash deploy/setup.sh <store address> <admin address> <email>`. Setup files are not updated by a push, so a code change can never change the server itself.
