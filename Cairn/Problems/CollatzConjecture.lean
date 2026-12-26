import Mathlib

namespace Cairn.Problems

/-- The Collatz (3n + 1) conjecture: https://cairn-commons.com/problems/collatz-conjecture -/
def collatz_conjecture : Prop := (
  ∀ n : ℕ, 0 < n → ∃ k : ℕ, Nat.iterate (fun m : ℕ => if m % 2 = 0 then m / 2 else 3 * m + 1) k n = 1
)

end Cairn.Problems
