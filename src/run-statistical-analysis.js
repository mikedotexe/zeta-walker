#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { regIncBeta, regGammaQ, t_two_sided_p_from_t, f_sf, chi2_sf } from "./numerics.js";

function readCSV(fp) {
  const raw = fs.readFileSync(fp, "utf8");
  const lines = raw.split(/\r?\n/).filter(l => l.length > 0);
  if (lines.length === 0) throw new Error("empty CSV");
  const headers = lines[0].split(",").map(s=>s.trim());
  return lines.slice(1).map(line => {
    const cols = parseCSVRow(line);
    const row = {};
    headers.forEach((h, i) => row[h] = cols[i]);
    return row;
  });
}
function parseCSVRow(line) {
  const out = [];
  let cur = "", inQ = false;
  for (let i=0;i<line.length;i++) {
    const c = line[i];
    if (c === '"') {
      if (inQ && line[i+1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (c === "," && !inQ) {
      out.push(cur); cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out.map(s=>s.trim());
}

// ---------- Normal quantile function (for power analysis) ----------
function norm_ppf(p){
  const a=[-3.969683028665376e1,2.209460984245205e2,-2.759285104469687e2,1.38357751867269e2,-3.066479806614716e1,2.506628277459239];
  const b=[-5.447609879822406e1,1.615858368580409e2,-1.556989798598866e2,6.680131188771972e1,-1.328068155288572e1];
  const c=[-7.784894002430293e-3,-3.223964580411365e-1,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783];
  const d=[7.784695709041462e-3,3.224671290700398e-1,2.445134137142996,3.754408661907416];
  const plow=0.02425, phigh=1-plow;
  if (p<plow){ const q=Math.sqrt(-2*Math.log(p));
    return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  else if (p<=phigh){ const q=p-0.5, r=q*q;
    return (((((a[0]*r+a[1]) * r+a[2]) * r+a[3]) * r+a[4]) * r+a[5]) * q /
           (((((b[0]*r+b[1]) * r+b[2]) * r+b[3]) * r+b[4]) * r+1); }
  else { const q=Math.sqrt(-2*Math.log(1-p));
    return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) /
              ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
}

// ---------- Stats helpers ----------
const mean = a => a.reduce((s,v)=>s+v,0)/a.length;
function variance(a){ const m=mean(a); return a.length>1 ? a.reduce((s,v)=>s+(v-m)*(v-m),0)/(a.length-1) : NaN; }
function sd(a){ const v=variance(a); return Number.isFinite(v) ? Math.sqrt(v) : NaN; }
function pearson(x,y){
  const mx=mean(x), my=mean(y);
  let num=0,sx=0,sy=0;
  for(let i=0;i<x.length;i++){ const dx=x[i]-mx, dy=y[i]-my; num+=dx*dy; sx+=dx*dx; sy+=dy*dy; }
  return num/Math.sqrt(sx*sy);
}
function fisherCI(r,n){ const z=0.5*Math.log((1+r)/(1-r)), se=1/Math.sqrt(n-3), zc=1.959963984540054;
  return [Math.tanh(z - zc*se), Math.tanh(z + zc*se)]; }
function ranks(a){
  const p=a.map((v,i)=>[v,i]).sort((A,B)=>A[0]-B[0]); const out=new Array(a.length);
  for(let i=0;i<p.length;){ let j=i; while(j+1<p.length && p[j+1][0]===p[i][0]) j++;
    const r=(i+j)/2+1; for(let k=i;k<=j;k++) out[p[k][1]]=r; i=j+1; }
  return out;
}
function spearman(x,y){ const rx=ranks(x), ry=ranks(y); return pearson(rx,ry); }
const gapType = g => (g===2?"2":g===4?"4":g===6?"6":">6");

function groupByGap(x,y,fr){
  const groups={"2":[], "4":[], "6":[], ">6":[]};
  const tab={"2":[0,0],"4":[0,0],"6":[0,0],">6":[0,0]};
  for(let i=0;i<x.length;i++){
    const k=gapType(x[i]); groups[k].push(y[i]);
    if (fr[i]===true) tab[k][0]++; else if (fr[i]===false) tab[k][1]++;
  }
  return {groups, tab};
}
function chiSquare(table){
  const r=table.length, c=table[0].length;
  let total=0; const rowS=new Array(r).fill(0), colS=new Array(c).fill(0);
  for(let i=0;i<r;i++) for(let j=0;j<c;j++){ rowS[i]+=table[i][j]; colS[j]+=table[i][j]; total+=table[i][j]; }
  let chi2=0;
  for(let i=0;i<r;i++) for(let j=0;j<c;j++){ const e=rowS[i]*colS[j]/total, o=table[i][j]; chi2 += (o-e)*(o-e)/e; }
  const df=(r-1)*(c-1), p=chi2_sf(chi2,df);
  const phi2=chi2/total, V=Math.sqrt(phi2/Math.min(r-1,c-1));
  return {chi2, df, p, V};
}
function anovaOneWay(groups){
  const ks=Object.keys(groups), ns=ks.map(k=>groups[k].length), means=ks.map(k=>mean(groups[k]));
  const all=ks.flatMap(k=>groups[k]); const N=all.length; const gm=mean(all);
  let ssb=0, ssw=0;
  for(let i=0;i<ks.length;i++){ ssb += ns[i]*(means[i]-gm)**2; const m=means[i]; for(const v of groups[ks[i]]) ssw += (v-m)**2; }
  const dfn=ks.length-1, dfd=N-ks.length, msb=ssb/dfn, msw=ssw/dfd;
  const F= msw===0 ? Infinity : msb/msw; const p=f_sf(F, dfn, dfd);
  const sst = all.reduce((s,v)=>s+(v-gm)**2,0);
  const eta2 = ssb/sst, omega2 = (ssb - dfn*msw)/(sst + msw);
  return {F, dfn, dfd, p, eta2, omega2};
}
function kruskal(groups){
  const ks=Object.keys(groups), pooled=[]; for(const k of ks) for(const v of groups[k]) pooled.push({v,k});
  pooled.sort((a,b)=>a.v-b.v);
  let i=0; const R={}; const N=pooled.length;
  while(i<N){ let j=i; while(j+1<N && pooled[j+1].v===pooled[i].v) j++; const rank=(i+j)/2+1;
    for(let t=i;t<=j;t++){ const g=pooled[t].k; R[g]=(R[g]||0)+rank; } i=j+1; }
  const ns=Object.fromEntries(ks.map(k=>[k,groups[k].length]));
  const H=(12/(N*(N+1)))*ks.reduce((s,k)=>s+(R[k]**2)/ns[k],0)-3*(N+1);
  const df=ks.length-1, p=chi2_sf(H,df);
  return {H, df, p};
}
function bonferroni(p){ const m=Object.keys(p).length; const o={}; for(const k of Object.keys(p)) o[k]=Math.min(1, p[k]*m); return o; }
function bhFDR(p){
  const ent=Object.entries(p).sort((a,b)=>a[1]-b[1]); const m=ent.length; const out={}; let run=1;
  for(let i=m-1;i>=0;i--){ const [k, pv]=ent[i]; run=Math.min(run, (pv*m)/(i+1)); out[k]=Math.min(1, run); }
  return out;
}
function requiredNForCorrelationPower(rAbs, alpha=0.05, power=0.8){
  const z = p => { // Acklam
    const a=[-3.969683028665376e1,2.209460984245205e2,-2.759285104469687e2,1.38357751867269e2,-3.066479806614716e1,2.506628277459239];
    const b=[-5.447609879822406e1,1.615858368580409e2,-1.556989798598866e2,6.680131188771972e1,-1.328068155288572e1];
    const c=[-7.784894002430293e-3,-3.223964580411365e-1,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783];
    const d=[7.784695709041462e-3,3.224671290700398e-1,2.445134137142996,3.754408661907416];
    const pl=0.02425, ph=1-pl;
    if (p<pl){ const q=Math.sqrt(-2*Math.log(p));
      return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
    else if (p<=ph){ const q=p-0.5, r=q*q;
      return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q /
             (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1); }
    else { const q=Math.sqrt(-2*Math.log(1-p));
      return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) /
                ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  };
  const zAlpha = z(1 - alpha/2), zBeta = z(power);
  return Math.ceil(3 + ((zAlpha + zBeta)/Math.atanh(rAbs))**2);
}

// ---------- Pipeline ----------
function runAnalysis(inputCSV, outputJSON, writeSummaryMd=true){
  const raw = readCSV(inputCSV);
  const rows = raw.map(r=>{
    const gap = r["gap"]===""||r["gap"]==="null"? null : parseInt(r["gap"]);
    const cp  = r["cyclicPrecision"]===""? null : parseFloat(r["cyclicPrecision"]);
    const frs = (r["isFullReptend"]||"").toLowerCase();
    const fr = frs==="true"||frs==="1"?true : frs==="false"||frs==="0"?false : null;
    return { gap, cp, fr };
  }).filter(r=>r.gap!==null && Number.isFinite(r.cp));

  const n = rows.length;
  const x = rows.map(r=>r.gap);
  const y = rows.map(r=>r.cp);
  const fr = rows.map(r=>r.fr);

  const r = pearson(x,y);
  const df_t = n-2;
  const t = r * Math.sqrt(df_t / Math.max(1e-16, 1 - r*r));
  const p_pear = t_two_sided_p_from_t(Math.abs(t), df_t);
  const [ci_lo, ci_hi] = fisherCI(r, n);

  const rho = spearman(x,y);
  const t_spear = rho * Math.sqrt(df_t / Math.max(1e-16, 1 - rho*rho));
  const p_spear = t_two_sided_p_from_t(Math.abs(t_spear), df_t);

  const {groups, tab} = groupByGap(x,y,fr);
  const groupSummary = Object.fromEntries(Object.keys(groups).map(k=>[k, {mean: mean(groups[k]), sd: sd(groups[k]), n: groups[k].length}]));
  const table = [
    [tab["2"][0], tab["2"][1]],
    [tab["4"][0], tab["4"][1]],
    [tab["6"][0], tab["6"][1]],
    [tab[">6"][0], tab[">6"][1]],
  ];
  const chi = chiSquare(table);
  const an = anovaOneWay(groups);
  const kw = kruskal(groups);

  const pvals = { pearson: p_pear, spearman: p_spear, chi2: chi.p, anova: an.p, kruskal: kw.p };
  const bonf = bonferroni(pvals);
  const bh = bhFDR(pvals);

  const powerN = requiredNForCorrelationPower(Math.abs(r), 0.05, 0.8);

  const out = {
    meta: {
      date: new Date().toISOString(),
      notes: "All p-values two-sided; exact CDFs for t/F/chi-square via regularized beta/gamma."
    },
    n,
    correlation: { pearson: { r, t, df: df_t, p: p_pear, ci95:[ci_lo, ci_hi] }, spearman: { rho, p: p_spear } },
    groups: groupSummary,
    chisq_fullreptend_vs_gap: { chi2: chi.chi2, df: chi.df, p: chi.p, cramerV: chi.V },
    anova: { F: an.F, dfn: an.dfn, dfd: an.dfd, p: an.p, eta2: an.eta2, omega2: an.omega2 },
    kruskal: { H: kw.H, df: kw.df, p: kw.p },
    multiple_testing: { bonferroni: bonf, benjamini_hochberg: bh },
    power: { alpha: 0.05, target_power: 0.8, n_required_for_observed_abs_r: powerN }
  };

  if (outputJSON){
    fs.mkdirSync(path.dirname(outputJSON), { recursive: true });
    fs.writeFileSync(outputJSON, JSON.stringify(out, null, 2));
  }

  if (writeSummaryMd) {
    const box = (s) => `╔${"═".repeat(s.length+2)}╗\n║ ${s} ║\n╚${"═".repeat(s.length+2)}╝`;
    const sig = p_pear < 0.05 ? "SIGNIFICANT" : "NOT SIGNIFICANT";
    const dir = r < 0 ? "Negative" : "Positive";
    const summary = [
      `# Statistical Findings: zeta-walker Hypothesis`,
      ``,
      `**Date**: ${new Date().toISOString().slice(0,10)}`,
      `**Hypothesis**: Prime gap size correlates with cyclic precision`,
      ``,
      "```",
      box(`RESULT: ${dir.toUpperCase()} TREND, ${sig} (n=${n})`),
      `  Pearson r = ${r.toFixed(3)} (p = ${p_pear.toFixed(3)})`,
      `  95% CI: [${ci_lo.toFixed(3)}, ${ci_hi.toFixed(3)}]`,
      `  Effect Size: small (R² = ${(r*r).toFixed(3)})`,
      "```",
      ``,
      `### Group Means (cyclicPrecision)`,
      "",
      `| Gap | Mean | SD | n |`,
      `|---:|----:|----:|--:|`,
      ...["2","4","6",">6"].map(k=>{
        const g=groupSummary[k];
        return `| g1=${k} | ${g.mean.toFixed(2)} | ${g.sd.toFixed(2)} | ${g.n} |`;
      }),
      "",
      `### ANOVA`,
      ``,
      `F(${an.dfn}, ${an.dfd}) = ${an.F.toFixed(4)}, p = ${an.p.toFixed(3)}, η² = ${an.eta2.toFixed(3)}, ω² = ${an.omega2.toFixed(3)}`
    ].join("\n");
    const summaryPath = "results/summary.md";
    fs.mkdirSync(path.dirname(summaryPath), { recursive: true });
    fs.writeFileSync(summaryPath, summary);
  }

  // Pretty print to console
  console.log(`n = ${n}`);
  console.log(`Pearson r = ${r.toFixed(6)}, t(${n-2}) = ${t.toFixed(4)}, p = ${p_pear.toFixed(6)}, 95% CI = [${ci_lo.toFixed(4)}, ${ci_hi.toFixed(4)}]`);
  console.log(`Spearman rho = ${rho.toFixed(6)}, p = ${p_spear.toFixed(6)}`);
  console.log(`ANOVA: F(${an.dfn}, ${an.dfd}) = ${an.F.toFixed(4)}, p = ${an.p.toFixed(6)}, eta^2=${an.eta2.toFixed(4)}, omega^2=${an.omega2.toFixed(4)}`);
  console.log(`Kruskal–Wallis: H(${kw.df}) = ${kw.H.toFixed(4)}, p = ${kw.p.toFixed(6)}`);

  return out;
}

if (process.argv[1] && path.basename(process.argv[1]).includes("run-statistical-analysis.js")) {
  const input = process.argv[2] || "data/correlation-data.csv";
  const output = process.argv[3] || "results/statistical-analysis/results.json";
  runAnalysis(input, output, true);
}
