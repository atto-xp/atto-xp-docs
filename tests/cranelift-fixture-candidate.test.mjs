import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const candidate=read('../contracts/cranelift-fixture-candidate-v1.json');
const main=read('../contracts/virtual-device-fixture-pins-v1.json');
function check(c){
 assert.equal(c.schema,'attolang.atto-xp.virtual-device-candidate/1');
 assert.equal(c.backend,'cranelift');
 assert.equal(c.classification,'EXECUTED_DRAFT_GUEST_ONLY');
 assert.equal(c.mergeQualification,'INDEPENDENT_REVIEW_PENDING');
 assert.match(c.head,/^[0-9a-f]{40}$/);
 assert.match(c.base,/^[0-9a-f]{40}$/);
 assert.notEqual(c.head,c.base);
 assert.deepEqual(c.fixtures.map(f=>f.name).sort(),['admission','lifecycle']);
 for(const f of c.fixtures){
  const canonical=main.fixtures.find(x=>x.name===f.name);
  assert.equal(f.blob,canonical.blob);
  assert.equal(f.path,'tests/fixtures/vrtl-parity/'+f.name+'.atto');
  assert.ok(!canonical.backends.some(x=>x.backend===c.backend),'draft must not be in main matrix');
 }
 assert.equal(c.receipt.repo,'attopl-co/atto-ci');
 assert.ok(Number.isSafeInteger(c.receipt.run)&&c.receipt.run>0);
 assert.ok(Number.isSafeInteger(c.receipt.job)&&c.receipt.job>0);
 assert.ok(c.receipt.executedSteps>0);
 assert.equal(c.receipt.lifecycleMatrixCases,36);
}
test('candidate guest receipt is explicitly separate from main-branch parity',()=>check(candidate));
test('unexecuted, promoted or drifted candidate metadata rejects',()=>{
 for(const change of [
  c=>c.receipt.executedSteps=0,
  c=>c.classification='NATIVE_AOT',
  c=>c.fixtures[0].blob='0'.repeat(40),
  c=>c.head=c.base
 ]){const c=structuredClone(candidate);change(c);assert.throws(()=>check(c));}
});
