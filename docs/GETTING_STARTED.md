# Getting started

This builds the counter example as a native app, then creates your own.

## Prerequisites

Clone the AttoXP repositories side by side, then build the CLI:

```sh
cargo build --release --manifest-path atto-xp-build/cli/Cargo.toml
export PATH="$PWD/atto-xp-build/cli/target/release:$PATH"
export ATTOXP_WORKSPACE="$PWD"
axp doctor
```

`axp doctor` shows which targets this machine can build.

| Target | Needs |
| --- | --- |
| `macos` | macOS with clang |
| `linux` | `clang`, `libgtk-4-dev` |
| `windows` | LLVM clang and the Windows SDK |
| `ios-sim` | Full Xcode with the iOS Simulator SDK |
| `android` | `ANDROID_HOME` with an NDK and CMake 3.22.1, JDK 17, a running emulator for `run` and `smoke` |

Compiling new `.atto` also needs the AttoLang compiler. Build `oreslang-llvmc` from
`oreslang-source.llvm` and set `ATTOXP_COMPILER` to its path. To build an example
unchanged you can skip this, because its compiled guest is committed.

## Run the counter

```sh
cd atto-xp-examples
axp run --target macos --app apps/counter
```

To click its real buttons, read back its real labels and check the result:

```sh
axp smoke --target macos --app apps/counter
# AXP_SMOKE PASS app=counter target=macos revision=6 trace=58f1557c4d2a2656
```

## Create an app

```sh
export ATTOXP_COMPILER=/path/to/oreslang-llvmc
axp new hello
axp run --target macos --app hello/apps/hello
```

This creates:

| File | Purpose |
| --- | --- |
| `apps/hello/main.atto` | Your app |
| `apps/hello/strings.axp` | Its text; generates `strings.atto` on each build |
| `apps/hello/smoke.c` | The script `axp smoke` drives |

An app is a reducer plus a description of its view. This is the update half of the
counter:

```text
pub fnc axp_guest_update(int count, int action): int {
  if (action == 1 && count < limit()) { return count + 1; } fi
  if (action == 2 && count > 0 - limit()) { return count - 1; } fi
  if (action == 3) { return 0; } fi
  return count;
}
```

The view half answers one question per function, such as "what kind is node 4?" See
[counter](https://github.com/atto-xp/atto-xp-examples/blob/main/apps/counter/main.atto)
and [navigation](https://github.com/atto-xp/atto-xp-examples/blob/main/apps/navigation/main.atto).

### Pin your smoke test

The first `axp smoke` on a new app fails on purpose, because `smoke.c` starts with no
pinned trace:

```text
AXP_SMOKE FAIL app=hello target=macos step=3 trace mismatch want=0000000000000000 got=ebf1d6004e0b2a74
```

Check the app behaves as you expect, then put the `got` value in `smoke.c`. Every other
platform must then produce the same bytes.

## Writing `.atto` for this compiler

The LLVM backend rejects what it cannot compile yet, rather than miscompiling it.
These limits shape how guests are written today:

- `if` is a flat guard: `if (x) { return y; } fi`. Combine conditions with `&&`
  instead of nesting, and move block locals into a helper function.
- A function may have at most 8 guarded returns; split longer ones.
- `/` and `%` are not lowered. `ui.dec_len` and `ui.dec_byte` format decimals.
- Strings cannot cross the guest boundary, which is why text lives in `strings.axp`.
- Top-level `pub fnc` declarations export plain symbol names; ones inside a
  `define module` do not, so guest exports go at the top level.

## Packaging

`axp package --target macos --app <dir>` produces an ad-hoc signed `.app` for local
use. It is not notarized. Release signing for iOS and Android is not implemented, and
`axp package` refuses those targets.
