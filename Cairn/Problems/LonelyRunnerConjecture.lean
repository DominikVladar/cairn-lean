import Mathlib

namespace Cairn.Problems

/-- The lonely runner conjecture: https://cairn-commons.com/problems/lonely-runner-conjecture -/
def lonely_runner_conjecture : Prop := (
  ∀ (k : ℕ) (u : Fin k → ℤ), (∀ i, u i ≠ 0) → ∃ t : ℝ, ∀ i, (1 : ℝ) / ((k : ℝ) + 1) ≤ |t * (u i : ℝ) - (round (t * (u i : ℝ)) : ℝ)|
)

end Cairn.Problems
