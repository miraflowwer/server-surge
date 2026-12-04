#!/bin/zsh
set -eu
cd -- "${0:A:h}"
port=8765
url="http://127.0.0.1:$port/index.html"
if ! command -v python3 >/dev/null; then
  print "Python 3 is required for the launcher. You can also open index.html directly."
  exit 1
fi
if curl -fsS "$url" 2>/dev/null | grep -q '<title>Server Surge | Presenter</title>'; then
  open "$url"
  exit 0
fi
python3 -m http.server "$port" --bind 127.0.0.1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
trap 'exit 0' INT TERM
for attempt in {1..30}; do
  if ! kill -0 "$server" 2>/dev/null; then
    if curl -fsS "$url" | grep -q '<title>Server Surge | Presenter</title>'; then
      open "$url"
      exit 0
    fi
    print "Port $port is unavailable. Open index.html directly for file mode."
    exit 1
  fi
  if curl -fsS "$url" 2>/dev/null | grep -q '<title>Server Surge | Presenter</title>'; then
    open "$url"
    print "Server Surge is running. Keep this window open until the session ends."
    wait "$server"
    exit
  fi
  sleep 0.15
done
print "Server Surge could not start. Open index.html directly for file mode."
exit 1
