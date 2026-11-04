#!/usr/bin/env node
/* Non-promoting local evidence-shape CLI. Never asserts a genuine CI run. */
import {readFileSync} from 'node:fs';
import {checkStageChain} from '../lib/stage_model.mjs';
try {
  const input=readFileSync(0);
  if(input.byteLength===0 || input.byteLength>65536)
    throw new Error('stage chain input exceeds 64 KiB');
  const chain=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(input));
  const classification=checkStageChain(chain).classification;
  console.log(classification);
  if(classification!=='REVIEW_REQUIRED') process.exitCode=1;
} catch {
  console.log('INVALID');
  process.exitCode=1;
}
