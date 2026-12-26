import Mathlib

namespace Cairn.Problems

/-- The twin prime conjecture and bounded prime gaps: https://cairn-commons.com/problems/twin-prime-conjecture -/
def twin_prime_conjecture : Prop := (
  ∀ n : ℕ, ∃ p : ℕ, n ≤ p ∧ Nat.Prime p ∧ Nat.Prime (p + 2)
)

end Cairn.Problems
