import Mathlib

namespace Cairn.Problems

/-- The graceful tree conjecture (Ringel–Kotzig): https://cairn-commons.com/problems/graceful-tree-conjecture -/
def graceful_tree_conjecture : Prop := (
  ∀ (n : ℕ) (G : SimpleGraph (Fin n)), G.IsTree → ∃ f : Fin n → ℕ, Function.Injective f ∧ (∀ v, f v < n) ∧ ∀ u v u' v' : Fin n, G.Adj u v → G.Adj u' v' → Int.natAbs ((f u : ℤ) - (f v : ℤ)) = Int.natAbs ((f u' : ℤ) - (f v' : ℤ)) → (u = u' ∧ v = v') ∨ (u = v' ∧ v = u')
)

end Cairn.Problems
