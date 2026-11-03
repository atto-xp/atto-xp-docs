/* Documentation/reference stage dependency check, NOT a CI attestor. */
export const stages=Object.freeze([
  'reference-model','abi-link','atto-guest','simulator','physical-device'
]);
export function checkStageShape({stage,completedSteps,abiLinked,
  compilerGuestRan,simulatorRan,hardwareRan,independentReview}) {
  const n=stages.indexOf(stage);
  if(n<0 || !Number.isSafeInteger(completedSteps) || completedSteps<=0)
    return {classification:'NOT_EXECUTED_OR_INVALID'};
  const bits=[abiLinked,compilerGuestRan,simulatorRan,hardwareRan];
  if(bits.some(b=>typeof b!=='boolean')) return {classification:'INVALID'};
  const expected=[n>=1,n>=2,n>=3,n>=4];
  if(bits.some((b,i)=>b!==expected[i])) return {classification:'INVALID'};
  return {classification:independentReview===true ?
    'REVIEW_REQUIRED' : 'AWAITING_INDEPENDENT_REVIEW'};
}
