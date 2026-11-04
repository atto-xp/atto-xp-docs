# Source-free stage chain CLI

Run `node tools/check-stage-chain.mjs < stage-chain.json`. The CLI accepts
up to 64 KiB of UTF-8, parses JSON, and checks that stages form an ordered
chain beginning at `reference-model`, with positive step counts and
consistent stage-specific flags.

A structurally coherent chain exits zero and prints `REVIEW_REQUIRED`,
not `PASS`. Malformed, missing, out-of-order or zero-step claims exit 1 and
print `INVALID`.

This verifies only **claim shape**, never source SHA, executed Actions logs,
real LLVM guest compilation, codesigning, simulator or physical device.
