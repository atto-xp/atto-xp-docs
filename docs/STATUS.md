# Status

AttoXP is at MVP: five apps written in AttoLang run on real native widgets on five
platforms. It is not ready for production apps; see [the limits](#limits).

## What runs

Each run operates the real widgets, reads back what they display, and checks a pinned
hash of every committed batch. A run waits until the platform reports the app on screen,
and fails if that never happens. Each app produces the same hash on every platform, so
all five commit identical bytes.

The on-screen readiness wait is merged on `main` for all five desktop/mobile
platforms, including the iOS simulator via
[atto-xp-ios#4](https://github.com/atto-xp/atto-xp-ios/pull/4).
This is simulator evidence on iOS, not a physical-device qualification.

| Platform | Widgets | Where it runs | Stage reached |
| --- | --- | --- | --- |
| macOS arm64 | AppKit | CI and local | `atto-guest`, native window |
| Linux x64 | GTK4 | CI, under Xvfb | `atto-guest`, native window |
| Windows x64 | Win32 | CI | `atto-guest`, native window |
| iOS Simulator arm64 | UIKit | CI | `simulator` |
| Android x86_64 | Android Views | CI, in an emulator | `simulator` |
| Android arm64-v8a | Android Views | Compiled by CI, never run | Build only |
| iOS device | UIKit | Not built | None |

No platform has reached `physical-device`.

Pinned results:

| App | Commits | Trace |
| --- | --- | --- |
| counter | 6 | `58f1557c4d2a2656` |
| navigation | 5 | `b4754ca0c17b347a` |
| volume, with a slider | 5 | `3293b7c6832af3e4` |
| theme, with a switch | 5 | `18bee7ff2560da3f` |
| greeting, with a text field | 5 | `7ab19400602ff7e5` |
| switch test, written in C | 5 | `18bee7ff2560da3f` |
| slider test, written in C | 6 | `d809efd4715b48ac` |

The two C tests are in `tests/` in each platform repository. They cover an app that
refuses a change, and slider values too large for a floating-point number. The switch
test and the theme app commit the same bytes, so their traces match.

## What protects it

- 18 hostile guests are tested, under ASan, UBSan and TSan.
- 200,000 mutated wire batches run under ASan and UBSan.
- 40,000 button rebuilds run in one scene without exhausting tokens.
- 20 of the 25 negative contract cases execute and are denied. The other five have
  written reasons in
  [mvp-negative-dispositions.json](https://github.com/atto-xp/atto-xp-conformance/blob/main/contracts/mvp-negative-dispositions.json):
  three cover capabilities ABI v1 does not have, and two need a real JVM and Swift
  runtime harness.

## Limits

**What apps can do**

- Widgets are column, row, text, button, switch, slider and text field only. There is no
  image, list, styling, gesture or navigation-bar support.
- A text field holds one line of at most 256 bytes, and an app can use at most 16 fields.
  The host keeps the text. An app can read it and show it in a label, but cannot keep a
  list of typed text, because its own state is one `i64`. Fields are not for passwords. See
  [the text field rules](https://github.com/atto-xp/atto-xp-abi/blob/main/docs/TEXT_FIELD.md).
- A slider holds whole numbers, with at most 1,000,000 steps. It reports its value when
  the user lets go, not during the drag. See
  [the slider rules](https://github.com/atto-xp/atto-xp-abi/blob/main/docs/SLIDER.md).
- On Android, each TalkBack step moves a slider by 5% of its range, so it can skip
  values. Arrow keys move it by one.
- App state is one `i64`, so anything larger has to be packed into it.
- A view is at most 128 nodes, 512 bytes of text per node and 256 operations per
  commit. A bigger view stops the app rather than splitting the commit.
- There is no hot reload and no way to call platform APIs from a guest.

**How guests run**

- The guest runs synchronously on the UI thread, so a slow `update` freezes the UI.
  Actors are not involved, because the LLVM backend has no general actor lowering yet.
- Arithmetic overflow traps and aborts the process, and an infinite loop hangs it.
  Runtime checks cannot contain either, because the guest is in-process machine code.
- Apps are first-party code bundled at build time. This is not the tenant isolation
  model, and it must not run untrusted guests.

**Evidence**

- CI cannot run the compiler. It lives in a private repository in another organization
  and source is not mirrored across organizations, so CI builds the committed
  `guest/*.ll` files. Their provenance records are written by `axp compile` on a
  developer machine and are not independently verified. To check them, rebuild with
  `make regen` in `atto-xp-examples` and diff.
- Shared code is vendored. `SHA256SUMS` proves a copy was not edited, not that it is
  current; run `axp vendor sync` after changing a source repository.
- `vendor.lock` records branch commits, which squash merges remove from `main`. Those
  commits stay reachable through their pull requests.
- Smoke runs operate the widgets from code. No run uses a real finger, VoiceOver or
  TalkBack, and no real Japanese or Chinese input method has been tried in a text field.
- Smoke runs show widgets working, not how they look. Layout has only been inspected in
  the screenshots CI saves, and there are no visual or accessibility tests.

**Shipping**

- Release signing is not implemented for iOS or Android; `axp package` refuses them.
- macOS packaging is ad-hoc signed and not notarized.
- Receipt checks in `atto-xp-conformance` stay non-promoting: they validate shape and
  cannot authenticate a run.

## Open questions

- The hand-written counter slices (`axp_host_*_v1`, `AttoXPCounterViewController`,
  `AttoXPCounterView`, `desktop_counter.c`) predate the runtime and overlap with it.
  Decide whether to retire them or keep them as reference.
- `atto-xp-examples/tools/llvm_scalar_compiler.mjs` compiles a restricted `.atto` subset
  without the real compiler. Decide whether CI should keep relying on it.
