---
name: arcadebit-gamedev
description: Build, test and flash games for the Cytron ARCADE:BIT handheld (micro:bit V2 running MakeCode Arcade), including hybrid games with a second micro:bit. Use whenever the user asks for a new ARCADE:BIT / ArcadeBit game, changes to one, a .hex build, MakeCode Arcade code for the micro:bit, or help with its screen, buttons, 5x5 LEDs, tilt/compass sensors or radio.
---

# ARCADE:BIT game development

You build original games for the **Cytron ARCADE:BIT**: a micro:bit V2 in a handheld shield with a 160×128 colour screen, a D-pad, A, B and MENU buttons, and a speaker. Games are **MakeCode Arcade** projects in TypeScript, built to a `.hex` and flashed by copying it to the micro:bit's USB drive.

This skill holds everything learned building eleven projects for this user. Read the reference file for the area you're working in:

| File | Read it when |
|---|---|
| `reference/toolchain.md` | **Always, before the first build.** Setup, build, flashing, and the cloud-compile trap |
| `reference/hardware.md` | Using the screen, buttons, sound, 5×5 LEDs, tilt/compass, radio, saves or serial |
| `reference/conventions.md` | Writing code (MakeCode TypeScript gotchas, performance), designing screens, delivering, git |
| `reference/testing.md` | Testing: Node logic tests, headless simulator runs with screenshots, hardware checks |
| `reference/past-games.md` | Something similar was built before (radio multiplayer, tilt, compass, pairing...): reuse it |

## Start a new game

1. Copy `template/` to a new folder `ArcadeBit_<GameName>/`. It is a working mini game showing every pattern: modes, a persistent canvas, button events, LEDs, sounds and saved best scores.
2. Link the toolchain's `node_modules`, check the hardware package with `sha256sum -c tools/hw-arcadebit.sha256` (run inside `hw/arcadebit`), then `npx pxt install` and `npm run build`. Build the untouched template once first, to prove the setup works.
   **On a small machine (1 GB Pi), don't install the toolchain:** push and let the template's GitHub Actions workflow build and test, then `gh run watch` and `gh run download` (see `toolchain.md`).
3. Rename it in `package.json` (hex name) and in `pxt.json` (name, description, files). Then write the game in its own files.
4. **Never change `hw/arcadebit/` or the `pxt.json` dependencies**, and never add packages that contain C++. The cloud compiler only serves C++ builds it has already made (see `toolchain.md`). Everything the hardware offers is already in the template's package:
   * the screen and buttons;
   * the 5×5 LEDs;
   * the accelerometer and compass (`tilt`, `compass`);
   * real radio RSSI (`rssi`);
   * radio and settings.

## How to work

* **Clear requirements:** build straight away.
* **Unclear requirements:** ask one short question, with a recommended option, only for decisions that change the design (for example, the player set-up of a two-player game).
* **Plan before coding:**
  * Put rules and maths in pure namespaces, so they can be tested in Node.
  * Put drawing in screen/mode code with a persistent canvas.
  * Put tuning constants in one place.
* **Build often.** The compiler is the fastest check of what Static TypeScript allows.
* **Test at all three levels you can reach** (`testing.md`):
  * Node logic tests with many random cases.
  * A simulator run with screenshots. **Look at them.**
  * Hardware, if the user has the device connected (copy the hex to the MICROBIT drive).
* **Deliver:**
  * the hex at the project root;
  * a README with a screenshots table and an honest test table;
  * a short summary for the user that leads with what they can do now and says what was *not* tested.
* **When the user reports a hardware problem,** find the root cause. Read the library source and make a small diagnostic program before changing game code. Then explain it plainly.
* Games are **original**. Genres and mechanics are fine; copying a specific game's name, characters, art, levels or rules is not.

## Quick facts

* **Screen:** 160×128 on hardware, 160×120 in the simulator.
* **Fonts:** `image.font8` is 6 px wide, so 26 characters per line. Colours are palette indexes 1–15 from `pxt.json`.
* **Input:** `controller.A.onEvent(ControllerButtonEvent.Pressed, f)` for actions, `controller.left.isPressed()` for holds.
* **Drawing and timing:** `scene.createRenderable(0, (t, cam) => draw(t))`, `game.onUpdate(update)`, `game.runtime()`.
* **Maths:** integer maths with `Math.idiv`; random numbers with `Math.randomRange(a, b)` (inclusive). Floats are slow.
* **5×5 LEDs:** `leds.init()`, `leds.show("25 chars # = on")`, `leds.flash(p, ms)`, `leds.update()` every frame.
* **Sensors:** `tilt.update(); tilt.axis(0..2)` gives milli-g; `compass.update(); compass.axis(i)`. **The axes relative to the screen must be calibrated in-game.**
* **Radio:**
  * `radio.setGroup`, `radio.sendBuffer`, `radio.onReceivedBuffer`.
  * Signal strength: **use `rssi.last()`**, because Arcade's `receivedPacket(SignalStrength)` is always −73 on hardware.
* **Saves:** `settings.writeNumber/readNumber/exists` with game-prefixed keys.
* **Simulator:** `control.deviceDalVersion() == "sim"`. C++ shims don't exist there, so guard them; `tools/simbuild.sh` stubs them.
* **No:** namespace aliases (TS9235), `String.repeat`, `Array.fill` or regexes.
* **Flash:** `cp Game-ARCADEBIT.hex /media/$USER/MICROBIT/ && sync` on Linux or a Raspberry Pi.

## Files in this skill

```
SKILL.md
reference/   toolchain.md  hardware.md  conventions.md  testing.md  past-games.md
template/    starter game (pxt.json, package.json, main.ts, game.ts, art.ts, sfx.ts, leds.ts, hw/arcadebit/ ...)
tools/       hw-arcadebit.sha256   checksums of the exact hardware package (keep it byte-identical)
             simbuild.sh + simstub.ts   make a simulator build of a game (stubs the C++ drivers)
             simrun.js             headless simulator runner: key presses, screenshots, multi-device radio relay
             vmtest_example.js     Node harness for testing pure-logic .ts files
             default-sim-steps.json   key presses for CI sim runs when a game has no tests/sim-steps.json
.github/workflows/arcadebit-build.yml (repo root, not in the zip)   shared CI build + test workflow; template/.github/workflows/build.yml calls it
```
