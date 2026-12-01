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
