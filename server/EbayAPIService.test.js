import test from 'node:test';
import assert from 'node:assert/strict';
import { EbayAPIService } from '../js/services/EbayAPIService.js';

const service = new EbayAPIService();

test('UT-01: parseProductResponse converts eBay item data correctly', () => {
  const response = {
    itemSummaries: [
      {
        itemId: '123',
        title: 'Gaming Mouse',
        price: { value: '29.99' },
        condition: 'New'
      }
    ]
  };

  const result = service.parseProductResponse(response);

  assert.equal(result.length, 1);
  assert.equal(result[0].id, '123');
  assert.equal(result[0].title, 'Gaming Mouse');
  assert.equal(result[0].price, 29.99);
});

test('UT-02: parseProductResponse handles an empty response', () => {
  const result = service.parseProductResponse({});

  assert.deepEqual(result, []);
});

test('UT-03: handleAPIError reports the HTTP status', () => {
  assert.throws(
    () => service.handleAPIError({ status: 500 }),
    /500/
  );
});
test('UT-04: parseProductResponse handles an item with missing price', () => {
  const response = {
    itemSummaries: [
      {
        itemId: '456',
        title: 'Wireless Headphones',
        condition: 'New'
      }
    ]
  };

  assert.doesNotThrow(() => service.parseProductResponse(response));
});
test('UT-05: parseProductResponse rejects an invalid price', () => {
  const response = {
    itemSummaries: [
      {
        itemId: '789',
        title: 'Gaming Keyboard',
        price: { value: 'not-a-price' },
        condition: 'New'
      }
    ]
  };

  const result = service.parseProductResponse(response);

  assert.equal(Number.isNaN(result[0].price), false);
});