import Mathlib

namespace Cairn.Problems

/-- The (binary) Goldbach conjecture: https://cairn-commons.com/problems/goldbach-conjecture -/
def goldbach_conjecture : Prop := (
  ∀ n : ℕ, 2 < n → Even n → ∃ p q : ℕ, Nat.Prime p ∧ Nat.Prime q ∧ p + q = n
)

end Cairn.Problems
