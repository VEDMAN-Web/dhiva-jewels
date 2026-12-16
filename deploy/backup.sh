#!/usr/bin/env bash
# Every night: the database, plus the photos once a week. Keeps 14 databases and 3 photo sets.
set -euo pipefail
B=/opt/dhiva/backups; T=$(date +%F)
mongodump --quiet --uri "mongodb://%2Fopt%2Fdhiva%2Frun%2Fmongo.sock" --db dhiva --gzip --archive="$B/db-$T.gz"
[ "$(date +%u)" = 7 ] && tar -cf "$B/photos-$T.tar" -C /opt/dhiva media
ls -t $B/db-*.gz | tail -n +15 | xargs -r rm -f
ls -t $B/photos-*.tar 2>/dev/null | tail -n +4 | xargs -r rm -f
