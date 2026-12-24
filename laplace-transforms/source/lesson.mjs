// Text and equations. $…$ is inline maths, $$…$$ is displayed; {{name}} is a live value.
const R = (id, label, min, max, step, val, unit = "") => ({ id, label, min, max, step, val, unit });
export const units = [
{ id: "area", nav: "The transform", sec: "Sections 1·11, 2·12 and 2·13", title: "A transform is a weighed area",
  ask: `<p>Take a function $f(t)$, multiply it by the fading weight $p\\,e^{-pt}$, and add up the area. That one number is $\\phi(p)$, the Laplace transform at your chosen $p$. Change $p$ and you get another number, so $\\phi$ is a function of $p$.</p><p>The rear comb holds $f(t)$, with $t$ running from 0 to 8. The red comb holds the weighted version. The dial reads the whole area out to $t=\\infty$.</p>`,
  label: "Two combs of pins on posts. The rear comb shows f(t), the front comb shows p e to the minus p t times f(t), and a dial shows the transform.",
  pick: { id: "kind", legend: "Function $f(t)$", val: "cos", opts: [["one", "1"], ["cos", "cos 2<i>t</i>"], ["sin", "sin 2<i>t</i>"], ["morse", "Morse dots"]] },
  controls: [R("p", "Weight <i>p</i>", 0.2, 2, 0.05, 1), R("a", "Extra damping <i>a</i>, as e<sup>−<i>at</i></sup>", 0, 1.5, 0.05, 0), R("h", "Delay <i>h</i>", 0, 4, 0.1, 0)],
  read: `<span>Dial {{*phi}}</span><span>48 pins added up {{*sum}}</span><span>{{gap}}</span>`,
  key: [["answer", "<i>p</i>e<sup>−<i>pt</i></sup> <i>f</i>(<i>t</i>), the area being weighed"], ["soft", "<i>f</i>(<i>t</i>)"]],
  guess: { q: "Choose $f(t)=1$, then double $p$ from 1 to 2. What does the dial do?", opts: ["It halves", "It stays at 1", "It doubles"], right: 1, why: "The weight starts twice as tall and dies away twice as fast, so the area is unchanged. In this convention the transform of a constant is the constant itself.", set: { kind: "one", p: 2, a: 0, h: 0 } },
  steps: [
    ["Weigh the function", `$$\\phi(p)=p\\int_0^\\infty e^{-pt}f(t)\\,dt$$<p>McLachlan writes $f(t)\\supset\\phi(p)$ for “$\\phi(p)$ is the transform of $f(t)$”.</p>`],
    ["Look up the plain function", `<div data-kind="one">$$1\\supset 1$$</div><div data-kind="cos">$$\\cos 2t\\supset\\frac{p^2}{p^2+4}$$</div><div data-kind="sin">$$\\sin 2t\\supset\\frac{2p}{p^2+4}$$</div><div data-kind="morse"><p>Dots of length 1, with gaps of length 1:</p>$$f(t)\\supset\\frac{1}{1+e^{-p}}$$</div><p>At your $p={{p}}$ this is {{*plain}}.</p>`],
    ["Damping shifts p (theorem 3)", `$$e^{-at}f(t)\\supset\\frac{p}{p+a}\\,\\phi(p+a)$$<p>Your damping turns $p={{p}}$ into $p+a={{pa}}$ inside $\\phi$, giving {{*damped}}.</p>`],
    ["Delay multiplies by an exponential (theorem 2)", `$$f(t-h)\\supset e^{-ph}\\phi(p)$$<p>Your delay multiplies the result by $e^{-ph}={{lag}}$, so $\\phi={{phi}}$.</p>`] ],
  after: `<aside class="note"><h3>This book’s transform carries an extra p</h3><p>Most modern courses define $F(s)=\\int_0^\\infty e^{-st}f(t)\\,dt$, without the $p$ in front. To convert, write $s$ for $p$ and divide by it: $F(s)=\\phi(s)/s$. So McLachlan’s $1\\supset 1$ is your $1/s$. The solutions $y(t)$ come out the same either way.</p></aside>` },

{ id: "osc", nav: "Resonance", sec: "Sections 3·16 and 3·17", title: "Shaking a mass on a spring",
  ask: `<p>Solve $\\dfrac{d^2y}{dt^2}+a^2y=A\\cos\\omega t$, starting from $y=y_0$ and $y'=y_1$ at $t=0$. What changes when $\\omega=a$?</p><p>The spring and mass want to swing at their own rate $a$. The crank wheel turns at $\\omega$ and shakes the top of the spring by $(A/a^2)\\cos\\omega t$, which is the same as pushing the mass with $A\\cos\\omega t$.</p>`,
  label: "A mass hangs on a spring from a slotted yoke. A crank wheel moves the yoke up and down.",
  controls: [R("w", "Driving rate <i>ω</i>", 0.4, 4, 0.02, 1.6), R("a", "Natural rate <i>a</i>", 1, 4, 0.02, 2), R("A", "Driving strength <i>A</i>", 0, 5, 0.1, 2), R("y0", "Starting position <i>y</i><sub>0</sub>", -2, 2, 0.1, 0), R("y1", "Starting speed <i>y</i><sub>1</sub>", -4, 4, 0.1, 0)],
  read: `<span>Mass <i>y</i> = {{*y}}</span><span>Spring top {{*sup}}</span><span>{{state}}</span>`,
  key: [["answer", "<i>y</i>(<i>t</i>), the mass"], ["cause", "Movement of the spring’s top"]],
  time: { T: 20, secs: 16, unit: "s" },
  guess: { q: "Set $\\omega$ to exactly $a=2$, with the mass starting at rest. What happens to the swing?", opts: ["It settles at a large fixed size", "It keeps growing in proportion to $t$", "It grows exponentially"], right: 1, why: "The repeated factor in the transform puts a t in front of the sine. The swing grows along a straight line, by A/2a for every second, and never settles because nothing here absorbs energy.", set: { a: 2, w: 2, A: 2, y0: 0, y1: 0 } },
  steps: [
    ["Transform every term", `$$(p^2+a^2)\\,\\phi=\\frac{Ap^2}{p^2+\\omega^2}+y_0p^2+y_1p$$<p>The starting values enter here, before anything is solved.</p>`],
    ["Solve for φ and split it", `$$\\phi=\\frac{A}{a^2-\\omega^2}\\left[\\frac{p^2}{p^2+\\omega^2}-\\frac{p^2}{p^2+a^2}\\right]$$$$\\qquad{}+\\frac{y_0p^2+y_1p}{p^2+a^2}$$`],
    ["Look each piece up in the list", `$$y=\\frac{A(\\cos\\omega t-\\cos at)}{a^2-\\omega^2}+y_0\\cos at+\\frac{y_1}{a}\\sin at$$<p>At $t={{t}}$ the driven part is {{*dr}} and the starting values add {{*fr}}.</p>`],
    ["When ω = a, the split fails", `$$\\phi=\\frac{Ap^2}{(p^2+a^2)^2}\\quad\\supset\\quad y=\\frac{A}{2a}\\,t\\sin at$$<p>For starting from rest. The factor $(p^2+a^2)$ is now repeated, and the list gives a sine multiplied by $t$. {{near}}</p>`] ] },

{ id: "lc", nav: "L–C circuit", sec: "Section 3·18", title: "One equation, two machines", twin: true,
  ask: `<div class="el"><p>A voltage $E_0e^{-at}$ is switched on to an inductor $L$ and capacitor $C$ in series. The capacitor already holds a charge $Q_0$ and no current is flowing. Find the current $I$.</p><p>McLachlan points out that a mass on a spring obeys the same equation, so the machine below models the circuit exactly. Its position is the charge and its velocity is the current.</p></div><div class="me"><p>A mass $m$ on a frictionless track is tied to a spring of compliance $c$. It starts at rest, displaced by $x_0$, and a force $F_0e^{-at}$ acts from $t=0$. Find the velocity $v$.</p><p>This is the $L$–$C$ circuit again, letter for letter: $m$ is $L$, $c$ is $C$, $x$ is $Q$, $v$ is $I$ and $F_0$ is $E_0$.</p></div>`,
  label: "A weighted carriage on rails, tied to a coil spring on the left and a force actuator on the right, with a dial reading its speed.",
  pick: { id: "as", legend: "Read the machine as", val: "circuit", opts: [["circuit", "A circuit"], ["spring", "A spring and mass"]] },
  controls: [R("L", `<span class="el">Inductance <i>L</i></span><span class="me">Mass <i>m</i></span>`, 0.5, 3, 0.1, 1.5), R("C", `<span class="el">Capacitance <i>C</i></span><span class="me">Compliance <i>c</i> (softer spring)</span>`, 0.2, 2, 0.05, 0.6), R("E", `<span class="el">Voltage <i>E</i><sub>0</sub></span><span class="me">Force <i>F</i><sub>0</sub></span>`, 0, 10, 0.2, 5), R("a", "Decay rate <i>a</i>", 0, 2, 0.05, 0.4), R("Q", `<span class="el">Starting charge <i>Q</i><sub>0</sub></span><span class="me">Starting displacement <i>x</i><sub>0</sub></span>`, -2, 2, 0.1, 0.8)],
  read: `<span><span class="el">Current <i>I</i></span><span class="me">Velocity <i>v</i></span> = {{*I}}</span><span><span class="el">Charge <i>Q</i></span><span class="me">Position <i>x</i></span> = {{*Q}}</span><span>Dial full scale ±{{full}}</span>`,
  key: [["answer", `<span class="el">Current <i>I</i></span><span class="me">Velocity <i>v</i></span>`], ["cause", `Part due to the <span class="el">voltage</span><span class="me">force</span>`], ["start", `Part due to the starting <span class="el">charge</span><span class="me">displacement</span>`]],
  time: { T: 16, secs: 14, unit: "s" },
  guess: { q: "Turn the voltage off ($E_0=0$) and keep a positive starting charge. Which way does the current first flow?", opts: ["Positive, adding to the charge", "Negative, draining the charge", "No current flows"], right: 1, why: "Only the term −ωQ₀ sin ωt is left, and it starts negative. On the machine, the stretched spring pulls the mass back.", set: { E: 0, Q: 1.2 } },
  steps: [
    ["Write the equation with its integral", `<div class="el">$$L\\frac{dI}{dt}+\\frac1C\\int_0^t I\\,dt+\\frac{Q_0}{C}=E_0e^{-at}$$</div><div class="me">$$m\\frac{dv}{dt}+\\frac1c\\int_0^t v\\,dt+\\frac{x_0}{c}=F_0e^{-at}$$</div>`],
    ["Transform: p for d/dt, 1/p for the integral", `<div class="el">$$\\left(Lp+\\frac{1}{Cp}\\right)\\phi=\\frac{E_0p}{p+a}-\\frac{Q_0}{C}$$</div><div class="me">$$\\left(mp+\\frac{1}{cp}\\right)\\phi=\\frac{F_0p}{p+a}-\\frac{x_0}{c}$$</div>`],
    ["Solve for φ", `<div class="el">$$\\phi=\\frac{(E_0/L)\\,p^2}{(p+a)(p^2+\\omega^2)}-\\frac{\\omega^2pQ_0}{p^2+\\omega^2},\\quad\\omega^2=\\frac{1}{LC}$$</div><div class="me">$$\\phi=\\frac{(F_0/m)\\,p^2}{(p+a)(p^2+\\omega^2)}-\\frac{\\omega^2px_0}{p^2+\\omega^2},\\quad\\omega^2=\\frac{1}{mc}$$</div><p>Your values give $\\omega={{w}}$, one swing every {{*per}} s.</p>`],
    ["Invert from the list", `<div class="el">$$I=\\frac{E_0/L}{a^2+\\omega^2}\\left[\\omega\\sin\\omega t+a\\cos\\omega t-ae^{-at}\\right]$$$$\\qquad{}-\\omega Q_0\\sin\\omega t$$</div><div class="me">$$v=\\frac{F_0/m}{a^2+\\omega^2}\\left[\\omega\\sin\\omega t+a\\cos\\omega t-ae^{-at}\\right]$$$$\\qquad{}-\\omega x_0\\sin\\omega t$$</div><p>At $t={{t}}$: {{*dr}} from the drive and {{*fr}} from the starting state.</p>`] ] },

{ id: "tr", nav: "Transformer", sec: "Section 3·211", title: "Switching on an <span class=\"nb\">air-cored</span> transformer",
  ask: `<p>A steady voltage $E_0$ is switched on to the primary of an air-cored transformer at $t=0$. Nothing was flowing before. Find the secondary current $I_2$.</p><p>Slide the red coil along its rails to change the coupling $k=M/\\sqrt{L_1L_2}$. The primary inductance is held at $L_1=1$ H. The blue needle reads $I_1$ and the red needle reads $I_2$.</p>`,
  label: "Two coils on a board, one fixed and one sliding on rails, wired to a battery, a knife switch, two resistors and two ammeters.",
  controls: [R("k", "Coupling <i>k</i>", 0.1, 0.97, 0.01, 0.6), R("E", "Voltage <i>E</i><sub>0</sub>", 1, 24, 0.5, 10, "V"), R("R1", "Primary resistance <i>R</i><sub>1</sub>", 0.5, 10, 0.1, 2, "Ω"), R("R2", "Secondary resistance <i>R</i><sub>2</sub>", 0.5, 10, 0.1, 3, "Ω"), R("L2", "Secondary inductance <i>L</i><sub>2</sub>", 0.3, 3, 0.1, 1, "H")],
  read: `<span><i>I</i><sub>2</sub> = {{*I2}} A</span><span><i>I</i><sub>1</sub> = {{*I1}} A</span><span>Largest |<i>I</i><sub>2</sub>| is {{*pk}} A at {{tp}} s</span>`,
  key: [["answer", "Secondary <i>I</i><sub>2</sub>"], ["cause", "Primary <i>I</i><sub>1</sub>"]],
  time: { T: 3, from: -0.25, secs: 11, unit: "s" },
  guess: { q: "Push the coils closer, from $k=0.6$ to $k=0.95$. What happens to the pulse in the secondary?", opts: ["Larger, and it peaks sooner", "Larger, and it peaks later", "Smaller, and it peaks sooner"], right: 0, why: "Both roots of the denominator carry 1/(1 − k²), so tight coupling makes one of them very fast. The current jumps up almost at once, then dies away slowly.", set: { k: 0.95 } },
  steps: [
    ["Add up the voltages round each loop", `$$(R_1+pL_1)\\phi_1+pM\\phi_2=E_0$$$$(R_2+pL_2)\\phi_2+pM\\phi_1=0$$<p>The transform of the constant $E_0$ is just $E_0$.</p>`],
    ["Eliminate φ₁", `$$\\phi_2=\\frac{-cE_0\\,p}{p^2+\\mathrm{a}p+b}$$<p>with $\\mathrm a=\\dfrac{R_1/L_1+R_2/L_2}{1-k^2}={{a}}$, $b=\\dfrac{R_1R_2}{L_1L_2(1-k^2)}={{b}}$ and $c=\\dfrac{k}{(1-k^2)\\sqrt{L_1L_2}}={{c}}$.</p>`],
    ["Complete the square", `$$\\phi_2=\\frac{-cE_0\\,p}{(p+\\tfrac12 \\mathrm a)^2-\\alpha^2},\\qquad\\alpha=\\sqrt{\\tfrac14 \\mathrm a^2-b}={{al}}$$`],
    ["Invert with the damping rule", `$$I_2=-\\frac{cE_0}{\\alpha}\\,e^{-\\frac12 \\mathrm at}\\sinh\\alpha t$$<p>The minus sign is the reversal of phase from induction. The current ends at zero, because a steady primary current induces nothing.</p>`] ] },

{ id: "bar", nav: "Heat and cables", sec: "Sections 4·11 and 4·21", title: "Heat creeping along a bar",
  ask: `<p>A long lagged bar is all at $\\theta_0$. At $t=0$ one end is raised to $\\theta_1$ and held there. Find the temperature $\\theta(x,t)$, given $\\dfrac{\\partial\\theta}{\\partial t}=k\\dfrac{\\partial^2\\theta}{\\partial x^2}$.</p><p>The solution treats the bar as endless, so the block at the far end stands for more bar. Slide the red probe along the ruler to read one point.</p>`,
  label: "A bar heated at its left end, with ten thermometers standing on it and a sliding probe on a ruler.",
  pick: { id: "mat", legend: "Material (typical diffusivity)", val: "iron", opts: [["copper", "Copper"], ["iron", "Iron"], ["steel", "Stainless steel"]] },
  controls: [R("k", "Diffusivity <i>k</i>", 0.03, 1.3, 0.01, 0.23, "cm²/s"), R("x", "Probe position <i>x</i>", 1, 29, 0.5, 6, "cm"), R("T1", "Hot end <i>θ</i><sub>1</sub>", 0, 150, 5, 100, "°C"), R("T0", "Bar at the start <i>θ</i><sub>0</sub>", 0, 100, 5, 20, "°C")],
  read: `<span>Probe {{*th}} °C</span><span>{{half}}</span>`,
  key: [["answer", "Temperature along the bar now"], ["soft", "Earlier and later, at the times marked"]],
  time: { T: 600, secs: 14, unit: "s" },
  guess: { q: "The point 6 cm along takes some time to get halfway to the hot temperature. How long does the point 12 cm along take?", opts: ["Twice as long", "Four times as long", "Eight times as long"], right: 1, why: "The answer depends only on x/2√(kt). Double x and t must go up four times to give the same value. Halving the diffusivity only doubles the time.", set: { x: 12 } },
  steps: [
    ["Transform in t and leave x alone", `$$\\frac{d^2\\phi}{dx^2}-\\frac{p}{k}\\phi=-\\frac{p\\,\\theta_0}{k}$$<p>A partial differential equation has become an ordinary one.</p>`],
    ["Solve it and apply the end conditions", `$$\\phi=\\theta_0+(\\theta_1-\\theta_0)\\,e^{-x\\sqrt{p/k}}$$<p>The growing exponential is dropped, because the temperature stays finite far along the bar.</p>`],
    ["Invert from the list", `$$\\theta=\\theta_0+(\\theta_1-\\theta_0)\\,\\operatorname{erfc}\\frac{x}{2\\sqrt{kt}}$$<p>At your probe $\\dfrac{x}{2\\sqrt{kt}}={{u}}$ and its erfc is {{*er}}.</p>`],
    ["Swap the letters for a submarine cable", `$$E=E_0\\operatorname{erfc}\\!\\left(\\tfrac12x\\sqrt{\\mathbf{CR}/t}\\right)$$<p>With inductance and leakage neglected, voltage along a cable obeys the same equation, with $k=1/\\mathbf{CR}$. A sharp telegraph pulse therefore arrives spread out in time.</p>`] ] },

{ id: "ham", nav: "Hammer blows", sec: "Section 7·18", title: "A mass struck at regular intervals",
  ask: `<p>A mass $m$ rests on a frictionless plane. From $t=0$ a hammer strikes it every $h$ seconds, each blow giving an impulse $A$. Find the velocity $v$ at any time.</p><p>You are riding along with the mass, so the track slides back beneath it. The dial reads $v$.</p>`,
  label: "A swinging hammer strikes the back of a wheeled mass on a moving track, with a dial reading its speed.",
  controls: [R("A", "Impulse of each blow <i>A</i>", 0.5, 6, 0.1, 3), R("m", "Mass <i>m</i>", 1, 6, 0.1, 3), R("h", "Interval <i>h</i>", 0.4, 2, 0.05, 1, "s"), R("N", "Sine terms in the series", 1, 40, 1, 5)],
  read: `<span><i>v</i> = {{*v}}</span><span>Blows struck {{*n}}</span><span>Dial full scale ±{{full}}</span>`,
  key: [["answer", "Velocity <i>v</i>"], ["cause", "Series with your number of sine terms"], ["soft dash", "<i>At</i>/<i>mh</i>, the line through the lower corners"]],
  time: { T: 8, secs: 12, unit: "s" },
  guess: { q: "Halve the interval $h$ and leave the blows and the mass alone. What changes on the staircase?", opts: ["Each step is twice as tall", "Steps keep their height but come twice as often", "Nothing changes on average"], right: 1, why: "Step height is A/m, which has no h in it. The average climb is A/mh, so it doubles.", set: { h: 0.5 } },
  steps: [
    ["Transform a train of blows", `$$mp\\,\\phi=\\frac{Ap}{1-e^{-ph}}$$<p>One blow of strength $A$ transforms to $Ap$. By the delay rule the later ones carry $e^{-ph}$, $e^{-2ph}$ and so on, and that series adds up to the fraction.</p>`],
    ["Expand it again to see a staircase", `$$\\phi=\\frac Am\\left(1+e^{-ph}+e^{-2ph}+\\dots\\right)$$$$v=\\frac Am\\left[H(t)+H(t-h)+H(t-2h)+\\dots\\right]$$<p>$H$ is Heaviside’s unit step. Each of your steps is $A/m={{step}}$ tall.</p>`],
    ["Or invert it as a Fourier series", `$$v=\\frac Am\\left[\\frac th+\\frac12+\\frac1\\pi\\sum_{n=1}^{\\infty}\\frac{\\sin(2\\pi nt/h)}{n}\\right]$$<p>The first term is a straight climb and the rest is a saw-tooth. With your {{N}} terms the series gives {{*ser}} at this moment, against a true value of {{*v}}.</p>`],
    ["Notice what the series does at each jump", `<p>Raise the number of terms and the flat parts straighten, but a small overshoot stays beside every jump and only gets narrower. At the instant of a blow the series passes through the middle of the step.</p>`] ] },
];

export const list = [
  ["1", "1", "\\frac1s"], ["e^{-at}", "\\frac{p}{p+a}", "\\frac1{s+a}"], ["\\sin at", "\\frac{pa}{p^2+a^2}", "\\frac a{s^2+a^2}"], ["\\cos at", "\\frac{p^2}{p^2+a^2}", "\\frac s{s^2+a^2}"],
  ["\\sinh at", "\\frac{pa}{p^2-a^2}", "\\frac a{s^2-a^2}"], ["\\frac t{2a}\\sin at", "\\frac{p^2}{(p^2+a^2)^2}", "\\frac s{(s^2+a^2)^2}"], ["e^{-at}\\sin bt", "\\frac{pb}{(p+a)^2+b^2}", "\\frac b{(s+a)^2+b^2}"],
  ["\\operatorname{erfc}\\frac a{2\\sqrt t}", "e^{-a\\sqrt p}", "\\frac{e^{-a\\sqrt s}}s"], ["H(t-h)", "e^{-ph}", "\\frac{e^{-sh}}s"], ["!Unit impulse at $t=0$", "p", "1"],
];

export const quiz = [
  { sec: "Section 2·131", q: "Start from $\\sin\\omega t\\supset\\dfrac{\\omega p}{p^2+\\omega^2}$. What is the transform of $e^{-at}\\sin\\omega t$?", opts: ["$\\dfrac{\\omega(p+a)}{(p+a)^2+\\omega^2}$", "$\\dfrac{\\omega p}{(p+a)^2+\\omega^2}$", "$\\dfrac{\\omega p}{p^2+(a+\\omega)^2}$"], right: 1, yes: "The rule replaces p by p + a, then multiplies by p/(p + a). That cancels the p + a on top and leaves a plain p.", no: "Remember both halves of theorem 3: replace p by p + a, then multiply the result by p/(p + a)." },
  { sec: "Section 3·182", q: "A voltage $E_0\\cos\\omega t$ is applied to a resistor $R$ and inductor $L$ in parallel, with nothing flowing at first. What is the total current?", opts: ["$\\dfrac{E_0}{R}\\cos\\omega t+\\dfrac{E_0}{\\omega L}\\sin\\omega t$", "$\\dfrac{E_0}{R}\\cos\\omega t-\\dfrac{E_0}{\\omega L}\\sin\\omega t$", "$\\dfrac{E_0\\cos\\omega t}{R+\\omega L}$"], right: 0, yes: "The transform admittance is 1/R + 1/pL. Multiplying by E₀p²/(p² + ω²) gives a cosine from the resistor and a sine from the inductor, which lags.", no: "In parallel the admittances add: 1/R + 1/pL. Multiply that by the transform of E₀ cos ωt and invert each term." },
  { sec: "Section 1·23", q: "The list gives $J_0(t)\\supset\\dfrac{p}{\\sqrt{p^2+1}}$. What is $\\displaystyle\\int_0^\\infty J_0(t)\\,dt$?", num: { id: "q-bessel", ans: 1, tol: 0.001, unit: "", label: "Value of the integral" }, yes: "Divide by p and let p fall to zero: 1/√(0 + 1) = 1.", no: "Divide the transform by p to remove the extra factor, then let p go to zero." },
  { sec: "Section 4·213", q: "A telegraph cable has $\\mathbf C=3.5\\times10^{-7}$ farad and $\\mathbf R=2.5$ ohms per nautical mile. The current at a distance $x$ is greatest at $t=\\tfrac12x^2\\mathbf{CR}$. When does it peak 1000 nautical miles away?", num: { id: "q-cable-t", ans: 0.4375, tol: 0.006, unit: "s", label: "Time in seconds" }, yes: "½ × 1000² × 8.75 × 10⁻⁷ = 0.4375 s. One mile out it peaks a million times sooner, because the time goes as x².", no: "First find CR = 3.5 × 10⁻⁷ × 2.5, then multiply by ½ × 1000²." },
  { sec: "Section 4·213, continued", q: "That greatest current is $\\sqrt{\\dfrac2\\pi}\\,\\dfrac{E_0}{\\mathbf R\\,x}\\,e^{-1/2}$. What is it at 1000 nautical miles for a 10 V battery? (The 10 V is added here; the book leaves $E_0$ as a letter.)", num: { id: "q-cable-i", ans: 1.936, tol: 0.03, unit: "mA", label: "Current in milliamps" }, yes: "0.7979 × (10 / 2500) × 0.6065 = 1.94 × 10⁻³ A, or about 1.94 mA.", no: "Work out 0.7979 × 10/(2.5 × 1000) × 0.6065, then turn amps into milliamps." },
  { sec: "Problem 1(a), section 8·4", q: "Find the transform of $e^{-at}\\sin^2bt$. Start from $\\sin^2t\\supset\\dfrac{2}{p^2+4}$.", opts: ["$\\dfrac{2b^2}{(p+a)^2+4b^2}$", "$\\dfrac{2b^2p}{p\\left[(p+a)^2+4b^2\\right]}$", "$\\dfrac{2b^2p}{(p+a)\\left[(p+a)^2+4b^2\\right]}$"], right: 2, yes: "Changing t to bt turns p into p/b, giving 2b²/(p² + 4b²). The damping rule then supplies p/(p + a).", no: "Use theorem 1 first (t to bt means p to p/b), then theorem 3 for the damping." },
];
