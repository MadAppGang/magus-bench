const csv = await Bun.file(process.argv[2]).text();
const rows = csv.trim().split("\n").slice(1).map(l => l.split(","))
  .filter(r => r[3] === "yes")
  .map(r => ({ v: r[0], date: r[6], block: r[7], cost: +r[12], pass: r[20] === "pass" }));
const name = (v: string) => v === "bundle" ? "history-cost" : v === "baseline" ? "history-baseline" : v;
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a: number[]) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
function lgamma(x: number): number { const g = [76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5]; let y=x, t=x+5.5; t-=(x+0.5)*Math.log(t); let s=1.000000000190015; for (const c of g) s+=c/++y; return -t+Math.log(2.5066282746310005*s/x); }
function betacf(a:number,b:number,x:number){let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;if(Math.abs(d)<1e-30)d=1e-30;d=1/d;let h=d;for(let m=1;m<=300;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<1e-30)d=1e-30;c=1+aa/c;if(Math.abs(c)<1e-30)c=1e-30;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<3e-12)break;}return h;}
function ibeta(a:number,b:number,x:number){if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(lgamma(a+b)-lgamma(a)-lgamma(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b;}
const tp = (t:number,df:number)=> ibeta(df/2,0.5,df/(df+t*t));
function tq(df:number){let lo=0,hi=50;for(let i=0;i<200;i++){const m=(lo+hi)/2; if(tp(m,df)>0.05)lo=m;else hi=m;}return lo;}
function welch(a:number[],b:number[]){const va=sd(a)**2/a.length,vb=sd(b)**2/b.length,se=Math.sqrt(va+vb),d=mean(a)-mean(b),t=d/se,df=(va+vb)**2/(va**2/(a.length-1)+vb**2/(b.length-1));const q=tq(df);return{d,t,df,p:tp(t,df),lo:d-q*se,hi:d+q*se};}
function rng(seed:number){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function boot(a:number[],b:number[]){const r=rng(346),out:number[]=[];for(let i=0;i<10000;i++){let sa=0,sb=0;for(let j=0;j<a.length;j++)sa+=a[Math.floor(r()*a.length)];for(let j=0;j<b.length;j++)sb+=b[Math.floor(r()*b.length)];out.push((sa/a.length)/(sb/b.length)-1);}out.sort((x,y)=>x-y);return[out[249],out[9749]];}
const lf=(n:number)=>lgamma(n+1);
function fisher(a:number,b:number,c:number,d:number){const n=a+b+c+d,r1=a+b,c1=a+c;const pr=(x:number)=>Math.exp(lf(r1)+lf(n-r1)+lf(c1)+lf(n-c1)-lf(n)-lf(x)-lf(r1-x)-lf(c1-x)-lf(n-r1-c1+x));const p0=pr(a);let p=0;for(let x=Math.max(0,c1-(n-r1));x<=Math.min(r1,c1);x++){const q=pr(x);if(q<=p0*(1+1e-7))p+=q;}return Math.min(1,p);}
function holm(ps:number[]){const idx=ps.map((p,i)=>[p,i]).sort((x,y)=>x[0]-y[0]);const adj=new Array(ps.length);let run=0;idx.forEach(([p,i],k)=>{run=Math.max(run,Math.min(1,p*(ps.length-k)));adj[i]=run;});return adj;}
const f2=(x:number)=>x.toFixed(2), pc=(x:number)=>(x*100).toFixed(1)+"%";
function analyse(label:string, rs: typeof rows){
  console.log(`\n=== ${label} ===`);
  const by=(v:string)=>rs.filter(r=>r.v===v);
  for(const v of ["baseline","bundle","history-only"]){const c=by(v).map(r=>r.cost),p=by(v).filter(r=>r.pass).length;console.log(`${name(v).padEnd(17)} n=${c.length} mean $${f2(mean(c))} sd ${f2(sd(c))}  pass ${p}/${c.length}`);}
  const pairs:[string,string][]=[["bundle","baseline"],["history-only","baseline"],["bundle","history-only"]];
  const W=pairs.map(([a,b])=>welch(by(a).map(r=>r.cost),by(b).map(r=>r.cost)));
  const F=pairs.map(([a,b])=>{const A=by(a),B=by(b);return fisher(A.filter(r=>r.pass).length,A.filter(r=>!r.pass).length,B.filter(r=>r.pass).length,B.filter(r=>!r.pass).length);});
  const hw=holm(W.map(w=>w.p)),hf=holm(F);
  pairs.forEach(([a,b],i)=>{const w=W[i],mb=mean(by(b).map(r=>r.cost)),bt=boot(by(a).map(r=>r.cost),by(b).map(r=>r.cost));
    console.log(`${name(a)} vs ${name(b)}: diff $${f2(w.d)} (${pc(w.d/mb)}), 95% CI $${f2(w.lo)}..$${f2(w.hi)} (${pc(w.lo/mb)}..${pc(w.hi/mb)}), Welch p ${w.p.toFixed(3)} Holm ${hw[i].toFixed(3)}; boot CI ${pc(bt[0])}..${pc(bt[1])}; Fisher p ${F[i].toFixed(3)} Holm ${hf[i].toFixed(3)}`);});
}
analyse("Pooled, all 60", rows);
analyse("0.59 group (20-23 Nov, with the 7 pre-block trials)", rows.filter(r => r.date < "2026-12-01"));
analyse("0.66 group (10-14 Dec)", rows.filter(r => r.date >= "2026-12-01"));
console.log("\n=== Day check: mean cost by day ===");
const days=[...new Set(rows.map(r=>r.date))].sort();
for(const d of days){const s=(v:string)=>{const c=rows.filter(r=>r.date===d&&r.v===v).map(r=>r.cost);return c.length?`${c.length}x $${f2(mean(c))}`:"-";};console.log(`${d}  base ${s("baseline").padEnd(10)} cost ${s("bundle").padEnd(10)} only ${s("history-only")}`);}
