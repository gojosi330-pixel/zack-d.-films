#!/usr/bin/env bash
# Usage: search.sh <domain> <keywords...>
# Searches a site through its Search for Agents endpoint.
set -u
if [ $# -lt 2 ] || ! [[ $1 =~ ^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$ ]]; then
  echo "Usage: search.sh <domain> <keywords...>" >&2
  exit 2
fi
host=$1; shift
body=$(mktemp); trap 'rm -f "$body"' EXIT
info=$(curl -sSL -m 30 -o "$body" -w '%{http_code} %{content_type}' --get \
  "https://$host/.well-known/search" --data-urlencode "q=$*") || {
  echo "Could not connect to $host" >&2; exit 5; }
case $info in
  "200 text/markdown"*) cat "$body" ;;
  503*) echo "$host is still indexing; try again later" >&2; exit 4 ;;
  *) echo "$host has no usable search endpoint (got: $info)" >&2; exit 3 ;;
esac
