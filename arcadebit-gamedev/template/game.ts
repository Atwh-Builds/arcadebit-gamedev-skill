// ============================================================
//  Screens and play. Drawing: everything goes into one
//  persistent 160x128 canvas. Static parts are drawn only when
//  something changes (dirty flags); each frame just blits it.
//  The ARCADE:BIT screen is 160x128; the simulator shows only
//  the top 160x120, so keep important things above y = 120.
// ============================================================

namespace game1 {
    const M_TITLE = 0
    const M_PLAY = 1
    const M_OVER = 2
    const ROUND_MS = 30000

    let mode = M_TITLE
    let modeAt = 0
    let lastT = 0
    let canvas: Image = null
    let dirty = true
    let px = 76, py = 60          // player
    let cx = 40, cy = 40          // coin
    let score = 0
    let best = 0
    let timeLeft = 0
    let shownSec = -1
    const BIG = image.scaledFont(image.font8, 2)

    export function init() {
        canvas = image.create(160, 128)
        best = settings.exists("st_best") ? settings.readNumber("st_best") : 0
        lastT = game.runtime()
        setMode(M_TITLE)
        scene.setBackgroundColor(art.C_BLACK)
        scene.createRenderable(0, function (t: Image, cam: scene.Camera) { draw(t) })
        game.onUpdate(update)
        controller.A.onEvent(ControllerButtonEvent.Pressed, onA)
        controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
            if (mode != M_TITLE) { sfx.back(); setMode(M_TITLE) }
        })
    }

    function setMode(m: number) {
        mode = m
        modeAt = game.runtime()
        dirty = true
        leds.show(m == M_OVER ? art.LED_SMILE : art.LED_STAR)
    }

    function onA() {
        if (mode == M_TITLE) {
            sfx.select()
            score = 0
            timeLeft = ROUND_MS
            shownSec = -1
            px = 76; py = 60
            newCoin()
            setMode(M_PLAY)
        } else if (mode == M_OVER && game.runtime() - modeAt > 800) setMode(M_TITLE)
    }

    function newCoin() {
        cx = Math.randomRange(8, 148)
        cy = Math.randomRange(20, 108)
    }

    function update() {
        const now = game.runtime()
        const dt = Math.min(100, now - lastT)
        lastT = now
        leds.update()
        if (mode != M_PLAY) return
        // D-pad held: move 80 px per second
        const step = Math.idiv(dt * 80, 1000)
        let moved = false
        if (controller.left.isPressed() && px > 0) { px = Math.max(0, px - step); moved = true }
        if (controller.right.isPressed() && px < 152) { px = Math.min(152, px + step); moved = true }
        if (controller.up.isPressed() && py > 14) { py = Math.max(14, py - step); moved = true }
        if (controller.down.isPressed() && py < 110) { py = Math.min(110, py + step); moved = true }
        if (moved) dirty = true
        if (Math.abs(px + 4 - cx) < 7 && Math.abs(py + 4 - cy) < 7) {
            score++
            sfx.coin()
            leds.flash(art.LED_SMILE, 200)
            newCoin()
            dirty = true
        }
        timeLeft -= dt
        const s = Math.idiv(timeLeft + 999, 1000)
        if (s != shownSec) { shownSec = s; dirty = true }
        if (timeLeft <= 0) {
            if (score > best) { best = score; settings.writeNumber("st_best", best) }
            sfx.win()
            setMode(M_OVER)
        }
    }

    function center(t: Image, s: string, y: number, c: number) {
        t.print(s, 80 - s.length * 3, y, c, image.font8)      // font8 is 6 px wide
    }

    function draw(t: Image) {
        if (dirty) {
            dirty = false
            const c = canvas
            c.fill(art.C_BG)
            if (mode == M_TITLE) {
                c.print("STARTER", 80 - 7 * 6, 20, art.C_ORANGE, BIG)
                c.drawTransparentImage(art.PLAYER, 76, 50)
                center(c, "Collect coins for 30 s", 72, art.C_WHITE)
                center(c, "Best: " + best, 86, art.C_YELLOW)
                center(c, "A: start", 104, art.C_LIGHT)
            } else if (mode == M_PLAY) {
                c.fillRect(0, 0, 160, 12, art.C_BLACK)
                c.print("Score " + score, 3, 2, art.C_WHITE, image.font8)
                c.print("" + shownSec, 140, 2, shownSec <= 5 ? art.C_RED : art.C_YELLOW, image.font8)
                c.fillCircle(cx, cy, 4, art.C_YELLOW)
                c.drawTransparentImage(art.PLAYER, px, py)
            } else {
                center(c, "TIME!", 30, art.C_ORANGE)
                center(c, "Score " + score + "   Best " + best, 50, art.C_WHITE)
                center(c, "A: title", 80, art.C_LIGHT)
            }
        }
        t.drawImage(canvas, 0, 0)
    }
}
