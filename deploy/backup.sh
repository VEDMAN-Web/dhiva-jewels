#!/usr/bin/env bash
# Every night: the database. Every Sunday (and the first time): the photos. Keeps 14 databases and 3 photo sets.
set -euo pipefail
B=/opt/dhiva/backups; T=$(date +%F)
newest_first() { find "$B" -name "$1" | sort -r; }
mongodump --quiet --uri "mongodb://%2Fopt%2Fdhiva%2Frun%2Fmongo.sock" --db dhiva --gzip --archive="$B/db-$T.gz"
if [ "$(date +%u)" = 7 ] || [ -z "$(newest_first 'photos-*.tar')" ]; then tar -cf "$B/photos-$T.tar" -C /opt/dhiva media; fi
newest_first 'db-*.gz' | tail -n +15 | xargs -r rm -f
newest_first 'photos-*.tar' | tail -n +4 | xargs -r rm -f
