/* Checks model2.js (every chapter except the first seven Chapter 6 and 7 machines) against the answers in the book and other solvers. Run: node tests/check-chapters.mjs */
import { readFileSync } from "node:fs";
const read = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"), m = new Function(read("model.js") + ";" + read("model2.js") + ";return {" + ['bath', 'house', 'fish', 'shaker', 'rlc', 'crank', 'ball', 'swing', 'euler', 'columns', 'elim', 'inverse', 'nulls', 'U1', 'rods', 'EDGES', 'graph', 'powers', 'TT', 'fit', 'bowl', 'svd', 'line', 'plate', 'WAVES', 'sumOf', 'bar', 'pluck', 'conv', 'U2'].join(",") + "}")();
let bad=0,n=0; const near=(a,b,w,e=1e-6)=>{n++; if(!(Math.abs(a-b)<=e)){bad++;console.log("FAIL",w,a,b)}},E=Math.exp,PI=Math.PI;
const rk=(f,y,T,N=2000)=>{const h=T/N,ad=(y,k,s)=>y.map((v,i)=>v+k[i]*s);let t=0;for(let i=0;i<N;i++){const a=f(t,y),b=f(t+h/2,ad(y,a,h/2)),c=f(t+h/2,ad(y,b,h/2)),d=f(t+h,ad(y,c,h));y=y.map((v,j)=>v+h/6*(a[j]+2*b[j]+2*c[j]+d[j]));t+=h}return y};
let r;
r=m.bath({k:2,q:8,y0:6,D:0,t:.4});near(r.y,4+2*E(-.8),"1.4.3");near(r.yInf,4,"1.4.3");
r=m.bath({k:1,q:0,y0:2,D:1,t:2});near(r.y,2*E(-2)+E(-1),"1.4.22b");
r=m.house({k:1,w:Math.sqrt(3),t:0});near(r.G,.5,"1.5.22a");near(r.deg,60,"1.5.22a");
r=m.fish({a:1,b:1,h:0,y0:.25,t:2});near(r.y,1/(3*E(-2)+1),"fig 1.9");
r=m.fish({a:1,b:1,h:2/9,y0:.5,t:1});near(r.hi,2/3,"1.7.9");near(r.lo,1/3,"1.7.9");near(r.hMax,.25,"1.7.11");
r=m.fish({a:1,b:1,h:1.25,y0:.5,t:.2});near(r.y,.5-Math.tan(.2),"1.7.13 form");
r=m.shaker({B:1,C:2,w:1,t:0});near(r.M,.5,"2.4 ex9");near(r.N,.5,"ex9");near(r.G,Math.SQRT1_2,"ex9");near(r.deg,45,"ex9");
r=m.rlc({R:1,L:1,C:1,w:1,t:0});near(r.Z,1,"2.5.4");near(r.X,0,"2.5.4");
r=m.crank({a:-1,w:1,t:1});near(r.B,2,"2.2.21");near(r.C,2,"2.2.21");
r=m.ball({a:1,y0:.1,t:40});near(r.y,1,"1.7.20");
r=m.swing({B:1,y0:1,v0:0,t:20});near(r.y,0,"3.3.7",1e-3);near(r.low[0][0],-.5,"3.3.7");near(r.high[0],-.5+Math.sqrt(1.25),"3.3.7");
r=m.euler({a:1,n:5});near(r.yE,2.48832,"table p186");near(r.yR,2.718251,"p193",1e-6);r=m.euler({a:1,n:10});near(r.yE,2.5937425,"p186",1e-6);near(r.yR,2.7182797,"p193",1e-6);r=m.euler({a:-3,n:1});near(r.gE,-2,"p187");near(r.gR,11/8,"p193");
r=m.columns({x:3,y:1,b1:1,b2:7});near(r.gap,0,"4.1");near(r.sx,3,"4.1");near(r.sy,1,"4.1");
r=m.elim({step:3,d:9,e:7});near(r.x,-1,"4.2");near(r.y,2,"4.2");near(r.z,2,"4.2");near(r.p2,1,"4.2");near(r.p3,4,"4.2");near(r.det,8,"4.2");
r=m.nulls({p:0,c:1,d:6});near(r.w1,0,"5.2 ex2");near(r.w2,0,"5.2 ex2");
near(m.rods({x:3,y:2,z:1}).det,18,"5.4.5a");near(m.rods({x:3,y:4,z:5}).det,0,"u1+u2");r=m.rods({x:3,y:4,z:5});near(r.p,1,"p");near(r.q,1,"q");
r=m.powers({a:1,b:1,p:1,q:0,k:12});near(r.x,233,"F13");near(r.y,144,"F12");near(r.l1,(1+Math.sqrt(5))/2,"golden");near(r.big+r.small,144,"split");
r=m.fit({b1:1,b2:9,b3:9,b4:21,C:2,D:4});near(r.Cb,2,"7.1");near(r.Db,4,"7.1");near(r.E,44,"7.1");near(r.s0,0,"7.1");near(r.s1,0,"7.1");r=m.fit({b1:0,b2:8,b3:8,b4:20,C:1,D:4});near(r.Cb,1,"7.1.13");near(r.Db,4,"7.1.13");
r=m.bowl({a:5,b:4,c:5,x:1,y:-1});near(r.l1,1,"7.2 ex1b");near(r.l2,9,"ex1b");near(r.E,2,"ex1b");r=m.bowl({a:4,b:5,c:4,x:1,y:-1});near(r.E,-2,"ex1c");near(r.l1,-1,"ex1c");
r=m.svd({a:2,b:2,c:-1,d:1,th:45});near(r.s1,Math.sqrt(8),"7.2 ex3");near(r.s2,Math.sqrt(2),"ex3");near(r.v1,45,"ex3");near(r.len,Math.sqrt(8),"ex3");
r=m.line({a:1/3,P:1,x:2/3});near(r.top,2/9,"7.3");near(r.y,1/9,"7.3");
r=m.plate({n:8,e:0,s:0,w:0,f:0});near(r.nw,3,"7.4.5");near(r.sw,1,"7.4.5");r=m.plate({n:0,e:0,s:0,w:0,f:1});near(r.nw,.5,"7.4.7");r=m.plate({n:0,e:4,s:4,w:0,f:0});near(r.nw,1,"7.4.4");near(r.ne,2,"7.4.4");near(r.se,3,"7.4.4");
r=m.sumOf({which:"jump",N:12,x:1});near(r.peak,1.179,"Gibbs",2e-3);
r=m.bar({which:"flat",c:1,t:.1,x:.5});near(r.y,4/PI*(E(-PI*PI*.1)-E(-9*PI*PI*.1)/3),"8.3",1e-6);
r=m.pluck({p:.5,c:1,t:1,x:.3});near(r.y,-.6,"half period flips");r=m.pluck({p:.3,c:1,t:2,x:.3});near(r.y,1,"full period");
r=m.conv({a:-1,F:1,T:1,t:2});near(r.y,(1-E(-1))*E(-1),"8.6");
// independent checks and range ends
const ends=(o)=>{let a=[{}];for(const [k,v] of Object.entries(o))a=a.flatMap(s=>v.map(x=>({...s,[k]:x})));return a};
const skip=["gone"];const fin=(o,w,s)=>{for(const [k,v] of Object.entries(o)){if(skip.includes(k)||v===null)continue;for(const x of [v].flat(4))if(typeof x==="number"){n++;if(!Number.isFinite(x)){bad++;console.log("NONFINITE",w,k,JSON.stringify(s))}}}};
for(const s of ends({k:[1,2,4],q:[0,8,10],y0:[0,6,10],D:[0,3],t:[0,.9,4]})){const o=m.bath(s);fin(o,"bath",s);if(o.y>13.01||o.y<0)bad++;if(s.t<1)near(rk((t,[y])=>[s.q-s.k*y],[s.y0],s.t)[0],o.y,"bath rk",1e-5)}
for(const s of ends({k:[.2,1,4],w:[.2,1.7,6],t:[0,2,12]})){const o=m.house(s);fin(o,"house",s);near(rk((t,[y])=>[s.k*(Math.cos(s.w*t)-y)],[o.at(0)],s.t)[0],o.y,"house rk",1e-5)}
for(const s of ends({a:[.2,1,2],b:[.5,1,2],h:[0,.05,.25,.5],y0:[.05,.25,1,2],t:[0,1,12]})){const o=m.fish(s);fin(o,"fish",s);if(o.gone===Infinity||s.t<o.gone-.1)near(rk((t,[y])=>[s.a*y-s.b*y*y-s.h],[s.y0],s.t,6000)[0],o.y,"fish rk "+JSON.stringify(s),2e-3)}
for(const s of ends({B:[.2,1,3],C:[1,2,9],w:[.1,1,3,5],t:[0,3,20]})){const o=m.shaker(s);fin(o,"shaker",s);if(o.G>5.1)bad++;const v0=-o.G*s.w*Math.sin(-o.lag);near(rk((t,[y,v])=>[v,Math.cos(s.w*t)-s.B*v-s.C*y],[o.at(0),v0],s.t,8000)[0],o.y,"shaker rk",1e-4)}
for(const s of ends({R:[.1,1,4],L:[.1,1,4],C:[.1,1,4],w:[.1,1,5],t:[0,5]}))fin(m.rlc(s),"rlc",s);
for(const s of ends({a:[-1,0,.3],w:[0,1,4],t:[0,3,6.28]}))fin(m.crank(s),"crank",s);
for(const s of ends({a:[-1,0,1,2],y0:[-2,0,.1,2],t:[0,1,8]})){const o=m.ball(s);fin(o,"ball",s);near(rk((t,[y])=>[s.a*y-y**3],[s.y0],s.t,8000)[0],o.y,"ball rk",1e-4)}
for(const s of ends({B:[0,1,2],y0:[-3.1,0,1,3.1],v0:[-3,0,3],t:[0,7,20]})){const o=m.swing(s);fin(o,"swing",s);if(s.B===0)near(o.E,s.v0**2/2+1-Math.cos(s.y0),"energy",2e-3)}
for(const s of ends({a:[-3,0,1],n:[1,5,10]}))fin(m.euler(s),"euler",s);
for(const s of ends({x:[-4,3],y:[-4,1],b1:[-8,1,8],b2:[-8,7,8]}))fin(m.columns(s),"columns",s);
for(const s of ends({step:[0,1,2,3],d:[4,8,9,12],e:[-2,3,7,10]})){const o=m.elim(s);fin(o,"elim",s);if(o.v){const [x,y,z]=o.v;near(4*x+s.d*y-3*z,8,"row2",1e-6);near(-2*x-3*y+s.e*z,10,"row3",1e-6)}}
for(const s of ends({a:[-3,0,2],b:[-3,0,1],c:[-3,0,1],d:[-3,0,2]})){fin(m.inverse(s),"inverse",s);fin(m.svd({...s,th:77}),"svd",s);const o=m.svd({...s,th:0});let mx=0;for(let g=0;g<360;g+=.5)mx=Math.max(mx,o.lenAt(g));near(mx,o.s1,"svd max",2e-3);near(o.lenAt(o.v1),o.s1,"svd dir",1e-6)}
for(const s of ends({p:[-3,3],c:[-2,2],d:[0,6,8]}))fin(m.nulls(s),"nulls",s);
for(const s of ends({x:[-4,0,3],y:[-4,0,4],z:[-4,0,4]}))fin(m.rods(s),"rods",s);
for(const s of ends({v1:[0,10],v2:[0,10],v3:[0,10],v4:[0,10],c:[-5,5]})){const o=m.graph(s);near(o.A,0,"KVL");near(o.B,0,"KVL");near(o.C,0,"KVL")}
for(const s of ends({a:[0,1,2],b:[0,.5,1,2],p:[0,1,5],q:[0,1,5],k:[0,12]})){const o=m.powers(s);if(s.a===0&&s.b===0)continue;fin(o,"powers",s);near(o.big+o.small,o.y,"diag",1e-6*Math.max(1,Math.abs(o.y)))}
for(const s of ends({b1:[0,25],b2:[0,25],b3:[0,25],b4:[0,25],C:[-5,10],D:[-3,8]})){const o=m.fit(s);fin(o,"fit",s);if(o.E<o.Emin-1e-9)bad++}
for(const s of ends({a:[-1,0,5],b:[-6,0,4],c:[-1,0,5],x:[-1,1],y:[-1,1]}))fin(m.bowl(s),"bowl",s);
for(const s of ends({a:[.05,.95],P:[.2,3],x:[0,1]}))fin(m.line(s),"line",s);
for(const s of ends({n:[0,8],e:[0,8],s:[0,8],w:[0,8],f:[0,4]})){const o=m.plate(s);near(4*o.nw-o.ne-o.sw,s.n+s.w+s.f,"avg");near(4*o.se-o.ne-o.sw,s.s+s.e+s.f,"avg")}
for(const s of ends({which:["jump","ramp"],N:[1,12],x:[-3.14,0,3.14]}))fin({...m.sumOf(s),W:0},"sum",s);
for(const s of ends({which:["flat","one"],c:[.2,2],t:[0,.001,.5],x:[0,.5,1]}))fin(m.bar(s),"bar",s);
for(const s of ends({p:[.1,.9],c:[.5,2],t:[0,1.3,4],x:[0,.5,1]}))fin(m.pluck(s),"pluck",s);
for(const s of ends({a:[-3,-1,0],F:[.5,3],T:[.2,3],t:[0,1,6]})){const o=m.conv(s);fin(o,"conv",s);const N=20000,h=s.t/N;let S=0;for(let i=0;i<N;i++)S+=o.slice((i+.5)*h)*h;near(S,o.y,"conv integral",2e-3)}
console.log(n+" checks, "+bad+" failed");process.exit(bad?1:0);
