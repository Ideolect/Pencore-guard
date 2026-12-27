// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
// Assemble extension/dist from strict TypeScript sources, the pinned Go
// loader and the compiled recogniser. There is no runtime npm dependency and
// no core source. esbuild is a development-only packager: content scripts
// cannot be ES modules, and the worker needs the Go loader installed before
// the recogniser starts.
import { build } from "esbuild";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const extension = join(root, "extension");
const dist = join(extension, "dist");

mkdirSync(join(dist, "recognisers"), { recursive: true });

await build({
  absWorkingDir: root,
  entryPoints: {
    background: "extension/src/background.ts",
    content: "extension/src/content.ts",
    popup: "extension/src/popup.ts",
  },
  outdir: "extension/dist",
  bundle: true,
  format: "iife",
  platform: "browser",
  target: ["chrome116"],
  sourcemap: false,
  minify: false,
  legalComments: "inline",
  logLevel: "warning",
});

const manifestText = readFileSync(join(extension, "manifest.json"), "utf8");
const manifest = JSON.parse(manifestText);
if (manifest.manifest_version !== 3) {
  throw new Error("extension must stay Manifest V3");
}
if (!Array.isArray(manifest.permissions) || manifest.permissions.length !== 0) {
  throw new Error("extension must request no permissions");
}
if (!Array.isArray(manifest.host_permissions) || manifest.host_permissions.length !== 0) {
  throw new Error("extension must not request host permissions");
}
manifest.background = { service_worker: "background.js" };
manifest.content_scripts = [
  {
    matches: ["http://*/*", "https://*/*"],
    js: ["content.js"],
    run_at: "document_idle",
    all_frames: false,
  },
];
manifest.action.default_popup = "popup.html";
writeFileSync(join(dist, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const popup = readFileSync(join(extension, "popup.html"), "utf8");
writeFileSync(join(dist, "popup.html"), popup.replace('<script type="module" src="popup.js"></script>', '<script src="popup.js"></script>'));
copyFileSync(join(extension, "policy-config.json"), join(dist, "policy-config.json"));
copyFileSync(
  join(extension, "recognisers", "pencore-guard.wasm"),
  join(dist, "recognisers", "pencore-guard.wasm"),
);
copyFileSync(
  join(extension, "recognisers", "wasm_exec.js"),
  join(dist, "recognisers", "wasm_exec.js"),
);
writeFileSync(join(dist, "BUILD.txt"), "Pencore Guard · built from pinned sources · showing only\n");
process.stdout.write("extension/dist assembled\n");
