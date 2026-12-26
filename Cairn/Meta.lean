import Lean

/-!
`cairn_statement name := thm` defines `name` as the statement of the theorem `thm`, with its universe parameters.
`cairn_statement name := thm rhs` is for a yes/no question written as `answer(sorry) ↔ P`: it takes `P`, because the
unknown answer on the left is not something to prove.
-/

namespace Cairn

open Lean Elab Command

/-- `∀ xs, (a ↔ P xs)` ↦ `∀ xs, P xs` -/
private partial def iffRhs : Expr → Option Expr
  | .forallE n d b bi => (iffRhs b).map (.forallE n d · bi)
  | .mdata _ e => iffRhs e
  | e =>
    let args := e.getAppArgs
    if e.getAppFn.isConstOf ``Iff && args.size == 2 then some args[1]! else none

syntax (name := cairnStatement) (docComment)? "cairn_statement " ident " := " ident (&" rhs")? : command

@[command_elab cairnStatement] def elabCairnStatement : CommandElab := fun stx => do
  let `(command| $[$doc:docComment]? cairn_statement $name:ident := $thm:ident $[rhs%$rhs]?) := stx
    | throwUnsupportedSyntax
  let ci ← getConstInfo (← liftCoreM <| realizeGlobalConstNoOverloadWithInfo thm)
  let value ← if rhs.isNone then pure ci.type else
    match iffRhs ci.type with
    | some e => pure e
    | none => throwErrorAt thm "not of the form `answer ↔ P`"
  let full := (← getCurrNamespace) ++ name.getId
  liftCoreM <| addDecl <| .defnDecl {
    name := full, levelParams := ci.levelParams, type := .sort .zero, value
    hints := .abbrev, safety := .safe, all := [full] }
  if let some doc := doc then liftTermElabM <| addDocString full .missing doc

end Cairn
