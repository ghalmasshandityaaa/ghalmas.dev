type Point = [number, number];
const round = (x: number) => Math.round(10 * x) / 10;
const xy = ([x, y]: Point) => `${round(x)} ${round(y)}`;
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

// The etchings stay in paper coordinates. Their edges, the silk and the
// travelling dot all share this projection, even halfway through a selection.
export function scopeFrame(scroll: number, focus: number[], pulse: number) {
  let thread = 'M60 0', fibres = '', leaders = '';
  let bead = pulse < 0 ? `M60 ${round(pulse * 600)}h0` : '';
  let start: Point = [60, 0];
  let beat = 0;
  function bend(a: Point, b: Point, end: Point, duration = 1) {
    thread += `C${xy(a)} ${xy(b)} ${xy(end)}`;
    // Two beats on each sheet and two on each return. Evaluate the same cubic
    // directly rather than forcing SVG layout to measure a moving path.
    const t = (pulse * 12 - beat) / duration;
    if (t >= 0 && t <= 1) {
      const u = 1 - t;
      const at = (i: number) => u ** 3 * start[i] + 3 * u * u * t * a[i] + 3 * u * t * t * b[i] + t ** 3 * end[i];
      bead = `M${xy([at(0), at(1)])}h0`;
    }
    start = end;
    beat += duration;
  }

  const sheets = focus.map((lift, i) => {
    const open = smooth((scroll - .03 - i * .05) * 3.3) * smooth((.87 + i * .05 - scroll) * 3.3);
    const swing = Math.sin((scroll - .4 - .095 * i) * 2 * Math.PI);
    const side = i === 1 ? -1 : 1;
    const x = 299 + side * 46 * swing * open + lift * 22;
    const y = 300 + (i - 1) * (63 + 130 * open) + 9 * swing * open;
    const a = .94 + .12 * open + .23 * lift;
    const b = (.1 + .15 * swing * open) * (1 - .62 * lift);
    const c = -.48 - .43 * swing * open + .09 * lift;
    const d = .27 + .24 * open + .21 * lift;
    const project = (u: number, v = 0): Point => [x + a * u + c * v, y + b * u + d * v];
    const pin = project(156, -86);
    const line = 100 + i * 200;
    leaders += `M${xy(pin)}C${round(pin[0] + 48)} ${round(pin[1])} 585 ${line} 660 ${line}`;
    return { transform: `matrix(${a} ${b} ${c} ${d} ${x} ${y})`, project, side };
  });

  for (const [i, { project, side }] of sheets.entries()) {
    const entry = project(-160 * side);
    for (let j = 7; j >= 0; j--) {
      const pull = j / 7;
      const reach = 126 + 35 * Math.sin(scroll * 7 + i * 2 + pull) - 96 * pull;
      const a: Point = i ? sheets[i - 1].project(-side * (160 + reach)) : [60, 72 + 132 * pull];
      const b = project(-side * (160 + reach), i ? 0 : -86 * pull);
      // Keep the return loops inside the illustration, clear of the labels.
      for (const p of [a, b]) p[0] = Math.min(647, Math.max(9, p[0]));
      if (j) fibres += `M${xy(start)}C${xy(a)} ${xy(b)} ${xy(entry)}`;
      else bend(a, b, entry, i ? 2 : 1);
    }
    const arch = i === 0 ? 43 : 88;
    const base = i === 1 ? 42 : 0;
    bend(project(-98 * side), project(-62 * side, base || -arch), project(0, base));
    bend(project(62 * side, base || arch), project(98 * side), project(160 * side));
  }
  for (let j = 7; j >= 0; j--) {
    const a = sheets[2].project(258 - j * 18, j * 13);
    const b: Point = [500, 540 + j * 8];
    if (j) fibres += `M${xy(start)}C${xy(a)} ${xy(b)} 500 600`;
    else bend(a, b, [500, 600]);
  }
  return { sheets, thread, bead, fibres, leaders };
}
