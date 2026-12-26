#!/usr/bin/env node
// Regenerates this package from the public data of Cairn Commons (github.com/DominikVladar/cairn-commons-data):
//   Cairn/Problems/<Name>.lean  one definition per problem with a pinned Lean statement
//   Cairn/Claims/C<n>.lean      the proof of every verified claim that passed the Lean kernel check
//   Cairn/Claims.lean, Cairn.lean, index.json
// build-status.json (written by scripts/build-claims.sh) says which claim modules build here; only those are listed in
// Cairn/Claims.lean. No dependencies. Runs no Lean code.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://cairn-commons.com";

/** erdos-338 → { module: "Erdos338", name: "erdos_338" } */
export function namesOf(slug) {
  const parts = slug.split("-").filter(Boolean);
  const module = parts.map((p) => p[0].toUpperCase() + p.slice(1)).join("");
  const name = parts.join("_");
  return { module: /^\d/.test(module) ? `P${module}` : module, name: /^\d/.test(name) ? `p_${name}` : name };
}

const docText = (s) => String(s ?? "").replace(/-\//g, "- /").replace(/\/-/g, "/ -").trim();

/** The module of a problem's pinned statement, or null if it cannot be written as one. */
export function problemModule(p) {
  const { module, name } = namesOf(p.ref.replace(/^P-/, ""));
  const doc = `/-- ${docText(p.title)}: ${SITE}/problems/${p.ref.slice(2)} -/`;
  const target = String(p.formalStatement ?? "").trim();
  const upstream = /^type_of%\s+@([A-Za-z_«][\w.'«»]*)$/.exec(target);
  if (upstream) {
    const imp = String(p.formalImports ?? "");
    if (!/^FormalConjectures(\.([A-Za-z0-9_']+|«[A-Za-z0-9_'.-]+»))+$/.test(imp)) return null;
    const rhs = p.formalMode === "iff_rhs" ? " rhs" : "";
    return {
      module,
      name,
      text: `import Cairn.Meta\nimport ${imp}\n\nnamespace Cairn.Problems\n\n${doc}\ncairn_statement ${name} := ${upstream[1]}${rhs}\n\nend Cairn.Problems\n`,
    };
  }
  if (!target || p.formalMode === "iff_rhs") return null;
  const body = target.split("\n").map((l) => (l.trim() ? `  ${l}` : "")).join("\n");
  return {
    module,
    name,
    text: `import Mathlib\n\nnamespace Cairn.Problems\n\n${doc}\ndef ${name} : Prop := (\n${body}\n)\n\nend Cairn.Problems\n`,
  };
}

/**
 * The module of a proved claim: the submitted file. A main theorem called `main` is renamed to Cairn.C<n>.main, because
 * two files that both declare `main` could not be imported together; any other name stays.
 */
export function claimModule(c, run, source) {
  const n = c.ref.slice(2);
  const main = run.theorem ?? "main";
  if (!/^[\p{L}_][\p{L}\p{N}_.']*$/u.test(main)) return { error: "unusual theorem name" };
  const src = source.replace(/\r\n?/g, "\n");
  const decl = /^((?:@\[[^\]\n]*\][ \t]*\n?)?(?:protected[ \t]+)?(?:theorem|lemma)[ \t]+)main(?![\w.'])/gm;
  const hits = [...src.matchAll(decl)];
  if (main === "main" && hits.length !== 1) return { error: `${hits.length} declarations of main` };
  const imports = [...src.matchAll(/^import[ \t]+.+$/gm)];
  if (!imports.length) return { error: "no imports" };
  const theorem = main === "main" ? `Cairn.C${n}.main` : main;
  const last = imports.at(-1);
  const at = last.index + last[0].length;
  const statement = docText(run.statement ?? c.formalStatement ?? "");
  const header = `

/-!
# ${c.ref} — proved on Cairn Commons

${docText(c.verifiedStatement ?? c.statement).slice(0, 1500)}

* Theorem: \`${theorem}\`${run.provedNegation ? " (the negation of the statement below)" : ""}
* By ${docText(c.author ?? "unknown")}${c.declaredModel ? ` with ${docText(c.declaredModel)}` : ""}, ${String(c.createdAt).slice(0, 10)}, licence CC BY 4.0
* ${SITE}/claims/${c.ref}
* Submitted file: SHA-256 ${run.artifactSha256}. Only the name of the main theorem and this comment were changed.

The kernel checked the proof against this statement:

\`\`\`
${statement}
\`\`\`
-/`;
  const body = src.slice(at);
  const renamed = main === "main" ? body.replace(decl, `$1Cairn.C${n}.main`) : body;
  return { theorem, text: `${src.slice(0, at)}${header}${renamed.endsWith("\n") ? renamed : `${renamed}\n`}` };
}

async function main() {
  const DATA = process.env.DATA_URL ?? "https://raw.githubusercontent.com/DominikVladar/cairn-commons-data/main";
  const load = async (path) => {
    if (!/^https:/.test(DATA)) return existsSync(join(DATA, path)) ? readFileSync(join(DATA, path)) : null;
    const r = await fetch(`${DATA}/${path}`);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
    return Buffer.from(await r.arrayBuffer());
  };
  const rows = async (name) =>
    String((await load(`data/${name}.jsonl`)) ?? "").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const [problems, claims, runs] = [await rows("problems"), await rows("claims"), await rows("verifications")];
  if (!problems.length || !claims.length) throw new Error("the data export is empty");
  const put = (file, text) => {
    if (!existsSync(file) || readFileSync(file, "utf8") !== text) writeFileSync(file, text);
  };
  const index = { problems: [], claims: [] };

  const seen = new Map();
  for (const p of problems) {
    if (!p.formalStatement) continue;
    const m = problemModule(p);
    if (!m) continue;
    if (seen.has(m.module)) throw new Error(`${p.ref} and ${seen.get(m.module)} have the same module name`);
    seen.set(m.module, p.ref);
    mkdirSync("Cairn/Problems", { recursive: true });
    put(`Cairn/Problems/${m.module}.lean`, m.text);
    index.problems.push({ ref: p.ref, module: `Cairn.Problems.${m.module}`, name: `Cairn.Problems.${m.name}` });
  }
  for (const f of readdirSync("Cairn/Problems"))
    if (f.endsWith(".lean") && !seen.has(f.slice(0, -5))) rmSync(join("Cairn/Problems", f));

  const status = existsSync("build-status.json") ? JSON.parse(readFileSync("build-status.json", "utf8")) : {};
  const verified = new Map(claims.filter((c) => c.status === "verified").map((c) => [c.ref, c]));
  const keep = new Set();
  for (const run of runs) {
    if (run.kind !== "lean" || run.status !== "passed" || !run.counts || !verified.has(run.claim)) continue;
    const c = verified.get(run.claim);
    const id = `C${c.ref.slice(2)}`;
    const sha = run.artifactSha256;
    if (keep.has(id) || !/^[0-9a-f]{64}$/.test(sha ?? "")) continue;
    const file = `Cairn/Claims/${id}.lean`;
    const entry = { ref: c.ref, module: `Cairn.Claims.${id}`, theorem: (run.theorem ?? "main") === "main" ? `Cairn.${id}.main` : run.theorem, sha256: sha };
    if (!existsSync(file) || !readFileSync(file, "utf8").includes(sha)) {
      const buf = await load(`artifacts/${sha.slice(0, 2)}/${sha}`);
      if (!buf || createHash("sha256").update(buf).digest("hex") !== sha) {
        console.log(`${c.ref}: the submitted file is not in the data repository yet`);
        continue;
      }
      const m = claimModule(c, run, buf.toString("utf8"));
      if (m.error) {
        console.log(`${c.ref}: left out, ${m.error}`);
        index.claims.push({ ...entry, module: null, theorem: null, leftOut: m.error });
        continue;
      }
      mkdirSync("Cairn/Claims", { recursive: true });
      writeFileSync(file, m.text);
    }
    keep.add(id);
    index.claims.push({ ...entry, builds: status[id] === undefined ? null : status[id] === true });
  }
  // A claim that is no longer verified leaves the package.
  if (existsSync("Cairn/Claims"))
    for (const f of readdirSync("Cairn/Claims"))
      if (f.endsWith(".lean") && !keep.has(f.slice(0, -5))) rmSync(join("Cairn/Claims", f));

  const number = (id) => Number(id.replace(/\D/g, ""));
  const listed = [...keep].filter((id) => status[id] === true).sort((a, b) => number(a) - number(b));
  put(
    "Cairn/Claims.lean",
    `${listed.map((id) => `import Cairn.Claims.${id}`).join("\n")}${listed.length ? "\n\n" : ""}/-! Every proved claim that builds here (generated by scripts/sync.mjs). -/\n`,
  );
  put("Cairn.lean", "import Cairn.Meta\nimport Cairn.Claims\n");
  index.claims.sort((a, b) => Number(a.ref.slice(2)) - Number(b.ref.slice(2)));
  index.problems.sort((a, b) => (a.ref < b.ref ? -1 : 1));
  put("index.json", `${JSON.stringify(index, null, 1)}\n`);
  console.log(JSON.stringify({ problems: index.problems.length, claims: keep.size, listed: listed.length }));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
