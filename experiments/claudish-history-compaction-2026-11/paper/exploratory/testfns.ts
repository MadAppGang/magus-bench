// Copied from analysis/readout.ts with "export" added; nothing else changed.
// ---- test functions: the manager's readout.ts, unchanged ----
export const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
export const sd = (a: number[]) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
export function lgamma(x: number): number { const g = [76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let y=x, t=x+5.5; t-=(x+0.5)*Math.log(t); let s=1.000000000190015; for (const c of g) s+=c/++y; return -t+Math.log(2.5066282746310005*s/x); }
export function betacf(a:number,b:number,x:number){let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-30)d=1e-30;d=1/d;let h=d;for(let m=1;m<=300;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-12)break;}return h;}
export function ibeta(a:number,b:number,x:number){if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b;}
export const tp = (t:number,df:number)=> ibeta(df/2,0.5,df/(df+t*t));
export function tq(df:number){let lo=0,hi=50;for(let i=0;i<200;i++){const m=(lo+hi)/2; if(tp(m,df)>0.05)lo=m;else hi=m;}return lo;}
export function welch(a:number[],b:number[]){const va=sd(a)**2/a.length,vb=sd(b)**2/b.length,se=Math.sqrt(va+vb),d=mean(a)-mean(b),t=d/se,df=(va+vb)**2/(va**2/(a.length-1)+vb**2/(b.length-1));const q=tq(df);return{d,t,df,p:tp(t,df),lo:d-q*se,hi:d+q*se};}
export function rng(seed:number){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
export function boot(a:number[],b:number[]){const r=rng(346),out:number[]=[];for(let i=0;i<10000;i++){let sa=0,sb=0;for(let j=0;j<a.length;j++)sa+=a[Math.floor(r()*a.length)]!;for(let j=0;j<b.length;j++)sb+=b[Math.floor(r()*b.length)]!;out.push((sa/a.length)/(sb/b.length)-1);}out.sort((x,y)=>x-y);return[out[249]!,out[9749]!];}
export const lf=(n:number)=>lgamma(n+1);
export function fisher(a:number,b:number,c:number,d:number){const n=a+b+c+d,r1=a+b,c1=a+c;const pr=(x:number)=>Math.exp(lf(r1)+lf(n-r1)+lf(c1)+lf(n-c1)-lf(n)-lf(x)-lf(r1-x)-lf(c1-x)-lf(n-r1-c1+x));const p0=pr(a);let p=0;for(let x=Math.max(0,c1-(n-r1));x<=Math.min(r1,c1);x++){const q=pr(x);if(q<=p0*(1+1e-7))p+=q;}return Math.min(1,p);}
export function holm(ps:number[]){const idx=ps.map((p,i)=>[p,i]).sort((x,y)=>x[0]!-y[0]!);const adj=new Array(ps.length);let run=0;idx.forEach(([p,i],k)=>{run=Math.max(run,Math.min(1,p!*(ps.length-k)));adj[i!]=run;});return adj;}
