/* Documentation/reference stage dependency check, NOT a CI attestor. */
export const stages=Object.freeze([
  'reference-model','abi-link','atto-guest','simulator','physical-device'
]);
export function checkStageShape(claim) {
  try {
    if(!claim || typeof claim!=='object' || Array.isArray(claim) ||
       Object.getPrototypeOf(claim)!==Object.prototype)
      return {classification:'INVALID'};
    const descriptors=Object.getOwnPropertyDescriptors(claim);
    const expectedFields=[
      'stage','completedSteps','abiLinked','compilerGuestRan',
      'simulatorRan','hardwareRan','independentReview'
    ];
    if(Object.keys(descriptors).sort().join('|')!==expectedFields.sort().join('|') ||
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
