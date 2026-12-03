// Re-renderiza quadros avulsos de uma composição como PNG (um de cada vez: evita o mosaico do WebGL por software
// quando há concorrência). Uso: node scripts/refazer-quadros.mjs <Comp> <pastaSaida> <q1,q2,a-b,...>
import { bundle } from "@remotion/bundler";
import { selectComposition, renderStill } from "@remotion/renderer";
import path from "node:path";
const [comp, out, lista] = process.argv.slice(2);
const frames = lista.split(",").flatMap((s) => { const [a, b] = s.split("-").map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, inputProps: { mudo: true }, browserExecutable: process.env.CHROMIUM ?? "/opt/pw-browsers/chromium", chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 600000 };
const composition = await selectComposition({ ...opts, id: comp });
// aquecimento: o primeiro quadro de cada sessão sai com cores erradas (uniformes/texturas ainda não prontos)
await renderStill({ ...opts, composition, frame: frames[0], output: path.resolve(out, "_aquecimento.png"), imageFormat: "png" });
for (const f of frames) {
  const t0 = Date.now();
  await renderStill({ ...opts, composition, frame: f, output: path.resolve(out, `${String(f).padStart(4, "0")}.png`), imageFormat: "png" });
  console.log(`quadro ${f} ok (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
