// This file tests the recipient.js file
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { inspect } from 'node:util';
import { Recipient } from '../js/models/Recipient.js';

describe('constructor: defaults and normal input', () => {
  test('Test 1: applies documented defaults when called with no argument', () => {
    const r = new Recipient();
    assert.equal(r.nickname, '');
    assert.equal(r.age, 'all');
    assert.equal(r.relationship, '');
    assert.deepEqual(r.interests, []);
    assert.equal(r.minPrice, 0);
    assert.equal(r.maxPrice, 100);
  });

  test('Test 2: keeps a supplied id, otherwise generates one', () => {
    assert.equal(new Recipient({ id: 'abc' }).id, 'abc');
    assert.match(new Recipient().id, /^r[a-z0-9]+$/);
  });

  test('Test 3: generated ids are unique across 5000 rapid constructions', () => {
    assert.equal(new Set(Array.from({ length: 5000 }, () => new Recipient().id)).size, 5000);
  });

  test('Test 4: coerces numeric strings to numbers (what the form hands over)', () => {
    const r = new Recipient({ minPrice: '10', maxPrice: '20.5' });
    assert.strictEqual(r.minPrice, 10); assert.strictEqual(r.maxPrice, 20.5);
  });

  test('Test 5: copies the interests array (no aliasing with the caller)', () => {
    const src = ['a'];
    const r = new Recipient({ interests: src });
    src.push('b');
    assert.deepEqual(r.interests, ['a']);
  });

  test('Test 6: boundary prices 0 and 10000 are accepted', () => {
    const r = new Recipient({ minPrice: 0, maxPrice: 10000 });
    assert.equal(r.minPrice, 0);
    assert.equal(r.maxPrice, 10000);
  });
});

describe('Bug 1: invalid prices must be rejected, not turned into NaN', () => {
  for (const bad of ['abc', NaN, Infinity, -Infinity, '', '   ', null, {}, [], -1, '-5']) {
    test(`Bug 1: minPrice ${inspect(bad)} -> throws`, () => {
      assert.throws(() => new Recipient({ minPrice: bad }), /minPrice/);
    });
  }

  test('Bug 1: maxPrice "abc" -> throws, and the message names the field', () => {
    assert.throws(() => new Recipient({ maxPrice: 'abc' }), /maxPrice/);
  });
});

describe('Bug 2:: interests: null / non-array', () => {
  test('Bug 2: null is treated as "no interests"', () => assert.deepEqual(new Recipient({ interests: null }).interests, []));
  test('Bug 2: a non-array (string) is rejected with a clear TypeError, not "is not iterable"', () => {
    assert.throws(() => new Recipient({ interests: 'gaming' }), err => err instanceof TypeError && /interests must be an array/.test(err.message));
  });
});

describe('updateDetails', () => {
  test('Test 7: merges changes and returns this (chainable)', () => {
    const r = new Recipient({ nickname: 'a' });
    assert.equal(r.updateDetails({ nickname: 'b' }), r);
    assert.equal(r.nickname, 'b');
  });

  test('Test 8: leaves untouched fields alone; undefined/null changes are no-ops', () => {
    const r = new Recipient({ nickname: 'a', age: 'teen' });
    r.updateDetails(undefined);
    r.updateDetails(null);
    assert.equal(r.nickname, 'a');
    assert.equal(r.age, 'teen');
  });

  test('Bug 3: applies the same numeric coercion as the constructor', () => {
    const r = new Recipient(); r.updateDetails({ minPrice: '5', maxPrice: '50' });
    assert.strictEqual(r.minPrice, 5); assert.strictEqual(r.maxPrice, 50);
  });

  test('Bug 3: rejects invalid prices and leaves the object unchanged (atomic update)', () => {
    const r = new Recipient({ nickname: 'a', minPrice: 1 });
    assert.throws(() => r.updateDetails({ nickname: 'changed', minPrice: 'abc' }), /minPrice/);
    assert.equal(r.nickname, 'a');
    assert.equal(r.minPrice, 1);
  });

  test('Bug 4: id is immutable', () => {
    const r = new Recipient({ id: 'keep' });
    r.updateDetails({ id: 'other' });
    assert.equal(r.id, 'keep');
  });

  test('Bug 5: interests array is copied, not aliased', () => {
    const r = new Recipient(); const arr = ['x'];
    r.updateDetails({ interests: arr }); arr.push('y');
    assert.deepEqual(r.interests, ['x']);
  });

  test('Bug 5: interests: null clears the list; a non-array is rejected', () => {
    const r = new Recipient({ interests: ['x'] });
    r.updateDetails({ interests: null }); assert.deepEqual(r.interests, []);
    assert.throws(() => r.updateDetails({ interests: 5 }), TypeError);
  });

  test('Bug 6: unknown fields are ignored (no arbitrary properties added)', () => {
    const r = new Recipient(); r.updateDetails({ isAdmin: true, __proto__: { x: 1 } });
    assert.equal('isAdmin' in r, false);
  });
});
