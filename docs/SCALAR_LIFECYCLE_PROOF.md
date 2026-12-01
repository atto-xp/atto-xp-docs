# Scalar lifecycle mathematical proof

This independent QF_LIA model represents the three-state scalar lifecycle
fixture shared by the six backend pins in the virtual-device source matrix.
The model is manually transcribed; the solver does not establish compiler
translation correctness or equivalence to the executable fixture.

The eight negated obligations cover range, valid-state preservation,
monotonicity, the absorbing retired state, invalid integer domains,
strict rank growth and the impossibility of three accepted transitions.
The last three queries are satisfiable witnesses for an ordinary two-step
path, direct retirement, and a rejected event that preserves state.

For arbitrary mathematical integers in the model, O1–O8 must be UNSAT;
W1–W3 must be SAT. Strict rank growth in the finite valid state set also
bounds the number of accepted transitions to two along any valid history.
There is no liveness guarantee: rejected events may repeat forever.

Evidence class: MODEL_ONLY. The abstraction has no actor scheduler, runtime
allocation, native callbacks, physical I/O, or target compiler. It does not
prove any native implementation, complete runtime or zero-GC behavior.
The source-level fixture and independent guest executions are recorded in
[compiler actor trace parity](COMPILER_ACTOR_TRACE_PARITY.md).

Run `z3 -smt2 formal/scalar-lifecycle.smt2` and require exactly eight
`unsat` lines followed by three `sat` lines. Unknown, error or unexpected
output fails the workflow. The local libz3 run matched this exact sequence
on the model blob 956f3d8563ee94a1ffe5fd216a36a9840fee9383.

## Pinned source-to-model bridge

The companion translator checks the exact public shared fixture's Git blob
b2e900250142f1d2b0a05d503427c1da5e1d5aec and parses only its first transition
function (nested integer equality conditionals and literal returns).
Continuation lowering preserves the stated sequential fallthrough semantics.
It appends two solver queries: equivalence with the handwritten transition
for all integer inputs (UNSAT for disagreement), and a nonzero transition
witness (SAT). The second fixture function is not translated. The small
translator is trusted code; its correctness is not mechanically proved.
This is source-to-model checking for the narrow grammar, not a compiler
refinement proof or a proof of runtime behavior.

A separate test-only mode changes the start transition in memory and requires a SAT disagreement with the unchanged reference. The ordinary path still checks the original Git blob and must prove UNSAT disagreement. The mutant is never written into the pinned source.

## Induction over arbitrary finite histories

The appended `formal/scalar-lifecycle-induction.smt2` checks base and inductive-step counterexample queries for `0 <= accepted` and `initial + accepted <= state`, with both states valid. Rejected events increment the accepted count by zero; accepted events increment it by one. Thus for any finite history starting at a valid state, accepted transitions are bounded by `3 - initial`, even when arbitrarily many rejected events intervene. A saturated budget cannot accept again. Four UNSAT obligations and one SAT reachable witness are required. This is an inductive invariant of the scalar model, not a proof of concurrent actor execution or liveness.
