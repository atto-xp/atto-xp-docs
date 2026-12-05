// Finite evidence-stage policy refinement against the REAL docs stage model.
// Never authenticates GitHub CI, signing, devices, or a compiled AttoLang guest.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkStageShape,checkStageChain,stages} from '../lib/stage_model.mjs';
const source=readFileSync(new URL('../lib/stage_model.mjs',import.meta.url),'utf8');
function claim(index,changes={}) {
  return {stage:stages[index],completedSteps:1,
    abiLinked:index>=1,compilerGuestRan:index>=2,
    simulatorRan:index>=3,hardwareRan:index>=4,
    independentReview:false,...changes};
}
function modelShape(c) {
  const index=stages.indexOf(c.stage);
  if(index<0 || !Number.isSafeInteger(c.completedSteps) ||
     c.completedSteps<=0)return 'NOT_EXECUTED_OR_INVALID';
  if(typeof c.independentReview!=='boolean')return 'INVALID';
  const observed=[c.abiLinked,c.compilerGuestRan,c.simulatorRan,c.hardwareRan];
  if(observed.some((value,i)=>typeof value!=='boolean'||
     value!==(index>=i+1)))return 'INVALID';
  return c.independentReview?'REVIEW_REQUIRED':'AWAITING_INDEPENDENT_REVIEW';
}
function verify(S,C,bound=5) {
  let checked=0,valid=0;
  const recurse=sequence=>{
    if(sequence.length) {
      const records=sequence.map(index=>claim(index));
      const expected=sequence.every((index,pos)=>index===pos)?
        'REVIEW_REQUIRED':'INVALID';
      assert.equal(C(records).classification,expected,
        'MODEL_MISMATCH chain '+sequence);
      checked++;
      if(expected==='REVIEW_REQUIRED')valid++;
    }
    if(sequence.length===bound)return;
    for(let i=0;i<stages.length;i++)recurse([...sequence,i]);
  };
  recurse([]);
  for(let stage=0;stage<stages.length;stage++) {
    for(const steps of [-1,0,1,2,Number.NaN,1.5]) {
      for(const review of [false,true]) {
        const r=claim(stage,{completedSteps:steps,independentReview:review});
        assert.equal(S(r).classification,modelShape(r),
          'MODEL_MISMATCH completed-steps stage '+stage+'/'+steps);
        checked++;
      }
    }
    for(const field of ['abiLinked','compilerGuestRan','simulatorRan','hardwareRan']) {
      const r=claim(stage,{[field]:!claim(stage)[field]});
      assert.equal(S(r).classification,modelShape(r),
        'MODEL_MISMATCH unexpected stage claim '+stage+'/'+field);
      checked++;
    }
  }
  assert.equal(C([]).classification,'INVALID');
  return {checked,valid};
}
const result=verify(checkStageShape,checkStageChain);
assert.ok(result.checked>=3900 && result.valid===5,
  'bounded stage graph insufficiently explored');
async function kill(name,oldText,newText) {
  assert.equal(source.split(oldText).length,2,'reviewed guard drift '+name);
  const mutation=source.replace(oldText,newText);
  const {checkStageShape:S,checkStageChain:C}=await import(
    'data:text/javascript;base64,'+Buffer.from(mutation).toString('base64'));
  let detected=false;
  try{verify(S,C,3);}
  catch(e) {
    if(e instanceof assert.AssertionError &&
      e.message.includes('MODEL_MISMATCH'))detected=true;
    else throw e; // A syntax/runtime failure is NOT an executed counterexample.
  }
  assert.ok(detected,'ESCAPED_MUTANT '+name);
}
await kill('stage-skip','if(!descriptor || descriptor.value!==stages[i])',
  'if(false)');
await kill('zero-steps-promoted','values.completedSteps<=0','false');
await kill('stage-claim-impersonation','bits.some((b,i)=>b!==expected[i])',
  'false');
console.log(JSON.stringify({classification:'DOCS_STAGE_MODEL_ONLY',
  finiteChecks:result.checked,acceptedChains:result.valid,
  actualSourceMutantsKilled:3,githubAuthenticity:'NOT_VERIFIED',
  attoGuest:'NOT_EXECUTED'}));
