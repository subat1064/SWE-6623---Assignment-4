import test from 'node:test';
import assert from 'node:assert/strict';
import { GiftRecommender } from '../js/services/GiftRecommender.js';

// UT-01: only products inside the budget and suitable for a child are returned
test('UT-01: filter products with a budget of 10-20 for a child', () => {
  const products = [
    { price: 10, age: 'child' },
    { price: 20, age: 'all' },
    { price: 21, age: 'all' },
    { price: 15, age: 'adult' }
  ];
  const recipient = { minPrice: 10, maxPrice: 20, age: 'child' };
  const result = new GiftRecommender().filterProducts(products, recipient).map(p => p.price);
  assert.deepEqual(result, [10, 20]);
});

// UT-02: a product with no tags is ranked instead of crashing
test('UT-02: rank a product with missing interest tags', () => {
  const products = [{ title: 'Gaming Mouse', price: 20 }];
  const recipient = { interests: ['gaming'] };
  const result = new GiftRecommender().rankProducts(products, recipient);
  assert.equal(result.length, 1);
  assert.equal(result[0].matchScore, 0);
});

// UT-03: the search query is the recipient's interests joined with spaces
test('UT-03: generate a search query using gaming and art', () => {
  const recipient = { interests: ['gaming', 'art'] };
  const result = new GiftRecommender().createSearchQuery(recipient);
  assert.equal(result, 'gaming art');
});

// UT-04: matching products come first, and equal matches are ordered cheapest first
test('UT-04: rank products by matching interests, then by price', () => {
  const products = [
    { title: 'Cheap Puzzle', price: 10, tags: ['puzzles'] },
    { title: 'Gaming Mouse', price: 30, tags: ['gaming'] },
    { title: 'Gaming Headset', price: 20, tags: ['gaming'] }
  ];
  const recipient = { interests: ['gaming'] };
  const result = new GiftRecommender().rankProducts(products, recipient).map(p => p.title);
  assert.deepEqual(result, ['Gaming Headset', 'Gaming Mouse', 'Cheap Puzzle']);
});
