import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
test('published native wire example is executable and returns 42',()=>{
 const run=spawnSync(process.execPath,[
   new URL('../bin/counter-wire-example.mjs',import.meta.url).pathname
 ],{encoding:'utf8',timeout:5000});
 assert.equal(run.status,0,run.stderr);
 assert.equal(run.stdout,'42\n');
 assert.equal(run.stderr,'');
});
test('docs pin same 5-byte signed little-endian ABI and native bounds',()=>{
 const contract=JSON.parse(readFileSync(
   new URL('../contracts/counter-wire-v1.json',import.meta.url),'utf8'));
 assert.equal(contract.wireWidthBytes,5);
 assert.equal(contract.endian,'little');
 assert.equal(contract.operand,'i32');
 assert.equal(contract.maxBatchOps,256);
 assert.equal(contract.maxCounterMagnitude,1000000);
 assert.deepEqual(contract.opcodes,{add:1,set:2,reset:3});
});
