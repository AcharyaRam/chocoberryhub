// Serves the studio to a hidden browser and saves the pictures it sends back.
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { stripTypeScriptTypes } from "node:module";
const shared = join(import.meta.dirname, "../../src/components/look-test/fruit/");
const here = import.meta.dirname;
const types = { ".html": "text/html", ".js": "text/javascript", ".wgsl": "text/plain", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg" };
export const start = (port) => new Promise((done) => {
  const server = createServer(async (q, r) => {
    const url = new URL(q.url, "http://x");
    if (q.method === "POST") {
      const parts = []; for await (const c of q) parts.push(c);
      await writeFile(join(here, "out", url.searchParams.get("name")), Buffer.concat(parts));
      return r.end("ok");
    }
    if (/^\/(shape|light)\.js$/.test(url.pathname)) return r.writeHead(200, { "content-type": "text/javascript" }).end(stripTypeScriptTypes(await readFile(shared + url.pathname.slice(1, -3) + ".ts", "utf8"), { mode: "strip" }));
    try {
      const body = await readFile(join(here, decodeURIComponent(url.pathname)));
      r.writeHead(200, { "content-type": types[extname(url.pathname)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
    } catch { r.writeHead(404).end(); }
  }).listen(port, "127.0.0.1", () => done(server));
});
