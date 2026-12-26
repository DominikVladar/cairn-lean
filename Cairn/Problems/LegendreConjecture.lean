import Mathlib

namespace Cairn.Problems

/-- Legendre's conjecture: https://cairn-commons.com/problems/legendre-conjecture -/
def legendre_conjecture : Prop := (
  ∀ n : ℕ, 0 < n → ∃ p : ℕ, Nat.Prime p ∧ n ^ 2 < p ∧ p < (n + 1) ^ 2
)

end Cairn.Problems
