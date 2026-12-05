import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = p => JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const matrix=read('../contracts/virtual-device-fixture-pins-v1.json');
const actors=read('../contracts/compiler-actor-trace-pins-v1.json');
const doc=readFileSync(new URL('../docs/COMPILER_ACTOR_TRACE_PARITY.md',import.meta.url),'utf8');
function validate(m) {
  assert.equal(m.schema,'attolang.atto-xp.virtual-device-fixture-pins/1');
  assert.equal(m.evidenceClass,'SOURCE_IDENTITY_ONLY');
  assert.deepEqual(m.fixtures.map(f=>f.name).sort(),['admission','lifecycle']);
  for(const f of m.fixtures) {
    assert.match(f.blob,/^[0-9a-f]{40}$/);
    assert.ok(f.backends.length>0 && f.backends.length<=actors.backends.length);
    assert.equal(new Set(f.backends.map(b=>b.backend)).size,f.backends.length);
    for(const b of f.backends) {
      assert.equal(b.commit,actors.backends.find(a=>a.backend===b.backend)?.commit);
      assert.match(b.path,/^[a-zA-Z0-9_./-]+\.atto$/);
      assert.ok(!b.path.split('/').includes('..'));
      assert.ok(doc.includes('https://github.com/atto-lang/atto-source.'+b.backend+'/blob/'+b.commit+'/'+b.path));
      assert.ok(doc.includes(f.blob));
    }
  }
}
test('fixture pins agree with compiler pins and documentation',()=>validate(matrix));
test('duplicate fixture backend, wrong pin and evidence promotion reject',()=>{
  for(const mutate of [
    m=>m.fixtures[0].backends.push(m.fixtures[0].backends[0]),
    m=>m.fixtures[0].backends[0].commit='0'.repeat(40),
    m=>m.evidenceClass='NATIVE_GUEST'
  ]) {const m=structuredClone(matrix); mutate(m);assert.throws(()=>validate(m));}
});
