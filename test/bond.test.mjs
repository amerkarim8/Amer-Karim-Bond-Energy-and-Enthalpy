import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import B from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');
const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('breaking four C-H bonds costs 1652 kJ', () => {
  const s = B.side([{ bond: 'C-H', count: 4 }]);
  assert.equal(s.total, 1652);
  assert.equal(s.items[0].energy, 413);
});

test('an empty side adds up to nothing', () => {
  assert.equal(B.side([]).total, 0);
  assert.equal(B.side([{ bond: 'C-H', count: 0 }]).total, 0);
});

test('methane burning comes out exothermic by about 800 kJ per mole', () => {
  const r = B.reaction(
    [{ bond: 'C-H', count: 4 }, { bond: 'O=O', count: 2 }],
    [{ bond: 'C=O', count: 2 }, { bond: 'O-H', count: 4 }]
  );
  assert.equal(r.broken.total, 2648);
  assert.equal(r.formed.total, 3450);
  assert.equal(r.enthalpy, -802);
  assert.equal(r.exothermic, true);
  assert.equal(r.label, 'طاردة للحرارة');
});

test('hydrogen burning is exothermic too', () => {
  const r = B.reaction([{ bond: 'H-H', count: 2 }, { bond: 'O=O', count: 1 }], [{ bond: 'O-H', count: 4 }]);
  assert.equal(r.enthalpy, 2 * 436 + 498 - 4 * 463);
  assert.equal(r.exothermic, true);
});

test('breaking a molecule into its atoms takes heat in, because nothing is formed', () => {
  const r = B.reaction([{ bond: 'C-H', count: 4 }], []);
  assert.equal(r.enthalpy, 4 * 413);
  assert.equal(r.exothermic, false);
  assert.equal(r.label, 'ماصة للحرارة');
});

test('ammonia synthesis comes out exothermic, which is why it is run cool', () => {
  const r = B.reaction([{ bond: 'N=N', count: 1 }, { bond: 'H-H', count: 3 }], [{ bond: 'N-H', count: 6 }]);
  assert.equal(r.enthalpy, 945 + 3 * 436 - 6 * 391);
  assert.equal(r.exothermic, true);
});

test('a reaction that changes nothing comes out at zero', () => {
  const r = B.reaction([{ bond: 'C-C', count: 2 }], [{ bond: 'C-C', count: 2 }]);
  assert.equal(r.enthalpy, 0);
  assert.equal(r.label, 'متعادلة');
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => B.bond('Xe-F'), /الرابطة لازم تكون من الجدول/);
  assert.throws(() => B.side([{ bond: 'C-H', count: -1 }]), /عدد الروابط مش ممكن يكون سالب/);
  assert.throws(() => B.side([{ bond: 'C-H', count: 1.5 }]), /عدد الروابط لازم يكون عدد صحيح/);
  assert.throws(() => B.reaction([], []), /مفيش روابط في الطرفين/);
  assert.throws(() => B.side('C-H'), /لازم تدخل الروابط كقائمة/);
});

test('the table holds the fourteen bonds the course uses', () => {
  const names = B.bonds().map((b) => b.name);
  assert.equal(names.length, 14);
  assert.ok(names.includes('C=O'));
  assert.equal(B.bond('N=N'), 945);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.BondEnergy);
  assert.equal(sandbox.BondEnergy.reaction([{ bond: 'H-H', count: 1 }], [{ bond: 'H-H', count: 1 }]).enthalpy, 0);
});

test('the page loads the same library and carries no energies of its own', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  ['BondEnergy.bonds', 'BondEnergy.reaction'].forEach((call) => {
    assert.ok(pageSource.includes(call), 'the page must call ' + call);
  });
  assert.ok(!/436|498|463/.test(pageSource), 'the page must not carry the energies itself');
});
