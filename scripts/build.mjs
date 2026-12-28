import { build } from "esbuild";
import { cpSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
mkdirSync("dist", { recursive: true });
cpSync("public", "dist", { recursive: true });
async function compile(native) {
  const { outputFiles } = await build({
    entryPoints: ["src/app.tsx"],
    bundle: true,
    write: false,
    outdir: "out",
    minify: true,
    target: "es2020",
    jsx: "automatic",
    loader: { ".jpg": "dataurl", ".woff2": "dataurl" },
    define: {
      "process.env.NODE_ENV": '"production"',
      NATIVE_BUILD: JSON.stringify(native),
      PLAY_URL: JSON.stringify(process.env.PLAY_URL || ""),
    },
    legalComments: "inline",
  });
  let js = outputFiles.find((x) => x.path.endsWith(".js")).text,
    css = outputFiles.find((x) => x.path.endsWith(".css")).text;
  return (web) =>
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#0b0b10"><title>VYRON 0.3 · Entrenamiento</title><link rel="icon" href="data:image/png;base64,${readFileSync("public/192.png").toString("base64")}">${web ? '<link rel="manifest" href="./app.webmanifest"><link rel="apple-touch-icon" href="./192.png">' : ""}<style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`;
}
const [page, client] = await Promise.all([compile(false), compile(true)]);
const local = client(false).replace(
  '<html lang="es">',
  '<html lang="es" data-native>',
);
const forbidden =
  /Descargar app|Descargar para PC|Descargas|Descargar APK|vyronDownload|Instalar web|VYRON-0[.]3-(?:Windows|Android)/;
const found = local.match(forbidden);
if (found)
  throw Error("El cliente local contiene una descarga. Revisa " + found[0]);
writeFileSync("dist/index.html", page(true));
writeFileSync("dist/VYRON.html", page(false));
mkdirSync("generated", { recursive: true });
writeFileSync("generated/native.html", local);
writeFileSync(
  "dist/sw.js",
  readFileSync("public/sw.js", "utf8").replace(
    "REVISION",
    createHash("sha256").update(page(true)).digest("hex").slice(0, 12),
  ),
);
await build({
  entryPoints: ["src/data.ts"],
  bundle: true,
  format: "esm",
  platform: "node",
  outfile: "generated/data.mjs",
  loader: { ".jpg": "empty" },
});
