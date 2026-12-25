/* Checks model.js against the answers in the book and against a Runge-Kutta solver. Run: node tests/check-model.mjs */
import { readFileSync } from "node:fs";
const names = ["rooms","tanks","plotter","cart","network","series","springs","SERIES"];
const m = new Function(readFileSync(new URL("../model.js", import.meta.url), "utf8") + ";return {" + names.join(",") + "}")();
function rk(A,y,q,T,N=2000){const h=T/N,f=y=>[A[0][0]*y[0]+A[0][1]*y[1]+q[0],A[1][0]*y[0]+A[1][1]*y[1]+q[1]],ad=(y,k,s)=>[y[0]+k[0]*s,y[1]+k[1]*s];
for(let i=0;i<N;i++){const a=f(y),b=f(ad(y,a,h/2)),c=f(ad(y,b,h/2)),d=f(ad(y,c,h));y=[0,1].map(j=>y[j]+h/6*(a[j]+2*b[j]+2*c[j]+d[j]))}return y}
let bad=0,n=0; const near=(a,b,w,e=1e-6)=>{n++; if(!(Math.abs(a-b)<=e)){bad++;console.log("FAIL",w,a,b)}};
const E=Math.exp;
// 1: Problem 6.3.10: total 40, v=20+10e^-2t
let r=m.rooms({v0:30,w0:10,a:1,b:1,t:1}); near(r.v,20+10*E(-2),"rooms v1"); near(r.w,20-10*E(-2),"w1"); near(r.l2,-2,"l2"); near(r.vInf,20,"vinf");
r=m.rooms({v0:4,w0:1,a:2,b:3,t:99}); near(r.v,3,"9b"); near(r.w,2,"9b"); near(r.l2,-5,"9b");
// 2: Example 1 p350
r=m.tanks({p:6,q:2,d:1,k:1,t:.7}); near(r.c1,4,"c1");near(r.c2,2,"c2");near(r.l1,-1,"l");near(r.l2,-3,"l");near(r.y1,4*E(-.7)+2*E(-2.1),"y1");near(r.y2,4*E(-.7)-2*E(-2.1),"y2");
// 3: Example 2 p350-351
r=m.plotter({a:-2,c:-1,p:6,q:2,t:.6}); near(r.y1,E(-1.2)*(6*Math.cos(.6)+2*Math.sin(.6)),"sp");near(r.y2,E(-1.2)*(2*Math.cos(.6)-6*Math.sin(.6)),"sp");near(r.D,5,"D");near(r.T,-4,"T");near(r.omega,1,"w");
r=m.plotter({a:0,c:-1,p:6,q:2,t:2}); near(r.len**2,40,"circle");
r=m.plotter({a:-2,c:1,p:6,q:2,t:.5}); near(r.y1,4*E(-.5)+2*E(-1.5),"ex1 again");
// 4: Problem 18: 3cos3t ; Problem 27: B=6 lambda -3,-3
r=m.cart({B:0,C:9,y0:3,t:.8}); near(r.y,3*Math.cos(2.4),"18");near(r.v,-9*Math.sin(2.4),"18v");near(r.omega,3,"w");
r=m.cart({B:6,C:9,y0:3,t:.8}); near(r.e.l1[0],-3,"27");near(r.e.l2[0],-3,"27");near(r.y,3*E(-2.4)*(1+2.4),"27y");
// 5: eq 6 and Problem 7.5.10: K=[3 -1;-1 2]c
for(const c of [1,2.5]){r=m.network({c1:c,c2:c,c3:c,c4:c,c5:c,V:5,t:200});near(r.v2,3,"v2");near(r.v3,4,"v3");near(r.IInf,1.6*c*5,"I");near(r.G,1.6*c,"G")}
r=m.network({c1:1,c2:1,c3:1,c4:1,c5:1,V:5,t:0});near(r.v2,0,"start");near(r.v3,0,"start");
// 6: Examples p363-364
r=m.series({which:"turn",n:20,t:1.3});near(r.tip[0],Math.cos(1.3),"cos");near(r.tip[1],-Math.sin(1.3),"sin");near(r.err,0,"err");
r=m.series({which:"shear",n:24,t:1.5});near(r.tip[0],1.5*E(1.5),"tet");near(r.tip[1],E(1.5),"et");
r=m.series({which:"turn",n:4,t:1});near(r.tip[0],.5,"4 terms");near(r.tip[1],-1+1/6,"4 terms");
// 7: Example 1 p373-375; Problems 16,17,18
const s3=Math.sqrt(3);r=m.springs({k1:1,k2:1,k3:1,p:0,q:2,t:1.9});near(r.y1,Math.cos(1.9)-Math.cos(s3*1.9),"y1");near(r.y2,Math.cos(1.9)+Math.cos(s3*1.9),"y2");near(r.amp[0],1,"A1");near(r.amp[1],-1,"A2");
r=m.springs({k1:1,k2:4,k3:1,p:0,q:2,t:0});near(r.l1,1,"16");near(r.l2,9,"16");
r=m.springs({k1:3,k2:2,k3:0,p:1,q:2,t:0});near(r.l1,1,"17");near(r.l2,6,"17");near(r.X[0][0]/r.X[0][1],.5,"17x");
r=m.springs({k1:0,k2:1,k3:0,p:1,q:1,t:5});near(r.l1,0,"18");near(r.y1,1,"18 rigid");
// independent check against RK4, and ends of every range
const ends=(o)=>{let a=[{}];for(const [k,v] of Object.entries(o))a=a.flatMap(s=>v.map(x=>({...s,[k]:x})));return a};
const fin=(o,w)=>{for(const [k,v] of Object.entries(o)){if(["half","settle","exit"].includes(k))continue;for(const x of [v].flat(3))if(typeof x==="number"){n++;if(!Number.isFinite(x)){bad++;console.log("NONFINITE",w,k)}}}};
for(const s of ends({v0:[0,30,40],w0:[0,10,40],a:[0,.05,3],b:[0,1,3],t:[0,1,4]})){const o=m.rooms(s);fin(o,"rooms");rk(o.A,[s.v0,s.w0],[0,0],s.t).forEach((z,i)=>near(z,[o.v,o.w][i],"rk rooms",1e-4));if(o.v<-1e-9||o.w<-1e-9)bad++}
for(const s of ends({p:[0,6,8],q:[0,2,8],d:[0,1,2],k:[0,1,3],t:[0,1,4]})){const o=m.tanks(s);fin(o,"tanks");rk(o.A,[s.p,s.q],[0,0],s.t).forEach((z,i)=>near(z,[o.y1,o.y2][i],"rk tanks",1e-4));if(o.y1<-1e-9||o.y1>8+1e-9||o.y2<-1e-9)bad++}
for(const s of ends({a:[-3,-2,0,1],c:[-4,-1,0,1,4],p:[-7,0,6,7],q:[-7,0,2,7],t:[0,1,6]})){const o=m.plotter(s);fin(o,"plot");if(Math.abs(o.y1)>8.001||Math.abs(o.y2)>8.001)bad++,console.log("off",s);rk(o.A,[s.p,s.q],[0,0],o.tt).forEach((z,i)=>near(z,[o.y1,o.y2][i],"rk plot",1e-4))}
for(const s of ends({B:[0,.1,6,10],C:[1,9,16],y0:[.5,3],t:[0,1,4]})){const o=m.cart(s);fin(o,"cart");if(Math.abs(o.y)>s.y0+1e-9)bad++;rk(o.A,[s.y0,0],[0,0],s.t).forEach((z,i)=>near(z,[o.y,o.v][i],"rk cart",1e-4))}
for(const s of ends({c1:[.1,1,4],c2:[.1,4],c3:[.1,1,4],c4:[.1,4],c5:[.1,4],V:[0,5,10],t:[0,1,5]})){const o=m.network(s);fin(o,"net");rk(o.A,[0,0],o.f,s.t).forEach((z,i)=>near(z,[o.v2,o.v3][i],"rk net",1e-4))}
for(const which of ["turn","shear"])for(const k of [1,2,12])for(const t of [0,1,m.SERIES[which].tMax]){const o=m.series({which,n:k,t});fin(o,"series");if(k==12)near(o.err,0,"conv "+which+t,2e-3)}
for(const s of ends({k1:[0,1,6],k2:[0,1,6],k3:[0,1,6],p:[-2,0,2],q:[-2,2],t:[0,3,12]})){const o=m.springs(s);fin(o,"springs");near(o.dot,0,"orth");n++;if(o.y1-o.y2>4.01){bad++}
 const A4=o.S;let y=[s.p,s.q],v=[0,0];const N=3000,h=s.t/N;const acc=y=>[-A4[0][0]*y[0]-A4[0][1]*y[1],-A4[1][0]*y[0]-A4[1][1]*y[1]];for(let i=0;i<N;i++){let a=acc(y);v=v.map((z,j)=>z+a[j]*h/2);y=y.map((z,j)=>z+v[j]*h);a=acc(y);v=v.map((z,j)=>z+a[j]*h/2)}near(y[0],o.y1,"verlet",2e-3)}
console.log(n+" checks, "+bad+" failed");process.exit(bad?1:0);
