/* Host-only production-source mutation witnesses. Never an attestation. */
import {strict as assert} from 'node:assert';
import {spawnSync} from 'node:child_process';
import {mkdtemp, mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const sourcePath = fileURLToPath(new URL('../lib/stage_model.mjs', import.meta.url));
const testPath = fileURLToPath(new URL('../tests/stage_proxy_denial.test.mjs', import.meta.url));
const original = await readFile(sourcePath, 'utf8');
const tests = await readFile(testPath, 'utf8');
const mutants = [
  {
    label: 'CLAIM',
    guard: 'types.isProxy(claim) || ',
    expectedFailure: 'not ok 1 - untrusted claim proxies are denied before ANY reflection trap'
  },
  {
    label: 'CHAIN',
    guard: 'types.isProxy(chain) || !Array.isArray(chain) || Object.getPrototypeOf(chain)!==Array.prototype ||',
    replacement: '!Array.isArray(chain) || Object.getPrototypeOf(chain)!==Array.prototype ||',
    expectedFailure: 'not ok 2 - untrusted chain proxies are denied without array trap execution'
  },
  {
    label: 'SYMBOL_CLAIM',
    guard: 'Reflect.ownKeys(descriptors)',
    replacement: 'Object.keys(descriptors)',
    expectedFailure: 'not ok 6 - hidden Symbol field in a claim is rejected without executing an accessor'
  },
  {
    label: 'SYMBOL_CHAIN',
    guard: 'Reflect.ownKeys(ds).length!==chain.length+1',
    replacement: 'Object.keys(ds).length!==chain.length+1',
    expectedFailure: 'not ok 7 - hidden Symbol field in a stage array is rejected before processing claims'
  },
  {
    label: 'GUIDANCE_PROXY',
    guard: 'types.isProxy(chain) || !Array.isArray(chain) || Object.getPrototypeOf(chain)!==Array.prototype)',
    replacement: '!Array.isArray(chain) || Object.getPrototypeOf(chain)!==Array.prototype)',
    expectedFailure: 'not ok 8 - next stage guidance denies proxy arrays without reflection'
  },
  {
    label: 'GUIDANCE_SYMBOL',
    guard: 'Reflect.ownKeys(ds).length===1',
    replacement: 'Object.keys(ds).length===1',
    expectedFailure: 'not ok 9 - empty guidance chain rejects hidden Symbol metadata'
  }
];

for (const mutant of mutants) {
  // Fail closed if the production source moved or the mutation became vacuous.
  assert.equal(original.split(mutant.guard).length, 2,
    `expected exactly one live ${mutant.label} source guard`);
  const directory = await mkdtemp(join(tmpdir(), 'attoxp-proxy-mutant-'));
  try {
    await mkdir(join(directory, 'lib'));
    await mkdir(join(directory, 'tests'));
    await writeFile(join(directory, 'lib/stage_model.mjs'), original.replace(mutant.guard, mutant.replacement ?? ''));
    await writeFile(join(directory, 'tests/stage_proxy_denial.test.mjs'), tests);
    const result = spawnSync(process.execPath,
      ['--test', join(directory, 'tests/stage_proxy_denial.test.mjs')],
      {encoding: 'utf8', timeout: 15_000});
    assert.equal(result.error, undefined, `runner error for ${mutant.label}`);
    assert.equal(result.status, 1, `source mutant survived: ${mutant.label}`);
    assert.ok(result.stdout.includes(mutant.expectedFailure),
      `expected guard regression did not fail for ${mutant.label}: ${result.stdout}`);
    console.log(`ATTOXP_PROXY_${mutant.label}_SOURCE_MUTANT_KILLED=PASS`);
  } finally {
    await rm(directory, {recursive: true, force: true});
  }
}
