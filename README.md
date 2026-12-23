# AttoXP Documentation

Developer documentation, contract examples and security decisions.

**Start here:** [Getting started](docs/GETTING_STARTED.md), [architecture](docs/ARCHITECTURE.md), [status and limits](docs/STATUS.md).


## Scope

Document versioned ABI, actor/UI ownership boundaries, `.atto` examples, supported evidence stages and release restrictions.

## First AttoLang source

`src/contract_examples.atto` — A small, executable-intent reference of ABI version/revision guards.

## First acceptance milestone

Publish and independently review the M0 threat model and public API guidance; never imply native support from documentation or source-only examples.

## Project conventions

- Language: **AttoLang**, source extension `.atto`. Legacy `.ores` and older repository naming remain compatibility concerns outside this seed.
- Status per target, and what is not done: [STATUS.md](https://github.com/atto-xp/atto-xp-docs/blob/main/docs/STATUS.md). `.atto` files under `src/` are still pure policy references unless stated otherwise.
- Every native mutation must execute on the platform UI thread, after fresh lifecycle/ownership and relevant permission checks. Messages carry serializable values only, never native views or functions.
- Evidence classes are separate: source/host reference, ABI link, compiler-produced guest, simulator/emulator, and physical device. Zero-step CI is `NOT_EXECUTED`.

## Tracking and dependencies

See [M0 security and evidence gates](https://github.com/ores-truffle-oreslang/oreslang-platform-conformance/issues/329) and its [draft conformance contract](https://github.com/ores-truffle-oreslang/oreslang-platform-conformance/pull/330). Native and compiler work depends on existing AttoLang LLVM, Java/GraalVM, Wasm, .NET and Forge repositories; this repository does not fork a compiler. Cross-organization copying of private code is not authorized merely by linking these resources.

## Mobile native backend boundaries

See [mobile runtime, bridge and evidence](docs/MOBILE_RUNTIME_BACKENDS.md) and the machine-readable [mobile targets contract](contracts/mobile-targets-v1.json). This separates working LLVM iOS/Android simulator paths from proposed Java/ART compatibility and unverified physical-device/actor support.

## Compiler actor trace parity

See [the pinned eight-backend reference audit and AttoXP refinement targets](docs/COMPILER_ACTOR_TRACE_PARITY.md). Shared oracle source identity is not native guest or compiler execution evidence.
## Native dispatch lifetime

The [native callback quiescence contract](docs/NATIVE_DISPATCH_LIFETIME.md) documents shutdown ordering and platform-specific regression requirements for iOS, Android and desktop. It is a proposed release gate, not evidence of passing native guest/device tests.
