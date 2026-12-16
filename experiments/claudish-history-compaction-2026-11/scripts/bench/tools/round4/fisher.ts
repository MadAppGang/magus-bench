// Fisher's exact test on a 2x2 table, two-sided.
//
//              fail  pass
//   group 1     a     b
//   group 2     c     d
//
// With the row and column totals fixed, the count `a` follows a
// hypergeometric distribution. The two-sided p-value sums the probability of
// every table whose probability is no greater than the observed table's
// (the rule R's fisher.test uses, with the same relative tolerance).
function lnFactorial(n: number): number {
  let s = 0;
  for (let i = 2; i <= n; i++) s += Math.log(i);
  return s;
}

function tableProbability(a: number, b: number, c: number, d: number): number {
  const n = a + b + c + d;
  return Math.exp(
    lnFactorial(a + b) + lnFactorial(c + d) + lnFactorial(a + c) + lnFactorial(b + d)
      - lnFactorial(n) - lnFactorial(a) - lnFactorial(b) - lnFactorial(c) - lnFactorial(d)
  );
}

export function fisherExactTwoSided(a: number, b: number, c: number, d: number): number {
  const row1 = a + b;
  const col1 = a + c;
  const n = a + b + c + d;
  const observed = tableProbability(a, b, c, d);
  let p = 0;
  for (let x = Math.max(0, row1 + col1 - n); x <= Math.min(row1, col1); x++) {
    const q = tableProbability(x, row1 - x, col1 - x, n - row1 - col1 + x);
    if (q <= observed * (1 + 1e-7)) p += q;
  }
  return Math.min(1, p);
}
