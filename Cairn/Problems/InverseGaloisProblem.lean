import Mathlib

namespace Cairn.Problems

/-- The inverse Galois problem over Q: https://cairn-commons.com/problems/inverse-galois-problem -/
def inverse_galois_problem : Prop := (
  ∀ (G : Type) [Group G] [Finite G], ∃ (K : Type) (_ : Field K) (_ : Algebra ℚ K), FiniteDimensional ℚ K ∧ IsGalois ℚ K ∧ Nonempty ((K ≃ₐ[ℚ] K) ≃* G)
)

end Cairn.Problems
