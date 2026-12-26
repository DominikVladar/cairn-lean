import Mathlib

namespace Cairn.Problems

/-- Do odd perfect numbers exist?: https://cairn-commons.com/problems/odd-perfect-numbers -/
def odd_perfect_numbers : Prop := (
  ∀ n : ℕ, Nat.Perfect n → Even n
)

end Cairn.Problems
