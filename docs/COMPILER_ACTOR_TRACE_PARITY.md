# Compiler actor-trace parity baseline (2026-11-30)

Pinned source audit, not an execution receipt or runtime-support matrix. All eight repositories expose byte-identical lifecycle reference model and checker files at the following commits. Their common Git blob IDs are respectively `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` and `02a42b5781947b87af0ee868aab177031d48d41a`. The shared contract Git blob is `732cf613c10a49bc75280f31ecfe6559614d4702`, also independently matched at all eight pins. The machine-readable [reference pin lock](../contracts/compiler-actor-trace-pins-v1.json) is validated offline by `node --test tests/compiler-actor-trace-pins.test.mjs`. No claim is made that compiler-produced actors or AttoXP native adapters emit complete conforming traces.

| Backend | Pinned commit and lifecycle model | Checker path |
| --- | --- | --- |
| java | [`da996dba9d44`](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/scripts/check_actor_trace_v2.py) |
| llvm | [`a6a3dab5652b`](https://github.com/atto-lang/atto-source.llvm/blob/a6a3dab5652b111c82df627fb246506bdec8d34e/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.llvm/blob/a6a3dab5652b111c82df627fb246506bdec8d34e/tests/check_actor_trace_v2.py) |
| rs | [`e8a44e0d9611`](https://github.com/atto-lang/atto-source.rs/blob/e8a44e0d961191c5284bcb58d4962b573fe633dd/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.rs/blob/e8a44e0d961191c5284bcb58d4962b573fe633dd/tests/check_actor_trace_v2.py) |
| forge | [`44a1f3f53755`](https://github.com/atto-lang/atto-source.forge/blob/44a1f3f53755f46ad609f5571c4df6ce8af3edf0/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.forge/blob/44a1f3f53755f46ad609f5571c4df6ce8af3edf0/tests/check_actor_trace_v2.py) |
| wasm | [`a74cb1718bfa`](https://github.com/atto-lang/atto-source.wasm/blob/a74cb1718bfaf72d0cb7f1dec7828c72a62cf274/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.wasm/blob/a74cb1718bfaf72d0cb7f1dec7828c72a62cf274/tests/check_actor_trace_v2.py) |
| net | [`f350c13cafc4`](https://github.com/atto-lang/atto-source.net/blob/f350c13cafc48cacd5c891ae4cfbcbcae6e373ce/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.net/blob/f350c13cafc48cacd5c891ae4cfbcbcae6e373ce/tests/check_actor_trace_v2.py) |
| cranelift | [`51a99d54ee83`](https://github.com/atto-lang/atto-source.cranelift/blob/51a99d54ee831b812dee8631bd9584401d6b9410/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.cranelift/blob/51a99d54ee831b812dee8631bd9584401d6b9410/tests/check_actor_trace_v2.py) |
| js | [`e97a3002fe65`](https://github.com/atto-lang/atto-source.js/blob/e97a3002fe6551ebc24fccb60245996a9586c924/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.js/blob/e97a3002fe6551ebc24fccb60245996a9586c924/tests/check_actor_trace_v2.py) |

The [upstream model scope](https://github.com/atto-lang/atto-source.rs/blob/e8a44e0d961191c5284bcb58d4962b573fe633dd/contracts/ACTOR_TRACE_LIFECYCLE_MODEL.md) describes 46,080 permutations per execution and six negative witnesses. A fresh [alternate hosted run 46542114899](https://github.com/attopl-co/atto-ci/actions/runs/46542114899) checked all three Git blob IDs and executed the identical model both normally and with optimized Python, requiring 46,080 permutations and six negative witnesses per invocation with identical output. This is MODEL_ONLY; the same three inputs are shared by all eight pins. It is not eight independent native executions.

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

## Virtual-device fixture source identity

The [fixture pin matrix](../contracts/virtual-device-fixture-pins-v1.json) tracks verified source identity separately from the actor reference model. Missing rows mean not verified in this audit, not unsupported. These are source identities, not AttoXP runtime receipts.

| Fixture | Backend | Pinned source | Blob |
| --- | --- | --- | --- |
| admission | rs | [`e8a44e0d9611`](https://github.com/atto-lang/atto-source.rs/blob/e8a44e0d961191c5284bcb58d4962b573fe633dd/tests/virtual-hardware/vrtl_admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | llvm | [`a6a3dab5652b`](https://github.com/atto-lang/atto-source.llvm/blob/a6a3dab5652b111c82df627fb246506bdec8d34e/tests/fixtures/vrtl_admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | js | [`e97a3002fe65`](https://github.com/atto-lang/atto-source.js/blob/e97a3002fe6551ebc24fccb60245996a9586c924/tests/vrtl-lifecycle/admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | net | [`f350c13cafc4`](https://github.com/atto-lang/atto-source.net/blob/f350c13cafc48cacd5c891ae4cfbcbcae6e373ce/contracts/atto-parity-v1/vrtl_admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | java | [`da996dba9d44`](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/tests/vrtl-lifecycle/admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | forge | [`44a1f3f53755`](https://github.com/atto-lang/atto-source.forge/blob/44a1f3f53755f46ad609f5571c4df6ce8af3edf0/fixtures/vrtl-lifecycle/admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| lifecycle | java | [`da996dba9d44`](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/tests/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | llvm | [`a6a3dab5652b`](https://github.com/atto-lang/atto-source.llvm/blob/a6a3dab5652b111c82df627fb246506bdec8d34e/tests/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | forge | [`44a1f3f53755`](https://github.com/atto-lang/atto-source.forge/blob/44a1f3f53755f46ad609f5571c4df6ce8af3edf0/fixtures/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | js | [`e97a3002fe65`](https://github.com/atto-lang/atto-source.js/blob/e97a3002fe6551ebc24fccb60245996a9586c924/tests/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | net | [`f350c13cafc4`](https://github.com/atto-lang/atto-source.net/blob/f350c13cafc48cacd5c891ae4cfbcbcae6e373ce/contracts/atto-parity-v1/vrtl_lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | rs | [`e8a44e0d9611`](https://github.com/atto-lang/atto-source.rs/blob/e8a44e0d961191c5284bcb58d4962b573fe633dd/tests/virtual-hardware/vrtl_lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |

Both fixtures are shared by six checked main-branch backends. Extend the coverage only after verifying the same source and obtaining separate backend execution evidence.

.NET #470 has landed the matching source fixtures; the exact-head NativeAOT workflow was still queued at this audit. This matrix asserts source identity only, not new executed NativeAOT qualification. The earlier Java #2166 head was superseded by a current-base integration.

### Fresh scoped guest executions

- [Forge #447](https://github.com/atto-lang/atto-source.forge/pull/447): [alternate run 46556766971](https://github.com/attopl-co/atto-ci/actions/runs/46556766971), exact source head, native compiler build and admission/lifecycle guests passed.
- [Java #2169](https://github.com/atto-lang/atto-source.java/pull/2169): [alternate run 46557217356](https://github.com/attopl-co/atto-ci/actions/runs/46557217356), exact current-base source head, Maven build and JVM guests passed.
- [Rust #954](https://github.com/atto-lang/atto-source.rs/pull/954): [alternate run 46557388833](https://github.com/attopl-co/atto-ci/actions/runs/46557388833), exact source head, compiled Wasm guest target including lifecycle matrix passed.

These receipts qualify the respective fixture scope only, not entire backend CI, AttoXP native adapters or full AOT/zero-GC. The lock is still SOURCE_IDENTITY_ONLY for the virtual-device matrix. No independent Wasm runtime-carrier or Cranelift fixture is recorded.

### Wasm and Cranelift follow-up

At the updated Wasm and Cranelift main pins, all three actor-reference input blobs still match the shared contract. Wasm #410 integrates pooled scheduling modes and Cranelift #315 integrates a formal linked-AOT manifest change. These are upstream changes, not new AttoXP runtime receipts. Neither of the two repositories has been qualified here for the shared scalar guest fixtures. Rust-generated Wasm is not an independent second source compiler.
