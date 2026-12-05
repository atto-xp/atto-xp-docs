# AttoXP architecture

AttoXP builds native desktop and mobile apps from AttoLang. Like React Native, it
draws with each platform's own widgets. Unlike React Native, there is no JavaScript
engine: `.atto` compiles ahead of time to machine code, and calls between guest and
host are direct C calls rather than asynchronous messages.

Flutter draws every pixel itself, so it looks the same everywhere. AttoXP does not:
a button is an `NSButton`, a `UIButton` or an `android.widget.Button`, so it picks up
the platform's look, text handling and accessibility, and can look slightly different
on each platform.

## How an app runs

```text
 app.atto ──oreslang-llvmc──> guest.ll ──clang──> machine code, one per target
                              (no target triple)

 ┌────────────── guest ───────────────┐
 │ pure i64 functions:                │
 │   init, update(state, action),     │
 │   node_count, node_kind, ...       │
 └──────▲──────────────────┬──────────┘
        │ scalars only     │
 ┌──────┴──────────────────▼──────────┐
 │ runtime (C)                        │
 │   pull view -> diff -> wire batch  │
 │   copy, validate whole batch       │
 │   commit on the UI thread          │
 │   press tokens, bounded queue      │
 └──────▲──────────────────┬──────────┘
        │ press token      │ create / set_text / remove
 ┌──────┴──────────────────▼──────────┐
 │ adapter: AppKit, GTK4, Win32,      │
 │ UIKit, or Android Views over JNI   │
 └────────────────────────────────────┘
```

Each press runs: the widget's click callback passes its token to `axp_app_press`;
the runtime checks the token and queues it; the UI thread checks it again, because
the button may be gone by then; the guest's `update` returns new state; the runtime
pulls the new view, diffs it, and commits only what changed.

## The guest boundary

A guest exports ten functions that take and return `i64`
([attoxp_guest_abi_v1.h](https://github.com/atto-xp/atto-xp-abi/blob/main/include/attoxp_guest_abi_v1.h)).
It cannot hand the host a pointer, closure, view or string, so nothing it returns can
act as authority. The runtime treats every value as untrusted and bounds-checks it.

| Export | Returns |
| --- | --- |
| `axp_guest_abi_major`, `axp_guest_abi_minor` | ABI version, which must be exactly 1.0 |
| `axp_guest_init` | Initial state |
| `axp_guest_update(state, action)` | Next state |
| `axp_guest_node_count(state)` | Number of nodes in the view, 1 to 128 |
| `axp_guest_node_kind(state, node)` | 1 column, 2 row, 3 text, 4 button |
| `axp_guest_node_parent(state, node)` | Parent index, or -1 for the root |
| `axp_guest_node_action(state, node)` | Action sent when pressed, or 0 |
| `axp_guest_node_text_len(state, node)` | Text length in bytes |
| `axp_guest_node_text_byte(state, node, pos)` | One UTF-8 byte of the text |

A node's parent must come earlier in the list, so a cycle cannot be expressed.

## What protects what

| Failure | What happens |
| --- | --- |
| Guest returns a bad kind, parent, length or byte | App is quarantined before any widget changes |
| Batch fails validation | Rejected whole; screen and revision are untouched |
| Adapter fails partway through a commit | App is quarantined and every token is revoked |
| Press on a removed button | Rejected as stale, including if queued before removal |
| Forged token, or another app's token | Rejected as stale |
| UI work attempted off the UI thread | Rejected before anything changes |
| App calls back in during a commit | Rejected as reentrant |
| Event queue full (64) | Press rejected; recovers once drained |

Quarantine is terminal: the app shows an error and accepts no more input.

Two guest failures are **not** contained, because a guest runs in-process: arithmetic
overflow compiles to a trap that aborts the process, and an infinite loop hangs the
UI thread. See [the limits](STATUS.md#limits).

## Two wire formats

- **Scene wire v1** (`attoxp_wire_v1.h`) describes a general widget tree. Apps built
  on the runtime use it.
- **Counter wire v1** ([COUNTER_WIRE_V1.md](COUNTER_WIRE_V1.md)) is the five-byte
  format of the hand-written counter slice in `axp_host_*_v1`.

They are separate on purpose and do not interact. `axp_ui_submit_v1` stays fail-closed
because it has no trusted caller context; external batches go through
`axp_app_submit`, which needs the host's app pointer.

## Repositories

| Repository | Owns |
| --- | --- |
| `atto-xp-abi` | Guest ABI, wire formats, C UI ABI |
| `atto-xp-runtime` | App runtime, handle table, smoke driver |
| `atto-xp-ui` | `ui.atto`, the vocabulary guests use |
| `atto-xp-examples` | Example apps and their compiled guest IR |
| `atto-xp-desktop` | AppKit, GTK4 and Win32 adapters |
| `atto-xp-ios` | UIKit adapter |
| `atto-xp-android` | Android Views adapter and JNI bridge |
| `atto-xp-build` | The `axp` CLI |
| `atto-xp-conformance` | Parity and negative tests |
| `atto-xp-docs` | This documentation |

Repositories share code through checked-in copies under `vendor/attoxp`, pinned by
`vendor.lock` and `SHA256SUMS`. The repositories are private and a workflow's default
token cannot read a sibling, so CI cannot fetch them at build time.


## Mobile actor integration (contract in progress)

Shared AttoLang mobile target ownership and data-only actor admission lives in [atto-platform.mobile](https://github.com/atto-lang/atto-platform.mobile). See [MOBILE_RUNTIME_BACKENDS.md](MOBILE_RUNTIME_BACKENDS.md) for iOS Swift/UIKit, Android JNI/Views, Java/ART feasibility and explicit current evidence limits. The existing simulator paths do **not** yet execute general background Atto actors.
