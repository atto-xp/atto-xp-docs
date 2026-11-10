/* Documentation/reference stage dependency check, NOT a CI attestor. */
import {types} from 'node:util';
export const stages=Object.freeze([
  'reference-model','abi-link','atto-guest','simulator','physical-device'
]);
export function checkStageShape(claim) {
  try {
    if(!claim || typeof claim!=='object' || types.isProxy(claim) || Array.isArray(claim) ||
       Object.getPrototypeOf(claim)!==Object.prototype)
      return {classification:'INVALID'};
    const descriptors=Object.getOwnPropertyDescriptors(claim);
    const expectedFields=[
      'stage','completedSteps','abiLinked','compilerGuestRan',
      'simulatorRan','hardwareRan','independentReview'
    ];
    // Reflect.ownKeys is required: Object.keys ignores hidden Symbol keys,
    // allowing extra attacker-supplied receipt metadata through exact-shape admission.
    const actual=Reflect.ownKeys(descriptors);
    if(actual.length!==expectedFields.length ||
       actual.some(k=>typeof k!=='string' || !expectedFields.includes(k)) ||
       Object.values(descriptors).some(d=>!Object.hasOwn(d,'value')))
      return {classification:'INVALID'};
    const values=Object.fromEntries(
      Object.entries(descriptors).map(([k,d])=>[k,d.value]));
    const n=stages.indexOf(values.stage);
    if(n<0 || !Number.isSafeInteger(values.completedSteps) ||
       values.completedSteps<=0)
      return {classification:'NOT_EXECUTED_OR_INVALID'};
    const bits=[values.abiLinked,values.compilerGuestRan,
      values.simulatorRan,values.hardwareRan];
    if(bits.some(b=>typeof b!=='boolean') ||
       typeof values.independentReview!=='boolean')
      return {classification:'INVALID'};
    const expected=[n>=1,n>=2,n>=3,n>=4];
    if(bits.some((b,i)=>b!==expected[i]))
      return {classification:'INVALID'};
    return {classification:values.independentReview ?
      'REVIEW_REQUIRED' : 'AWAITING_INDEPENDENT_REVIEW'};
  } catch {
    return {classification:'INVALID'};
  }
}

/* A chain is source-model evidence ONLY. Reject stage-skipping, duplicates,
 * sparse/accessor receipts, and non-executed ancestors. This cannot verify
 * source SHA, actual GitHub job steps, signing, or physical devices. */
export function checkStageChain(chain) {
  try {
    if(types.isProxy(chain) || !Array.isArray(chain) || Object.getPrototypeOf(chain)!==Array.prototype ||
       chain.length===0 || chain.length>stages.length)
      return {classification:'INVALID'};
    const ds=Object.getOwnPropertyDescriptors(chain);
    if(Reflect.ownKeys(ds).length!==chain.length+1)
      return {classification:'INVALID'};
    for(let i=0;i<chain.length;i++) {
      const item=ds[i];
      if(!item || !Object.hasOwn(item,'value'))
        return {classification:'INVALID'};
      const record=item.value;
      const decision=checkStageShape(record).classification;
      if(decision!=='REVIEW_REQUIRED' &&
         decision!=='AWAITING_INDEPENDENT_REVIEW')
        return {classification:'INVALID'};
      const descriptor=Object.getOwnPropertyDescriptor(record,'stage');
      if(!descriptor || descriptor.value!==stages[i])
        return {classification:'INVALID'};
    }
    return {classification:'REVIEW_REQUIRED'};
  }catch{
    return {classification:'INVALID'};
  }
}
