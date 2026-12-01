# Compiler actor-trace parity baseline (2026-11-30)

Pinned source audit, not an execution receipt or runtime-support matrix. All eight repositories expose byte-identical lifecycle reference model and checker files at the following commits. Their common Git blob IDs are respectively `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` and `02a42b5781947b87af0ee868aab177031d48d41a`. The shared contract Git blob is `732cf613c10a49bc75280f31ecfe6559614d4702`, also independently matched at all eight pins. The machine-readable [reference pin lock](../contracts/compiler-actor-trace-pins-v1.json) is validated offline by `node --test tests/compiler-actor-trace-pins.test.mjs`. No claim is made that compiler-produced actors or AttoXP native adapters emit complete conforming traces.

| Backend | Pinned commit and lifecycle model | Checker path |
| --- | --- | --- |
| java | [`f1698af42b90`](https://github.com/atto-lang/atto-source.java/blob/f1698af42b908058d1ae09957e2c4bf3fe370f8d/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.java/blob/f1698af42b908058d1ae09957e2c4bf3fe370f8d/scripts/check_actor_trace_v2.py) |
| llvm | [`5e4e24054ad9`](https://github.com/atto-lang/atto-source.llvm/blob/5e4e24054ad99c06f717b66e040e1b9867f5a819/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.llvm/blob/5e4e24054ad99c06f717b66e040e1b9867f5a819/tests/check_actor_trace_v2.py) |
| rs | [`04c5398c5a99`](https://github.com/atto-lang/atto-source.rs/blob/04c5398c5a99c7dd331b7c449d7715ecd28b3b8a/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.rs/blob/04c5398c5a99c7dd331b7c449d7715ecd28b3b8a/tests/check_actor_trace_v2.py) |
| forge | [`830018d85320`](https://github.com/atto-lang/atto-source.forge/blob/830018d85320d1c1893c7327fbf6ea11ff341602/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.forge/blob/830018d85320d1c1893c7327fbf6ea11ff341602/tests/check_actor_trace_v2.py) |
| wasm | [`b9ff9ae774f2`](https://github.com/atto-lang/atto-source.wasm/blob/b9ff9ae774f2ccc1623dce1b23ffecb5a36b55a3/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.wasm/blob/b9ff9ae774f2ccc1623dce1b23ffecb5a36b55a3/tests/check_actor_trace_v2.py) |
| net | [`5d6bdaf1f373`](https://github.com/atto-lang/atto-source.net/blob/5d6bdaf1f3736827adde32923a6b823d7d25b40b/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.net/blob/5d6bdaf1f3736827adde32923a6b823d7d25b40b/tests/check_actor_trace_v2.py) |
| cranelift | [`33e23b0e6324`](https://github.com/atto-lang/atto-source.cranelift/blob/33e23b0e6324d36eebe3332ffb9ca5cfab58c514/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.cranelift/blob/33e23b0e6324d36eebe3332ffb9ca5cfab58c514/tests/check_actor_trace_v2.py) |
| js | [`d879ca4ee147`](https://github.com/atto-lang/atto-source.js/blob/d879ca4ee1475869afaa49d9b4b9a63f3afeb2ab/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.js/blob/d879ca4ee1475869afaa49d9b4b9a63f3afeb2ab/tests/check_actor_trace_v2.py) |

The [upstream model scope](https://github.com/atto-lang/atto-source.rs/blob/04c5398c5a99c7dd331b7c449d7715ecd28b3b8a/contracts/ACTOR_TRACE_LIFECYCLE_MODEL.md) describes 46,080 permutations per execution and six negative witnesses. A fresh [alternate hosted run 46542114899](https://github.com/attopl-co/atto-ci/actions/runs/46542114899) checked all three Git blob IDs and executed the identical model both normally and with optimized Python, requiring 46,080 permutations and six negative witnesses per invocation with identical output. This is MODEL_ONLY; the same three inputs are shared by all eight pins. It is not eight independent native executions.

## Related compiler integration

- LLVM #1233, Forge #442 and .NET #463 merged selectable-channel ordering/lifetime changes. This is relevant to asynchronous UI event delivery but does not prove AttoXP adapter FIFO or native guest behavior.
- Rust #939 qualifies a supported synchronous pipeline scope slice; Java #2155 is check-only ownership work; Wasm #407 is host stdout admission work.
- Cranelift #311 consolidates experimental linked native scalar AOT; JS #409 exercises a virtual-device lifecycle through generated ESM. Neither establishes AttoXP native actor parity.

## AttoXP refinement target

1. Treat the common actor trace contract as the reference for actor delivery and lifecycle; do not fork its semantics in platform adapters.
2. Bind accepted UI intent to the current scene identity, actor ownership/generation, revision and grant at delivery time. Record adapter commit/reject outcomes separately from actor delivery. All native UI effects remain on the platform UI thread.
3. Compare canonical success and rejection traces from actual compiler-generated guests. Include close/retirement, stale generation, duplicate settlement, ordered delivery and bounded mailbox behavior. Reference-model acceptance alone is not runtime proof.
4. Record source commit/tree, compiler identity, target, actual executed commands, trace digest and evidence class. Treat zero-step/no-runner CI as NOT_EXECUTED. Never promote model, host test, committed IR or simulator evidence to a stronger stage without corresponding execution.
5. Qualify allocation behavior independently: full AOT and zero-GC-capable execution are target requirements, not implications of trace parity. Do not claim JavaScript or any other backend meets these requirements solely because the oracle blob is shared.

Next: define an adapter-to-trace mapping against real runtime events and run the same compiled guest on each target where an actual toolchain and platform adapter are available. Missing backends remain explicitly unqualified. See [mobile execution boundaries](MOBILE_RUNTIME_BACKENDS.md) and [status](STATUS.md).
