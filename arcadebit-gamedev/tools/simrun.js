// Run MakeCode Arcade simulator(s) headless, press keys, take screenshots.
// Usage: node simrun.js <binary.js>[,<binary2.js>] <outdir> <N> <steps.json>
//   binary.js = <sim project>/built/debug/binary.js  (from `npx pxt build` WITHOUT --cloud)
//   N simulators run in separate browser contexts; page i runs binaries[i % count].
//   Radio packets are relayed between the pages (all pages share one serial number!).
// Browser: set BROWSER to a Chrome/Chromium/Edge executable, e.g.
//   Raspberry Pi: BROWSER=/usr/bin/chromium-browser   Windows: "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
// Keys: A = "Space", B = "KeyX", D-pad = "ArrowUp/Down/Left/Right". MENU has no key: use ["click",p,"menu"].
// steps: ["wait",ms] ["key",p,key] ["hold",p,key,ms] ["kdown",p,key] ["kup",p,key]
//        ["shot",p,name] ["shotall",name] ["type",p,text] ["click",p,"menu"|"A"|"B"]
//        ["rssi",dBm] (relayed packets arrive with this signal strength) ["log",text]
// p = page index, an array of indexes, or "all".
// Screenshots are the whole 500x420 page; the 160x120 game screen is the region
// x 90..410, y 18..258 (drawn at 2x). The sim screen is 160x120, the ARCADE:BIT's is 160x128.
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
    const [codeFile, outDir, nStr, stepsFile] = process.argv.slice(2); const codes = codeFile.split(",").map(f => fs.readFileSync(f, "utf8"));
    const N = parseInt(nStr);
    // several programs: page i runs codes[i % n]
    const steps = JSON.parse(fs.readFileSync(stepsFile, "utf8"));
    fs.mkdirSync(outDir, { recursive: true });
    const browser = await puppeteer.launch({
        headless: true,
        executablePath: process.env.BROWSER || undefined,
        args: ["--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling",
            "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows"]
    });
    const pages = [];
    const logs = [];
    let relayed = 0;
    let relayRssi = null;   // ["rssi", v] step: every relayed packet arrives with this strength
    for (let i = 0; i < N; i++) {
        const ctx = await browser.createBrowserContext();
        const page = await ctx.newPage();
        await page.setViewport({ width: 500, height: 420 });
        page.on("console", m => { const t = m.text(); if (!/simmsg/.test(t)) logs.push(`[p${i}] ${t}`) });
        page.on("pageerror", e => logs.push(`[p${i}][pageerror] ${e.message}`));
        await page.exposeFunction("__relay", async (d) => {
            relayed++;
            if (relayRssi !== null) d.rssi = relayRssi;
            for (let j = 0; j < pages.length; j++) {
                if (j === i) continue;
                pages[j].evaluate(dd => {
                    dd.payload.bufferData = new Uint8Array(dd.payload.bufferData);
                    dd._relay = 1;
                    window.postMessage(dd, "*");
                }, d).catch(() => { });
            }
        });
        await page.goto("https://trg-arcade.userpxt.io/---simulator", { waitUntil: "networkidle2", timeout: 60000 });
        await page.evaluate((code) => {
            window.addEventListener("message", ev => {
                const d = ev.data;
                if (d && d.type === "radiopacket" && !d._relay) {
                    const c = Object.assign({}, d);
                    c.payload = Object.assign({}, d.payload, { bufferData: Array.from(d.payload.bufferData || []) });
                    window.__relay(c);
                }
            });
            window.postMessage({
                type: "run", id: "t1", code, boardDefinition: undefined, frameCounter: 1,
                options: {}, parts: [], builtinParts: [], partDefinitions: {}, fnArgs: {},
                version: "", dependencies: { device: "*" }, single: false, traceDisabled: true
            }, "*");
        }, codes[i % codes.length]);
        pages.push(page);
    }
    const idx = p => Array.isArray(p) ? p : (p === "all" ? pages.map((_, i) => i) : [p]);
    for (const s of steps) {
        const op = s[0];
        if (op === "wait") await sleep(s[1]);
        else if (op === "key") {
            await Promise.all(idx(s[1]).map(async i => { await pages[i].keyboard.down(s[2]); await sleep(110); await pages[i].keyboard.up(s[2]); }));
            await sleep(150);
        }
        else if (op === "hold") await Promise.all(idx(s[1]).map(async i => { await pages[i].keyboard.down(s[2]); await sleep(s[3]); await pages[i].keyboard.up(s[2]); }));
        else if (op === "kdown") await Promise.all(idx(s[1]).map(i => pages[i].keyboard.down(s[2])));
        else if (op === "kup") await Promise.all(idx(s[1]).map(i => pages[i].keyboard.up(s[2])));
        else if (op === "type") { for (const ch of s[2]) { await pages[s[1]].keyboard.type(ch); await sleep(60); } }
        else if (op === "shot") await Promise.all(idx(s[1]).map(i => pages[i].screenshot({ path: path.join(outDir, `${s[2]}_p${i}.png`) })));
        else if (op === "shotall") await Promise.all(pages.map((pg, i) => pg.screenshot({ path: path.join(outDir, `${s[1]}_p${i}.png`) })));
        else if (op === "click") { const pg = pages[s[1]]; const pos = { menu: [230, 287], A: [385, 318], B: [332, 372] }[s[2]]; await pg.mouse.move(pos[0], pos[1]); await pg.mouse.down(); await sleep(150); await pg.mouse.up(); await sleep(200); }
        else if (op === "rssi") relayRssi = s[1];
        else if (op === "log") logs.push("---- " + s[1] + " (relayed " + relayed + ")");
    }
    logs.push("relayed packets: " + relayed);
    fs.writeFileSync(path.join(outDir, "log.txt"), logs.join("\n"));
    console.log(logs.slice(-40).join("\n"));
    await browser.close();
})().catch(e => { console.error("FAILED", e); process.exit(1); });
