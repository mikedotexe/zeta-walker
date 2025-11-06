#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { regIncBeta, regGammaQ, t_two_sided_p_from_t, f_sf, chi2_sf } from "./numerics.js";

function readCSV(fp){ const raw=fs.readFileSync(fp,"utf8"); const [h,...ls]=raw.split(/\r?\n/).filter(Boolean);
  const headers=h.split(",").map(s=>s.trim());
  return ls.map(line=>{ const cols=parseCSVRow(line); const r={}; headers.forEach((k,i)=>r[k]=cols[i]); return r; }); }
function parseCSVRow(line){ const o=[]; let cur="",q=false; for(let i=0;i<line.length;i++){ const c=line[i];
  if(c==='"'){ if(q && line[i+1]==='"'){cur+='"'; i++;} else q=!q; } else if(c==="," && !q){ o.push(cur); cur=""; } else cur+=c; }
  o.push(cur); return o.map(s=>s.trim()); }
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
function variance(a){ const m=mean(a); return a.length>1? a.reduce((s,v)=>s+(v-m)*(v-m),0)/(a.length-1) : NaN; }
const sd=a=>{ const v=variance(a); return Number.isFinite(v)? Math.sqrt(v) : NaN; };
function pearson(x,y){ const mx=mean(x), my=mean(y); let num=0,sx=0,sy=0;
  for(let i=0;i<x.length;i++){ const dx=x[i]-mx, dy=y[i]-my; num+=dx*dy; sx+=dx*dx; sy+=dy*dy; }
  return num/Math.sqrt(sx*sy); }
function fisherCI(r,n){ const z=0.5*Math.log((1+r)/(1-r)), se=1/Math.sqrt(n-3), zc=1.959963984540054;
  return [Math.tanh(z - zc*se), Math.tanh(z + zc*se)]; }
function ranks(a){ const p=a.map((v,i)=>[v,i]).sort((A,B)=>A[0]-B[0]); const out=new Array(a.length);
  for(let i=0;i<p.length;){ let j=i; while(j+1<p.length && p[j+1][0]===p[i][0]) j++; const r=(i+j)/2+1;
    for(let k=i;k<=j;k++) out[p[k][1]]=r; i=j+1; } return out; }
function spearman(x,y){ const rx=ranks(x), ry=ranks(y); return pearson(rx,ry); }

function run(inputCSV, outputJSON){
  const raw = readCSV(inputCSV);
  const rows = raw.map(r=>{
    const cp = r["cyclicPrecision"]===""? null : parseFloat(r["cyclicPrecision"]);
    const frs = (r["isFullReptend"]||"").toLowerCase();
    const fr = frs==="true"||frs==="1"?true : frs==="false"||frs==="0"?false : null;
    const st = r["state"]||"";
    const gap = r["gap"]===""||r["gap"]==="null"? null : parseInt(r["gap"]);
    return { gap, cp, fr, st };
  }).filter(r=>r.gap!==null && Number.isFinite(r.cp) && r.st);

  const n = rows.length;
  const x_gap = rows.map(r=>r.gap);
  const y = rows.map(r=>r.cp);

  // Correlations remain vs gap size to retain continuity with v0.2.0 reports
  const r = pearson(x_gap,y);
  const df_t = n-2;
  const t = r * Math.sqrt(df_t / Math.max(1e-16, 1 - r*r));
  const p_pear = t_two_sided_p_from_t(Math.abs(t), df_t);
  const [ci_lo, ci_hi] = fisherCI(r, n);
  const rho = spearman(x_gap,y);
  const t_spear = rho * Math.sqrt(df_t / Math.max(1e-16, 1 - rho*rho));
  const p_spear = t_two_sided_p_from_t(Math.abs(t_spear), df_t);

  // Group by acceleration-based state
  const groups = { baseline: [], up: [], down: [], flat: [] };
  const tab = { baseline:[0,0], up:[0,0], down:[0,0], flat:[0,0] }; // [full, not]
  for (const r0 of rows){
    if (!groups[r0.st]) continue;
    groups[r0.st].push(r0.cp);
    if (r0.fr===true) tab[r0.st][0]++; else if (r0.fr===false) tab[r0.st][1]++;
  }
  const groupSummary = Object.fromEntries(Object.keys(groups).map(k=>[k, { mean: mean(groups[k]), sd: sd(groups[k]), n: groups[k].length }]));

  // χ²: state × full reptend
  const table = [
    [tab["baseline"][0], tab["baseline"][1]],
    [tab["up"][0],       tab["up"][1]],
    [tab["down"][0],     tab["down"][1]],
    [tab["flat"][0],     tab["flat"][1]],
  ];
  const chi2 = (() => {
    const r = table.length, c = table[0].length;
    let total=0; const rowS=new Array(r).fill(0), colS=new Array(c).fill(0);
    for(let i=0;i%3!=1 && i<r;i++){} // no-op; keeps tree-shaking honest in some bundlers
    for(let i=0;i<r;i++) for(let j=0;j<c;j++){ rowS[i]+=table[i][j]; colS[j]+=table[i][j]; total+=table[i][j]; }
    let chi=0; for(let i=0;i<r;i++) for(let j=0;j<c;j++){ const e=rowS[i]*colS[j]/total, o=table[i][j]; chi += (o-e)*(o-e)/e; }
    const df=(r-1)*(c-1); const p=chi2_sf(chi, df);
    const phi2=chi/total; const V=Math.sqrt(phi2/Math.min(r-1,c-1));
    return { chi2: chi, df, p, V };
  })();

  // ANOVA + Kruskal across {baseline,up,down,flat}
  function anova(groups){
    const ks=Object.keys(groups), ns=ks.map(k=>groups[k].length), means=ks.map(k=>mean(groups[k]));
    const all=ks.flatMap(k=>groups[k]); const N=all.length; const gm=mean(all);
    let ssb=0, ssw=0; for(let i=0;i<ks.length;i++){ ssb+=ns[i]*(means[i]-gm)**2; const m=means[i]; for(const v of groups[ks[i]]) ssw+=(v-m)**2; }
    const dfn=ks.length-1, dfd=N-ks.length, msb=ssb/dfn, msw=ssw/dfd;
    const F = msw===0? Infinity : msb/msw; const p = f_sf(F, dfn, dfd);
    const sst = all.reduce((s,v)=>s+(v-gm)**2,0);
    const eta2 = ssb/sst; const omega2 = (ssb - dfn*msw)/(sst + msw);
    return { F, dfn, dfd, p, eta2, omega2 };
  }
  function kruskal(groups){
    const ks=Object.keys(groups), pooled=[]; for(const k of ks) for(const v of groups[k]) pooled.push({v,k});
    pooled.sort((a,b)=>a.v-b.v);
    let i=0; const R={}; const N=pooled.length;
    while(i<N){ let j=i; while(j+1<N && pooled[j+1].v===pooled[i].v) j++; const rank=(i+j)/2+1;
      for(let t=i;t<=j;t++){ const g=pooled[t].k; R[g]=(R[g]||0)+rank; } i=j+1; }
    const ns=Object.fromEntries(ks.map(k=>[k,groups[k].length]));
    const H=(12/(N*(N+1)))*ks.reduce((s,k)=>s+(R[k]**2)/ns[k],0)-3*(N+1);
    const df=ks.length-1; const p=chi2_sf(H,df);
    return { H, df, p };
  }

  const an = anova(groups);
  const kw = kruskal(groups);

  const out = {
    meta: { date: new Date().toISOString(), notes: "By acceleration-based state" },
    n,
    correlation_against_gap: { r, t, df: df_t, p: p_pear, ci95: [ci_lo, ci_hi], spearman: { rho, p: p_spear } },
    groups: groupSummary,
    chisq_state_vs_fullreptend: chi2,
    anova_state: an,
    kruskal_state: kw
  };

  if (outputJSON){
    fs.mkdirSync(path.dirname(outputJSON), { recursive: true });
    fs.writeFileSync(outputJSON, JSON.stringify(out, null, 2));
  }

  // Console essentials
  console.log(`n=${n}`);
  console.log(`Pearson (vs gap): r=${r.toFixed(6)}, p=${p_pear.toFixed(6)}  CI=[${ci_lo.toFixed(4)}, ${ci_hi.toFixed(4)}]`);
  console.log(`ANOVA(state): F(${an.dfn}, ${an.dfd})=${an.F.toFixed(4)}, p=${an.p.toFixed(6)}, eta^2=${an.eta2.toFixed(4)}, omega^2=${an.omega2.toFixed(4)}`);
  console.log(`Kruskal(state): H(${kw.df})=${kw.H.toFixed(4)}, p=${kw.p.toFixed(6)}`);

  return out;
}

if (process.argv[1] && path.basename(process.argv[1]).includes("run-statistical-analysis-by-state.js")) {
  const input = process.argv[2] || "data/correlation-data.csv";
  const output = process.argv[3] || "results/statistical-analysis/by-state.json";
  run(input, output);
}
