#!/bin/sh
# Make a simulator build of an ARCADE:BIT game.
# Usage: sh simbuild.sh <game dir> <sim dir> [extra.ts ...]
#   Copies the game's .ts files into <sim dir>, swaps the hardware package for
#   simstub.ts, adds any extra .ts files at the end (test hooks), builds.
#   Result: <sim dir>/built/debug/binary.js  -> use with simrun.js
#   <sim dir>/node_modules must point at the MakeCode toolchain (see reference/toolchain.md);
#   this script links it from <game dir>/node_modules if it's missing.
set -e
GAME="$(cd "$1" && pwd)"; SIM="$2"; shift 2
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$SIM"; SIM="$(cd "$SIM" && pwd)"
cp "$GAME"/*.ts "$SIM/"
cp "$HERE/simstub.ts" "$SIM/zz_simstub.ts"
EXTRA=""
for f in "$@"; do cp "$f" "$SIM/"; EXTRA="$EXTRA $(basename "$f")"; done
node -e '
const fs = require("fs"), [game, sim, extra] = process.argv.slice(1)
const j = JSON.parse(fs.readFileSync(game + "/pxt.json", "utf8"))
j.dependencies = { device: "*", radio: "*" }
j.files = ["zz_simstub.ts"].concat(j.files, extra.split(" ").filter(x => x))
fs.writeFileSync(sim + "/pxt.json", JSON.stringify(j, null, 4))
' "$GAME" "$SIM" "$EXTRA"
[ -e "$SIM/node_modules" ] || ln -s "$(readlink -f "$GAME/node_modules")" "$SIM/node_modules"
cd "$SIM"
[ -d pxt_modules ] || npx pxt install >/dev/null
npx pxt build 2>&1 | grep -v "^  target\|^  pxt-core\|^Using\|^building" || true
ls -la built/debug/binary.js
