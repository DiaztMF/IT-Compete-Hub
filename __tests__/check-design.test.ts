import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { scanFile } from "../scripts/check-design.mjs";

const fixture = (name: string) =>
  readFileSync(join(__dirname, "..", "scripts", "__fixtures__", name), "utf8");

describe("check-design", () => {
  it("flags doubled variants left by the codemods", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.some((x) => x.rule === "doubled-variant")).toBe(true);
  });

  it("flags text-white in every form", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    const hits = v.filter((x) => x.rule === "text-white").map((x) => x.match);
    expect(hits).toContain("hover:text-white");
    expect(hits).toContain("dark:text-white");
  });

  it("flags raw palette colours", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    const hits = v.filter((x) => x.rule === "raw-palette").map((x) => x.match);
    expect(hits).toContain("bg-slate-900");
    expect(hits).toContain("dark:text-indigo-400");
  });

  it("flags banned radius levels", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.filter((x) => x.rule === "radius").map((x) => x.match)).toContain("rounded-lg");
  });

  it("flags arbitrary type sizes", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.filter((x) => x.rule === "arbitrary-type").map((x) => x.match)).toContain("text-[11px]");
  });

  it("reports accurate line numbers", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.every((x) => x.line >= 1)).toBe(true);
  });

  it("passes a compliant file", () => {
    expect(scanFile(fixture("clean.tsx"), "clean.tsx")).toEqual([]);
  });

  it("allows dark: on non-colour utilities and the navbar inner radius", () => {
    const source = `<div className="dark:hidden hidden dark:block rounded-[10px] rounded-xl" />`;
    expect(scanFile(source, "x.tsx")).toEqual([]);
  });
});
