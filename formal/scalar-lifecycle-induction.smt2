; Append to scalar-lifecycle.smt2 (uses its exact transition and step).
(declare-const initial Int)
(declare-const accepted Int)
(define-fun increment ((state Int) (event Int)) Int (ite (= (transition state event) 0) 0 1))
(define-fun invariant ((origin Int) (state Int) (count Int)) Bool
  (and (valid origin) (valid state) (<= 0 count) (<= (+ origin count) state)))
; Base case: zero accepted transitions at any valid initial state.
(push)
(assert (and (valid initial) (not (invariant initial initial 0))))
(check-sat)
(pop)
; Inductive step for any event, not a bounded trace enumeration.
(push)
(assert (invariant initial s accepted))
(assert (not (invariant initial (step s a) (+ accepted (increment s a)))))
(check-sat)
(pop)
; Consequence of invariant: at most 3-initial accepted transitions.
(push)
(assert (invariant initial s accepted))
(assert (> accepted (- 3 initial)))
(check-sat)
(pop)
; A saturated accepted budget cannot accept another event.
(push)
(assert (invariant initial s accepted))
(assert (= accepted (- 3 initial)))
(assert (= (increment s a) 1))
(check-sat)
(pop)
; Witness: two accepted transitions from stopped.
(push)
(assert (= initial 1))
(assert (= s 3))
(assert (= accepted 2))
(assert (invariant initial s accepted))
(assert (= (step (step initial 1) 2) s))
(check-sat)
(pop)
