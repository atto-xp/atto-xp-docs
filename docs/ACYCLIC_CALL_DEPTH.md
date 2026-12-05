# Acyclic scalar call-depth model

For a finite statically resolved call graph with n functions, assume each function has an integer rank in [0,n) and every call edge strictly decreases that rank. The invariant `rank + active_depth <= n` holds at entry and is preserved on each nested call. Consequently, the maximum number of active source-level calls is n. Returning from a call removes its frame and restores the caller's previous invariant. Four UNSAT queries and a SAT chain witness check the entry, descending-call step, depth consequence and rank-zero case.

This is a conditional mathematical bound, not proof that any compiler builds a correct graph, computes ranks, bounds native stack bytes, eliminates allocations, or supports recursive AOT. It does not bound the total number of sequential calls. Evidence class: MODEL_ONLY. This restricted acyclic profile does not constrain the general language's recursion semantics.
