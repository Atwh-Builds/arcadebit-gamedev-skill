# Testing

Test at three levels before handing a game over. Report honestly which levels ran; hardware is often not available.

On a small machine all of this runs on GitHub Actions (see `toolchain.md`). Follow its file conventions:
* logic tests are `tests/*.js`, called as `node tests/x.js <game dir> <typescript.js>`;
* sim key presses go in `tests/sim-steps.json`;
* sim-only test hooks go in `tests/sim-hooks.ts`.

## 1. Logic tests in Node (fast, thousands of cases)

* Put game rules and maths in **pure namespaces with no drawing**, like `rules.ts`, `sig.ts` or `nav.ts`.
* Load them into a Node `vm` with the TypeScript compiler, plus fakes for the MakeCode APIs they touch. See `tools/vmtest_example.js`.
  * `typescript.js` ships with pxt-core: `node_modules/pxt-core/built/web/typescript.js`.
  * MakeCode-only maths has to be added to the fake `Math`: `Math.idiv = (a,b)=>(a/b)|0` and `Math.randomRange = (a,b)=>a+Math.floor(Math.random()*(b-a+1))`.
* What paid off:
  * **Randomised agreement tests.** For DEFUSE:BIT, the rules were written twice: the game's `rules.ts`, and a second copy written only from the manual's wording. They were compared on 20,000 random bombs. The test also parses the manual's tables out of the HTML.
  * **Fake sensors** for sensor maths, e.g. a magnetometer model with offsets, tilt, noise and a mirrored mount for the compass. Test the poses and the awkward cases: shaky hands, a 20–50° tilt, a refused half-turn.
  * **Input tests:** the right input solves, the wrong one strikes, taps are ignored, and nothing starts already solved.

## 2. Simulator tests (the whole game, screenshots)

* Build a sim copy with `sh tools/simbuild.sh <game> <simdir> [hooks.ts]`.
  * It replaces the hardware package with `tools/simstub.ts`, because the simulator has no C++ drivers.
  * It builds **without** `--cloud`.
* Run with `BROWSER=/usr/bin/chromium-browser node tools/simrun.js <simdir>/built/debug/binary.js <outdir> 1 steps.json`. `NODE_PATH` must reach puppeteer, e.g. `NODE_PATH=~/arcadebit-toolchain/node_modules`.
  * The steps are a JSON list of key presses, holds, waits and screenshots (see the header of `simrun.js`).
  * **Look at every screenshot.** Layout bugs only show up there: clipped text, overlaps, a screen that never finishes animating.
* **Test hooks:** export a flag from the game, set it in a file only the sim build adds, and use it to make things deterministic or to auto-solve. For example:
  * `dfb.testMode = true`: MENU performs the correct input;
  * `dfb.testBombs = [[0,1,2,3]]`: fixed module types;
  * `gh.autoAim = true`.

  Never set these in the real build.
* Fake hardware in the sim: write a stub that drives the fake sensors from held keys, e.g. RIGHT held = turning, UP held = tilted.
* For several devices, run N pages; radio packets are relayed between them.
  * `["rssi", -60]` sets the signal strength of relayed packets.
  * All pages share one serial number, so a fake device must ignore its own packet types.
  * Use comma-separated binaries to run two different programs, e.g. a scanner and a fake ghost.
* The sim screen is 160×120, so anything drawn at y ≥ 120 (footers) won't show. That's expected.
* For README screenshots, crop region (90, 18, 320, 240) of each page screenshot. It's the 2× game screen.

## 3. Hardware

* Flash and play: `cp X.hex /media/$USER/MICROBIT/ && sync`.
* When something "doesn't work" on hardware but works in the sim, suspect what the sim fakes. Real example: Arcade's RSSI was a constant −73 on hardware but real in the sim.
* Prove it with a tiny diagnostic program:
  * a pxt-microbit sniffer printing over USB serial;
  * or an Arcade build printing with `serial`, if the cloud cache allows it.
* Sensor features need a **calibration step** and a clear on-screen reason when calibration fails ("Turned 290/180 deg, need 300+", "Tilted 12 deg, need 20+"). Users can't debug "it doesn't work".
