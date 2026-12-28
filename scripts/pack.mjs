import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import { build } from "esbuild";
const downloads = ["VYRON-0.3-Windows.exe", "VYRON-0.3-Android.apk"];
const assets = downloads.map((p) => [p, read("dist/" + p).toString("base64")]);
const embed = `<script>window.vyronDownload=function(i){
const [name,text]=${JSON.stringify(assets)}[i]
const bytes=Uint8Array.from(atob(text),ch=>ch.charCodeAt(0))
const a=document.createElement("a")
a.download=name
a.href=URL.createObjectURL(new Blob([bytes],{type:i?"application/vnd.android.package-archive":"application/octet-stream"}))
document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}</script>`;
mkdirSync("release", { recursive: true });
write(
  "release/VYRON.html",
  read("dist/VYRON.html", "utf8").replace("</body>", () => embed + "</body>"),
);
await build({
  entryPoints: ["server.mjs"],
  bundle: true,
  format: "cjs",
  platform: "node",
  minify: true,
  legalComments: "inline",
  outfile: "generated/servidor.cjs",
});
