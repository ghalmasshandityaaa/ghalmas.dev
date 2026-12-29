type Drawing = { ink: string; thread: string; dots: string; bead: string };
const point = (x: number, y: number) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
// A zero-length round cap keeps nodes circular even in a stretched viewBox.
const dot = (x: number, y: number) => `M${point(x, y)}h0`;
const { sin, cos, PI } = Math;
const tau = 2 * PI;

// Each strand takes the same turn a little later than its neighbour.
function turn(p: number, wide = 0): Drawing {
  let ink = '', thread = '', dots = '';
  for (let i = 0; i <= 17; i++) {
    const t = i / 17;
    const phase = tau * (p * 1.08 - .23 * t);
    const lift = sin(phase);
    const x = 880 - 82 * t + 70 * lift - wide * (95 + 70 * cos(phase));
    const y = 198 + 90 * t - 76 * cos(phase);
    const loop = 634 + (69 + wide * 82) * t - 58 * cos(phase) - wide * (424 + 60 * lift);
    const fold = 261 + 27 * t + 88 * lift;
    const line = `M660 0C660 ${125 + 78 * t} ${point(x, y - 152)} ${point(x, y)}C${point(x, y + 235)} ${point(loop, fold + 195)} ${point(loop, fold)}C${point(loop, fold - 210)} 940 ${164 + 149 * t} 940 500`;
    if (!i) thread = line;
    else ink += line;
    if (i === 5) dots += dot(x, y);
    if (i === 15) dots += dot(loop, fold);
  }
  return { ink, thread, dots, bead: '' };
}

// The loose bend travels down the free length of cord alongside the copy.
function lead(p: number): Drawing {
  let ink = '', thread = '';
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    const phase = tau * (1.3 * (p - .5) - .16 * t);
    const y = 242 + 102 * sin(phase);
    const x = 96 + 29 * cos(phase) - 18 * t;
    // Round the fold even when the section leaves very little vertical room.
    const line = `M60 0C${point(60, y * .54)} ${point(x, y * .38)} ${point(x, y)}C${point(x, y + (500 - y) * .62)} ${point(60, 500 - (500 - y) * .54)} 60 500`;
    if (i) ink += line;
    else thread = line;
  }
  return { ink, thread, dots: '', bead: '' };
}

// Invented contours. Width compares the published time bounds, not actual ticks.
const profile = [0, 7, 4, 16, 10, 29, 21, 27, 14, 17, 2, 9, -18, -9, -14, 2, -4, 35, 27, 45, 33, 40, 29, 57, 50, 86, 69, 77, 39, 49, 35, 39, 18, 28, 12, 17, -1, 20, 15, 32, 28, 48, 41, 50, 32, 42, 14, 21, 7, 18];
function market(p: number, rust: number): Drawing {
  let ink = '', thread = '', dots = '', bead = '';
  const width = 880 * (1 - rust * 11 / 15);
  const time = p * tau * 1.55;
  for (let i = 0; i <= 15; i++) {
    const t = i / 15;
    const phase = time - t * 1.85;
    const shoulder = 475 + 222 * sin(phase);
    const lift = 54 + 32 * cos(phase) + 36 * t;
    let line = `M940 0C940 ${58 + t * 82} ${point(shoulder + 188, lift)} ${point(shoulder, lift)}S60 ${40 + 71 * t} 60 225`;
    let x = 60, y = 225;
    for (let j = 1; j < profile.length; j++) {
      const u = j / (profile.length - 1);
      const envelope = sin(u * PI);
      const wave = u * tau * 1.7 - phase;
      x = 60 + width * (u + .076 * envelope * sin(u * tau - phase));
      y = 225 - profile[j] * (.93 + .28 * cos(wave) - .61 * t)
        + envelope * (t * 84 + 46 * sin(wave) + 12 * sin(wave * 2.2));
      line += `L${point(x, y)}`;
      if (!i && (j === 12 || j === 25)) dots += dot(x, y);
    }
    if (!i) bead = dot(x, y);
    // The spare width of the Rust comparison unwinds into a return loop.
    const edge = 967 + 10 * t;
    const slack = rust * (102 * sin(phase) + 96 - 163 * t);
    const bend = 367 + 38 * cos(phase) + 30 * t;
    line += `C${point(x + 17 + rust * 205, y + slack)} ${point(edge, 185 - slack)} ${point(edge, 259 + 38 * t)}C${point(edge, bend + 71)} ${point(60, bend - 38)} 60 470`;
    if (!i) thread = line;
    else ink += line;
  }
  return { ink, thread, dots, bead };
}

function wheel(p: number): Drawing {
  let ink = '', thread = '', dots = '';
  const spin = p * tau * 1.35;
  const yaw = 174 * sin(p * tau);
  const hubX = 500 + yaw * .32, hubY = 490 + 38 * sin(spin);
  const radius = 436 - Math.hypot(yaw, 28);
  for (let i = 0; i <= 15; i++) {
    const t = i / 15;
    const x = 500 + yaw * (2 * t - 1);
    const y = 488 + 31 * sin(spin - t);
    const rx = radius - 36 * t, ry = 416 - 43 * t;
    // A single open arc, from a coiled spring to an almost closed rim.
    const winding = .5 - .5 * cos(tau * p - .88 * t);
    const arc = PI * (1.19 + .8 * winding);
    const end = arc - PI / 2;
    const rim = (a: number) => point(x + rx * cos(a), y + ry * sin(a));
    const edge = `C0 ${133 + 120 * t} ${point(x - 236, y - ry)} ${point(x, y - ry)}A${point(rx, ry)} 0 1 1 ${rim(end)}`;
    const tangent = point(x + rx * (cos(end) - .56 * sin(end)), y + ry * (sin(end) + .56 * cos(end)));
    const tension = point(hubX - 178 + 101 * cos(spin), hubY + 171 * sin(spin - t));
    const coil = `M0 0${edge}C${tangent} ${tension} ${point(hubX, hubY)}`;
    if (i) ink += coil;
    else thread = coil + `S${point(669 + yaw, 884)} ${point(351 + yaw, 909)}C${point(147 + yaw * .4, 927)} 0 800 0 1000`;
    if (i !== 15) continue;
    for (let j = 0; j < 40; j++) {
      const u = j / 39;
      const a = arc * (u + .08 * sin(PI * u) * sin(u * tau - spin)) - PI / 2;
      const lace = a + (j % 2 ? 1.05 : -1.05) + .82 * sin(spin);
      const spoke = rim(a);
      ink += `M${spoke}Q${point(hubX + 193 * cos(a + yaw * .004), hubY + 185 * sin(a + yaw * .004))} ${point(hubX + 68 * cos(lace), hubY + 68 * sin(lace))}`;
      if (j % 5 === 0) dots += `M${spoke}h0`;
    }
  }
  for (let r = 28; r <= 68; r += 8) ink += `M${point(hubX, hubY - r)}a${r} ${r} 0 1 1 0 ${r * 2}a${r} ${r} 0 1 1 0 ${-r * 2}`;
  return { ink, thread, dots, bead: dot(hubX, hubY) };
}

function conversation(p: number): Drawing {
  let ink = '', thread = '', dots = '', bead = '';
  const phase = tau * p * 1.34;
  const leftX = 270 + 49 * sin(phase), leftY = 223 + 28 * cos(phase);
  const rightX = 731 + 46 * sin(phase - 1.24), rightY = 239 - 21 * cos(phase - 1.24);
  for (const side of [1, -1]) {
    const left = side === 1;
    const x = left ? leftX : rightX, y = left ? leftY : rightY;
    const voice = phase + (left ? 0 : PI);
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, relief = 1 - .73 * t;
      const nod = .22 * sin(voice - 1.3 * t);
      const breath = 7 + 5 * sin(voice * 1.5 - t);
      const cut = (u: number, v: number) => point(x + side * (u * relief - 240 * t + v * (nod - .17 * t)), y + v * (left ? 1 : 1.08) + 63 * t * t);
      const forehead = `C${cut(-113, -188)} ${cut(-6, -170)} ${cut(-14, -92)}C${cut(-18, -71)} ${cut(24, -48)} ${cut(14, -40)}S${cut(-12, -39)} ${cut(-1, -21)}Q${cut(8, -breath)} ${cut(-9, 0)}`;
      const chin = `Q${cut(8, breath)} ${cut(-5, 16)}C${cut(-25, 29)} ${cut(2, 53)} ${cut(-25, 69)}C${cut(-55, 89)} ${cut(-119, 47)} ${cut(-113, 180)}`;
      const start = `M${cut(-367, -117)}`;
      if (i) ink += start + forehead + chin;
      else if (left) {
        thread = `M500 0C500 125 ${cut(-197, -177)} ${cut(-159, -166)}` + forehead;
        ink += `M${cut(-9, 0)}` + chin;
      } else {
        ink += start + forehead;
        thread += chin + `C${cut(-109, 241)} 940 371 940 500`;
      }
      if (!i) dots += `M${cut(-51, -83)}h0`;
    }
    bead += dot(x - side * 9, y);
    if (!left) continue;
    const width = rightX - leftX + 18;
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      let wave = '';
      let x0 = leftX - 9, y0 = leftY;
      for (let j = 1; j <= 5; j++) {
        const u = j / 5;
        const x1 = leftX - 9 + width * (u + .12 * sin(PI * u) * sin(phase - 3 * u));
        const y1 = leftY + (rightY - leftY) * u + 29 * sin(PI * u) * cos(phase * 2 - u * tau);
        const height = (1 - 1.92 * t) * (j % 2 ? -1 : 1) * (99 + 78 * cos(phase * 1.54 - u * tau - .45 * t));
        wave += `C${point(x0 + (x1 - x0) * .32, y0 + height)} ${point(x1 - (x1 - x0) * .32, y1 + height)} ${point(x1, y1)}`;
        x0 = x1;
        y0 = y1;
      }
      if (i) ink += `M${point(leftX - 9, leftY)}` + wave;
      else thread += wave;
    }
  }
  return { ink, thread, dots, bead };
}

function workday(p: number): Drawing {
  let ink = '', dots = '';
  const sweep = PI * (.5 + .46 * cos(PI * p));
  const dial = (a: number, r: number) => point(500 + r * cos(a), 491 - r * sin(a));
  for (let i = 0; i <= 60; i++) {
    const a = PI * i / 60;
    const crest = 38 * Math.exp(-13 * (a - sweep) ** 2);
    const r = 429 + crest + 12 * sin(a * 3 + p * tau);
    ink += `M${dial(a, r)}L${dial(a, i % 5 ? r - 18 - crest * .35 : 386)}`;
    if (i % 15 === 0) dots += `M${dial(a, r + 16)}h0`;
  }
  for (let i = 1; i < 36; i++) {
    const t = i / 36;
    const a = sweep + (PI - sweep) * t;
    const bend = sin(t * PI) * (.19 + .68 * sin(t * PI + p * tau));
    ink += `M${dial(a, 380)}C${dial(a + bend, 273)} ${dial(a - bend, 147)} 500 491`;
  }
  for (let i = 0; i < 15; i++) {
    const r = 375 - i * (3 + i * .82);
    const a = sweep * (1 - .049 * i);
    ink += `M${dial(a, r)}A${r} ${r} 0 0 1 ${dial(0, r)}`;
  }
  const hand = dial(sweep, 380);
  const thread = `M940 0C940 160 985 ${275 + 92 * cos(p * tau)} 985 436C985 606 880 612 880 491A380 380 0 0 0 ${hand}L500 491C${dial(sweep, -70)} 500 534 500 620`;
  return { ink, thread, dots, bead: dot(500, 491) + `M${hand}h0` };
}

function finish(p: number, compact = 0): Drawing {
  let ink = '', thread = '';
  const start = compact ? 500 : 676;
  for (let i = 0; i <= 9; i++) {
    const t = i / 9;
    const phase = tau * (p - .17 * t);
    const x = 356 + 195 * cos(phase);
    const y = 103 + 38 * sin(phase);
    const line = `M${start} 0C${start} ${142 - 82 * t} ${point(x, y - 80)} ${point(x, y)}C${point(x, y + 95)} 500 ${64 + 107 * t} 500 228`;
    if (i) ink += line;
    else thread = line;
  }
  return { ink, thread, dots: '', bead: '' };
}

export const plates = {
  turn: { height: 500, draw: turn },
  curl: { height: 500, draw: (p: number) => turn(p, 1) },
  lead: { height: 500, draw: lead },
  market: { height: 470, draw: market },
  wheel: { height: 1000, draw: wheel },
  conversation: { height: 500, draw: conversation },
  workday: { height: 620, draw: workday },
  finish: { height: 228, draw: finish },
  coda: { height: 228, draw: (p: number) => finish(p, 1) },
};
