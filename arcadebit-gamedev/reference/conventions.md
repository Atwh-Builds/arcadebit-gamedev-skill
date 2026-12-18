# Code conventions, MakeCode gotchas, performance, delivery

## MakeCode Arcade TypeScript (Static TypeScript): what bites

* **No namespace aliases** (`import x = a.b` or `const R = rules`) → error TS9235. Write the full `rules.M_WIRES`.
* No `String.repeat`, no `Array.fill`, no regular expressions. Keep to plain loops and index access; `for...of` over arrays is OK. When unsure whether something is supported, build early: the compiler says so.
* Use `Math.idiv(a, b)` for integer division; `Math.randomRange(a, b)` is inclusive on both ends. `x | 0` works too.
* `array.removeAt(i)`, `array.push`, `array.shift` and `array.slice` exist. Classes, `export let`, and functions as values all work.
* Strings: `charAt`, `charCodeAt`, `length`, `+`. Build repeated strings with a constant or a loop.
* **Fonts:**
  * `image.font8` is **6 px wide**, 8 px tall: 26 characters fit across 160 px.
  * `image.font5` is also 6 px wide.
  * `image.scaledFont(image.font8, 2)` is 12×16.

  Count characters before placing text; clipped labels were the most common layout bug.
* **Images:**
  * `image.create(w, h)`; `fillRect`, `drawRect`, `drawLine`, `fillCircle`, `drawCircle`, `setPixel`, `getPixel`, `print(text, x, y, colour, font)`, `drawImage` and `drawTransparentImage`.
  * `img\`...\`` literals use the palette's hex digits.
  * Don't count on `fillTriangle` or image rotation. Build rotated pictures yourself, pixel by pixel, once at start-up.
* Colours are palette indexes 1–15 (0 = transparent), set in `pxt.json` `"palette"`. Name them in an `art` namespace (`art.C_RED`).
* **Drawing hook:** `scene.createRenderable(0, (t: Image, cam) => draw(t))`. **Loop:** `game.onUpdate(update)`. **Time:** `game.runtime()` in ms.
* **Background work:** `control.runInParallel(() => { ...; pause(ms) })`.
* **Simulator detection:** `control.deviceDalVersion() == "sim"`. Never call a C++ shim in the sim (it crashes); guard it or stub it.
* **Hand-written shims** for new C++ go in `hw/arcadebit/shims.d.ts` (`//% shim=ns::fn`). But new C++ can't be built in the cloud right now (see `toolchain.md`).
* **pxt-microbit** (second-device programs) differs:
  * `music.createSoundExpression` (its `createSoundEffect` returns a string there);
  * `images.createImage`, `basic.*`, `led.*`, `input.*`.

## Performance on the micro:bit

* **Numbers:** floats are boxed and slow, so prefer integers (`Math.idiv`, fixed-point ×1024 tables).
  * Precompute sin/cos tables once.
  * Stride heavy loops: process every 2nd or 3rd sample, every 8th frame.
* **Drawing:** don't redraw the whole scene every frame.
  * Keep **one persistent 160×128 canvas** and redraw only the parts that changed, using dirty flags per region. Then blit it with one `drawImage` per frame.
  * Cache pre-drawn backgrounds (a radar disc, an arena grid) and stamp them.
* **Memory:** avoid allocating per frame (new arrays or strings in `update`). Short-lived strings for the HUD are fine when they only change once a second.
* Use button **events** for discrete actions, and `isPressed()` for holds and movement. Use `dt`, clamped to 100 ms, for anything time-based.

## Game design conventions the user liked

* **Original games only.** Same genre or mechanics is fine, but no copies of a specific game's name, characters, art, levels or rules.
* **Screen flow:**
  * Title (with the best score and a level choice), then a briefing or instructions.
  * Then play with a clear HUD, then results with a "NEW BEST!" banner when earned.
  * **A** starts or confirms, **B** goes back, and **MENU** pauses or aborts (with a confirmation).
* A help line at the bottom gives each screen's controls in ≤ 26 characters.
* **Feedback:** a sound for every action. Use the 5×5 LEDs for status, mood or hints, and flash them on hits or strikes.
* Settings and best scores go in `settings` with game-prefixed keys.
* **Sensor features:** a calibration screen with a live progress indicator, lenient thresholds, a specific reason on failure, a saved result, and an option to redo it.
* **Hybrid games:**
  * A second micro:bit (beacon, robot, controller) runs a pxt-microbit program.
  * Shared protocol constants live in one `shared/proto.ts`, copied into each program by its build script.
  * Document the protocol and the tuning constants (put them in a `tune.ts`) in the README.
* **Two-player or companion material** (manuals, cards):
  * Generate it from the same data as the game.
  * Test that the two agree.
  * Give it a version number shown in the game.

## Project layout and delivery

```
ArcadeBit_<GameName>/
  <GameName>-ARCADEBIT.hex      ready-to-flash build, at the project root
  README.md                     what it is, screenshots table, how to play, how it is built, test table
  game/ (or the pxt files at the root for a one-program game)
  tests/                        node logic tests
  docs/screenshots/             cropped sim screenshots, numbered 1_title.png ...
```

* **README sections:**
  * screenshots in a table;
  * files table;
  * playing / controls;
  * how it works (key algorithms, the tuning constants);
  * "How it is built" (file tree, drawing strategy, build command);
  * **Tests**, as a table of Test / How / Result, including what was *not* tested, e.g. "Not yet played on hardware".
* **Git:**
  * Commit only when asked. Branch first if the repo's default branch is involved.
  * There is no global git identity on the user's PC. Commits used `-c user.name="Cytron Education" -c user.email="noreply@users.noreply.github.com"` plus a `Co-Authored-By` line.
  * Push only when asked. **"EcoDev GitHub"** = account **EcoDevCytron**; its repos are public and named `arcadebit-<game>`. The older account Atwh-Builds holds the earlier games.
* When something fails on hardware, find the root cause before patching around it. Explain it in plain words: the user tests on real devices and reports back briefly.
