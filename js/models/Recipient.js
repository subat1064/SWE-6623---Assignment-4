const EDITABLE = ['nickname', 'age', 'relationship', 'interests', 'minPrice', 'maxPrice'];

/** 
 * Converts a price-like value to a finite, non-negative number or throws a RangeError naming the field. 
 */
function toPrice(value, field) {
  const blank = value === null || (typeof value === 'string' && value.trim() === '');
  const n = (blank || typeof value === 'object') ? NaN : Number(value);
  if (!Number.isFinite(n) || n < 0) throw new RangeError(`${field} must be a finite number >= 0 (got ${String(value)})`);
  return n;
}

/** 
 * null/undefined -> []; arrays are copied; anything else is a TypeError. 
 */
function toInterests(value) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) throw new TypeError('interests must be an array');
  return [...value];
}

/** 
 * Validates and normalizes a partial set of fields. Returns only the fields that were supplied. 
 */
function normalize(changes) {
  const out = {};
  for (const key of EDITABLE) {
    if (!changes || !Object.prototype.hasOwnProperty.call(changes, key) || changes[key] === undefined) continue;
    const v = changes[key];
    out[key] = key === 'interests' ? toInterests(v)
      : (key === 'minPrice' || key === 'maxPrice') ? toPrice(v, key)
      : v;
  }
  return out;
}

export class Recipient {
  constructor({ id, nickname = '', age = 'all', relationship = '', interests = [], minPrice = 0, maxPrice = 100 } = {}) {
    this.id = id || ('r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7));
    Object.assign(this, { nickname, age, relationship, interests: [], minPrice: 0, maxPrice: 100 },
      normalize({ nickname, age, relationship, interests, minPrice, maxPrice }));
  }

  /** 
   * Applies validated changes atomically: if any field is invalid, nothing is modified. 
   */
  updateDetails(changes) {
    Object.assign(this, normalize(changes));
    return this;
  }
}
