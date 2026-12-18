# Toolchain: set up, build, flash

## The one thing that can stop everything: the cloud C++ cache

* MakeCode compiles the TypeScript locally. The **C++ part** (drivers plus the CODAL runtime) is built by the **MakeCode cloud compile service** (`pxt build --cloud`).
* As of 18 Dec 2026 the service **refuses any C++ combination it hasn't built before** (it still worked on 17 Dec):
  ```
  Compilation failed: the legacy compile extension API is disabled.
  ... error TS9043: The hex file is not available, please connect to internet and try again.
  ```
* It still serves **already-built** combinations from its cache. The cache is found by a hash of the C++ sources and the build config.
* **Rules that keep builds working:**
  1. Use `template/hw/arcadebit` **byte for byte**. Check it with `sha256sum -c tools/hw-arcadebit.sha256`, run inside `hw/arcadebit`. Some files have **CRLF line endings on purpose**; don't let git or an editor convert them (the template's `.gitattributes` has `hw/** -text`).
  2. Keep `pxt.json` dependencies **exactly** `"hw---arcadebit": "file:hw/arcadebit", "radio": "*", "device": "*"`. Keep `radio` even if the game doesn't use it.
     * `settings`, `game`, music and so on come in anyway and are fine.
     * Don't add packages with C++ (`serial`, `accelerometer`, `light`, `jacdac`...), and don't add or edit `.cpp` files.
  3. Use the pinned toolchain versions below. A different `pxt-arcade` changes the runtime and therefore the hash.
* This exact setup was first built for Ghost Hunter (17 Dec 2026). DEFUSE:BIT and the template then built from the cache on 18 Dec, after new C++ was refused.
* If a build fails with the message above:
  * diff the hw folder and `pxt.json` against the template first;
  * if you really need new C++, the options are a local build (`pxt build --local`, needs Docker and the ARM toolchain; untested here) or asking upstream.

## Small machines (a 1 GB Raspberry Pi): build on GitHub Actions

Installing the toolchain froze a 1 GB Pi 5 twice. On such a machine, **don't install pxt, pxt-core, pxt-arcade, puppeteer or Chromium**. Every game repo instead calls the shared workflow `.github/workflows/arcadebit-build.yml` of `Atwh-Builds/arcadebit-gamedev-skill`; the template already has the caller (`template/.github/workflows/build.yml`).

* On every push it:
  * installs the pinned toolchain (cached);
  * checks `hw/arcadebit` against the sha256 file and the `pxt.json` dependencies;
  * runs `npx pxt install` and `npm run build` (cloud compile);
  * runs `tests/*.js` as `node tests/x.js <game dir> <typescript.js>`;
  * makes a simulator build (adding `tests/sim-hooks.ts` if present), runs `tests/sim-steps.json` (or `tools/default-sim-steps.json`) and crops the screenshots to the game screen.
* Artifacts: `hex` (the `*-ARCADEBIT.hex`) and `screenshots` (`screenshots/` cropped, `pages/` full pages, the sim log).
* Inputs: `project-dir` (sub-folder of a two-program project), `skill-ref`, `sim`.
* On the Pi, only edit, git and gh:
  ```sh
  git push
  gh run watch <run id> --exit-status
  gh run download <run id> -D ci-artifacts     # ci-artifacts/ is in .gitignore
  ```
  Then look at every PNG in `ci-artifacts/screenshots/screenshots/`.
* Proven on 18 Dec 2026 with the untouched template (`Atwh-Builds/arcadebit-starter`): the cloud compiler served the cached C++ build to GitHub's runner, about 2 minutes per run.

## Set up (Raspberry Pi OS / Linux; Windows works the same with Node)

```sh
# Node 18+ (Node 20 LTS recommended). On a Pi: sudo apt install nodejs npm, or use nodesource / nvm
mkdir -p ~/arcadebit-toolchain && cd ~/arcadebit-toolchain
npm init -y
npm install pxt@0.5.1 pxt-core@13.2.1 pxt-arcade@4.2.1
# the pxt launcher finds its target through this file (what `pxt target arcade` writes);
# without it: "Cannot find node_modules/pxtcli.json nor pxtarget.json"
echo '{ "targetdir": "pxt-arcade" }' > node_modules/pxtcli.json
# optional, for simulator tests: puppeteer, with the system Chromium
PUPPETEER_SKIP_DOWNLOAD=1 npm install puppeteer@23.11.1
sudo apt install chromium-browser     # or chromium
```

* Each game links that `node_modules`; don't install per project.
  * Linux: `ln -s ~/arcadebit-toolchain/node_modules node_modules`.
  * Windows: use a **junction**: `New-Item -ItemType Junction -Path node_modules -Target ...`. Git Bash `ln -s` silently copies instead of linking.

## New game

```sh
cp -r <skill>/template ~/games/MyGame && cd ~/games/MyGame
ln -s ~/arcadebit-toolchain/node_modules node_modules
(cd hw/arcadebit && sha256sum -c <skill>/tools/hw-arcadebit.sha256)
npx pxt install            # once; needs pxt.json present; makes pxt_modules/
npm run build              # pxt build --cloud, then copies built/binary.hex to <Name>-ARCADEBIT.hex
```

* Then rename things:
  * in `package.json`: the build script's hex name;
  * in `pxt.json`: `name`, `description`, `files`, and the palette if you like.
* Every `.ts` file must be listed in `pxt.json` `"files"`, in load order. Namespaces used by later files come first; `main.ts` goes last.
* Projects that hold two programs use sub-folders, each its own pxt project, e.g. Ghost Hunter's `beacon/` and `scanner/`, with shared constants copied in by the build script.

## A plain micro:bit (second device) program

* Use **pxt-microbit** (MakeCode for micro:bit), for example a beacon, robot or controller. It's a separate toolchain: `npm install pxt-microbit` (9.1.3 was used), and `pxt.json` dependencies `core` and `radio`.
* API differences:
  * Sounds use `music.createSoundExpression(...)` with `music.play`.
  * Images use `images.createImage`, buttons `input.onButtonPressed`, and the LEDs `basic.showIcon`, `led.setBrightness`.
* The same cloud cache rule applies. A plain `core` + `radio` micro:bit build was cached when last used; check early with a first build.

## Flash

* **Raspberry Pi / Linux:**
  ```sh
  cp MyGame-ARCADEBIT.hex /media/$USER/MICROBIT/ && sync
  ```
  The micro:bit reboots into the game, and the drive disappears and comes back.
* **Windows:** copy the hex to the MICROBIT drive with Explorer or `Copy-Item`; Git Bash `cp` sometimes times out.
* If `FAIL.TXT` appears on the drive, read it and copy again (usually "transfer timed out").
* **Optional pyOCD** (`pip install pyocd`; on Linux add the udev rules; on Windows it also needs `pip install pywinusb`) can flash, read memory, and read the settings area for save tools.

## Serial debugging

Read with `python3 -m serial.tools.miniterm /dev/ttyACM0 115200`, `screen /dev/ttyACM0 115200` or similar.

* A **pxt-microbit** sniffer program (`serial.writeLine`) is the easy way to watch radio packets. This is how the Arcade RSSI bug was found.
* For an Arcade program, see the serial notes in `hardware.md`, and the C++ caveat above.
