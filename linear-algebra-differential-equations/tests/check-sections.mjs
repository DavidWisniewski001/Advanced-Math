/* Checks model3.js (sections 1.3, 1.8, 2.7, 3.1, 3.2, 4.3, 4.5, 5.1, 5.5 and 8.2) against the answers in the book and other solvers. Run: node tests/check-sections.mjs */
import { readFileSync } from "node:fs";
const m = new Function(readFileSync(new URL("../model3.js", import.meta.url), "utf8") + ";return {" + ['bank', 'ladder', 'tent', 'field', 'map', 'product', 'mirror', 'colsp', 'four', 'fft'].join(",") + "}")();
let bad=0,n=0; const near=(a,b,w,e=1e-6)=>{n++; if(!(Math.abs(a-b)<=e)){bad++;console.log("FAIL",w,a,b)}},E=Math.exp,PI=Math.PI;
const rk=(f,y,T,N=2000)=>{const h=T/N,ad=(y,k,s)=>y.map((v,i)=>v+k[i]*s);let t=0;for(let i=0;i<N;i++){const a=f(t,y),b=f(t+h/2,ad(y,a,h/2)),c=f(t+h/2,ad(y,b,h/2)),d=f(t+h,ad(y,c,h));y=y.map((v,j)=>v+h/6*(a[j]+2*b[j]+2*c[j]+d[j]));t+=h}return y};
const ends=(o)=>{let a=[{}];for(const [k,v] of Object.entries(o))a=a.flatMap(s=>v.map(x=>({...s,[k]:x})));return a};
let r=m.bank({a:3,n:12,t:2});near(r.y,1061.76,"p12 monthly",.005);near(r.e,1061.84,"p12 continuous",.005);
for(const s of ends({a:[1,3,20],n:[1,7,24],t:[0,.5,2,30]})){r=m.bank(s);n++;if(!(r.y<=r.e+1e-9&&r.e<=r.b*E(s.a/100/s.n)+1e-9)){bad++;console.log("order",s)}let y=1000;for(let i=0;i<r.k;i++)y*=1+s.a/100/s.n;near(r.y,y,"compound",1e-6)}
r=m.ladder({which:"pull",y0:3,t:4});near(r.y,5,"1.8 ex1");near(r.slope,.8,"slope");near(r.F,r.G,"F=G");
r=m.ladder({which:"slide",y0:5,t:3});near(r.y,4,"p158 circle");near(r.F,r.G,"F=G");near(r.C,25,"C");
for(const s of ends({which:["pull","slide"],y0:[2,5],t:[.5,1.5]})){const g=s.which==="pull"?1:-1;near(m.ladder(s).y,rk((t,y)=>[g*t/y[0]],[s.y0],s.t)[0],"ladder rk")}
for(const s of ends({a:[-3,-1,0,.5],c:[-3,-2,-1,0,.5],y0:[-2,0,1,3],t:[0,1,5]})){r=m.tent(s);near(r.y,rk((t,y)=>[s.a*y[0]+E(s.c*t)],[s.y0],s.t)[0],"tent rk",1e-5);if(!r.same)near(r.Ca+r.Cc,s.y0,"residues");near(Math.abs(r.Y1),r.Y(1,0),"Y(1)")}
{const s={a:-1,c:-2,y0:1};let S=0;const h=.001;for(let i=0;i<40000;i++){const t=(i+.5)*h;S+=m.tent({...s,t}).y*E(-t)*h}near(m.tent({...s,t:0}).Y1,S,"Y(1) is the integral",1e-5)}
r=m.field({which:"trap",y0:0,t:3});near(r.y,3,"p159 y=t");near(r.slope,1,"slope 1");
for(const s of ends({which:["trap","flat"],y0:[-1,2,4],t:[0,1,4]})){r=m.field(s);near(r.y,rk((t,y)=>[r.f(t,y[0])],[s.y0],s.t)[0],"field rk")}
const K={"3,2":"sink","-3,2":"source","0,1":"center",".5,2":"spin","-.5,2":"spout","1,-2":"saddle","4,4":"sink","1,0":"line"};for(const [k,v] of Object.entries(K)){const [B,C]=k.split(",").map(Number);n++;if(m.map({B,C,t:0}).kind!==v){bad++;console.log("kind",k,m.map({B,C,t:0}).kind)}}
r=m.map({B:3,C:2,t:0});near(r.eig[0][0],-1,"p163");near(r.eig[1][0],-2,"p163");
for(const s of ends({B:[-4,-1,0,1,2,4],C:[-3,-1,0,1,4,5],t:[0,1,3]})){r=m.map(s);const q=rk((t,y)=>[y[1],-s.C*y[0]-s.B*y[1]],[1,0],s.t);near(r.y/(1+Math.abs(q[0])),q[0]/(1+Math.abs(q[0])),"map rk",1e-5);near(r.v/(1+Math.abs(q[1])),q[1]/(1+Math.abs(q[1])),"map rk v",1e-5)}
for(const s of ends({p:[-2,0,1],q:[-2,0,2],r:[-2,1,2]})){r=m.product(s);near(r.diff,s.p*(s.r-s.q),"commutator");near(r.AB[0][0]*r.AB[1][1]-r.AB[0][1]*r.AB[1][0],r.det,"det");near(r.BA[0][0]*r.BA[1][1]-r.BA[0][1]*r.BA[1][0],r.det,"det")}
for(const s of ends({which:["mirror","turn"],th:[0,30,77,180],x:[-2,0,1.5],y:[-2,.5,2]})){r=m.mirror(s);near(r.len,r.out,"p242 length");near(r.det,s.which==="mirror"?-1:1,"det");if(s.which==="mirror"){near(r.d2,0,"twice");const u=[Math.cos(s.th*PI/180),Math.sin(s.th*PI/180)],q=m.mirror({...s,x:u[0],y:u[1]});near(q.w1,-u[0],"Hu=-u");near(q.w2,-u[1],"Hu=-u");const z=m.mirror({...s,x:-u[1],y:u[0]});near(z.w1,-u[1],"Hv=v");near(z.w2,u[0],"Hv=v")}}
r=m.colsp({b1:1,b2:7,b3:5});near(r.test,0,"5.1 sum of columns");near(r.v1,1,"v1");near(r.v2,1,"v2");
for(const s of ends({b1:[-2,1,4],b2:[-2,4,8],b3:[-2,2,8]})){r=m.colsp(s);const p=[r.v1,4*r.v1+3*r.v2,2*r.v1+3*r.v2],e=[s.b1-p[0],s.b2-p[1],s.b3-p[2]];near(e[0]+4*e[1]+2*e[2],0,"perp 1");near(3*e[1]+3*e[2],0,"perp 2");near(Math.hypot(...e),r.dist,"dist")}
r=m.four({x:3,y:1,b1:5,b2:15});near(r.w1,5,"Av");near(r.w2,15,"Av");near(r.k,1,"row part");near(r.short[0],1,"short");near(r.short[1],2,"short");
for(const s of ends({x:[-3,0,3],y:[-3,1,3],b1:[-6,2,6],b2:[-15,3,15]})){r=m.four(s);near(r.r[0]*r.n[0]+r.r[1]*r.n[1],0,"perp");near(r.p[0]*r.e[0]+r.p[1]*r.e[1],0,"perp");near(r.n[0]+2*r.n[1],0,"An=0");near(r.w1,r.r[0]+2*r.r[1],"A row part")}
for(let N=2;N<=16;N++)for(let k=0;k<=16;k++){r=m.fft({N,k});near(r.size,k%N?0:N,"eq 7 p448");n++;if(r.places*r.visits!==N){bad++;console.log("places",N,k,r.places,r.visits)}}
near(m.fft({N:8,k:1}).full,64,"N^2");near(m.fft({N:8,k:1}).fast,12,"half N log N");near(1024/2*10,5120,"p447");
console.log(n+" checks, "+bad+" failed");
