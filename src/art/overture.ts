// Each row after the move is a cubic. The two edges share knots, but not
// extrema: where they trade places, the wire sheet turns edge-on.
type Rail = readonly number[];
type Sheet = readonly [Rail, Rail];

const wide: Sheet = [
  [
    -180, 217,
    38, 386, 178, 208, 364, 208,
    556, 208, 773, 237, 773, 311,
    773, 378, 666, 430, 559, 430,
    505, 430, 464, 409, 464, 369,
    464, 240, 943, 15, 1122, 15,
    1322, 15, 1254, 373, 1483, 373,
    1540, 373, 1595, 338, 1640, 270,
  ],
  [
    -180, 457,
    86, 457, 91, 81, 319, 81,
    507, 81, 696, 226, 696, 294,
    696, 332, 648, 357, 601, 357,
    573, 357, 553, 344, 553, 323,
    553, 249, 832, 171, 974, 171,
    1119, 171, 1198, 240, 1294, 240,
    1426, 240, 1477, 73, 1640, 73,
  ],
];

const tall: Sheet = [
  [
    -83, 307,
    -4, 306, 3, 141, 78, 141,
    150, 141, 252, 223, 252, 287,
    252, 355, 161, 403, 90, 403,
    55, 403, 35, 381, 35, 347,
    35, 245, 239, 14, 309, 14,
    378, 14, 327, 199, 411, 199,
    449, 199, 464, 173, 501, 127,
  ],
  [
    -120, 180,
    -44, 180, 23, 54, 98, 54,
    180, 54, 198, 209, 198, 258,
    198, 294, 168, 333, 124, 333,
    105, 333, 93, 324, 93, 302,
    93, 239, 211, 114, 262, 114,
    320, 114, 320, 272, 412, 272,
    456, 272, 468, 231, 501, 210,
  ],
];

// The two crests turn inside out while the lower rim opens towards us.
const openWide: Sheet = [
  [
    -180, 72,
    45, 72, 96, 34, 248, 34,
    509, 34, 954, 130, 954, 265,
    954, 369, 729, 453, 538, 453,
    397, 453, 301, 395, 301, 327,
    301, 221, 692, 164, 952, 164,
    1158, 164, 1190, 241, 1366, 241,
    1491, 241, 1582, 138, 1640, 60,
  ],
  [
    -180, 376,
    110, 376, 184, 191, 388, 191,
    601, 191, 790, 227, 790, 283,
    790, 333, 690, 351, 592, 351,
    517, 351, 458, 325, 458, 285,
    458, 171, 945, 29, 1153, 29,
    1314, 29, 1320, 363, 1475, 363,
    1540, 363, 1584, 336, 1640, 289,
  ],
];

const openTall: Sheet = [
  [
    -83, 169,
    -19, 169, 20, 19, 124, 19,
    245, 19, 351, 90, 351, 201,
    351, 300, 263, 395, 158, 395,
    93, 395, 56, 376, 56, 324,
    56, 236, 158, 172, 228, 172,
    302, 172, 353, 263, 418, 263,
    455, 263, 480, 233, 501, 218,
  ],
  [
    -120, 393,
    -47, 393, -7, 162, 61, 162,
    177, 162, 276, 186, 276, 248,
    276, 298, 246, 322, 189, 322,
    158, 322, 133, 312, 133, 284,
    133, 194, 264, 33, 323, 33,
    386, 33, 376, 130, 424, 130,
    460, 130, 481, 110, 501, 74,
  ],
];

const gathered: Sheet = [
  [
    -180, -270,
    88, -270, 490, -215, 695, -82,
    807, -9, 1016, 206, 1016, 316,
    1016, 370, 965, 410, 929, 410,
    896, 410, 888, 379, 888, 346,
    888, 268, 920, 59, 949, 59,
    983, 59, 1174, -80, 1320, -80,
    1420, -80, 1466, -215, 1590, -215,
  ],
  [
    -180, -60,
    233, -60, 405, -220, 587, -154,
    810, -73, 971, 224, 971, 300,
    971, 329, 961, 349, 949, 349,
    938, 349, 934, 318, 934, 288,
    934, 235, 948, 108, 950, 108,
    1006, 108, 1170, -230, 1340, -230,
    1467, -230, 1494, -290, 1590, -290,
  ],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const round = (n: number) => Math.round(n * 10) / 10;

// Sample the drawn cubic, not its control polygon, to keep the pins attached.
function pin(rail: Rail, segment: number, t: number) {
  const u = 1 - t;
  const at = (i: number) => round(
    u ** 3 * rail[i]! + 3 * u * u * t * rail[i + 2]! +
    3 * u * t * t * rail[i + 4]! + t ** 3 * rail[i + 6]!,
  );
  return `M${at(segment * 6)} ${at(segment * 6 + 1)}h0`;
}

type Pull = { x: number; y: number; scaleX: number; scaleY: number; strength: number };

function force(dx: number, dy: number, pull: Pull) {
  const weight = Math.max(0, 1 - (dx * pull.scaleX) ** 2 - (dy * pull.scaleY) ** 2);
  return weight * weight * pull.strength;
}

// Sample long spans as well as knots. Carry each knot's two handles with
// it so even a close pass over a pin can't put a kink in the wire.
function attract(rail: number[], pull: Pull, height: number) {
  let previousX = 0;
  let previousY = 0;
  for (let i = 0; i < rail.length; i += 6) {
    let nextX = 0;
    let nextY = 0;
    if (i + 6 < rail.length) {
      const dx = pull.x - (rail[i]! + 3 * (rail[i + 2]! + rail[i + 4]!) + rail[i + 6]!) / 8;
      const dy = pull.y - (rail[i + 1]! + 3 * (rail[i + 3]! + rail[i + 5]!) + rail[i + 7]!) / 8;
      const f = force(dx, dy, pull) * 0.38;
      nextX = dx * f;
      nextY = dy * f;
    }
    const dx = pull.x - rail[i]!;
    const dy = pull.y - rail[i + 1]!;
    const f = force(dx, dy, pull) * 0.52;
    const shiftX = dx * f + previousX + nextX;
    // A tug on a long span mustn't pull its neighbouring crest out of frame.
    const y = rail[i + 1]!;
    const shiftY = Math.max(-0.6 * Math.max(0, y),
      Math.min(0.6 * Math.max(0, height - y), dy * f + previousY + nextY));
    for (let j = Math.max(0, i - 2); j <= i + 2 && j < rail.length; j += 2) {
      rail[j] = round(rail[j]! + shiftX);
      rail[j + 1] = round(rail[j + 1]! + shiftY);
    }
    previousX = nextX;
    previousY = nextY;
  }
}

const open = (phase: number, duration: number) => 1 - Math.max(0, 1 - phase / duration) ** 2;

export function overture(portrait: boolean, progress = 0, pull?: Pull) {
  const [outside, inside] = portrait ? tall : wide;
  const [front, back] = portrait ? openTall : openWide;
  const width = portrait ? 390 : 1440;
  const height = portrait ? 490 : 530;
  const count = portrait ? 22 : 29;
  const rail: number[] = [];
  let wires = '';
  let pins = '';
  let strand = '';
  let rise = 0;
  let gather = 0;

  for (let wire = 0; wire <= count; wire++) {
    const t = wire === count ? 1.095 : wire / (count - 1);
    // Tension travels left to right, with the vermilion strand just ahead.
    const phase = progress + 0.46 * (t - 0.5) * progress * (1 - progress);
    const crest = open(phase, 0.24);
    const loop = open(phase, 0.35);
    rise = open(phase, 0.45);
    const release = Math.max(0, (phase - 0.17) / 0.83);
    gather = release * release * (3 - 2 * release);
    const bank = 4 * gather * (1 - gather) * width * 0.31;
    const lift = gather ** 3;
    for (let i = 0; i < outside.length; i += 2) {
      const knot = Math.floor((i + 2) / 6);
      const turn = knot < 2 ? crest : knot < 5 ? loop : rise;
      const x = mix(mix(outside[i]!, inside[i]!, t), mix(front[i]!, back[i]!, t), turn);
      const y = mix(mix(outside[i + 1]!, inside[i + 1]!, t), mix(front[i + 1]!, back[i + 1]!, t), turn);
      const gx = mix(gathered[0][i]!, gathered[1][i]!, t) * width / 1440;
      const gy = mix(gathered[0][i + 1]!, gathered[1][i + 1]!, t) * height / 530;
      // Roll the edges through the plane, then bank the whole sheet into the exit.
      const roll = knot === 1 || knot === 5 ? width * 0.5 * (t - 0.5) * turn * (1 - turn) : 0;
      const py = mix(y, gy, knot < 2 || knot > 5 ? lift : gather);
      rail[i] = round(mix(x, gx, gather) + roll + bank * (py / height - 0.38));
      rail[i + 1] = round(py);
    }

    if (pull) attract(rail, pull, height);
    strand = `M${rail[0]} ${rail[1]}C${rail[2]} ${rail[3]}`;
    for (let i = 4; i < rail.length; i += 2) strand += ` ${rail[i]} ${rail[i + 1]}`;
    if (wire === count) break;
    wires += strand;
    if (wire === 0) pins += pin(rail, 0, 0.66) + pin(rail, 3, 0.89) + pin(rail, 4, 0.96);
    if (wire === count - 1) pins += pin(rail, 1, 0.25);
    if (!portrait && wire === 5) pins += pin(rail, 5, 0.86);
  }

  const exit = round(width * 0.66);
  const swing = 4 * gather * (1 - gather);
  let turnX = mix(portrait ? mix(303, 353, rise) : mix(1164, 1320, rise), exit, gather) - width * 0.15 * swing;
  let turnY = mix(portrait ? mix(282, 193, rise) : mix(289, 216, rise), height * 0.8, gather) + 76 * swing;
  if (pull) {
    const f = force(pull.x - turnX, pull.y - turnY, pull) * 0.65;
    turnX += (pull.x - turnX) * f;
    turnY += (pull.y - turnY) * f;
  }
  turnX = round(turnX);
  turnY = round(turnY);
  const handle = round(rail[30]! + Math.max((turnX - rail[30]!) * 0.59, width * 0.06 * (1 - gather)));
  const thread = strand +
    `M${rail[30]} ${rail[31]}C${handle} ${rail[31]} ${turnX} ${round(turnY - 71)} ${turnX} ${turnY}` +
    `C${turnX} ${round(mix(turnY, height, 0.37))} ${exit} ${round(mix(turnY, height, 0.44))} ${exit} ${height}`;
  return { viewBox: `0 0 ${width} ${height}`, wires, pins, thread, node: `M${turnX} ${turnY}h0` };
}
