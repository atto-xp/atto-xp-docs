# Runnable counter ABI wire specification

Five bytes per data-only command, little endian: 1-byte opcode and signed
32-bit operand. Opcode 1 ADD, 2 SET, 3 RESET (operand must be zero).
A transaction contains 1–256 commands, bounded counter magnitude 1,000,000,
and is validated fully before mutation. Ownership, generation, request ID and
revision are supplied outside this command buffer and verified by the runtime.

Run `node bin/counter-wire-example.mjs` for an executable contract example
that writes exact bytes, decodes them, and prints `42`. The Node test suite
runs that CLI in a child process. This is documentation-host execution,
not a compiled AttoLang guest, LLVM compiler result or native UI view.
