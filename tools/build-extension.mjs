// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
// Assemble extension/dist from the strict TypeScript build and the compiled
// recogniser artifacts. No bundler, no runtime npm dependency, no core source.
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const extension = join(root, "extension");
const build = join(extension, "build");
const dist = join(extension, "dist");

mkdirSync(dist, { recursive: true });
mkdirSync(join(dist, "recognisers"), { recursive: true });
for (const file of readdirSync(build)) {
  if (!file.endsWith(".js") && !file.endsWith(".html")) {
    continue;
  }
  copyFileSync(join(build, file), join(dist, file));
}
const manifestText = await import("node:fs/promises").then((fs) =>
  fs.readFile(join(extension, "manifest.json"), "utf8"),
);
const distManifest = JSON.parse(manifestText);
distManifest.background.service_worker = "background.js";
distManifest.content_scripts[0].js = ["content.js"];
distManifest.action.default_popup = "popup.html";
writeFileSync(join(dist, "manifest.json"), `${JSON.stringify(distManifest, null, 2)}\n`);
copyFileSync(join(extension, "popup.html"), join(dist, "popup.html"));
copyFileSync(join(extension, "policy-config.json"), join(dist, "policy-config.json"));
copyFileSync(
  join(extension, "recognisers", "pencore-guard.wasm"),
  join(dist, "recognisers", "pencore-guard.wasm"),
);
copyFileSync(
  join(extension, "recognisers", "wasm_exec.js"),
  join(dist, "recognisers", "wasm_exec.js"),
);

const manifest = distManifest;
if (manifest.manifest_version !== 3) {
  throw new Error("extension must stay Manifest V3");
}
const permissions = manifest.permissions;
if (!Array.isArray(permissions) || permissions.length !== 0) {
  throw new Error("extension must request no optional or required browser permissions");
}
const hostPermissions = manifest.host_permissions;
if (!Array.isArray(hostPermissions) || hostPermissions.length !== 0) {
  throw new Error("extension must not request host permissions");
}
writeFileSync(join(dist, "BUILD.txt"), "Pencore Guard · built from pinned sources · showing only\n");
process.stdout.write("extension/dist assembled\n");
