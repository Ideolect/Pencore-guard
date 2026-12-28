// Ideolect · Pencore | pencore-guard | SPDX-License-Identifier: Apache-2.0 | (c) 2026 Mahammadali Palsaniya (Ideolect)
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = join(here, "..", "..", "..");
const dist = join(root, "extension", "dist");

export function distPath(name: string): string {
  return join(dist, name);
}

export function readDist(name: string): string {
  return readFileSync(distPath(name), "utf8");
}

export function distExists(name: string): boolean {
  return existsSync(distPath(name));
}
