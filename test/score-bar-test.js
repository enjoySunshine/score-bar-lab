import assert from "node:assert";
import {it} from "vitest";
import {scaleLinear, scaleLog, scalePow, scaleQuantile, scaleQuantize, scaleThreshold} from "d3-scale";

// The score bar draws scores in [2.4, 18.6] onto the track [15, 72].
// These tests pin the exact floating-point results, not merely approximate ones.

function linear() {
  return scaleLinear().domain([2.4, 18.6]).range([15, 72]);
}

it("linear(x) draws 9 at the exact fractional position", () => {
  assert.strictEqual(linear()(9), 38.222222222222214);
  assert(linear()(9) > 15);
  assert(linear()(9) < 72);
});

it("linear(x) without clamp draws 0 outside the track, to the left of 15", () => {
  const s = linear();
  assert.strictEqual(s(0), 6.555555555555557);
  assert(s(0) < s.range()[0]);
});

it("linear.clamp(true) pulls 0 back onto the track at 15, where 2.4 is drawn", () => {
  const s = linear().clamp(true);
  assert.strictEqual(s(0), 15);
  assert.strictEqual(s(0), s(2.4));
});

it("linear.invert(y) maps the track position 40 back to a score greater than 9", () => {
  const s = linear();
  assert.strictEqual(s.invert(40), 9.505263157894738);
  assert.strictEqual(s.invert(40) - 9, 0.5052631578947384);
});

it("linear.ticks(5) returns only 5, 10 and 15; neither domain endpoint is on them", () => {
  const s = linear();
  assert.deepStrictEqual(s.ticks(5), [5, 10, 15]);
  const ticks = s.ticks(5);
  assert.strictEqual(ticks.includes(2.4), false);
  assert.strictEqual(ticks.includes(18.6), false);
});

it("linear.nice() widens the domain to 2 and 20 and moves 9 left", () => {
  const niced = linear().nice();
  assert.deepStrictEqual(niced.domain(), [2, 20]);
  assert.strictEqual(niced(9), 37.16666666666667);
  assert.strictEqual(linear()(9) - niced(9), 1.055555555555543);
});

it("linear.nice() mutates the domain in place; copy() lets both positions coexist", () => {
  const unniced = linear();
  const niced = unniced.copy().nice();
  assert.strictEqual(unniced(9), 38.222222222222214);
  assert.strictEqual(niced(9), 37.16666666666667);
  assert.deepStrictEqual(unniced.domain(), [2.4, 18.6]);
  assert.deepStrictEqual(niced.domain(), [2, 20]);
  assert.strictEqual(unniced.nice()(9), 37.16666666666667);
});

it("log(x) draws 10 and 100 a hair above the round numbers, and 2 off the integers", () => {
  const s = scaleLog().domain([1, 1000]).range([0, 30]);
  assert.strictEqual(s(10), 10.000000000000002);
  assert.strictEqual(s(10) - 10, 1.7763568394002505e-15);
  assert.strictEqual(s(100), 20.000000000000004);
  assert.strictEqual(s(100) - 20, 3.552713678800501e-15);
  assert.strictEqual(s(2), 3.0102999566398116);
});

it("pow.exponent(0.4) draws 9 and 1 between, not on, the range endpoints", () => {
  const s = scalePow().exponent(0.4).domain([0, 16]).range([4, 28]);
  assert.strictEqual(s(9), 23.066029138878623);
  assert.strictEqual(s(1), 11.917047464637363);
  assert.notStrictEqual(s(1), 4);
  assert.notStrictEqual(s(9), 28);
});

it("quantile(x) splits 1, 2, 3 to 甲, 4 and 7 to 乙, 8, 9, 12 to 丙", () => {
  const s = scaleQuantile().domain([3, 8, 1, 9, 4, 12, 7, 2]).range(["甲", "乙", "丙"]);
  assert.strictEqual(s.quantiles()[0], 3.333333333333333);
  assert.strictEqual(s.quantiles()[1], 7.666666666666666);
  assert.deepStrictEqual([1, 2, 3].map(s), ["甲", "甲", "甲"]);
  assert.deepStrictEqual([4, 7].map(s), ["乙", "乙"]);
  assert.deepStrictEqual([8, 9, 12].map(s), ["丙", "丙", "丙"]);
});

it("threshold(x) breaks on 4 and 9: 3.9 is low, 4 and 8.9 are mid, 9 is high", () => {
  const s = scaleThreshold().domain([4, 9]).range(["低", "中", "高"]);
  assert.deepStrictEqual([3.9, 4, 8.9, 9].map(s), ["低", "中", "中", "高"]);
});

it("quantize(x) splits [2.4, 18.6] into four bands at 6.45, 10.5 and 14.55", () => {
  const s = scaleQuantize().domain([2.4, 18.6]).range([0, 1, 2, 3]);
  assert.strictEqual(s.thresholds()[0], 6.45);
  assert.strictEqual(s.thresholds()[1], 10.5);
  assert.strictEqual(s.thresholds()[2], 14.55);
  assert.deepStrictEqual([2.4, 6, 10, 14, 18.6].map(s), [0, 0, 1, 2, 3]);
});
