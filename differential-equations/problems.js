// Problem generators. Each returns { q, ans | opts+ans, how }. Numbers change every time.
const R = String.raw;
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), of = (l) => l[ri(0, l.length - 1)];
const mc = (right, wrong) => { const o = [right, ...wrong].map((t, i) => [Math.random(), t, i]).sort((a, b) => a[0] - b[0]); return { opts: o.map((x) => x[1]), ans: o.findIndex((x) => x[2] === 0) }; };
const Problems = {
  classify: { level: 'Beginner', name: 'Order and linearity', make() {
    const l = [[R`y''+3y'+2y=\sin x`, 'Second order, linear', R`The highest derivative is $y''$, and $y$, $y'$ and $y''$ appear only to the first power with no products between them.`], [R`y'=y(1-y)`, 'First order, nonlinear', R`Expanding gives $y'=y-y^2$. The $y^2$ makes it nonlinear.`], [R`x^2y'+y=e^x`, 'First order, linear', R`The coefficient $x^2$ depends on $x$ only, which is allowed. $y$ and $y'$ appear to the first power.`], [R`\theta''+\sin\theta=0`, 'Second order, nonlinear', R`$\sin\theta$ is not a constant times $\theta$, so the equation is nonlinear.`], [R`y''+xy=0`, 'Second order, linear', R`$xy$ is $y$ times a function of $x$, so the equation stays linear.`], [R`yy'=x`, 'First order, nonlinear', R`The product $yy'$ makes it nonlinear.`]];
    const c = of(l), all = ['First order, linear', 'First order, nonlinear', 'Second order, linear', 'Second order, nonlinear'];
    return { q: `Classify this equation. $$${c[0]}$$`, opts: all, ans: all.indexOf(c[1]), how: c[2] }; } },
  growth: { level: 'Beginner', name: 'Exponential growth and decay', make() {
    const k = of([-.5, -.4, -.25, .2, .3, .5]), y0 = ri(2, 9), T = ri(2, 5), a = y0 * Math.exp(k * T);
    return { q: `Solve $y'=${fx(k)}y$ with $y(0)=${y0}$. What is $y(${T})$?`, ask: `$y(${T})$, to two decimals`, ans: a, tol: .011, how: `Separate the variables and integrate: $y=${y0}e^{${fx(k)}x}$. Then $y(${T})=${y0}e^{${fx(k * T)}}=${fx(a, 3)}$.` }; } },
  tank: { level: 'Beginner', name: 'Mixing tank', make() {
    const V = of([20, 40, 50, 100]), r = of([2, 4, 5]), c = ri(1, 6), t = of([5, 10, 20]), a = c * V * (1 - Math.exp(-r / V * t)), what = of(['end', 't']);
    const s = `A tank holds ${V} L of pure water. Brine with ${c} g/L of salt flows in at ${r} L/min, and the mixture flows out at the same rate.`, base = `The balance is $S'=${r * c}-\\frac{${r}}{${V}}S$ with $S(0)=0$.`;
    return what === 'end' ? { q: s + ' How many grams of salt does the tank approach after a long time?', ask: 'Grams of salt', ans: c * V, how: base + ` Set $S'=0$: $S=${r * c}\\cdot\\frac{${V}}{${r}}=${c * V}$ g.` } : { q: s + ` How many grams of salt are in it after ${t} minutes?`, ask: 'Grams of salt', ans: a, how: base + ` The solution is $S=${c * V}\\left(1-e^{-${fx(r / V, 4)}t}\\right)$, so $S(${t})=${fx(a, 2)}$ g.` }; } },
  factor: { level: 'Beginner', name: 'Integrating factor', make() {
    const n = ri(2, 4), q = ri(1, 5), y1 = ri(1, 6), C = y1 - q / (n + 2), a = q * 4 / (n + 2) + C / 2 ** n;
    return { q: `Solve $y'+\\frac{${n}}{x}y=${q === 1 ? '' : q}x$ for $x>0$ with $y(1)=${y1}$. What is $y(2)$?`, ask: '$y(2)$, to two decimals', ans: a, tol: .011, how: `The integrating factor is $\\mu=e^{\\int ${n}/x\\,dx}=x^{${n}}$, so $(x^{${n}}y)'=${q === 1 ? '' : q}x^{${n + 1}}$ and $y=\\frac{${q}}{${n + 2}}x^2+Cx^{-${n}}$. From $y(1)=${y1}$, $C=${fx(C, 4)}$. Then $y(2)=${fx(a, 3)}$.` }; } },
  euler: { level: 'Beginner', name: "Euler's method", make() {
    const a = ri(1, 3), h0 = of([.1, .2, .5]), y0 = ri(1, 4), y1 = y0 + h0 * (0 - a * y0), y2 = y1 + h0 * (h0 - a * y1);
    return { q: `Take two Euler steps of size $h=${h0}$ on $y'=x-${co(a)}y$, $y(0)=${y0}$. What is the estimate of $y(${fx(2 * h0)})$?`, ask: 'Euler estimate', ans: y2, how: `$y_1=${y0}+${h0}(0-${a}\\cdot${y0})=${fx(y1, 4)}$. Then $y_2=${fx(y1, 4)}+${h0}(${h0}-${a}\\cdot${fx(y1, 4)})=${fx(y2, 4)}$.` }; } },
  roots: { level: 'Intermediate', name: 'Characteristic equation', make() {
    const r1 = -ri(1, 4), r2 = r1 - ri(1, 4), b = -(r1 + r2), c = r1 * r2;
    return { q: `The solution of $y''+${b}y'+${c}y=0$ with $y(0)=1$, $y'(0)=${r1}$ is a single exponential $e^{rt}$. What is $r$?`, ask: '$r$', ans: r1, how: `The characteristic equation $r^2+${b}r+${c}=0$ factors as $(r+${-r1})(r+${-r2})=0$, so the general solution is $c_1e^{${r1}t}+c_2e^{${r2}t}$. The conditions $c_1+c_2=1$ and $${r1}c_1${r2}c_2=${r1}$ give $c_1=1$, $c_2=0$.` }; } },
  damping: { level: 'Intermediate', name: 'Kinds of damping', make() {
    const m = ri(1, 3), k = m * of([4, 9, 16]), bc = 2 * Math.sqrt(m * k), b = of([bc, bc - ri(1, 3), bc + ri(1, 5)]), o = ['Underdamped', 'Critically damped', 'Overdamped'], d = b * b - 4 * m * k;
    return { q: `How does $${co(m)}y''+${co(b)}y'+${k}y=0$ behave?`, opts: o, ans: Math.sign(d) + 1, how: `Compare $b^2$ with $4mk$: $${b * b}$ against $${4 * m * k}$. The discriminant is $${fx(d)}$, ${d < 0 ? 'negative, so the roots are complex and the motion oscillates' : d > 0 ? 'positive, so there are two real roots and no oscillation' : 'zero, so there is one repeated root'}.` }; } },
  resonance: { level: 'Intermediate', name: 'Steady amplitude', make() {
    const m = 1, k = ri(4, 20), w = ri(1, 4), b = ri(1, 4), F = ri(2, 12), a = Num.amp(m, b, k, F, w);
    return { q: `What is the amplitude of the steady motion of $y''+${co(b)}y'+${k}y=${F}\\cos(${co(w)}t)$?`, ask: 'Amplitude, to three decimals', ans: a, tol: .002, how: `$$A=\\frac{F_0}{\\sqrt{(k-m\\omega^2)^2+(b\\omega)^2}}=\\frac{${F}}{\\sqrt{(${k}-${w * w})^2+(${b * w})^2}}=${fx(a, 4)}$$` }; } },
  laplace: { level: 'Intermediate', name: 'Inverse Laplace transform', make() {
    const a = ri(1, 5), b = a + ri(1, 4), t = of([.5, 1]), n = b - a, v = Math.exp(-a * t) - Math.exp(-b * t);
    return { q: `Let $Y(s)=\\dfrac{${n}}{(s+${a})(s+${b})}$. What is $y(${t})$?`, ask: `$y(${t})$, to three decimals`, ans: v, tol: .0016, how: `Partial fractions: $\\dfrac{${n}}{(s+${a})(s+${b})}=\\dfrac{1}{s+${a}}-\\dfrac{1}{s+${b}}$. So $y=e^{-${co(a)}t}-e^{-${co(b)}t}$ and $y(${t})=${fx(v, 4)}$.` }; } },
  portrait: { level: 'Intermediate', name: 'Reading a phase portrait', make() {
    const [a, b, c, d] = of([[-1, 3, -3, -1], [1, 2, -2, 1], [1, 2, 3, 0], [0, 2, -2, 0], [-3, 1, 1, -3], [3, 1, 1, 3], [-2, 1, 0, -4], [1, 4, 1, 1]]), kind = Num.kind(a, b, c, d), all = ['saddle', 'stable node', 'unstable node', 'stable spiral', 'unstable spiral', 'center'], T = a + d, D = a * d - b * c;
    return { q: `What sits at the origin of $\\mathbf x'=\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}\\mathbf x$?`, opts: all.map((s) => s[0].toUpperCase() + s.slice(1)), ans: all.indexOf(kind), how: `The trace is $T=${T}$ and the determinant is $D=${D}$, so $T^2-4D=${T * T - 4 * D}$. ${D < 0 ? 'A negative determinant always means a saddle.' : T === 0 ? 'Zero trace with positive determinant gives purely imaginary eigenvalues: a center.' : (T * T < 4 * D ? 'The eigenvalues are complex, so paths spiral. ' : 'The eigenvalues are real with the same sign, so it is a node. ') + (T < 0 ? 'The trace is negative, so it is stable.' : 'The trace is positive, so it is unstable.')}` }; } },
  pendulum: { level: 'Advanced', name: 'Linearizing at an equilibrium', make() {
    const up = Math.random() < .5, b = of([0, 1]), right = up ? 'Saddle' : b ? 'Stable spiral' : 'Center';
    return { q: `A pendulum obeys $\\theta''${b ? "+\\theta'" : ''}+4\\sin\\theta=0$. Linearize it about $\\theta=${up ? '\\pi' : '0'}$. What kind of equilibrium does the linear system have?`, ...mc(right, ['Saddle', 'Stable spiral', 'Center', 'Stable node'].filter((s) => s !== right)), how: `Near $\\theta=${up ? '\\pi' : '0'}$ the slope of $4\\sin\\theta$ is $4\\cos(${up ? '\\pi' : '0'})=${up ? -4 : 4}$. The matrix is $\\begin{pmatrix}0&1\\\\${up ? 4 : -4}&${-b}\\end{pmatrix}$ with trace $${-b}$ and determinant $${up ? -4 : 4}$.${!up && b ? ' $T^2-4D=-15$ is negative, so paths spiral in.' : ''}${!up && !b ? ' This is one case where the linear picture alone does not settle the nonlinear one, but energy conservation shows the paths do close.' : ''}` }; } },
  series: { level: 'Advanced', name: 'Recurrence relation', make() {
    const a0 = ri(1, 6), k = ri(2, 6), a = k * k * a0 / 24;
    return { q: `Write $y=\\sum a_nx^n$ for $y''-${k}y=0$ with $a_0=${a0}$, $a_1=0$. What is $a_4$?`, ask: '$a_4$ (a fraction such as 5/4 is fine)', ans: a, how: `Matching powers gives $a_{n+2}=\\dfrac{${k}a_n}{(n+2)(n+1)}$. So $a_2=\\frac{${k}\\cdot${a0}}{2}=${fx(k * a0 / 2, 4)}$ and $a_4=\\frac{${k}a_2}{12}=${fx(a, 4)}$.` }; } },
  heat: { level: 'Advanced', name: 'Decay of a heat mode', make() {
    const n = ri(2, 6);
    return { q: `A bar with ends held at zero starts at $u(x,0)=\\sin(\\pi x)+\\sin(${n}\\pi x)$. How many times faster does the exponent of the second term decay than the first?`, ask: 'Ratio of decay rates', ans: n * n, how: `Mode $n$ decays like $e^{-\\alpha n^2\\pi^2t}$. The rates are in the ratio $${n}^2:1^2=${n * n}$.` }; } },
  order: { level: 'Advanced', name: 'Order of a numerical method', make() {
    const [nm, p] = of([["Euler's method", 1], ["Heun's method", 2], ['The classical Runge-Kutta method', 4]]), c = of([2, 4]);
    return { q: `${nm} has a small global error with step $h$. If you use $h/${c}$ instead, by about what factor does the error shrink?`, ask: 'Factor', ans: c ** p, how: `The method has order ${p}, so its global error is proportional to $h^{${p}}$. Dividing $h$ by ${c} divides the error by $${c}^{${p}}=${c ** p}$.` }; } },
};
if (typeof module !== 'undefined') module.exports = { Problems };
