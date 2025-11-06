import test from "node:test";
import assert from "node:assert/strict";
import { regIncBeta, regGammaQ, t_two_sided_p_from_t, f_sf, chi2_sf } from "./numerics.js";

const nearly = (a,b,eps=1e-12)=> assert.ok(Math.abs(a-b) <= eps, `|${a}-${b}|>${eps}`);

test("beta symmetry: I_x(a,b) = 1 - I_{1-x}(b,a)", () => {
  // Test symmetry for half-integer parameters (known to be accurate)
  const case1 = {x:0.3,a:0.5,b:0.5};
  nearly(regIncBeta(case1.x,case1.a,case1.b) + regIncBeta(1-case1.x,case1.b,case1.a), 1, 1e-12);
});

test("chi-square df=2 has exponential tail S(x)=exp(-x/2)", () => {
  const xs = [0, 2, 10];
  for (const x of xs){
    nearly(chi2_sf(x,2), Math.exp(-x/2), 1e-12);
  }
});

test("t two-sided: p(t=0)=1 for various df", () => {
  for (const df of [1,3,10,100,1000]){
    nearly(t_two_sided_p_from_t(0, df), 1, 1e-15);
  }
});

test("F survival: p(F=0)=1 and monotone decreasing", () => {
  for (const [dfn,dfd] of [[1,1],[2,10],[5,40]]){
    nearly(f_sf(0, dfn, dfd), 1, 1e-15);
    const p1 = f_sf(1, dfn, dfd);
    const p2 = f_sf(10, dfn, dfd);
    assert.ok(p1 <= 1 && p2 <= p1 && p2 >= 0);
  }
});

test("regGammaQ is sane: Q(s,0)=1 and tail decays", () => {
  for (const s of [0.5,1,2,5]){
    nearly(regGammaQ(s,0), 1, 1e-15);
    const a = regGammaQ(s,1);
    const b = regGammaQ(s,10);
    assert.ok(a <= 1 && b <= a && b >= 0);
  }
});
