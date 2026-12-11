import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { expect, test } from "bun:test";
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from "next/constants";
import { getPagePath } from "next/dist/server/require";

import nextConfig from "../next.config.mjs";

async function configFor(phase) {
  const config = typeof nextConfig === "function" ? await nextConfig(phase, { defaultConfig: {} }) : nextConfig;
  return { distDir: ".next", ...config };
}

test("development writes cannot erase production page-data entries", async () => {
  const root = mkdtempSync(join(tmpdir(), "blog-output-test-"));
  try {
    const production = join(root, (await configFor(PHASE_PRODUCTION_BUILD)).distDir, "server");
    const development = join(root, (await configFor(PHASE_DEVELOPMENT_SERVER)).distDir, "server");
    mkdirSync(production, { recursive: true });
    mkdirSync(development, { recursive: true });
    const routes = {
      "/(posts)/engineering-projects/page": "app/(posts)/engineering-projects/page.js",
      "/(posts)/thoughts/[slug]/page": "app/(posts)/thoughts/[slug]/page.js",
    };
    writeFileSync(join(production, "pages-manifest.json"), "{}");
    writeFileSync(join(production, "app-paths-manifest.json"), JSON.stringify(routes));
    // A development server only registers the pages visited in its current session.
    writeFileSync(join(development, "app-paths-manifest.json"), JSON.stringify({ "/page": "app/page.js" }));

    for (const [route, file] of Object.entries(routes)) {
      expect(getPagePath(route, join(production, ".."), undefined, true)).toBe(join(production, file));
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("production start reads the same output as production build", async () => {
  const build = await configFor(PHASE_PRODUCTION_BUILD);
  const start = await configFor(PHASE_PRODUCTION_SERVER);
  expect(build.distDir).toBe(".next");
  expect(start.distDir).toBe(build.distDir);
});
