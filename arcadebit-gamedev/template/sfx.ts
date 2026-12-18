// ============================================================
//  Sounds: made with music.createSoundEffect and played in the
//  background, so the screen never waits for them.
// ============================================================

namespace sfx {
    function fx(wave: WaveShape, f0: number, f1: number, v0: number, v1: number, ms: number): music.SoundEffect {
        return music.createSoundEffect(wave, f0, f1, v0, v1, ms, SoundExpressionEffect.None, InterpolationCurve.Linear)
    }
    function bg(s: music.SoundEffect) {
        music.play(s, music.PlaybackMode.InBackground)
    }

    // a few notes in a row, on their own fiber (0 = rest)
    let queue: number[] = []
    let running = false
    function tune(notes: number[], ms: number, wave: WaveShape) {
        for (let i = 0; i < notes.length; i++) queue.push(notes[i])
        if (running) return
        running = true
        control.runInParallel(function () {
            while (queue.length > 0) {
                const f = queue.shift()
                if (f > 0) music.play(fx(wave, f, f, 130, 60, ms), music.PlaybackMode.UntilDone)
                else pause(ms)
            }
            running = false
        })
    }

    export function move() { bg(fx(WaveShape.Triangle, 900, 1000, 60, 0, 25)) }
    export function select() { bg(fx(WaveShape.Square, 900, 1500, 100, 0, 80)) }
    export function back() { bg(fx(WaveShape.Triangle, 900, 500, 110, 0, 90)) }
    export function coin() { bg(fx(WaveShape.Square, 1300, 2000, 110, 0, 70)) }
    export function bad() { bg(fx(WaveShape.Noise, 400, 100, 140, 0, 200)) }
    export function win() { tune([523, 659, 784, 0, 1047], 90, WaveShape.Square) }
}
