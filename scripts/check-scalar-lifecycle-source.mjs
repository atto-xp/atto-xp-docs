import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const source=readFileSync(new URL('../fixtures/scalar-lifecycle.atto',import.meta.url));
const blob=createHash('sha1').update('blob '+source.length+'\0').update(source).digest('hex');
assert.equal(blob,'b2e900250142f1d2b0a05d503427c1da5e1d5aec');
// Deliberately narrow translator: only the pinned transition function,
// not the second fixture function or the general AttoLang grammar.
function translateTransition(source) {
const text=source.toString('utf8').replace(/\/\/[^\n]*/g,'');
const end=text.indexOf('pub fnc lifecycle_fixture()');
assert.ok(end>0);
const prefix=text.slice(0,end).trim();
const rx=/\s+|[A-Za-z_][A-Za-z0-9_]*|[0-9]+|[():;,{}]/gy;
const tokens=[];
for(let pos=0;pos<prefix.length;) {
  rx.lastIndex=pos;
  const m=rx.exec(prefix);
  assert.ok(m,'unsupported token at '+pos);
  if(!/^\s/.test(m[0]))tokens.push(m[0]);
  pos=rx.lastIndex;
}
let i=0;
const take=()=>tokens[i++];
const expect=x=>assert.equal(take(),x);
for(const token of ['pub','fnc','lifecycle_transition','(','int','state',',','int','event',')',':','int','{'])expect(token);
function numeral() {
  const n=take();
  assert.match(n,/^[0-3]$/);
  return n;
}
function block(endToken,depth=0) {
  assert.ok(depth<8);
  const out=[];
  while(tokens[i]!==endToken) {
    const op=take();
    if(op==='return') {
      const value=numeral();expect(';');
      out.push({op,value});
      assert.equal(tokens[i],endToken,'return must end this block');
    } else if(op==='if') {
      const variable=take();
      assert.ok(variable==='state'||variable==='event');
      expect('eq');const value=numeral();expect('then');
      out.push({op,variable,value,body:block('fi',depth+1)});
    } else {
      assert.fail('unsupported statement: '+op);
    }
  }
  expect(endToken);
  return out;
}
const body=block('}');
assert.equal(i,tokens.length);
assert.equal(body.at(-1)?.op,'return');
function lower(statements,continuation) {
  let out=continuation;
  for(const x of [...statements].reverse()) {
    if(x.op==='return')out=x.value;
    else out='(ite (= '+(x.variable==='state'?'s':'a')+' '+x.value+') '+lower(x.body,out)+' '+out+')';
  }
  return out;
}
return lower(body,'0');
}
if (process.argv.includes('--mutation-test')) {
  const mutant=Buffer.from(source.toString('utf8').replace('if event eq 1 then return 2;', 'if event eq 1 then return 3;'));
  assert.notDeepEqual(mutant,source);
  const derived=translateTransition(mutant);
  const model=readFileSync(new URL('../formal/scalar-lifecycle.smt2',import.meta.url),'utf8');
  process.stdout.write(model+'\n(push)\n(assert (not (= (transition s a) '+derived+')))\n(check-sat)\n(pop)\n');
  process.exit(0);
}
const derived=translateTransition(source);
const model=readFileSync(new URL('../formal/scalar-lifecycle.smt2',import.meta.url),'utf8');
process.stdout.write(model+'\n(push)\n(assert (not (= (transition s a) '+derived+')))\n(check-sat)\n(pop)\n');
process.stdout.write('(push)\n(assert (not (= '+derived+' 0)))\n(check-sat)\n(pop)\n');
