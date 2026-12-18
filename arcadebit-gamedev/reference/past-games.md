# Games already built (reuse their code)

All are for the ARCADE:BIT (micro:bit V2, MakeCode Arcade). Public repos can be cloned for code to reuse. Before you copy C++ from an older repo, check `toolchain.md`: only the template's hardware package builds in the cloud today.

| Game | What it is | Reusable parts | Repo |
|---|---|---|---|
| Retro Arcade | Multi-game console: snake, bricks, bird, blaster | Menu between several mini-games in one hex | github.com/Atwh-Builds/arcadebit-retro-arcade |
| Love Catcher | 30-second catch game for guests at an event | Origin of `ledmatrix.cpp` (5×5 LEDs, timer-driven, no flicker) | not published |
| Kiwi Exploration | RPG: explore, level up, learn skills | RPG maps, stats and saves | not published |
| Master Race | Snowy racing against 4 robot drivers | **Tilt steering with calibration** (`ctl.ts`; calibration in `main.ts`), origin of `tilt.cpp`, performance fixes for a fast game | github.com/Atwh-Builds/arcadebit-master-race |
| Pumpkin Pond | Platform parkour | Platformer physics; fixing a jittery, slow game | not published |
| Squad Quest | Team party game for 1–4 consoles over radio | **Multiplayer radio protocol**, lobby and teams | github.com/EcoDevCytron/arcadebit-squad-quest (also Atwh-Builds) |
| Maths Monster Battle | Maths quiz battles against monsters, 48 levels | Question generation, `leds.ts` (copied from here), level progression | github.com/Atwh-Builds/arcadebit-maths-monster-battle |
| ROBOT:CODE (ZoomCode) | Tile-based programming on the ARCADE:BIT for a Cytron ZOOM:BIT robot (a second micro:bit) | **Pairing with a passcode**, an editor UI with tiles, sending programs by radio, the robot-side pxt-microbit program, Basic/Advanced value tiles | github.com/Atwh-Builds/arcadebit-robot-code (branch `zoombit-passcode-advanced` holds the latest work, not merged) |
| Ghost Hunter | Hybrid: hide a micro:bit beacon, find it with a radio-strength radar plus compass, then a capture mini-game | **`rssi.cpp` (real signal strength)**, RSSI median + EMA smoothing (`sig.ts`), **compass with a two-turn calibration** (`nav.ts`), a pxt-microbit beacon, two-program project layout | github.com/EcoDevCytron/arcadebit-ghost-hunter |
| DEFUSE:BIT | Two-player talk-and-defuse: the Defuser has the bomb, the Expert reads an HTML/PDF manual | A rules engine with one source of truth, **game-vs-manual agreement tests**, six puzzle modules, a timer with strikes, a printable manual made with a headless browser | local folder `ArcadeBit_Defuse_Bit` (not pushed yet) |
| Save Keeper | Windows app: back up a game together with its saves | Reads and writes the settings area over pyOCD (`flashio`, `raffs`) | not published |
