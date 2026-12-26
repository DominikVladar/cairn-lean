import Mathlib

namespace Cairn.Problems

/-- The perfect cuboid problem: https://cairn-commons.com/problems/perfect-cuboid -/
def perfect_cuboid : Prop := (
  ¬ ∃ a b c d e f g : ℕ, 0 < a ∧ 0 < b ∧ 0 < c ∧ a ^ 2 + b ^ 2 = d ^ 2 ∧ a ^ 2 + c ^ 2 = e ^ 2 ∧ b ^ 2 + c ^ 2 = f ^ 2 ∧ a ^ 2 + b ^ 2 + c ^ 2 = g ^ 2
)

end Cairn.Problems
