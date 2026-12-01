import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const lock = JSON.parse(readFileSync(new URL('../contracts/compiler-actor-trace-pins-v1.json', import.meta.url), 'utf8'));
const doc = readFileSync(new URL('../docs/COMPILER_ACTOR_TRACE_PARITY.md', import.meta.url), 'utf8');
const names = ['cranelift', 'forge', 'java', 'js', 'llvm', 'net', 'rs', 'wasm'];
const sha = /^[0-9a-f]{40}$/;

function validate(value, markdown) {
  assert.equal(value.schema, 'attolang.atto-xp.compiler-actor-trace-pins/1');
  assert.equal(value.evidenceClass, 'MODEL_ONLY');
  assert.deepEqual(Object.keys(value.inputs).sort(), ['checker', 'contract', 'model']);
  assert.equal(value.inputs.model.path, 'tests/actor_trace_lifecycle_model.py');
  assert.equal(value.inputs.contract.path, 'contracts/actor-trace-v2.json');
  for (const input of Object.values(value.inputs)) {
    assert.match(input.blob, sha);
    assert.ok(markdown.includes(input.blob), 'document must identify each pinned blob');
  }
  assert.deepEqual(value.backends.map(x => x.backend).sort(), names);
  for (const item of value.backends) {
    assert.match(item.commit, sha);
    assert.equal(item.checkerPath, (item.backend === 'java' ? 'scripts' : 'tests') + '/check_actor_trace_v2.py');
    const prefix = 'https://github.com/atto-lang/atto-source.' + item.backend + '/blob/' + item.commit + '/';
    assert.ok(markdown.includes(prefix + value.inputs.model.path), 'model link drift: ' + item.backend);
    assert.ok(markdown.includes(prefix + item.checkerPath), 'checker link drift: ' + item.backend);
  }
}

test('exact eight-backend reference pin shape and documentation agreement', () => {
  validate(lock, doc);
});

test('missing or duplicate backend is rejected', () => {
  const missing = structuredClone(lock);
  missing.backends.pop();
  assert.throws(() => validate(missing, doc));
  const duplicate = structuredClone(lock);
  duplicate.backends[0] = duplicate.backends[1];
  assert.throws(() => validate(duplicate, doc));
});

test('shortened commit, invalid blob and wrong checker path are rejected', () => {
  for (const mutate of [
    x => { x.backends[0].commit = 'abc'; },
    x => { x.inputs.contract.blob = 'not-a-blob'; },
    x => { x.backends[0].checkerPath = 'tests/check_actor_trace_v2.py'; },
  ]) {
    const candidate = structuredClone(lock);
    mutate(candidate);
    assert.throws(() => validate(candidate, doc));
  }
});

test('reference scope cannot be promoted to native execution', () => {
  const candidate = structuredClone(lock);
  candidate.evidenceClass = 'NATIVE_GUEST';
  assert.throws(() => validate(candidate, doc));
});

test('documentation link drift is rejected', () => {
  assert.throws(() => validate(lock, doc.replace(lock.backends[0].commit, '0'.repeat(40)).replace(lock.backends[0].commit, '0'.repeat(40))));
});
