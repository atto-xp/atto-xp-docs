#!/usr/bin/env node
/* Runnable documented counter wire sample, not a native UI or compiler. */
import {readFileSync} from 'node:fs';
const file=new URL('../contracts/counter-wire-v1.json',import.meta.url);
const contract=JSON.parse(readFileSync(file,'utf8'));
if(contract.schema!=='attolang.attoxp.counter-wire/1' ||
   contract.wireWidthBytes!==5 || contract.endian!=='little' ||
   contract.operand!=='i32' || contract.maxBatchOps!==256)
  throw new Error('invalid published wire contract');
const operations=contract.example.operations;
if(!Array.isArray(operations) || operations.length<1 ||
   operations.length>contract.maxBatchOps)throw new Error('invalid example');
const bytes=Buffer.alloc(operations.length*5);
for(let i=0;i<operations.length;i++){
 const op=operations[i];
 if(!Number.isInteger(op.opcode) || op.opcode<1 || op.opcode>3 ||
    !Number.isInteger(op.operand) || op.operand < -2147483648 ||
    op.operand > 2147483647)throw new Error('unrepresentable wire operation');
 bytes[i*5]=op.opcode;bytes.writeInt32LE(op.operand,i*5+1);
}
let value=0;
for(let i=0;i<bytes.length;i+=5){
 const opcode=bytes[i],operand=bytes.readInt32LE(i+1);
 if(opcode===1)value+=operand;
 else if(opcode===2)value=operand;
 else if(opcode===3 && operand===0)value=0;
 else throw new Error('unsupported native operation');
 if(!Number.isSafeInteger(value) ||
    Math.abs(value)>contract.maxCounterMagnitude)
   throw new RangeError('counter overflow');
}
if(value!==contract.example.expected)throw new Error('document example mismatch');
process.stdout.write(String(value)+'\n');
