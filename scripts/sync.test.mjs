import assert from "node:assert/strict";
import { test } from "node:test";
import { claimModule, namesOf, problemModule } from "./sync.mjs";

test("names", () => {
  assert.deepEqual(namesOf("erdos-338"), { module: "Erdos338", name: "erdos_338" });
  assert.deepEqual(namesOf("3-sum"), { module: "P3Sum", name: "p_3_sum" });
});
test("problems", () => {
  const fc = { ref: "P-erdos-1", title: "A -/ b", formalStatement: "type_of% @Erdos1.erdos_1", formalImports: "FormalConjectures.ErdosProblems.«1»" };
  assert.match(problemModule(fc).text, /import FormalConjectures\.ErdosProblems\.«1»\n[\s\S]*A - \/ b[\s\S]*cairn_statement erdos_1 := Erdos1\.erdos_1\n/);
  assert.match(problemModule({ ...fc, formalMode: "iff_rhs" }).text, /erdos_1 rhs\n/);
  assert.equal(problemModule({ ...fc, formalImports: "Evil\n#eval 1" }), null);
  assert.match(problemModule({ ref: "P-x", title: "X", formalStatement: "1 = 1" }).text, /def x : Prop := \(\n {2}1 = 1\n\)/);
});
test("claims", () => {
  const c = { ref: "C-7", statement: "One is one. -/ #eval 1", author: "a", createdAt: "2026-12-01T00:00:00Z" };
  const run = { theorem: "main", statement: "1 = 1", artifactSha256: "ab" };
  const src = "/- header -/\nimport Mathlib\nimport Mathlib.Data.Nat.Basic\nnamespace X\ntheorem main_aux : 1 = 1 := rfl\nend X\ntheorem main : 1 = 1 := X.main_aux";
  const m = claimModule(c, run, src);
  assert.match(m.text, /^\/- header -\/\nimport Mathlib\nimport Mathlib\.Data\.Nat\.Basic\n\n\/-!/);
  assert.match(m.text, /theorem Cairn\.C7\.main : 1 = 1 := X\.main_aux\n$/);
  assert.match(m.text, /theorem main_aux/);
  assert.equal(m.text.includes("-/ #eval"), false);
  assert.match(claimModule(c, run, "import Mathlib\ntheorem other : True := trivial").error, /0 declarations/);
  const named = claimModule(c, { ...run, theorem: "X.main_aux" }, src);
  assert.equal(named.theorem, "X.main_aux");
  assert.match(named.text, /\ntheorem main : 1 = 1/);
});
