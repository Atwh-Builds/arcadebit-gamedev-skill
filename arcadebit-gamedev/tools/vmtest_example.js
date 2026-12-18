// Logic test harness for ARCADE:BIT games: runs MakeCode TypeScript files
// (pure logic namespaces) in Node with small fakes, then checks them.
// Usage: node vmtest_example.js <game dir> <path to pxt-core/built/web/typescript.js>
// Copy this into your game's tests/ folder and replace the CHECKS section.
const fs = require("fs"), path = require("path"), vm = require("vm")
const root = process.argv[2]
const ts = require(path.resolve(process.argv[3]))
let fails = 0
function check(c, m) { if (!c) { fails++; console.log("FAIL: " + m) } else console.log("ok   " + m) }

// ---------- fakes for the MakeCode APIs your logic files touch ----------
let now = 0
const ctx = {
    console,
    Math: Object.create(Math),
    game: { runtime: () => now },
    control: { deviceDalVersion: () => "sim" },
    settings: { m: {}, exists(k) { return k in this.m }, readNumber(k) { return this.m[k] }, writeNumber(k, v) { this.m[k] = v }, remove(k) { delete this.m[k] } },
    // a module that only plays sounds can be faked with a do-nothing proxy:
    sfx: new Proxy({}, { get: () => () => { } }),
}
ctx.Math.idiv = (a, b) => (a / b) | 0
ctx.Math.randomRange = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
vm.createContext(ctx)

// ---------- load the files (in pxt.json order) ----------
const FILES = []                    // <- your pure-logic files, e.g. ["rules.ts", "nav.ts"]
for (const f of FILES)
    vm.runInContext(ts.transpile(fs.readFileSync(path.join(root, f), "utf8"), { target: ts.ScriptTarget.ES2017 }), ctx, { filename: f })

// ---------- CHECKS (replace with your own) ----------
// Example: every random case has a valid answer, and a second, separately written
// copy of the rules (e.g. from the manual's wording) gives the same answer.
// const { rules } = ctx
// for (let k = 0; k < 10000; k++) { ... check(...) }
check(true, "harness loads")

console.log(fails ? fails + " FAILURE(S)" : "ALL TESTS PASSED")
process.exit(fails ? 1 : 0)
