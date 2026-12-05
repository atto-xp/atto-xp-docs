import test from 'node:test';
import assert from 'node:assert/strict';
import {checkStageShape, checkStageChain, nextRequiredStage, stages} from '../lib/stage_model.mjs';

const valid = (stage, n) => ({
  stage, completedSteps: 2, abiLinked: n >= 1,
  compilerGuestRan: n >= 2, simulatorRan: n >= 3,
  hardwareRan: n >= 4, independentReview: false
});

function hostile(value, count) {
  return new Proxy(value, {
    getPrototypeOf() { count.traps++; throw Error('prototype trap executed'); },
    ownKeys() { count.traps++; throw Error('keys trap executed'); },
    getOwnPropertyDescriptor() {
      count.traps++; throw Error('descriptor trap executed');
    },
    get() { count.traps++; throw Error('value trap executed'); }
  });
}

test('untrusted claim proxies are denied before ANY reflection trap', () => {
  const count = {traps: 0};
  const claim = hostile(valid(stages[1], 1), count);
  assert.equal(checkStageShape(claim).classification, 'INVALID');
  assert.equal(count.traps, 0);
});

test('untrusted chain proxies are denied without array trap execution', () => {
  const count = {traps: 0};
  const chain = hostile([valid(stages[0], 0)], count);
  assert.equal(checkStageChain(chain).classification, 'INVALID');
  assert.equal(count.traps, 0);
});

test('nested claim proxies cannot promote a valid-looking stage chain', () => {
  const count = {traps: 0};
  const nested = hostile(valid(stages[0], 0), count);
  assert.equal(checkStageChain([nested]).classification, 'INVALID');
  assert.equal(count.traps, 0);
});

test('revoked claim and chain proxies are denied without throwing', () => {
  const claim = Proxy.revocable(valid(stages[0], 0), {});
  const chain = Proxy.revocable([valid(stages[0], 0)], {});
  claim.revoke();
  chain.revoke();
  assert.equal(checkStageShape(claim.proxy).classification, 'INVALID');
  assert.equal(checkStageChain(chain.proxy).classification, 'INVALID');
});

test('ordinary non-proxy stage chain still remains non-promoting', () => {
  assert.equal(checkStageChain([
    valid(stages[0], 0), valid(stages[1], 1)
  ]).classification, 'REVIEW_REQUIRED');
});

test('hidden Symbol field in a claim is rejected without executing an accessor', () => {
  const claim = valid(stages[0], 0);
  let invoked = 0;
  Object.defineProperty(claim, Symbol('attacker'), {
    get() { invoked++; throw Error('symbol accessor executed'); }
  });
  assert.equal(checkStageShape(claim).classification, 'INVALID');
  assert.equal(invoked, 0);
});

test('hidden Symbol field in a stage array is rejected before processing claims', () => {
  const chain = [valid(stages[0], 0)];
  let invoked = 0;
  Object.defineProperty(chain, Symbol('attacker'), {
    get() { invoked++; throw Error('symbol accessor executed'); }
  });
  assert.equal(checkStageChain(chain).classification, 'INVALID');
  assert.equal(invoked, 0);
});

test('next stage guidance denies proxy arrays without reflection',()=>{
 const count={traps:0};
 assert.deepEqual(nextRequiredStage(hostile([],count)),{classification:'INVALID',stage:null});
 assert.equal(count.traps,0);
});
test('empty guidance chain rejects hidden Symbol metadata',()=>{
 const chain=[];
 Object.defineProperty(chain,Symbol('extra'),{value:1});
 assert.deepEqual(nextRequiredStage(chain),{classification:'INVALID',stage:null});
});
