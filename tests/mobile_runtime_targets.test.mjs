import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const c=JSON.parse(readFileSync(new URL('../contracts/mobile-targets-v1.json',import.meta.url)));
test('mobile targets report only supported evidence stages',()=>{
  assert.equal(c.contract_version,1);
  assert.equal(c.actors.general_backend_lowering,'not_executed');
  assert.equal(c.actors.background_actor_ui_delivery,'not_executed');
  assert.equal(c.targets.length,4);
  for(const t of c.targets){
    assert.ok(['simulator','build_only','not_executed'].includes(t.last_reported_stage));
    assert.equal(t.physical_device_verified,false);
    assert.equal(t.release_signing_implemented,false);
  }
});
test('Android ART is not represented as proven Java/Graal guest execution',()=>{
  const android=c.targets.find(t=>t.name==='android-art-java');
  assert.equal(android.last_reported_stage,'not_executed');
  assert.equal(android.execution_backend,'Java/ART');
});
test('iOS simulator and Android emulator are separate from physical devices',()=>{
  assert.equal(c.targets.find(t=>t.name==='ios-simulator-arm64').last_reported_stage,'simulator');
  assert.equal(c.targets.find(t=>t.name==='android-emulator-x86_64').last_reported_stage,'simulator');
  assert.equal(c.targets.find(t=>t.name==='android-arm64-v8a').last_reported_stage,'build_only');
});
