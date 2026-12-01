# Compiler actor-trace parity baseline (2026-11-30)

Pinned source audit, not an execution receipt or runtime-support matrix. All eight repositories expose byte-identical lifecycle reference model and checker files at the following commits. Their common Git blob IDs are respectively `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` and `02a42b5781947b87af0ee868aab177031d48d41a`. The shared contract Git blob is `732cf613c10a49bc75280f31ecfe6559614d4702`, also independently matched at all eight pins. The machine-readable [reference pin lock](../contracts/compiler-actor-trace-pins-v1.json) is validated offline by `node --test tests/compiler-actor-trace-pins.test.mjs`. No claim is made that compiler-produced actors or AttoXP native adapters emit complete conforming traces.

| Backend | Pinned commit and lifecycle model | Checker path |
| --- | --- | --- |
| java | [`da996dba9d44`](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/scripts/check_actor_trace_v2.py) |
| llvm | [`27a338d51641`](https://github.com/atto-lang/atto-source.llvm/blob/27a338d51641108b46ff56d2a276f10c949feefb/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.llvm/blob/27a338d51641108b46ff56d2a276f10c949feefb/tests/check_actor_trace_v2.py) |
| rs | [`fa44ff5702c6`](https://github.com/atto-lang/atto-source.rs/blob/fa44ff5702c66cf2fe2f4abcecdcba637ed4ea0f/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.rs/blob/fa44ff5702c66cf2fe2f4abcecdcba637ed4ea0f/tests/check_actor_trace_v2.py) |
| forge | [`603ce9972d10`](https://github.com/atto-lang/atto-source.forge/blob/603ce9972d10c2133be3a1337573a9abcc86b3c6/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.forge/blob/603ce9972d10c2133be3a1337573a9abcc86b3c6/tests/check_actor_trace_v2.py) |
| wasm | [`88458d9daedc`](https://github.com/atto-lang/atto-source.wasm/blob/88458d9daedcd8b9dc4ea1a284cbdc6a189d22bf/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.wasm/blob/88458d9daedcd8b9dc4ea1a284cbdc6a189d22bf/tests/check_actor_trace_v2.py) |
| net | [`3c8f71e6836a`](https://github.com/atto-lang/atto-source.net/blob/3c8f71e6836a98d33cae3c45c4e7495e5dc6cc9f/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.net/blob/3c8f71e6836a98d33cae3c45c4e7495e5dc6cc9f/tests/check_actor_trace_v2.py) |
| cranelift | [`51a99d54ee83`](https://github.com/atto-lang/atto-source.cranelift/blob/51a99d54ee831b812dee8631bd9584401d6b9410/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.cranelift/blob/51a99d54ee831b812dee8631bd9584401d6b9410/tests/check_actor_trace_v2.py) |
| js | [`8c8de617c3fa`](https://github.com/atto-lang/atto-source.js/blob/8c8de617c3fa20f6b6112cfe9742678c5c6754c7/tests/actor_trace_lifecycle_model.py) | [checker](https://github.com/atto-lang/atto-source.js/blob/8c8de617c3fa20f6b6112cfe9742678c5c6754c7/tests/check_actor_trace_v2.py) |

The [upstream model scope](https://github.com/atto-lang/atto-source.rs/blob/fa44ff5702c66cf2fe2f4abcecdcba637ed4ea0f/contracts/ACTOR_TRACE_LIFECYCLE_MODEL.md) describes 46,080 permutations per execution and six negative witnesses. A fresh [alternate hosted run 46542114899](https://github.com/attopl-co/atto-ci/actions/runs/46542114899) checked all three Git blob IDs and executed the identical model both normally and with optimized Python, requiring 46,080 permutations and six negative witnesses per invocation with identical output. This is MODEL_ONLY; the same three inputs are shared by all eight pins. It is not eight independent native executions.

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
| admission | rs | [`fa44ff5702c6`](https://github.com/atto-lang/atto-source.rs/blob/fa44ff5702c66cf2fe2f4abcecdcba637ed4ea0f/tests/virtual-hardware/vrtl_admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | llvm | [`27a338d51641`](https://github.com/atto-lang/atto-source.llvm/blob/27a338d51641108b46ff56d2a276f10c949feefb/tests/fixtures/vrtl_admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | js | [`8c8de617c3fa`](https://github.com/atto-lang/atto-source.js/blob/8c8de617c3fa20f6b6112cfe9742678c5c6754c7/tests/vrtl-lifecycle/admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | net | [`3c8f71e6836a`](https://github.com/atto-lang/atto-source.net/blob/3c8f71e6836a98d33cae3c45c4e7495e5dc6cc9f/contracts/atto-parity-v1/vrtl_admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | java | [`da996dba9d44`](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/tests/vrtl-lifecycle/admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | forge | [`603ce9972d10`](https://github.com/atto-lang/atto-source.forge/blob/603ce9972d10c2133be3a1337573a9abcc86b3c6/fixtures/vrtl-lifecycle/admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| admission | wasm | [`88458d9daedc`](https://github.com/atto-lang/atto-source.wasm/blob/88458d9daedcd8b9dc4ea1a284cbdc6a189d22bf/tests/fixtures/vrtl-parity/admission.atto) | `87cbbdcabc55fb25ffda29c54519769fd7f0a339` |
| lifecycle | java | [`da996dba9d44`](https://github.com/atto-lang/atto-source.java/blob/da996dba9d4448f42c80190d86030123673761ae/tests/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | llvm | [`27a338d51641`](https://github.com/atto-lang/atto-source.llvm/blob/27a338d51641108b46ff56d2a276f10c949feefb/tests/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | forge | [`603ce9972d10`](https://github.com/atto-lang/atto-source.forge/blob/603ce9972d10c2133be3a1337573a9abcc86b3c6/fixtures/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | js | [`8c8de617c3fa`](https://github.com/atto-lang/atto-source.js/blob/8c8de617c3fa20f6b6112cfe9742678c5c6754c7/tests/vrtl-lifecycle/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | net | [`3c8f71e6836a`](https://github.com/atto-lang/atto-source.net/blob/3c8f71e6836a98d33cae3c45c4e7495e5dc6cc9f/contracts/atto-parity-v1/vrtl_lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | rs | [`fa44ff5702c6`](https://github.com/atto-lang/atto-source.rs/blob/fa44ff5702c66cf2fe2f4abcecdcba637ed4ea0f/tests/virtual-hardware/vrtl_lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |
| lifecycle | wasm | [`88458d9daedc`](https://github.com/atto-lang/atto-source.wasm/blob/88458d9daedcd8b9dc4ea1a284cbdc6a189d22bf/tests/fixtures/vrtl-parity/lifecycle.atto) | `b2e900250142f1d2b0a05d503427c1da5e1d5aec` |

Both fixtures are shared by seven checked main-branch repositories. Extend the coverage only after verifying the same source and obtaining separate backend execution evidence.

.NET #470 has landed the matching source fixtures; the exact-head NativeAOT workflow was still queued at this audit. This matrix asserts source identity only, not new executed NativeAOT qualification. The earlier Java #2166 head was superseded by a current-base integration.

### Fresh scoped guest executions

- [Forge #447](https://github.com/atto-lang/atto-source.forge/pull/447): [alternate run 46556766971](https://github.com/attopl-co/atto-ci/actions/runs/46556766971), exact source head, native compiler build and admission/lifecycle guests passed.
- [Java #2169](https://github.com/atto-lang/atto-source.java/pull/2169): [alternate run 46557217356](https://github.com/attopl-co/atto-ci/actions/runs/46557217356), exact current-base source head, Maven build and JVM guests passed.
- [Rust #954](https://github.com/atto-lang/atto-source.rs/pull/954): [alternate run 46557388833](https://github.com/attopl-co/atto-ci/actions/runs/46557388833), exact source head, compiled Wasm guest target including lifecycle matrix passed.

These receipts qualify the respective fixture scope only, not entire backend CI, AttoXP native adapters or full AOT/zero-GC. The lock is still SOURCE_IDENTITY_ONLY for the virtual-device matrix. Wasm carrier execution is recorded below; Cranelift fixture qualification remains outstanding.

### Wasm and Cranelift follow-up

At the updated Wasm and Cranelift main pins, all three actor-reference input blobs still match the shared contract. Wasm #410 integrates pooled scheduling modes and Cranelift #315 integrates a formal linked-AOT manifest change. These are upstream changes, not new AttoXP runtime receipts. Cranelift has not been qualified here for the shared scalar guest fixtures. Rust-generated Wasm is not an independent second source compiler.

### Reproducible public source verification

The parity workflow now retrieves only the allowlisted public fixture/reference paths at their pinned immutable commit IDs and recomputes their Git blob SHA-1 from raw bytes. All 38 identities must match; missing files, timeouts, unexpected redirects and mismatches fail the check. It sends no private source or credentials to those repositories. This is not commit signature verification, a full tree check or a native execution receipt. The five updated compiler pins preserve the same reference and fixture blobs.

### Wasm32 carrier qualification

[Wasm #412](https://github.com/atto-lang/atto-source.wasm/pull/412) merged both byte-identical fixtures. Its [alternate exact-head run 46564041258](https://github.com/attopl-co/atto-ci/actions/runs/46564041258/job/142358404357) executed five successful steps, building the matching CMake LLVM compiler and executing both Wasm32 guests. The carrier exercises a distinct target path, not an independent compiler implementation. This is scoped upstream guest evidence, not AttoXP adapter or zero-GC qualification.

### Cranelift executed draft (not main)

[Cranelift #319](https://github.com/atto-lang/atto-source.cranelift/pull/319) at `14b9ae8d514fd18ca574b760d68368316ae1562d` has both matching fixture blobs and a [five-step executed alternate receipt](https://github.com/attopl-co/atto-ci/actions/runs/46564246818/job/142359087779), including the 36-case lifecycle matrix. It remains a draft with independent review pending. The [candidate receipt](../contracts/cranelift-fixture-candidate-v1.json) is intentionally separate from the seven-repository main lock. This is trusted scalar guest execution, not AOT or zero-GC certification. The offline candidate test checks metadata consistency, not live review or CI state.
