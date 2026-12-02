/**
 * S. Repository hygiene (Phase 5). Not a UI test: it reads the project files.
 *
 * S1  text files use LF line endings (no carriage return anywhere)
 * S2  no text file starts with a byte-order mark
 * S3  .gitattributes and .editorconfig pin LF, so a Windows checkout cannot bring CRLF back
 */
import fs from "fs";
import path from "path";

const ROOT = path.resolve(__dirname, "..", "..");
const TEXT = /\.(ts|tsx|js|cjs|json|md|html|gitignore)$/;

function walk(dir: string, out: string[]) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "out" || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (TEXT.test(e.name)) out.push(p);
  }
}

function projectTextFiles(): string[] {
  const out: string[] = [];
  for (const d of ["src", "__tests__", "docs", "perf"]) walk(path.join(ROOT, d), out);
  for (const f of ["App.tsx", "app.json", "package.json", "tsconfig.json", "CLAUDE.md", ".gitignore", ".gitattributes", ".editorconfig"]) {
    const p = path.join(ROOT, f);
    if (fs.existsSync(p)) out.push(p);
  }
  return out;
}

const rel = (p: string) => path.relative(ROOT, p).replace(/\\/g, "/");

describe("S. repository hygiene", () => {
  it("S1 text files use LF line endings (no carriage return)", () => {
    const bad = projectTextFiles().filter((p) => fs.readFileSync(p).includes(13)).map(rel);
    expect(bad).toEqual([]);
  });

  it("S2 no text file starts with a byte-order mark", () => {
    const bad = projectTextFiles()
      .filter((p) => {
        const b = fs.readFileSync(p);
        return b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf;
      })
      .map(rel);
    expect(bad).toEqual([]);
  });

  it("S3 .gitattributes and .editorconfig pin LF", () => {
    const attrs = fs.readFileSync(path.join(ROOT, ".gitattributes"), "utf8");
    expect(attrs).toMatch(/^\* text=auto eol=lf$/m);
    const ec = fs.readFileSync(path.join(ROOT, ".editorconfig"), "utf8");
    expect(ec).toMatch(/^end_of_line = lf$/m);
    expect(ec).toMatch(/^charset = utf-8$/m);
  });
});
