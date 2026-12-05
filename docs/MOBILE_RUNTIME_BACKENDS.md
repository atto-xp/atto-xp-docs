# Mobile runtime execution and trust boundaries

## Backend selection

| Target | Atto executable | Native boundary | Verified level |
| --- | --- | --- | --- |
| iOS Simulator arm64 | LLVM AOT code linked into the app | C ABI -> Swift/UIKit | Simulator smoke |
| iOS physical arm64 | Same planned native path | C ABI -> Swift/UIKit | **NOT EXECUTED** |
| Android emulator x86_64 | LLVM AOT code inside APK | C ABI -> JNI -> Android Views | Emulator smoke |
| Android arm64-v8a | LLVM AOT code | C ABI -> JNI -> Android Views | Build only |
| Android Java/ART | Proposed alternative; does not mean GraalVM JIT | DEX / Android libraries | **NOT EXECUTED** |

The existing simulator smokes run limited in-process, synchronous guest updates on the UI thread; they are not proof that general Atto actors run on iOS or Android. A working scalar preflight function is not equivalent to a secure native renderer.

## Value-only messages

The canonical reusable admission oracle is in [atto-platform.mobile](https://github.com/atto-lang/atto-platform.mobile). A queued intent carries only app/scene/owner/generation/revision identifiers, bounded encoded byte count and operation count. Native host data must establish its authority; guest-supplied IDs alone do not authenticate an actor. Never send UIKit/Android Views, function pointers, callbacks or JNI handles over Atto actor channels.

After every asynchronous hop, the native adapter must validate that the scene is foreground/alive, the current actor generation matches, the revision is current, the OS permission and signed entitlement still apply, and a trusted actor grant exists. Submit mutations only on UIKit's MainActor or Android's main Looper. A partially failed native mutation quarantines the scene and cancels pending work.

New adapter seams: [iOS](https://github.com/atto-xp/atto-xp-ios) and [Android](https://github.com/atto-xp/atto-xp-android). They currently provide host-side admissions/tests but are not wired into the existing production app event loop.

## Evidence and release

The target matrix is in `contracts/mobile-targets-v1.json`. It records reported scope, NOT independently authenticated compile/source provenance or mobile device receipts. Never upgrade a stage based on host reference tests, SDK compilation, an unsigned bundle, or a zero-step workflow. iOS/Android production signing and physical-device qualifications remain incomplete. The multi-platform LLVM compiler and runtime also need actor lowering and background scheduling before actor-mode parity can be claimed.
