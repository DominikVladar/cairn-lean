import Mathlib

namespace Cairn.Problems

/-- The invariant subspace problem for Hilbert spaces: https://cairn-commons.com/problems/invariant-subspace-problem -/
def invariant_subspace_problem : Prop := (
  ∀ (H : Type) [NormedAddCommGroup H] [InnerProductSpace ℂ H] [CompleteSpace H] [TopologicalSpace.SeparableSpace H], ¬ FiniteDimensional ℂ H → ∀ T : H →L[ℂ] H, ∃ M : Submodule ℂ H, IsClosed (M : Set H) ∧ M ≠ ⊥ ∧ M ≠ ⊤ ∧ ∀ x ∈ M, T x ∈ M
)

end Cairn.Problems
