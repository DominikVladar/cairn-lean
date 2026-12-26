import Mathlib

namespace Cairn.Problems

/-- Conjecture about cardinality of Lindelöf spaces: https://cairn-commons.com/problems/paper-cardinality-lindelof -/
def paper_cardinality_lindelof : Prop := (
  type_of% @CardinalityLindelof.HasGδSingletons.lindelof_card
)

end Cairn.Problems
