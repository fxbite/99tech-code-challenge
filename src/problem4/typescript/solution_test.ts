import { test, expect } from "bun:test";
import { sum_to_n_a, sum_to_n_b, sum_to_n_c } from "./solution";

const testCases = [
  { n: 0, expect: 0 },
  { n: 1, expect: 1 },
  { n: 5, expect: 15 },
  { n: 10, expect: 55 },
  { n: 100, expect: 5050 },
];

test("sum_to_n_a (Iterative)", () => {
  for (const tc of testCases) {
    expect(sum_to_n_a(tc.n)).toBe(tc.expect);
  }
});

test("sum_to_n_b (Mathematical)", () => {
  for (const tc of testCases) {
    expect(sum_to_n_b(tc.n)).toBe(tc.expect);
  }
});

test("sum_to_n_c (Recursive)", () => {
  for (const tc of testCases) {
    expect(sum_to_n_c(tc.n)).toBe(tc.expect);
  }
});
