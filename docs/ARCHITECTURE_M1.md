# AttoXP architecture M1

## Ownership and dependency graph

The ten private repositories separate ABI contracts, runtime ownership,
view-intent semantics, platform adapters, cross-platform conformance,
examples, builds, desktop exploration and documentation.

| Owner repository | Responsibility | Authoritative boundary |
| --- | --- | --- |
| `atto-xp-abi` | Numeric status and C wire ABI | ABI major/minor and explicit structs |
| `atto-xp-runtime` | Handles and actor dispatch | Generation, scene, owner, pin/retire |
| `atto-xp-ui` | Declarative commands | Full-batch validation and revision |
| `atto-xp-ios` | UIKit/Swift | Main actor and OS entitlements |
| `atto-xp-android` | Android Views/JNI | Main Looper, JNI and permissions |
| `atto-xp-conformance` | Security evidence | Non-promoting shape checks |
| `atto-xp-examples` | Guest fixture | Headless counter expected return 42 |
| `atto-xp-build` | Build plan | Source/target/compiler/signing constraints |
| `atto-xp-desktop` | Later GUI adapters | Native OS UI thread and lifecycle |
| `atto-xp-docs` | Contract decisions | Versioned, source-linked documentation |

### Trust boundaries

1. Actors exchange serializable commands/events only, never function objects,
   raw UI views, OS references or closures over lexical state.
2. The native table supplies unguessable identities and ties them to app,
   scene, actor, generation and handle kind; caller fields alone never grant
   capability. Close invalidates callbacks before physical retirement.
3. The native adapter copies borrowed command buffers, validates the ENTIRE
   transaction and rechecks identity/revision on the native main UI thread.
   Quarantine on irrecoverable mid-commit failure.
4. Runtime actor grant, OS permission and entitlement are checked for each
   sensitive operation, including after any async permission prompt.
5. Host reference, actual ABI-link, compiled AttoLang guest, simulator and
   physical hardware receipts are separate. `steps=[]` is NOT_EXECUTED.
6. Release binary signing and app-store restrictions are independent of
   source-level AttoLang or contract syntactic correctness.

### Current state

The M1 work is principally host reference and native *admission scaffolds*.
The Swift/Kotlin render methods intentionally return unsupported; the C
host models do not mutate platform views. No `.atto` target ABI link or
native application is established by these sources.
