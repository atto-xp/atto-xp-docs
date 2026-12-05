import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const actor=read('../contracts/compiler-actor-trace-pins-v1.json');
const fixture=read('../contracts/virtual-device-fixture-pins-v1.json');
const names=['cranelift','forge','java','js','llvm','net','rs','wasm'];
const sha=/^[0-9a-f]{40}$/;
assert.deepEqual(actor.backends.map(b=>b.backend).sort(),names);
assert.equal(actor.evidenceClass,'MODEL_ONLY');
assert.equal(fixture.evidenceClass,'SOURCE_IDENTITY_ONLY');
const allowedFixtures={
  java:['tests/vrtl-lifecycle/admission.atto','tests/vrtl-lifecycle/lifecycle.atto'],
  rs:['tests/virtual-hardware/vrtl_admission.atto','tests/virtual-hardware/vrtl_lifecycle.atto'],
  llvm:['tests/fixtures/vrtl_admission.atto','tests/vrtl-lifecycle/lifecycle.atto'],
  forge:['fixtures/vrtl-lifecycle/admission.atto','fixtures/vrtl-lifecycle/lifecycle.atto'],
  net:['contracts/atto-parity-v1/vrtl_admission.atto','contracts/atto-parity-v1/vrtl_lifecycle.atto'],
  js:['tests/vrtl-lifecycle/admission.atto','tests/vrtl-lifecycle/lifecycle.atto'],
  wasm:['tests/fixtures/vrtl-parity/admission.atto','tests/fixtures/vrtl-parity/lifecycle.atto']
};
const entries=[];
function add(b,path,blob) {
  assert.ok(names.includes(b.backend));
  assert.match(b.commit,sha);assert.match(blob,sha);
  entries.push({backend:b.backend,commit:b.commit,path,blob});
}
for(const b of actor.backends){
  assert.equal(actor.inputs.model.path,'tests/actor_trace_lifecycle_model.py');
  assert.equal(actor.inputs.contract.path,'contracts/actor-trace-v2.json');
  const checker=(b.backend==='java'?'scripts':'tests')+'/check_actor_trace_v2.py';
  assert.equal(b.checkerPath,checker);
  add(b,actor.inputs.model.path,actor.inputs.model.blob);
  add(b,checker,actor.inputs.checker.blob);
  add(b,actor.inputs.contract.path,actor.inputs.contract.blob);
}
assert.deepEqual(fixture.fixtures.map(f=>f.name).sort(),['admission','lifecycle']);
for(const f of fixture.fixtures){
  assert.deepEqual(f.backends.map(b=>b.backend).sort(),Object.keys(allowedFixtures).sort());
  for(const b of f.backends){
    const pin=actor.backends.find(x=>x.backend===b.backend);
    assert.equal(b.commit,pin?.commit);
    assert.equal(b.path,allowedFixtures[b.backend][f.name==='admission'?0:1]);
    add(b,b.path,f.blob);
  }
}
assert.equal(entries.length,38);
async function verify(e){
  const url='https://raw.githubusercontent.com/atto-lang/atto-source.'+e.backend+'/'+e.commit+'/'+e.path;
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)});
  assert.equal(r.status,200,e.backend+' '+e.path);
  const chunks=[];let size=0;
  for await(const part of r.body){
    size+=part.length;assert.ok(size<=1024*1024,'public blob size bound');
    chunks.push(part);
  }
  const bytes=Buffer.concat(chunks);
  const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert.equal(blob,e.blob,e.backend+' '+e.path);
  console.log('VERIFIED',e.backend,e.commit,e.path,blob);
}
for(let i=0;i<entries.length;i+=4)await Promise.all(entries.slice(i,i+4).map(verify));
console.log('PUBLIC_PIN_IDENTITIES_VERIFIED',entries.length);
