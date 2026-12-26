import Mathlib

namespace Cairn.Problems

/-- Frankl's union-closed sets conjecture: https://cairn-commons.com/problems/union-closed-sets-conjecture -/
def union_closed_sets_conjecture : Prop := (
  ∀ (n : ℕ) (F : Finset (Finset (Fin n))), (∀ A ∈ F, ∀ B ∈ F, A ∪ B ∈ F) → (∃ A ∈ F, A.Nonempty) → ∃ x : Fin n, F.card ≤ 2 * (F.filter (fun A => x ∈ A)).card
)

end Cairn.Problems
