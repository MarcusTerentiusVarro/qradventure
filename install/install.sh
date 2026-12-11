#!/usr/bin/env sh
# QR Adventure — one-step framework install (macOS / Linux)
#   chmod +x install/install.sh
#   ./install/install.sh
# Options: --dev-only  --skip-tests  --skip-build

set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "QR Adventure framework install (repo: $ROOT)"
node scripts/setup-framework.mjs "$@"
echo "Done."