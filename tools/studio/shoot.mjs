// node shoot.mjs '{"name":"a.png",...}' ['{...}' ...]
import { open, wait } from "./browser.mjs"; import { start } from "./serve.mjs";
const slot = Number(process.env.SLOT ?? 0), s = await start(4310 + slot), b = await open("studio" + slot, 9410 + slot, { flags: ["--enable-unsafe-webgpu", "--enable-gpu", "--ignore-gpu-blocklist", "--js-flags=--max-old-space-size=8192"] });
await b.goto(`http://127.0.0.1:${4310 + slot}/` + (process.env.PAGE ?? "studio.html")); for (let i = 0; i < 40 && !(await b.run("return window.ready===true")); i++) await wait(150);
for (const j of process.argv.slice(2)) console.log(await b.run(`return await window[${JSON.stringify(process.env.DO ?? "shoot")}](${j})`)); if (b.errors.length) console.log("ERR", b.errors.slice(0, 6));
await b.close(); s.close(); process.exit(0);
