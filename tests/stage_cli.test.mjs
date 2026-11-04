import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const cli=new URL('../tools/check-stage-chain.mjs',import.meta.url).pathname;
const valid=[{
  stage:'reference-model',completedSteps:2,
  abiLinked:false,compilerGuestRan:false,simulatorRan:false,
  hardwareRan:false,independentReview:false
}];
test('stage CLI emits non-promoting review classification',()=>{
 const run=spawnSync(process.execPath,[cli],{input:JSON.stringify(valid)});
 assert.equal(run.status,0);
 assert.equal(run.stdout.toString().trim(),'REVIEW_REQUIRED');
});
test('stage CLI rejects zero-step and missing prerequisites',()=>{
 const bad=[{...valid[0],completedSteps:0}];
 const run=spawnSync(process.execPath,[cli],{input:JSON.stringify(bad)});
 assert.equal(run.status,1);
 assert.equal(run.stdout.toString().trim(),'INVALID');
});
test('stage CLI rejects malformed and empty JSON rather than claiming proof',()=>{
 for(const input of ['','[',JSON.stringify([{...valid[0],stage:'atto-guest'}])]){
  const run=spawnSync(process.execPath,[cli],{input});
  assert.equal(run.status,1);
  assert.equal(run.stdout.toString().trim(),'INVALID');
 }
});
