/**
 * S. Repository hygiene (Phase 5). Not a UI test: it reads the project files.
 *
 * S1  text files use LF line endings (no carriage return anywhere)
 * S2  no text file starts with a byte-order mark
 * S3  .gitattributes and .editorconfig pin LF, so a Windows checkout cannot bring CRLF back
 * S4  every export in src is used by another file (an export used only inside its own file is not exported)
 * S5  tsconfig keeps the strict flags on (the ones that cost nothing today must stay on)
 * S6  no color literal (hex or rgba) outside src/theme.ts: colors are theme tokens
 * S7  the shared ESLint setup is in place (config, lint script, dev dependencies only)
 * S8  no console output in src
 * S9  web is not supported: no web script, no web dependencies, and the README says so
 * S10 every relative link in README.md, CLAUDE.md and docs/ points to a file that exists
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

  it("S4 every export in src is used by another file", () => {
    const files: string[] = [];
    walk(path.join(ROOT, "src"), files);
    files.push(path.join(ROOT, "App.tsx"));
    const text = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, "utf8")]));
    const unused: string[] = [];
    for (const f of files) {
      for (const m of text[f].matchAll(/^export (?:const|function|type|interface|class|enum) (\w+)/gm)) {
        const re = new RegExp("\\b" + m[1] + "\\b");
        if (!files.some((g) => g !== f && re.test(text[g]))) unused.push(rel(f) + ":" + m[1]);
      }
    }
    expect(unused).toEqual([]);
  });

  it("S5 tsconfig keeps the strict flags on", () => {
    const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "tsconfig.json"), "utf8"));
    const o = cfg.compilerOptions;
    for (const flag of [
      "strict",
      "noImplicitReturns",
      "noFallthroughCasesInSwitch",
      "noImplicitOverride",
      "noUnusedLocals",
      "noUnusedParameters",
      "exactOptionalPropertyTypes",
      "noUncheckedIndexedAccess",
    ]) {
      expect([flag, o[flag]]).toEqual([flag, true]);
    }
    expect(o.allowUnreachableCode).toBe(false);
  });

  it("S6 no color literal outside src/theme.ts", () => {
    const files: string[] = [];
    walk(path.join(ROOT, "src"), files);
    files.push(path.join(ROOT, "App.tsx"));
    const found: string[] = [];
    for (const f of files) {
      if (rel(f) === "src/theme.ts") continue;
      fs.readFileSync(f, "utf8")
        .split("\n")
        .forEach((line, i) => {
          if (/["'`]#[0-9A-Fa-f]{3,8}["'`]|rgba?\(/.test(line)) found.push(rel(f) + ":" + (i + 1) + "  " + line.trim());
        });
    }
    expect(found).toEqual([]);
  });

  it("S7 the shared ESLint setup is in place", () => {
    expect(fs.existsSync(path.join(ROOT, "eslint.config.js"))).toBe(true);
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    expect(pkg.scripts.lint).toBe("eslint App.tsx src");
    expect(Object.keys(pkg.devDependencies)).toEqual(expect.arrayContaining(["eslint", "eslint-config-expo"]));
    expect(Object.keys(pkg.dependencies)).not.toEqual(expect.arrayContaining(["eslint", "eslint-config-expo"]));
    expect(fs.readFileSync(path.join(ROOT, "eslint.config.js"), "utf8")).toMatch(/"no-console": "error"/);
  });

  it("S9 web is not supported: no web script and no web dependencies", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    expect(Object.keys(pkg.scripts)).not.toContain("web");
    const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    for (const name of ["react-dom", "react-native-web", "@expo/metro-runtime"]) expect(deps).not.toContain(name);
    expect(fs.readFileSync(path.join(ROOT, "README.md"), "utf8")).toMatch(/web is not supported/i);
  });

  it("S10 every relative link in README, CLAUDE.md and docs points to an existing file", () => {
    const docs: string[] = [];
    walk(path.join(ROOT, "docs"), docs);
    const files = [path.join(ROOT, "README.md"), path.join(ROOT, "CLAUDE.md"), ...docs.filter((f) => f.endsWith(".md"))];
    const broken: string[] = [];
    for (const f of files) {
      const text = fs.readFileSync(f, "utf8").replace(/```[\s\S]*?```/g, "");
      for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = m[1].split("#")[0];
        if (!target || /^(https?:|mailto:)/.test(target)) continue;
        if (!fs.existsSync(path.resolve(path.dirname(f), target))) broken.push(rel(f) + " -> " + m[1]);
      }
    }
    expect(broken).toEqual([]);
  });

  it("S8 no console output in src", () => {
    const files: string[] = [];
    walk(path.join(ROOT, "src"), files);
    files.push(path.join(ROOT, "App.tsx"));
    const found = files.filter((f) => /\bconsole\.\w+\(/.test(fs.readFileSync(f, "utf8"))).map(rel);
    expect(found).toEqual([]);
  });
});
