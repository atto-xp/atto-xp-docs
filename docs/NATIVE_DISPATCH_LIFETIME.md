# Native dispatch lifetime and quiescent destruction

**Status: proposed, not release certified.** Track [runtime issue #24](https://github.com/atto-xp/atto-xp-runtime/issues/24) and [draft runtime PR #27](https://github.com/atto-xp/atto-xp-runtime/pull/27). This contract must be checked against the *exact* shipped vendored C runtime before any iOS, Android or desktop release.

## Required ordering

1. **Active:** a button press is validated and enqueued while holding the app queue mutex. Before releasing that mutex, reserve an in-flight `post_drain` callback. The pointer and adapter context must remain alive until that callback exits.
2. **Close:** on the UI owner thread, invalidate the scene and tokens, stop new queue admissions and clear pending work. Previously admitted callbacks may still be executing.
3. **Detach:** the platform invalidates its original callback source/epoch, unregisters event sources, cancels delayed work where possible, and prevents any *new* caller from obtaining or using a raw `axp_app*`. Closing the C queue alone is **not** an external-reference retirement protocol.
4. **Quiesce:** destruction waits until every callback reserved before close has returned, without waiting for a UI event drain to execute. The `post_drain` hook must not synchronously block on that same UI owner thread.
5. **Destroy:** only after detachment and quiescence may the native app mutex, tables, runtime allocation and adapter state be freed. All later events must fail closed without dereferencing a retired pointer.

A condition variable protecting outstanding admitted callbacks solves the **admitted-callback/destroy overlap**, but it cannot save a caller that starts using the freed pointer *after* the adapter has returned ownership. The adapter must provide the external admission fence.

## Platform integration checklist

| Adapter | Ingress retirement | Required regression |
| --- | --- | --- |
| iOS/UIKit | Retire the original callback-origin identity, revoke the drain ticket and cancel queued UI closures before releasing the C owner | Delayed old-origin callback after same-address reuse, plus a worker paused between queue admission and `post_drain` |
| Android/JNI | Retire native host ownership and click listeners, remove queued Handler/Runnable tasks, and reject old generation/Activity callbacks before JNI/global-reference teardown | Cold-start Activity destroy/recreate with a paused native worker and stale Handler deliveries |
| Desktop (AppKit/GTK/Win32) | Retire platform event sources and owner epochs before native free; avoid raw-pointer capture by delayed UI closures | Close/reopen with pending native/UI drains, including forged Win32 messages and address reuse |

## Evidence required before merge/release

- Run the **real native C source** and its pause-after-admission regression on the exact PR head with ASan/UBSan; test TSan where supported. A deliberately removed in-flight wait must be detected by a negative control.
- Verify source SHA/tree and the actual executed workflow job/attempt, with nonempty named steps. Zero-step CI is runner admission failure, not proof of execution.
- Re-pin and verify every vendored C blob and lockfile separately for each consuming repository. Do not copy unreviewed private code across organizations.
- Prove adapter-specific callback origin, UI-thread scheduling, closure detachment, and post-destroy rejection on the actual platform. A host model alone is not a simulator/emulator or physical-device result.
- Require an independent review and administrator-verified branch protection. Do not automatically promote an AttoLang guest/backend evidence stage from a C host test.

## Negative test scenario

A worker obtains a valid button token, enters `axp_app_press`, enqueues the token and reserves its callback, then pauses immediately before the adapter's `post_drain`. The UI owner closes the scene and revokes ingress, then begins destruction. The worker is released and finishes the callback. Destruction must **not** complete before that callback has returned; the old token and any subsequently delivered event must remain rejected.

This protocol is a proposed integration requirement, **not** a claim that the current vendored iOS, Android, desktop, examples, or conformance runtime sources have implemented it.
