const assert = require('node:assert/strict');
const {Vor} = require('../js/vor-math.js');
for (const [angle,flag,needle] of [
  [90,'FROM',0],[100,'FROM',-1],[80,'FROM',1],[270,'TO',0],
  [280,'TO',1],[260,'TO',-1],[180,'OFF',0],[0,'OFF',0],
  [5,'OFF',0],[175,'OFF',0],[185,'OFF',0],[355,'OFF',0],
  [130,'FROM',-1],[89,'FROM',0.1],[269,'TO',-0.1]
]) assert.deepEqual(Vor.indication(angle,100),{flag,needle},`R-${angle}`);
assert.equal(Vor.norm(-180),180);
assert.equal(Vor.norm(359),-1);
assert.equal(Vor.position(219,200).flag,'OFF');
assert.equal(Vor.position(220,200).flag,'FROM');
for(const heading of [0,90,270]) {
  assert.deepEqual(Vor.position(300,200,heading),{radial:90,distance:100,flag:'FROM',needle:0});
}
console.log('PASS VOR: FROM, TO, OFF, station, deflection, north wrap and fixed position');
