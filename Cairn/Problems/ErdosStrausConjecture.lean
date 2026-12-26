import Mathlib

namespace Cairn.Problems

/-- The Erdős–Straus conjecture: https://cairn-commons.com/problems/erdos-straus-conjecture -/
def erdos_straus_conjecture : Prop := (
  ∀ n : ℕ, 2 ≤ n → ∃ x y z : ℕ, 0 < x ∧ 0 < y ∧ 0 < z ∧ (4 : ℚ) / (n : ℚ) = 1 / (x : ℚ) + 1 / (y : ℚ) + 1 / (z : ℚ)
)

end Cairn.Problems
