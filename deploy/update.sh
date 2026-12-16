#!/usr/bin/env bash
# Runs every minute. If GitHub main has new code: build it aside, test it, then switch to it.
# If the build or the test fails, the running site is left exactly as it was.
# "dhiva-update force" builds again even when nothing is new.
set -euo pipefail
NODE_BIN=/usr/bin
export PATH=$NODE_BIN:/usr/local/bin:/usr/bin:/bin:/usr/sbin
D=/opt/dhiva
exec 9>/run/dhiva-update.lock; flock -n 9 || exit 0
cd $D
as() { runuser -u dhiva -- env HOME=$D PATH="$PATH" "$@"; }
say() { echo "$(date '+%F %T') $*"; }
answers() { for _ in $(seq 40); do curl -fsS -o /dev/null -m 10 "$1" 2>/dev/null && return 0; sleep .5; done; return 1; }

newest() { as git -C "$D/src/$1" fetch -q origin main && as git -C "$D/src/$1" rev-parse origin/main; }
live() { cat "$D/live/$1.version" 2>/dev/null || true; }
failed() { [ "$(cat "$D/live/$1.failed" 2>/dev/null || true)" = "$2" ] && [ "${FORCE:-}" != force ]; }
# Every step ends in "&&" on purpose: bash ignores "set -e" inside functions used in an "if".
unpack() { # repo, version, folder in repo, where, folder levels to drop
  rm -rf "$4" && as mkdir -p "$4" && as git -C "$D/src/$1" archive "$2" "$3" | as tar -x -C "$4" --strip-components="$5"
}
trial() { # folder, env file, port, address to open
  systemd-run -q --collect --unit=dhiva-trial --uid=dhiva -p EnvironmentFile="$2" -p WorkingDirectory="$1" /bin/sh -c "PORT=$3 exec $NODE_BIN/node server.js"
  local ok=0; answers "http://127.0.0.1:$3$4" || ok=1
  systemctl stop dhiva-trial 2>/dev/null || true
  return $ok
}
switch() { # name, folder, version, test address
  local before; before=$(readlink "$D/live/$1" || true)
  ln -sfn "$2" "$D/live/$1.new" && mv -Tf "$D/live/$1.new" "$D/live/$1"
  systemctl restart "dhiva-$1"
  if answers "$4"; then echo "$3" > "$D/live/$1.version"; say "$1 is live: ${3:0:7}"; return 0; fi
  say "$1 did not answer, going back"; [ -n "$before" ] && { ln -sfn "$before" "$D/live/$1.new"; mv -Tf "$D/live/$1.new" "$D/live/$1"; systemctl restart "dhiva-$1"; }
  return 1
}
tidy() { ls -dt $D/releases/$1-* 2>/dev/null | tail -n +4 | xargs -r rm -rf; find $D/static -type f -mtime +45 -delete; }

api() {
  local r=$D/releases/api-$1-$(date +%s)
  unpack dhiva-jewels "$1" api "$r" 1 &&
  as npm --prefix "$r" ci --omit=dev --no-audit --no-fund --silent &&
  as sh -c "set -a; . $D/env/api.env; set +a; cd $r && node seed/seed.js" &&
  switch api "$r" "$1" http://127.0.0.1:4600/health
}
web() { # name, repo, version, folder, folder levels to drop, trial port, live port, test address
  local r=$D/releases/$1-$3-$(date +%s) b=$D/releases/build-$1
  unpack "$2" "$3" "$4" "$b" "$5" &&
  as npm --prefix "$b" ci --include=dev --no-audit --no-fund --silent &&
  as sh -c "set -a; . $D/env/$1.env; set +a; cd $b && npx next build" | tail -n 3 &&
  as cp -r "$b/.next/standalone" "$r" &&
  as mkdir -p "$r/.next" && as cp -r "$b/.next/static" "$r/.next/static" &&
  { [ ! -d "$b/public" ] || as cp -r "$b/public" "$r/public"; } &&
  as cp -r --update=none "$b/.next/static/." "$D/static/$1/" &&   # older files stay, so pages people already have open keep working
  rm -rf "$b" &&
  trial "$r" "$D/env/$1.env" "$6" "$8" &&
  switch "$1" "$r" "$3" "http://127.0.0.1:$7$8"
}
warm() { # open every page once so the first shopper gets a ready-made page
  local base=http://127.0.0.1:4610
  { echo /; curl -fsS http://127.0.0.1:4600/pages | grep -o '"path":"[^"]*' | cut -d'"' -f4
    for k in products:product collections:jewellery posts:blog; do curl -fsS "http://127.0.0.1:4600/${k%%:*}" | $NODE_BIN/node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>JSON.parse(s).forEach(x=>console.log("/'"${k##*:}"'/"+x.slug)))'; done
  } | sort -u | while read -r p; do curl -fsS -o /dev/null -m 20 "$base$p" || true; done
}

FORCE=${1:-}
S=$(newest dhiva-jewels); A=$(newest dhiva-jewels-admin)
if { [ "$(live store)" != "$S" ] || [ "$(live api)" != "$S" ] || [ "$FORCE" = force ]; } && ! failed store "$S"; then
  say "New store code ${S:0:7}"
  if api "$S" && web store dhiva-jewels "$S" web 1 4611 4610 /; then rm -f $D/live/store.failed; warm; else echo "$S" > $D/live/store.failed; say "The new store code was NOT put live. The old one keeps running."; fi
  tidy api; tidy store
fi
if { [ "$(live admin)" != "$A" ] || [ "$FORCE" = force ]; } && ! failed admin "$A"; then
  say "New admin code ${A:0:7}"
  if web admin dhiva-jewels-admin "$A" . 0 4621 4620 /login; then rm -f $D/live/admin.failed; else echo "$A" > $D/live/admin.failed; say "The new admin code was NOT put live. The old one keeps running."; fi
  tidy admin
fi
