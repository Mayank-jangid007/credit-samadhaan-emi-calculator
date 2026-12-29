import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEmi, validateInputs } from '../src/emi.js';

test('known loan: 5 lakh, 12% yearly, 60 months', () => {
  const result = calculateEmi(500000, 12, 60);
  assert.equal(result.emi, 11122);
  assert.equal(result.totalInterest, 167333);
  assert.equal(result.totalPayment, 667333);
});

test('zero interest splits the amount evenly', () => {
  const result = calculateEmi(120000, 0, 12);
  assert.equal(result.emi, 10000);
  assert.equal(result.totalInterest, 0);
});

test('one month tenure', () => {
  const result = calculateEmi(10000, 12, 1);
  assert.equal(result.emi, 10100);
});

test('validation rejects bad inputs', () => {
  assert.match(validateInputs(0, 12, 60), /amount/);
  assert.match(validateInputs(500000, -1, 60), /negative/);
  assert.match(validateInputs(500000, 12, 0), /Tenure/);
  assert.match(validateInputs(500000, 12, 12.5), /Tenure/);
  assert.equal(validateInputs(500000, 12, 60), null);
});

test('calculateEmi returns error instead of crashing', () => {
  assert.ok(calculateEmi(-5, 12, 60).error);
});
