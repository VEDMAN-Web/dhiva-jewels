#!/usr/bin/env bash
# First-time setup on an Ubuntu server that may already run other sites. Safe to run again.
# It only creates things called "dhiva" and never edits another site's files.
# Run as root: bash setup.sh <store address> <admin address> <email for certificates>
set -euo pipefail
STORE=$1 ADMIN=$2 MAIL=$3
HOME_DIR=/opt/dhiva
REPOS=https://github.com/VEDMAN-Web
HERE=$(cd "$(dirname "$0")" && pwd)
say() { echo "== $*"; }

say "Ports"
systemctl is-active --quiet dhiva-api || for p in 4600 4610 4611 4620 4621; do ! ss -ltn | grep -q ":$p " || { echo "Port $p is taken by another program. Nothing was changed."; exit 1; }; done
NODE=$(command -v node); [ "$($NODE -p 'process.versions.node.split(".")[0]')" -ge 22 ] || NODE=/opt/node24/bin/node
"$NODE" -v

say "User and folders"
id dhiva >/dev/null 2>&1 || useradd --system --home-dir $HOME_DIR --shell /usr/sbin/nologin dhiva
install -d -o dhiva -g dhiva -m 755 $HOME_DIR $HOME_DIR/{src,releases,live,static,static/store,static/admin,media}
install -d -o dhiva -g dhiva -m 700 $HOME_DIR/{db,run,env,backups,.npm}

say "Settings (secrets are made here and stay here)"
if [ ! -f $HOME_DIR/env/api.env ]; then
  SECRET=$(openssl rand -hex 32)
  umask 077
  cat > $HOME_DIR/env/api.env <<E
NODE_ENV=production
PORT=4600
MONGO_URL=mongodb://%2Fopt%2Fdhiva%2Frun%2Fmongo.sock
DB_NAME=dhiva
MEDIA_DIR=$HOME_DIR/media
STORE_ORIGINS=https://$STORE
STORE_URL=http://127.0.0.1:4610
ADMIN_URL=https://$ADMIN
REVALIDATE_SECRET=$SECRET
E
  cat > $HOME_DIR/env/store.env <<E
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
HOSTNAME=127.0.0.1
PORT=4610
API_URL=http://127.0.0.1:4600
SITE_URL=https://$STORE
REVALIDATE_SECRET=$SECRET
E
  cat > $HOME_DIR/env/admin.env <<E
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
HOSTNAME=127.0.0.1
PORT=4620
API_URL=http://127.0.0.1:4600
ADMIN_URL=https://$ADMIN
NEXT_PUBLIC_MEDIA_URL=https://$STORE
NEXT_PUBLIC_STORE_URL=https://$STORE
E
  umask 022
  chown dhiva:dhiva $HOME_DIR/env/*
fi

say "Database (its own, reachable only by the dhiva user on this machine)"
cat > $HOME_DIR/mongo.conf <<E
storage: { dbPath: $HOME_DIR/db, wiredTiger: { engineConfig: { cacheSizeGB: 0.5 } } }
net: { bindIp: $HOME_DIR/run/mongo.sock, port: 4690, unixDomainSocket: { pathPrefix: $HOME_DIR/run, filePermissions: 0700 } }
E

unit() { # name, description, command, folder, env file
  cat > "/etc/systemd/system/$1.service" <<E
[Unit]
Description=$2
After=network.target ${6:-}
[Service]
User=dhiva
WorkingDirectory=$4
${5:+EnvironmentFile=$5}
ExecStart=$3
Restart=always
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$HOME_DIR
[Install]
WantedBy=multi-user.target
E
}
unit dhiva-mongo "Dhiva database" "$(command -v mongod) --config $HOME_DIR/mongo.conf" $HOME_DIR ""
unit dhiva-api "Dhiva API" "$NODE src/server.js" $HOME_DIR/live/api $HOME_DIR/env/api.env dhiva-mongo.service
unit dhiva-store "Dhiva store" "$NODE server.js" $HOME_DIR/live/store $HOME_DIR/env/store.env dhiva-api.service
unit dhiva-admin "Dhiva admin" "$NODE server.js" $HOME_DIR/live/admin $HOME_DIR/env/admin.env dhiva-api.service

install -m 755 "$HERE/update.sh" /usr/local/bin/dhiva-update
install -m 755 "$HERE/backup.sh" /usr/local/bin/dhiva-backup
sed -i "s#^NODE_BIN=.*#NODE_BIN=$(dirname "$NODE")#" /usr/local/bin/dhiva-update
cat > /etc/systemd/system/dhiva-update.service <<E
[Unit]
Description=Put new Dhiva code from GitHub live
After=network-online.target dhiva-mongo.service
[Service]
Type=oneshot
ExecStart=/usr/local/bin/dhiva-update
Nice=10
TimeoutStartSec=1200
E
cat > /etc/systemd/system/dhiva-update.timer <<E
[Unit]
Description=Look for new Dhiva code every minute
[Timer]
OnBootSec=2min
OnUnitInactiveSec=1min
[Install]
WantedBy=timers.target
E
cat > /etc/systemd/system/dhiva-backup.service <<E
[Unit]
Description=Nightly copy of the Dhiva database and photos
[Service]
Type=oneshot
User=dhiva
ExecStart=/usr/local/bin/dhiva-backup
E
cat > /etc/systemd/system/dhiva-backup.timer <<E
[Unit]
Description=Nightly Dhiva backup
[Timer]
OnCalendar=*-*-* 21:30:00 UTC
Persistent=true
[Install]
WantedBy=timers.target
E
systemctl daemon-reload
systemctl enable --now dhiva-mongo
systemctl enable dhiva-api dhiva-store dhiva-admin >/dev/null 2>&1

say "Code"
for r in dhiva-jewels dhiva-jewels-admin; do [ -d $HOME_DIR/src/$r ] || runuser -u dhiva -- git clone -q $REPOS/$r $HOME_DIR/src/$r; done
/usr/local/bin/dhiva-update
for n in api store admin; do [ -f $HOME_DIR/live/$n.version ] || { echo "$n did not start. See: journalctl -u dhiva-$n"; exit 1; }; done

say "Web addresses"
site() { # address, config body
  local f=/etc/nginx/sites-available/dhiva-$2 l=/etc/nginx/sites-enabled/dhiva-$2
  if [ ! -d "/etc/letsencrypt/live/$1" ]; then
    install -d $HOME_DIR/acme
    printf 'server { listen 80; listen [::]:80; server_name %s; location /.well-known/acme-challenge/ { root %s/acme; } location / { return 404; } }\n' "$1" $HOME_DIR > "$f"
    ln -sf "$f" "$l"; nginx -t -q || { rm -f "$l"; exit 1; }; systemctl reload nginx; sleep 1
    certbot certonly --webroot -w $HOME_DIR/acme -d "$1" --non-interactive --agree-tos -m "$MAIL" --deploy-hook "systemctl reload nginx"
  fi
  [ -f "$f" ] && cp "$f" /tmp/dhiva-$2.old
  local tls=""; [ -f /etc/letsencrypt/options-ssl-nginx.conf ] && tls="include /etc/letsencrypt/options-ssl-nginx.conf;"
  sed "s#{{TLS}}#$tls#; s#{{STORE}}#$STORE#g; s#{{ADMIN}}#$ADMIN#g; s#{{HOME}}#$HOME_DIR#g" "$HERE/nginx-$2.conf" > "$f"
  ln -sf "$f" "$l"
  nginx -t -q || { cp /tmp/dhiva-$2.old "$f"; nginx -t -q || rm -f "$l"; echo "The web settings for $1 had a mistake, so they were taken back."; exit 1; }
  systemctl reload nginx
}
site "$STORE" store
site "$ADMIN" admin

systemctl enable --now dhiva-update.timer dhiva-backup.timer >/dev/null 2>&1
say "Done: https://$STORE and https://$ADMIN"
