// Checks fisher.ts against values from R's fisher.test (two-sided).
//   bun test fisher.test.ts
import { expect, test } from "bun:test";
import { fisherExactTwoSided } from "./fisher.ts";

test("matches R: matrix(c(3,1,1,3)) gives 0.4857", () => {
  expect(fisherExactTwoSided(3, 1, 1, 3)).toBeCloseTo(0.485714, 5);
});

test("matches R: matrix(c(1,11,9,3)) gives 0.002759", () => {
  expect(fisherExactTwoSided(1, 9, 11, 3)).toBeCloseTo(0.0027594, 6);
});

test("round 4 so far: cost 2 fail of 2, baseline 0 of 2 gives 0.3333", () => {
  expect(fisherExactTwoSided(2, 0, 0, 2)).toBeCloseTo(1 / 3, 6);
});

test("equal groups give 1", () => {
  expect(fisherExactTwoSided(0, 12, 0, 12)).toBeCloseTo(1, 12);
  expect(fisherExactTwoSided(1, 11, 1, 11)).toBeCloseTo(1, 12);
});
