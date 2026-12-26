import Mathlib

namespace Cairn.Problems

/-- The Černý conjecture on synchronizing automata: https://cairn-commons.com/problems/cerny-conjecture -/
def cerny_conjecture : Prop := (
  ∀ (n : ℕ) (α : Type) [Fintype α] (δ : Fin n → α → Fin n), (∃ w : List α, ∀ p q : Fin n, w.foldl δ p = w.foldl δ q) → ∃ w : List α, w.length ≤ (n - 1) ^ 2 ∧ ∀ p q : Fin n, w.foldl δ p = w.foldl δ q
)

end Cairn.Problems
