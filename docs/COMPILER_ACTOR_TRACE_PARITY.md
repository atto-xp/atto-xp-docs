# Compiler actor-trace parity baseline (2026-11-30)

Pinned source audit, not an execution receipt or runtime-support matrix. All eight repositories expose byte-identical lifecycle reference model and checker files at the following commits. Their common Git blob IDs are respectively `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` and `02a42b5781947b87af0ee868aab177031d48d41a`. The shared contract Git blob is `732cf613c10a49bc75280f31ecfe6559614d4702`, also independently matched at all eight pins. The machine-readable [reference pin lock](../contracts/compiler-actor-trace-pins-v1.json) is validated offline by `node --test tests/compiler-actor-trace-pins.test.mjs`. No claim is made that compiler-produced actors or AttoXP native adapters emit complete conforming traces.

| Backend | Pinned commit and lifecycle model | Checker path |
| --- | --- | --- |
| java | [`20fc1a9ab586`](https://github.com/atto-lang/atto-source.java/blob/20fc1a9ab58623c058af2c652737db526ac89d92/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.java/blob/20fc1a9ab58623c058af2c652737db526ac89d92/scripts/check_actor_trace_v2.py) |
| llvm | [`ba13c9f4dc2a`](https://github.com/atto-lang/atto-source.llvm/blob/ba13c9f4dc2acceff33c4905e139f302c56a2d75/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.llvm/blob/ba13c9f4dc2acceff33c4905e139f302c56a2d75/tests/check_actor_trace_v2.py) |
| rs | [`33829a9df07f`](https://github.com/atto-lang/atto-source.rs/blob/33829a9df07fb10b2293497bd087c96c4a810a5a/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.rs/blob/33829a9df07fb10b2293497bd087c96c4a810a5a/tests/check_actor_trace_v2.py) |
| forge | [`8a42a0362e90`](https://github.com/atto-lang/atto-source.forge/blob/8a42a0362e9094813342697810cd2e4b25df1664/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.forge/blob/8a42a0362e9094813342697810cd2e4b25df1664/tests/check_actor_trace_v2.py) |
| wasm | [`b9ff9ae774f2`](https://github.com/atto-lang/atto-source.wasm/blob/b9ff9ae774f2ccc1623dce1b23ffecb5a36b55a3/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.wasm/blob/b9ff9ae774f2ccc1623dce1b23ffecb5a36b55a3/tests/check_actor_trace_v2.py) |
| net | [`0b905491b185`](https://github.com/atto-lang/atto-source.net/blob/0b905491b1854560274d14d94124eb0466b9ba39/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.net/blob/0b905491b1854560274d14d94124eb0466b9ba39/tests/check_actor_trace_v2.py) |
| cranelift | [`52279d14ba20`](https://github.com/atto-lang/atto-source.cranelift/blob/52279d14ba20508fdaa7b4cdc3d9c422c19a23f5/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.cranelift/blob/52279d14ba20508fdaa7b4cdc3d9c422c19a23f5/tests/check_actor_trace_v2.py) |
| js | [`c8894b47c7df`](https://github.com/atto-lang/atto-source.js/blob/c8894b47c7dfd80548715a153064ec9359284fdb/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.js/blob/c8894b47c7dfd80548715a153064ec9359284fdb/tests/check_actor_trace_v2.py) |

The [upstream model scope](https://github.com/atto-lang/atto-source.rs/blob/33829a9df07fb10b2293497bd087c96c4a810a5a/contracts/ACTOR_TRACE_LIFECYCLE_MODEL.md) describes 46,080 permutations per execution and six negative witnesses. A fresh [alternate hosted run 46542114899](https://github.com/attopl-co/atto-ci/actions/runs/46542114899) checked all three Git blob IDs and executed the identical model both normally and with optimized Python, requiring 46,080 permutations and six negative witnesses per invocation with identical output. This is MODEL_ONLY; the same three inputs are shared by all eight pins. It is not eight independent native executions.

## Related compiler integration

- LLVM #1233, Forge #442 and .NET #463 merged selectable-channel ordering/lifetime changes. This is relevant to asynchronous UI event delivery but does not prove AttoXP adapter FIFO or native guest behavior.
- Rust #939 qualifies a supported synchronous pipeline scope slice; Java #2155 is check-only ownership work; Wasm #407 is host stdout admission work.
- Cranelift #311 consolidates experimental linked native scalar AOT; JS #409 exercises a virtual-device lifecycle through generated ESM. Neither establishes AttoXP native actor parity.

## November 30 follow-up

All three reference inputs were matched again at these updated pins. Rust #926, LLVM #1225 and JS #414 report shared virtual-device admission fixture execution; Forge #444 adds native perf model work; Cranelift #313 checks readonly native AOT receipts. These are upstream integration reports, not AttoXP guest execution. The prior reference oracle receipt remains applicable to the same three identical input blobs.

## AttoXP refinement target

1. Treat the common actor trace contract as the reference for actor delivery and lifecycle; do not fork its semantics in platform adapters.
2. Bind accepted UI intent to the current scene identity, actor ownership/generation, revision and grant at delivery time. Record adapter commit/reject outcomes separately from actor delivery. All native UI effects remain on the platform UI thread.
3. Compare canonical success and rejection traces from actual compiler-generated guests. Include close/retirement, stale generation, duplicate settlement, ordered delivery and bounded mailbox behavior. Reference-model acceptance alone is not runtime proof.
4. Record source commit/tree, compiler identity, target, actual executed commands, trace digest and evidence class. Treat zero-step/no-runner CI as NOT_EXECUTED. Never promote model, host test, committed IR or simulator evidence to a stronger stage without corresponding execution.
5. Qualify allocation behavior independently: full AOT and zero-GC-capable execution are target requirements, not implications of trace parity. Do not claim JavaScript or any other backend meets these requirements solely because the oracle blob is shared.

Next: define an adapter-to-trace mapping against real runtime events and run the same compiled guest on each target where an actual toolchain and platform adapter are available. Missing backends remain explicitly unqualified. See [mobile execution boundaries](MOBILE_RUNTIME_BACKENDS.md) and [status](STATUS.md).
