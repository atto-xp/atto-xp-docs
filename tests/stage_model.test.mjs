import test from 'node:test';
import assert from 'node:assert/strict';
import {stages,checkStageShape,nextRequiredStage} from '../lib/stage_model.mjs';
const subject=(stage,n)=>({stage,completedSteps:2,abiLinked:n>=1,
  compilerGuestRan:n>=2,simulatorRan:n>=3,hardwareRan:n>=4,
  independentReview:false});
test('five evidence stages can never self-promote',()=>{
  for(let i=0;i<stages.length;i++)
    assert.equal(checkStageShape(subject(stages[i],i)).classification,
      'AWAITING_INDEPENDENT_REVIEW');
});
test('review flag does not authenticate the evidence',()=>{
  assert.equal(checkStageShape({...subject(stages[4],4),
    independentReview:true}).classification,'REVIEW_REQUIRED');
});
test('zero step, forged stage and wrong level remain denied',()=>{
  assert.equal(checkStageShape({...subject(stages[2],2),
    completedSteps:0}).classification,'NOT_EXECUTED_OR_INVALID');
  assert.equal(checkStageShape({...subject('physical-device',4),
    hardwareRan:false}).classification,'INVALID');
  assert.equal(checkStageShape(subject('production',4)).classification,
    'NOT_EXECUTED_OR_INVALID');
});

test('accessor and prototype pollution do not trigger evaluation',()=>{
  const claim=subject(stages[1],1);let invoked=0;
  Object.defineProperty(claim,'stage',{enumerable:true,
    get(){invoked++;return stages[1];}});
  assert.equal(checkStageShape(claim).classification,'INVALID');
  assert.equal(invoked,0);
  assert.equal(checkStageShape(Object.create(subject(stages[1],1))).classification,'INVALID');
});
test('extra fields and nonboolean independentReview reject',()=>{
  assert.equal(checkStageShape({...subject(stages[0],0),extra:true}).classification,'INVALID');
  assert.equal(checkStageShape({...subject(stages[0],0),independentReview:'true'}).classification,'INVALID');
});

test('stage chain rejects skipping required ancestors and sparse job claims',async()=>{
  const {checkStageChain}=await import('../lib/stage_model.mjs');
  assert.equal(checkStageChain([
    subject(stages[0],0),subject(stages[1],1),subject(stages[2],2)
  ]).classification,'REVIEW_REQUIRED');
  assert.equal(checkStageChain([
    subject(stages[0],0),subject(stages[2],2)
  ]).classification,'INVALID');
  assert.equal(checkStageChain([
    subject(stages[0],0),subject(stages[0],0)
  ]).classification,'INVALID');
  assert.equal(checkStageChain([
    subject(stages[0],0),{...subject(stages[1],1),completedSteps:0}
  ]).classification,'INVALID');
});
test('malicious chain array accessors do not run',async()=>{
  const {checkStageChain}=await import('../lib/stage_model.mjs');
  const arr=[subject(stages[0],0)];let invoked=0;
  Object.defineProperty(arr,0,{enumerable:true,
    get(){invoked++;return subject(stages[0],0);}});
  assert.equal(checkStageChain(arr).classification,'INVALID');
  assert.equal(invoked,0);
});

test('reference guidance identifies next stage without authenticating any receipt',()=>{
  for(let n=0;n<stages.length;n++) {
    assert.deepEqual(nextRequiredStage(stages.slice(0,n).map((s,i)=>subject(s,i))),
      {classification:'NEXT_STAGE',stage:stages[n]});
  }
  assert.deepEqual(nextRequiredStage(stages.map((s,i)=>subject(s,i))),
    {classification:'REVIEW_REQUIRED',stage:null});
  for(const chain of [null,{},[subject(stages[2],2)],Array(1),
    Object.assign([],{extra:true}),[{...subject(stages[0],0),completedSteps:0}]])
    assert.deepEqual(nextRequiredStage(chain),{classification:'INVALID',stage:null});
});

test('exhaustive stage guidance only accepts exact prefixes with non-promoting decisions',()=>{
 let total=0,valid=0;
 function check(seq){
   const prefix=seq.every((v,i)=>v===i);
   const chain=seq.map(i=>subject(stages[i],i));
   const expected=prefix?(seq.length===stages.length?{classification:'REVIEW_REQUIRED',stage:null}:{classification:'NEXT_STAGE',stage:stages[seq.length]}):{classification:'INVALID',stage:null};
   assert.deepEqual(nextRequiredStage(chain),expected);
   total++;if(prefix)valid++;
   if(seq.length<stages.length)for(let i=0;i<stages.length;i++)check([...seq,i]);
 }
 check([]);assert.equal(total,3906);assert.equal(valid,6);
 assert.deepEqual(nextRequiredStage(Array(1000000000)),{classification:'INVALID',stage:null});
 console.log('STAGE_GUIDANCE_PREFIX_ORACLE_PASS cases='+total+' valid='+valid);
});
