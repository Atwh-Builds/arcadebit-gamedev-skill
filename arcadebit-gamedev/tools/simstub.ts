// SIMULATOR ONLY: stand-ins for the ARCADE:BIT's C++ drivers (hw/arcadebit),
// which don't exist in the browser simulator. simbuild.sh adds this file.
namespace ledmatrix {
    export function start() { }
    export function setRow(r: number, b: number) { }
}
namespace tilt {
    // console lying flat: 1 g out of the screen
    export function available(): boolean { return true }
    export function update() { }
    export function axis(a: number): number { return a == 2 ? 1000 : 0 }
}
namespace compass {
    export function available(): boolean { return false }
    export function update() { }
    export function axis(a: number): number { return 0 }
}
namespace rssi {
    // the simulator's radio packets do carry a signal strength
    export function last(): number { return radio.receivedPacket(RadioPacketProperty.SignalStrength) }
}
