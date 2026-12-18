// ============================================================
//  Colours and pictures. The palette is set in pxt.json
//  ("palette": 16 colours, index 0 = transparent).
// ============================================================

namespace art {
    export const C_WHITE = 1
    export const C_RED = 2
    export const C_BLUE = 3
    export const C_YELLOW = 4
    export const C_GREEN = 5
    export const C_ORANGE = 7
    export const C_GREY = 9
    export const C_LIGHT = 10
    export const C_DARK = 11
    export const C_BG = 12
    export const C_BLACK = 15

    // 5x5 LED pictures: 25 characters, "#" = on (see leds.ts)
    export const LED_SMILE = "....." + ".#.#." + "....." + "#...#" + ".###."
    export const LED_STAR = "..#.." + "#####" + ".###." + ".#.#." + "#...#"

    export const PLAYER = img`
        . . 4 4 4 4 . .
        . 4 4 4 4 4 4 .
        4 4 f 4 4 f 4 4
        4 4 4 4 4 4 4 4
        4 4 4 4 4 4 4 4
        4 4 f 4 4 f 4 4
        . 4 4 f f 4 4 .
        . . 4 4 4 4 . .
    `
}
