import Mathlib

namespace Cairn.Problems

/-- The Erdős–Rado sunflower conjecture: https://cairn-commons.com/problems/sunflower-conjecture -/
def sunflower_conjecture : Prop := (
  ∀ k : ℕ, ∃ C : ℕ, ∀ (n : ℕ) (F : Finset (Finset ℕ)), (∀ A ∈ F, A.card = n) → C ^ n < F.card → ∃ S : Finset (Finset ℕ), S ⊆ F ∧ S.card = k ∧ ∃ Y : Finset ℕ, ∀ A ∈ S, ∀ B ∈ S, A ≠ B → A ∩ B = Y
)

end Cairn.Problems
