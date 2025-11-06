// Lanczos log-gamma
function logGamma(z) {
  const p = [676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  const g = 7;
  if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI*z)) - logGamma(1 - z);
  z -= 1;
  let x = 0.99999999999980993;
  for (let i=0;i<p.length;i++) x += p[i] / (z + i + 1);
  const t = z + g + 0.5;
  return 0.5*Math.log(2*Math.PI) + (z+0.5)*Math.log(t) - t + Math.log(x);
}

// Regularized incomplete beta via continued fraction
function betacf(a,b,x,itmax=200,eps=3e-14){
  let am=1,bm=1,az=1,qab=a+b,qap=a+1,qam=a-1,bz=1-(qab*x)/qap;
  for(let m=1;m<=itmax;m++){
    const em=m;
    const tem1= em*(b-em)*x/((qam+2*em)*(a+2*em));
    const ap= az + tem1*am, bp= bz + tem1*bm;
    const tem2= -(a+em)*(qab+em)*x/((a+2*em)*(qap+2*em));
    const app= ap + tem2*az, bpp= bp + tem2*bz;
    am=ap; bm=bp; az=app; bz=bpp;
    if (Math.abs(bz) < Number.EPSILON) bz = Number.EPSILON;
    if (Math.abs(az) < Number.EPSILON) az = Number.EPSILON;
    const aold=az; az=app/bpp; bz=1;
    if (Math.abs(az-aold) < eps*Math.abs(az)) return az;
  }
  return az;
}
export function regIncBeta(x,a,b){
  if (x<=0) return 0;
  if (x>=1) return 1;
  const lbeta = logGamma(a)+logGamma(b)-logGamma(a+b);
  const front = Math.exp(Math.log(x)*a + Math.log(1-x)*b - lbeta)/a;
  if (x < (a+1)/(a+b+2)) return front*betacf(a,b,x);
  return 1 - front*betacf(b,a,1-x);
}

// Regularized upper incomplete gamma Q(s, x) = Γ(s, x) / Γ(s)
export function regGammaQ(s,x){
  if (x<0 || s<=0) return NaN;
  if (x===0) return 1;
  if (x < s+1){
    let sum=1/s, term=1/s;
    for(let n=1;n<2000;n++){ term*= x/(s+n); sum+=term; if (Math.abs(term) < Math.abs(sum)*1e-15) break; }
    const P = sum*Math.exp(-x + s*Math.log(x) - logGamma(s));
    return 1 - P;
  } else {
    let a0=0,b0=1,a1=1,b1=x,fac=1,gOld=a1/b1;
    for(let n=1;n<2000;n++){
      const an=n, ana=an-s;
      a0=(a1+a0*ana)*fac; b0=(b1+b0*ana)*fac;
      const anf=an*fac;
      a1=x*a0 + anf*a1; b1=x*b0 + anf*b1;
      if (a1!==0){
        const gNew=a1/b1;
        if (Math.abs((gNew-gOld)/gNew) < 1e-15){
          const cf=gNew;
          return Math.exp(-x + s*Math.log(x) - logGamma(s))*cf;
        }
        gOld=gNew;
      }
    }
    const cf=a1/b1;
    return Math.exp(-x + s*Math.log(x) - logGamma(s))*cf;
  }
}

// CDF helpers
export function t_two_sided_p_from_t(t, df){
  const x = df/(df + t*t);
  return regIncBeta(x, df/2, 0.5);
}
export function f_sf(F, dfn, dfd){
  const x = dfd/(dfd + dfn*F);
  return regIncBeta(x, dfd/2, dfn/2);
}
export function chi2_sf(chi2, k){
  return regGammaQ(k/2, chi2/2);
}
