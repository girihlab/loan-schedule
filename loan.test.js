const test = require('node:test');
const assert = require('node:assert/strict');
const { schedule, toCsv } = require('./loan.js');
const sum = (rows, k) => Math.round(rows.reduce((s, r) => s + r[k] * 100, 0));

test('annuity matches the standard formula', () => {
  const s = schedule({ principal: 100000, annualRate: 12, months: 12 });
  assert.equal(s.rows[0].payment, 8884.88);
  assert.equal(s.rows[0].interest, 1000);
  assert.equal(s.rows.length, 12);
});
test('differential payments fall every month', () => {
  const { rows } = schedule({ principal: 120000, annualRate: 12, months: 12, type: 'differential' });
  assert.deepEqual([rows[0].payment, rows[1].payment, rows[11].payment], [11200, 11100, 10100]);
});
test('principal always adds up and the balance ends at zero', () => {
  for (const type of ['annuity', 'differential']) for (const annualRate of [0, 0.1, 23.9, 60]) for (const months of [1, 7, 240]) {
    const s = schedule({ principal: 33333333.33, annualRate, months, type });
    assert.equal(sum(s.rows, 'principal'), 3333333333);
    assert.equal(s.rows.at(-1).balance, 0);
    assert.equal(sum(s.rows, 'payment'), Math.round(s.totalPaid * 100));
  }
});
test('rounding never ends a loan early', () => {
  for (const o of [{ principal: 39335.29, annualRate: 40.45, months: 284 }, { principal: 2704388.18, annualRate: 131.84, months: 185 }, { principal: 693, annualRate: 367.16, months: 543, type: 'differential' }]) assert.equal(schedule(o).rows.length, o.months);
});
test('extra payments shorten the loan', () => {
  const base = { principal: 100000, annualRate: 24, months: 36 };
  const a = schedule(base), b = schedule({ ...base, extra: 2000 });
  assert.ok(b.rows.length < 36 && b.totalInterest < a.totalInterest);
  assert.equal(b.rows.at(-1).balance, 0);
});
test('bad input', () => {
  const ok = { principal: 1000, annualRate: 10, months: 12 };
  for (const bad of [{ principal: 0 }, { principal: NaN }, { annualRate: -1 }, { months: 1.5 }, { months: 0 }, { extra: -5 }, { type: 'x' }]) assert.throws(() => schedule({ ...ok, ...bad }), RangeError);
});
test('csv', () => assert.equal(toCsv(schedule({ principal: 100, annualRate: 0, months: 1 })), 'month,payment,principal,interest,balance\n1,100.00,100.00,0.00,0.00\n'));
