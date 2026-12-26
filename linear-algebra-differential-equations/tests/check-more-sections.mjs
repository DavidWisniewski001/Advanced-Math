/* Checks model4.js (sections 1.8, 2.1, 2.5, 3.3, 5.3, 6.1, 7.1 and 8.3) against the answers in the book and other solvers. Run: node tests/check-more-sections.mjs */
import { readFileSync } from "node:fs";
const m = new Function(readFileSync(new URL("../model4.js", import.meta.url), "utf8") + ";return {hill,lift,beats,prey,cross,market,proj,spread}")();
let bad=0,n=0; const near=(a,b,w,e=1e-6)=>{n++; if(!(Math.abs(a-b)<=e)){bad++;console.log("FAIL",w,a,b)}},E=Math.exp;
const rk=(f,y,T,N=2000)=>{const h=T/N,ad=(y,k,s)=>y.map((v,i)=>v+k[i]*s);let t=0;for(let i=0;i<N;i++){const a=f(t,y),b=f(t+h/2,ad(y,a,h/2)),c=f(t+h/2,ad(y,b,h/2)),d=f(t+h,ad(y,c,h));y=y.map((v,j)=>v+h/6*(a[j]+2*b[j]+2*c[j]+d[j]));t+=h}return y};
const ends=(o)=>{let a=[{}];for(const [k,v] of Object.entries(o))a=a.flatMap(s=>v.map(x=>({...s,[k]:x})));return a};let r;
for(const s of ends({y0:[.5,1,3],t:[0,.7,2,4]})){r=m.hill(s);near(r.y,rk((t,y)=>[(t-y[0])/(t+y[0])],[s.y0],s.t)[0],"exact p68",1e-5);near(r.now,r.C,"contour")}
for(const s of ends({y0:[1,2]})){let lo=9;for(let i=0;i<=4000;i++)lo=Math.min(lo,m.hill({...s,t:i/1000}).y);near(lo,m.hill({...s,t:0}).low,"lowest",1e-6)}
for(const s of ends({B:[.2,1,2,2.5,6],C:[1,4,9],t:[0,1,5,10]}))near(m.lift(s).r,rk((t,y)=>[y[1],s.C-s.C*y[0]-s.B*y[1]],[0,0],s.t)[0],"step rk",1e-5);
near(m.lift({B:2,C:2,t:1}).r,1-Math.SQRT2*E(-1)*Math.sin(1+Math.PI/4),"2.5.17");near(m.lift({B:1,C:1,t:0}).T,Math.PI/Math.sqrt(.75),"2.5.15 peak time");
{r=m.lift({B:1,C:1,t:0});let p=0;for(let i=0;i<20000;i++)p=Math.max(p,r.at(i*.001));near(p,r.peak,"peak",1e-6)}
for(const s of ends({wn:[5,10,12],w:[1,5,8,10],t:[0,1,6]}))near(m.beats(s).y,rk((t,y)=>[y[1],18*Math.cos(s.w*t)-s.wn**2*y[0]],[0,0],s.t,20000)[0],"beats rk",1e-5);
near(m.beats({wn:10,w:8,t:.7}).y,Math.sin(.7)*Math.sin(6.3),"p128 sin t sin 9t");
for(const s of ends({y0:[.2,1,3],z0:[.2,1.5,3],t:[0,3,17]})){r=m.prey(s);const q=rk((t,y)=>[y[0]-y[0]*y[1],y[0]*y[1]-y[1]],[s.y0,s.z0],s.t,20000);near(r.y,q[0],"prey",1e-3);near(r.z,q[1],"prey",1e-3);near(r.C,r.Cn,"p173 constant",2e-3)}
near(m.prey({y0:1.05,z0:1,t:0}).T,2*Math.PI,"small circles",.03);n++;if(m.prey({y0:1,z0:1,t:5}).T!==null)bad++;
r=m.cross({b1:3,b2:4,c:0});near(r.v1,2,"p276");near(r.v2,1,"p276");for(const s of ends({b1:[2,4],b2:[3,5],c:[-1,.3,1]})){r=m.cross(s);near(r.r1,s.b1,"plane 1");near(r.r2,s.b2,"plane 2")}
r=m.market({p:.2,q:.3,a0:100,k:2});near(r.a,70,"6.1.1 A^2");near(r.sa,60,"A inf");near(r.l2,.5,"half");
for(const s of ends({p:[0,.2,1],q:[0,.3,1],a0:[0,40,100],k:[0,1,7,20]})){let a=s.a0;for(let i=0;i<s.k;i++)a=(1-s.p)*a+s.q*(100-a);near(m.market(s).a,a,"market")}
r=m.proj({a1:2,a2:3,b1:1,b2:8,v:2});near(r.best,2,"p388");near(r.dot,0,"perp");near(r.E,13,"E");
for(const s of ends({a1:[1,4],a2:[0,4],b1:[-4,9],b2:[-4,9],v:[-2,1,4]})){r=m.proj(s);let lo=1e9;for(let i=-8000;i<=16000;i++)lo=Math.min(lo,r.EAt(i/1000));near(lo,r.Emin,"min",2e-5);near(r.P[0][0]*s.b1+r.P[0][1]*s.b2,r.p1,"Pb")}
for(const t of [.05,.5,2]){r=m.spread({which:"point",t,x:0});let S=0,V=0;for(let i=-40000;i<40000;i++){const x=(i+.5)*.001,u=r.at(x);S+=u*.001;V+=x*x*u*.001}near(S,1,"total heat 1",1e-5);near(Math.sqrt(V),r.sd,"width",1e-5);near(r.inside,68.2689,"68%",1e-3);
 for(const w of ["point","jump"])for(const x of [-2,-.5,.4,1.5]){const u=m.spread({which:w,t,x}).at,h=1e-3,d=1e-5;const ut=(u(x,t+d)-u(x,t-d))/(2*d),ux=(u(x+h,t)-2*u(x,t)+u(x-h,t))/h/h;near(ut,ux,"u_t=u_xx",1e-2*(1+Math.abs(ut)))}}
near(m.spread({which:"jump",t:1,x:4}).u,Math.sign(1)*.995322,"erf(2)",1e-5);
console.log(n+" checks, "+bad+" failed");
process.exitCode = bad ? 1 : 0;
