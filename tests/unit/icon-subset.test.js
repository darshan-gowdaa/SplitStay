import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");
const FONT_PATH = path.join(ROOT, "public/fonts/material-symbols-rounded.woff2");
const MANIFEST_PATH = path.join(ROOT, "public/fonts/icon-names.txt");
const MAX_FONT_BYTES = 60 * 1024;
const ICON_NAME_RE = /^[a-z0-9_]+$/;

function walkSourceFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, out);
    } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name) && !/\.test\./.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function collectTupleIcons(source, arrayRegex, index, record) {
  for (const match of source.matchAll(arrayRegex)) {
    for (const row of match[1].matchAll(/\[([^\]]+)\]/g)) {
      const strings = [...row[1].matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
      const candidate = strings[index];
      if (candidate && ICON_NAME_RE.test(candidate)) record(candidate);
    }
  }
}

function extractIconNames(source) {
  const names = new Set();
  const record = (name) => {
    if (ICON_NAME_RE.test(name)) names.add(name);
  };

  // Static props: icon="...", icon='...', icon: "...", <Icon ... name="..." />
  for (const m of source.matchAll(/\bicon\s*=\s*["']([a-z0-9_]+)["']/g)) record(m[1]);
  for (const m of source.matchAll(/\bicon\s*:\s*["']([a-z0-9_]+)["']/g)) record(m[1]);
  for (const m of source.matchAll(/<Icon\b[^>]*\bname\s*=\s*["']([a-z0-9_]+)["']/g)) record(m[1]);

  // Inline ligature spans: <span className="material-symbols-rounded">cottage</span>
  for (const m of source.matchAll(/className=["'][^"']*material-symbols-rounded[^"']*["'][^>]*>([a-z0-9_]+)</g)) {
    record(m[1]);
  }

  // Ternary branches in icon={...}, name={...}, and const icon = ...;
  for (const m of source.matchAll(/\b(?:icon|name)\s*=\s*\{([^}]+)\}/g)) {
    for (const branch of m[1].matchAll(/[?:]\s*["']([a-z0-9_]+)["']/g)) record(branch[1]);
  }
  for (const m of source.matchAll(/\bconst\s+icon\s*=([^;]+);/g)) {
    for (const branch of m[1].matchAll(/[?:]\s*["']([a-z0-9_]+)["']/g)) record(branch[1]);
  }

  // Lookup maps: CATEGORY_ICONS, Feedback icons map, and categoryIcon fallback
  for (const m of source.matchAll(/\b(?:CATEGORY_ICONS|icons)\s*=\s*\{([\s\S]*?)\}/g)) {
    for (const entry of m[1].matchAll(/:\s*["']([a-z0-9_]+)["']/g)) record(entry[1]);
  }
  for (const m of source.matchAll(/\bCATEGORY_ICONS\[[^\]]+\]\s*\|\|\s*["']([a-z0-9_]+)["']/g)) {
    record(m[1]);
  }

  // Tuple tables carrying icon names (nav tabs, settings tiles, preview/home cards)
  collectTupleIcons(source, /\b(?:TABS|ACCOUNT_TABS|tiles)\s*=\s*\[([\s\S]*?)\];/g, 1, record);
  for (const m of source.matchAll(/\[\s*((?:\[[^\]]+\]\s*,?\s*)+)\]\s*\.map\(\(\[([^\]]+)\]\)/g)) {
    const params = m[2].split(",").map((p) => p.trim());
    const iconIndex = params.indexOf("icon");
    if (iconIndex !== -1) {
      collectTupleIcons(`const _ = [${m[1]}];`, /\b_\s*=\s*\[([\s\S]*?)\];/g, iconIndex, record);
    }
  }

  return names;
}

describe("Material Symbols subset guard", () => {
  it("keeps subsetted woff2 font present and under 60 KB", () => {
    expect(fs.existsSync(FONT_PATH)).toBe(true);
    const { size } = fs.statSync(FONT_PATH);
    expect(size).toBeGreaterThan(0);
    expect(size).toBeLessThan(MAX_FONT_BYTES);
  });

  it("includes every static icon name used in app/ and client/src/ in icon-names.txt", () => {
    const manifestLines = fs
      .readFileSync(MANIFEST_PATH, "utf8")
      .trim()
      .split(/\r?\n/)
      .filter(Boolean);
    const manifestSet = new Set(manifestLines);

    expect(manifestLines.length).toBe(manifestSet.size);
    expect(manifestLines).toEqual([...manifestLines].sort());

    const files = [
      ...walkSourceFiles(path.join(ROOT, "app")),
      ...walkSourceFiles(path.join(ROOT, "client/src")),
    ];
    const usedIcons = new Map();

    for (const file of files) {
      const relative = path.relative(ROOT, file).replaceAll("\\", "/");
      const source = fs.readFileSync(file, "utf8");
      for (const name of extractIconNames(source)) {
        if (!usedIcons.has(name)) usedIcons.set(name, []);
        usedIcons.get(name).push(relative);
      }
    }

    const missing = [...usedIcons.entries()]
      .filter(([name]) => !manifestSet.has(name))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, refs]) => `${name} (${refs.join(", ")})`);

    expect(missing, `Icons missing from public/fonts/icon-names.txt:\n${missing.join("\n")}`).toEqual([]);
    expect(usedIcons.size).toBe(manifestSet.size);
  });
});
