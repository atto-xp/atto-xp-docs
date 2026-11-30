# Compiler actor-trace parity baseline (2026-11-29)

This is a pinned source audit, not an execution receipt or a runtime-support matrix. The eight compiler repositories below expose the same Git blob for the finite lifecycle reference oracle. Six also expose the identical checker blob at `tests/check_actor_trace_v2.py`; Java and LLVM checker path/blob verification was not completed in this audit. This document does not claim that compiler-produced actors or native AttoXP adapters emit complete conforming traces.

| Backend | Pinned commit and model file | Model Git blob |
| --- | --- | --- |
| java | [`679ca441d2b4`](https://github.com/atto-lang/atto-source.java/blob/679ca441d2b4f964d93cc0fd1a798a991fba6cd4/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |
| rs | [`24c45aaac1d9`](https://github.com/atto-lang/atto-source.rs/blob/24c45aaac1d90b1d565c1e8afcc27609d3023e38/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |
| llvm | [`18b81eb491b5`](https://github.com/atto-lang/atto-source.llvm/blob/18b81eb491b50509aff28e29bc64e624d2c43ede/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |
| forge | [`124e303eda87`](https://github.com/atto-lang/atto-source.forge/blob/124e303eda87b80a972af822760af7ed17c78060/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |
| wasm | [`c830669b0554`](https://github.com/atto-lang/atto-source.wasm/blob/c830669b0554ff3642633f2520298fe7a527f483/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |
| net | [`9a4781b66719`](https://github.com/atto-lang/atto-source.net/blob/9a4781b6671971a01c2d520bdfaca7651e239374/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |
| cranelift | [`0f454568d3ab`](https://github.com/atto-lang/atto-source.cranelift/blob/0f454568d3ab1a509b9635f0551bd314b72cb445/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |
| js | [`60c94d08e3ba`](https://github.com/atto-lang/atto-source.js/blob/60c94d08e3ba7202bd1ba28dadd397fec257d673/tests/actor_trace_lifecycle_model.py) | `fd0759f4dc2bcbf63b8d4c503ce51c811ce24bb8` |

Directly verified checker blob for Rust, Forge, Wasm, .NET, Cranelift and JS: `02a42b5781947b87af0ee868aab177031d48d41a`. The [upstream model scope](https://github.com/atto-lang/atto-source.rs/blob/24c45aaac1d90b1d565c1e8afcc27609d3023e38/contracts/ACTOR_TRACE_LIFECYCLE_MODEL.md) describes 46,080 permutations per execution, including delivery, CONTROL fencing/discard, and write-locked receive, and six negative witnesses. These counts describe the upstream model, not newly executed AttoXP evidence.

## AttoXP refinement target

1. Treat the common actor trace contract as the reference for actor delivery and lifecycle; do not fork its semantics in platform adapters.
2. Bind accepted UI intent to the current scene identity, actor ownership/generation, revision and grant at delivery time. Record adapter commit/reject outcomes separately from actor delivery. All native UI effects remain on the platform UI thread.
3. Compare canonical success and rejection traces from actual compiler-generated guests. Include close/retirement, stale generation, duplicate settlement, ordered delivery and bounded mailbox behavior. Reference-model acceptance alone is not runtime proof.
4. Record source commit/tree, compiler identity, target, actual executed commands, trace digest and evidence class. Treat zero-step/no-runner CI as NOT_EXECUTED. Never promote model, host test, committed IR or simulator evidence to a stronger stage without corresponding execution.
5. Qualify allocation behavior independently: full AOT and zero-GC-capable execution are target requirements, not implications of trace parity. Do not claim JavaScript or any other backend meets these requirements solely because the oracle blob is shared.

Next: define an adapter-to-trace mapping against real runtime events and run the same compiled guest on each target where an actual toolchain and platform adapter are available. Missing backends remain explicitly unqualified. See [mobile execution boundaries](MOBILE_RUNTIME_BACKENDS.md) and [status](STATUS.md).
