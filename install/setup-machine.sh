#!/usr/bin/env sh
# QR Adventure — standalone machine setup (macOS / Linux, no Cursor required)
#
#   chmod +x install/setup-machine.sh
#   ./install/setup-machine.sh              # quick dev setup
#   ./install/setup-machine.sh --full       # tests + production builds
#   ./install/setup-machine.sh --insecure-npm --quick

set -e
INSTALL_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$INSTALL_DIR/.." && pwd)"
LOG="$INSTALL_DIR/setup-machine.log"
cd "$ROOT"

log() {
  printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$1" | tee -a "$LOG"
}

QUICK=0
INSECURE=0
SKIP_TESTS=0
SKIP_BUILD=0
FULL=0

for arg in "$@"; do
  case "$arg" in
    --quick|-Quick) QUICK=1 ;;
    --insecure-npm|-InsecureNpm) INSECURE=1 ;;
    --skip-tests) SKIP_TESTS=1 ;;
    --skip-build) SKIP_BUILD=1 ;;
    --full|-Full) FULL=1 ;;
  esac
done

log "QR Adventure machine setup — repo: $ROOT"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js not found. Install 18+ from https://nodejs.org/" >&2
  exit 1
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Node.js 18+ required." >&2
  exit 1
fi
log "Node $(node -v), npm $(npm --version)"

if [ ! -f package.json ]; then
  echo "Run from the qr-adventure repository root (install/ must be inside it)." >&2
  exit 1
fi

ARGS=""
if [ "$FULL" -eq 1 ]; then
  ARGS=""
  log "Full mode"
elif [ "$QUICK" -eq 1 ]; then
  ARGS="--dev-only --skip-tests"
  log "Quick dev mode"
fi
[ "$INSECURE" -eq 1 ] && ARGS="$ARGS --insecure-npm" && export QR_INSTALL_INSECURE_NPM=1
[ "$SKIP_TESTS" -eq 1 ] && ARGS="$ARGS --skip-tests"
[ "$SKIP_BUILD" -eq 1 ] && ARGS="$ARGS --skip-build"

# shellcheck disable=SC2086
node scripts/setup-framework.mjs $ARGS

log "Setup completed"
cat <<'EOF'

================================================================================
Setup finished. Cursor is not required on this machine.

  ./install/run-player.sh     Player PWA   http://localhost:5173
  ./install/run-studio.sh     Studio       http://localhost:5174

  Full setup: ./install/setup-machine.sh --full
  Help: INSTALL.md, install/MACHINE-SETUP.txt
================================================================================

EOF