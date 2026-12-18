# ARCADE:BIT hardware reference

The Cytron **ARCADE:BIT** is a handheld shield for the **micro:bit V2** (nRF52833). The micro:bit runs **MakeCode Arcade** firmware built with the `hw---arcadebit` package (`template/hw/arcadebit`).

## Screen

| | |
|---|---|
| Panel | 2.8" ST7735-style "smart display", **160 × 128** |
| Simulator | shows only **160 × 120**, so the bottom 8 px are hidden there |
| Pins | SCK P0.17, MOSI P0.13, MISO P0.01, DC P0.10, RST P1.02, backlight P0.26 |

* Keep important things above y = 120, or accept that sim screenshots cut them off. A footer or help line at y 118–127 is fine on the hardware.
* MakeCode Arcade sends the **whole frame** to the LCD every frame, so a "partial redraw" saves drawing work, not LCD transfer. Drawing work is what costs time on the micro:bit.

## Buttons

* A, B, MENU and the D-pad, read through a **shift-register multiplexer**: latch P0.09, clock P1.00, data P0.01. `config.ts` maps them to the PIN_BTN_* codes 1050–1056.
* Use the normal `controller` API:
  * `controller.A.onEvent(ControllerButtonEvent.Pressed, ...)`
  * `controller.left.isPressed()`
  * `controller.menu` exists.
* Simulator keys: A = Space, B = X, D-pad = arrow keys. MENU has no key (click it).

## Sound

* Speaker / jack on **P0.02** (`PIN_JACK_SND`).
* Use `music.createSoundEffect(wave, f0, f1, vol0, vol1, ms, SoundExpressionEffect.None, InterpolationCurve.Linear)` with `music.play(..., music.PlaybackMode.InBackground)`.
* For a tune, queue the notes in a `control.runInParallel` fiber (see `template/sfx.ts`).

## micro:bit 5×5 LEDs (visible on the device)

* **Driver:** `ledmatrix.cpp`, driven by a hardware timer, so it never flickers.
  * Rows (HIGH = on): P0.21, P0.22, P0.15, P0.24, P0.19.
  * Columns (LOW = on): P0.28, P0.11, P0.31, P1.05, P0.30.
* **TS wrapper:** `leds.ts`.
  * `leds.init()` once.
  * `leds.show("25 chars, # = on")` sets the steady picture.
  * `leds.flash(pattern, ms)` shows a picture briefly; call `leds.update()` every frame so the steady picture comes back after a flash.
  * `leds.showBits(r0..r4)` sets the rows directly.
* The simulator has no LED matrix: `leds.init()` skips the driver when `control.deviceDalVersion() == "sim"`.
* Good uses: status icons, a hint or "edgework" the player must look at, a countdown, a mood face.

## Motion sensor (LSM303AGR on the internal I²C bus)

`tilt.cpp` talks to the sensor directly on SDA **P0.16**, SCL **P0.08**. The edge-connector I²C is taken by the shield, and the stock accelerometer library isn't set up for this board.

* **Accelerometer** (I²C address 0x32):
  * `tilt.available()` → boolean.
  * `tilt.update()` reads the sensor; `tilt.axis(0|1|2)` then gives milli-g.
* **Magnetometer** (0x3C, WHO_AM_I 0x4F = 0x40):
  * `compass.available()` → boolean.
  * `compass.update()`, then `compass.axis(i)` gives raw values (1.5 mG per step).
* **The sensor's axes are not known relative to the screen.** How the micro:bit sits in the ARCADE:BIT isn't fixed, so **learn the orientation with a calibration step**:
  * **Tilt steering (Master Race):** "hold level, press A; tilt right, press A". The axis that changed most is the steering axis, and the sign of the change gives the direction.
  * **Compass (Ghost Hunter `nav.ts`):**
    * Two slow full turns: flat, then tilted 20°+ the way you play.
    * Hard-iron offsets come from a least-squares sphere fit over both turns.
    * Progress is measured per turn in that turn's level plane, and the rotation direction comes from turn 1.
    * The heading is tilt-compensated: forward = top edge minus the screen normal.
* Gameplay tilt that doesn't need absolute directions can use changes from a reference reading taken when the screen opens. It still needs to know which axis is "screen-right".

## Radio (micro:bit radio, `radio` package)

* `radio.setGroup(g)`, `radio.sendBuffer(buf)`, `radio.onReceivedBuffer(cb)`, `radio.setTransmitPower(0..7)`. A buffer carries up to 19 bytes; keep packets small.
* **Bug in Arcade on the nRF52:** `radio.receivedPacket(RadioPacketProperty.SignalStrength)` **always returns −73**.
  * Use `rssi.last()` from `rssi.cpp`. It reads `NRF52Radio::getRSSI()`, the real dBm of the latest packet.
  * Verified on hardware: −30 dBm with the boards side by side.
  * In the simulator, `receivedPacket` does work, and `tools/simstub.ts` maps `rssi.last()` to it.
* Talking to a plain micro:bit (MakeCode for micro:bit, pxt-microbit) works: same groups, same buffer packets. Used by ROBOT:CODE (robot), Ghost Hunter (beacon) and Squad Quest.
* **Protocol tips that worked:**
  * Start every packet with a magic byte and a type byte, then ids.
  * Repeat important messages until the other side confirms them in its own regular packets (a handshake).
  * Pair with a passcode shown on the receiver.
  * In the simulator every page has the same serial number, so ignore echoes of your own packet types.

## Flash storage

* `settings.writeNumber/readNumber/exists/remove` keeps values over power-off (8 KB settings area, `SETTINGS_SIZE`).
* Use short, game-prefixed keys such as `"gh_best"` or `"df_best0"`.
* Flashing a new hex usually keeps the settings area. Erasing the chip clears it.

## micro:bit V2 USB (DAPLink)

* **Drive:** shows up as a USB drive called **MICROBIT**. Copy the `.hex` there to flash (see `toolchain.md`). `FAIL.TXT` appears there if a copy failed; it is often transient, so copy again.
* **Serial:** a USB serial port (115200 baud), `/dev/ttyACM0` on Linux. An Arcade program can print to it with the `serial` package and these config lines:
  ```ts
  namespace config { export const PIN_TX = DAL.P0_6; export const PIN_RX = DAL.P1_8 }
  ```
  **Caveat:** adding the `serial` package changes the C++ build, which the cloud compiler may now refuse (see `toolchain.md`).
