/**
 * Each formation places the same COUNT cubes. They write straight into a shared
 * Float32Array, so a frame allocates nothing.
 */
export const COUNT = 1000;
/** x, y, z, scaleX, scaleY, scaleZ, yaw, r, g, b */
export const STRIDE = 10;

export interface Formation {
  camera: { azimuth: number; elevation: number; halfWidth: number; halfHeight: number; centerY: number };
  write(out: Float32Array, time: number): void;
}

type Rgb = readonly [number, number, number];

const toLinear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const rgb = (hex: number): Rgb => [
  toLinear(((hex >> 16) & 255) / 255),
  toLinear(((hex >> 8) & 255) / 255),
  toLinear((hex & 255) / 255),
];

const INK = rgb(0x141a24);
const WHITE = rgb(0xf6f8fb);
const COBALT = rgb(0x4d7cff);
const AMBER = rgb(0xffb627);
const VERMILION = rgb(0xff5a36);
const EMERALD = rgb(0x34d399);

const fract = (v: number) => v - Math.floor(v);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smoothstep = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a));
  return k * k * (3 - 2 * k);
};

export const hash = (n: number) => fract(Math.sin(n * 127.1 + 11.7) * 43758.5453);

function put(
  out: Float32Array,
  i: number,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  yaw: number,
  from: Rgb,
  to: Rgb = from,
  k = 0,
) {
  const o = i * STRIDE;
  out[o] = x;
  out[o + 1] = y;
  out[o + 2] = z;
  out[o + 3] = sx;
  out[o + 4] = sy;
  out[o + 5] = sz;
  out[o + 6] = yaw;
  out[o + 7] = lerp(from[0], to[0], k);
  out[o + 8] = lerp(from[1], to[1], k);
  out[o + 9] = lerp(from[2], to[2], k);
}

const hide = (out: Float32Array, i: number) => put(out, i, 0, 0.2, 0, 0, 0, 0, 0, INK);

/** A solid block of memory whose corner is coming apart. */
const block: Formation = {
  camera: { azimuth: 0.72, elevation: 0.5, halfWidth: 4.7, halfHeight: 4.7, centerY: 3 },
  write(out, time) {
    const sweep = fract(time * 0.13) * 1.7 - 0.35;
    const breathe = 0.75 + 0.25 * Math.sin(time * 0.7);
    for (let i = 0; i < COUNT; i++) {
      const ix = i % 10;
      const iy = Math.floor(i / 10) % 10;
      const iz = Math.floor(i / 100);
      const corner = (ix + iy + iz) / 27;
      const burst = smoothstep(0.6, 1, corner) * breathe;
      const push = burst * (0.5 + hash(i) * 2.1);
      const lit = Math.exp(-(((corner - sweep) * 11) ** 2));
      const size = 0.46 * (1 - burst * 0.35 * hash(i + 9));
      put(
        out,
        i,
        (ix - 4.5) * 0.5 + push * (0.5 + hash(i + 1)),
        0.3 + iy * 0.5 + push * (0.3 + hash(i + 2) * 0.8),
        (iz - 4.5) * 0.5 + push * (0.5 + hash(i + 3)),
        size,
        size,
        size,
        burst * hash(i + 4) * 1.5,
        INK,
        WHITE,
        lit,
      );
    }
  },
};

const SQ_SLOTS = 72;
const CQ_SLOTS = 48;

/** io_uring: submission ring outside, completion ring inside, NVMe in the centre. */
const rings: Formation = {
  camera: { azimuth: 0.6, elevation: 0.68, halfWidth: 5.1, halfHeight: 4, centerY: 0.9 },
  write(out, time) {
    let i = 0;
    for (let ring = 0; ring < 2; ring++) {
      const slots = ring === 0 ? SQ_SLOTS : CQ_SLOTS;
      const radius = ring === 0 ? 4.2 : 2.75;
      const direction = ring === 0 ? 1 : -1;
      for (let slot = 0; slot < slots; slot++) {
        const angle = (slot / slots) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const yaw = -(angle + Math.PI / 2);
        put(out, i++, x, 0.12, z, 0.31, 0.2, 0.72, yaw, INK);
        // Occupied region between head and tail, travelling round the ring.
        const phase = fract((direction * slot) / slots - time * 0.06);
        const filled = smoothstep(0, 0.04, phase) * (1 - smoothstep(0.5, 0.54, phase));
        put(out, i++, x, 0.22 + filled * 0.22, z, 0.25 * filled, 0.44 * filled, 0.58 * filled, yaw, WHITE);
      }
    }
    for (let n = 0; n < 729; n++) {
      const ix = n % 9;
      const iy = Math.floor(n / 9) % 9;
      const iz = Math.floor(n / 81);
      const write = Math.max(0, Math.sin(time * 1.4 + hash(n) * 60)) ** 14;
      put(
        out,
        i++,
        (ix - 4) * 0.29,
        0.2 + iy * 0.29,
        (iz - 4) * 0.29,
        0.26,
        0.26,
        0.26,
        0,
        INK,
        WHITE,
        write,
      );
    }
    const flights = COUNT - i;
    for (let n = 0; n < flights; n++) {
      const run = time * 0.3 + n / flights;
      const u = fract(run);
      const angle = hash(n + Math.floor(run) * 31) * Math.PI * 2;
      const outbound = u < 0.5;
      const leg = outbound ? u * 2 : (u - 0.5) * 2;
      const radius = outbound ? lerp(4.2, 0.4, leg) : lerp(0.4, 2.75, leg);
      const height = (outbound ? lerp(0.5, 2.9, leg) : lerp(2.9, 0.5, leg)) + Math.sin(leg * Math.PI) * 0.9;
      const size = 0.26 * smoothstep(0, 0.08, u) * (1 - smoothstep(0.92, 1, u));
      put(out, i++, Math.cos(angle) * radius, height, Math.sin(angle) * radius, size, size, size, angle, WHITE);
    }
  },
};

const LEVELS = 40;
const ROWS = 24;

/** Order book depth over time: price across, history receding. */
const orderBook: Formation = {
  camera: { azimuth: 0.42, elevation: 0.55, halfWidth: 5.9, halfHeight: 4.2, centerY: 1.4 },
  write(out, time) {
    let i = 0;
    const clock = time * 1.6;
    const step = Math.floor(clock);
    const part = clock - step;
    for (let row = 0; row < ROWS; row++) {
      const n = step - row;
      const age = row + part;
      const fade = Math.min(1, age) * clamp01(ROWS - age);
      for (let level = 0; level < LEVELS; level++) {
        const bid = level < LEVELS / 2;
        const distance = bid ? LEVELS / 2 - 1 - level : level - LEVELS / 2;
        const noise =
          0.5 + 0.3 * Math.sin(n * 0.31 + level * 0.9) + 0.2 * Math.sin(n * 0.83 - level * 1.7 + 2);
        const height = (0.14 + distance ** 0.8 * 0.3 * (0.45 + noise)) * fade;
        put(
          out,
          i++,
          (level - (LEVELS - 1) / 2) * 0.225 + (bid ? -0.28 : 0.28),
          height / 2,
          (ROWS / 2 - age) * 0.27,
          0.2,
          height,
          0.235,
          0,
          bid ? INK : WHITE,
        );
      }
    }
    // Orders crossing the spread.
    for (let n = 0; i < COUNT; n++, i++) {
      const run = time * 0.55 + n / 40;
      const u = fract(run);
      const side = n % 2 === 0 ? -1 : 1;
      const size = 0.24 * Math.sin(u * Math.PI);
      const z = (0.5 - hash(n + Math.floor(run) * 17)) * 6;
      put(
        out,
        i,
        side * (1 - u) * 2.4,
        0.2 + Math.sin(u * Math.PI) * 2.3,
        z,
        size,
        size,
        size,
        u * 3,
        side < 0 ? INK : WHITE,
      );
    }
  },
};

const GATE_X = -1.6;
const LANES = 50;
const PER_LANE = 14;

/** Packets through an inspection gate; matches are thrown back, the rest routed. */
const gate: Formation = {
  camera: { azimuth: 0.5, elevation: 0.46, halfWidth: 7.7, halfHeight: 4, centerY: 1.4 },
  write(out, time) {
    let i = 0;
    for (let j = 0; j < 11; j++) put(out, i++, GATE_X, 1.65, (j - 5) * 0.6, 0.16, 3.3, 0.12, 0, INK);
    for (let k = 0; k < 6; k++) put(out, i++, GATE_X, 0.15 + k * 0.6, 0, 0.16, 0.12, 6.12, 0, INK);
    for (let port = 0; port < 3; port++) put(out, i++, 6, 0.95, (port - 1) * 2.5, 1.1, 1.9, 1.7, 0, INK);
    for (let n = 0; i < COUNT; n++, i++) {
      if (n >= LANES * PER_LANE) {
        hide(out, i);
        continue;
      }
      const lane = n % LANES;
      const slot = Math.floor(n / LANES);
      const u = fract((slot + hash(n) * 0.7) / PER_LANE + time * 0.05);
      const j = lane % 10;
      const k = Math.floor(lane / 10);
      const blocked = hash(n + 77) < 0.28;
      let x = -7 + u * 12.8;
      let y = 0.45 + k * 0.6;
      let z = (j - 4.5) * 0.6;
      let size = 0.27 * smoothstep(0, 0.05, u) * (1 - smoothstep(0.96, 1, u));
      let yaw = 0;
      const past = x - (GATE_X - 0.25);
      if (blocked && past > 0) {
        const q = past / 2.6;
        x = GATE_X - 0.25 - q * 1.9;
        y = Math.max(0.14, y + q * 1.2 - q * q * 6);
        yaw = q * 4;
        size *= 1 - smoothstep(0.7, 1, q);
      } else if (!blocked) {
        const merge = smoothstep(GATE_X + 0.4, 3.6, x);
        const route = (Math.floor(hash(lane + 5) * 3) - 1) * 2.5;
        z = lerp(z, route + (j - 4.5) * 0.14, merge);
        y = lerp(y, 0.4 + k * 0.27, merge);
      }
      put(out, i, x, y, z, size, size, size, yaw, blocked ? WHITE : INK);
    }
  },
};

const CODE_COLS = 32;
/** Indent, then token lengths. One blank column separates tokens. */
const CODE: readonly (readonly number[])[] = [
  [0, 8, 14],
  [0, 5, 9, 4],
  [],
  [0, 3, 7],
  [2, 3, 1, 2],
  [2, 3, 2, 5, 3],
  [2, 6, 12],
  [2, 3, 8, 6],
  [4, 2, 9, 3],
  [6, 5, 1, 7],
  [4, 4, 2, 6],
  [6, 9, 3],
  [2, 1],
  [2, 4, 2, 8],
  [2, 6, 1],
  [0, 1],
];
const TOKEN_COLORS: readonly Rgb[] = [AMBER, WHITE, EMERALD, WHITE];

const CODE_CELLS = CODE.flatMap(([indent = 0, ...tokens], row) => {
  let col = indent;
  return tokens.flatMap((length, token) => {
    const start = col;
    col += length + 1;
    return Array.from({ length }, (_, n) => ({
      row,
      col: start + n,
      color: TOKEN_COLORS[(token + row) % TOKEN_COLORS.length],
    }));
  });
});

const TILES = 8;
const EDITOR_LOOP = 13;

/** An editor filling with code, then test tiles passing one by one. */
const editor: Formation = {
  camera: { azimuth: 0.42, elevation: 0.3, halfWidth: 5.7, halfHeight: 4.4, centerY: 2.9 },
  write(out, time) {
    const t = time % EDITOR_LOOP;
    const typed = (t / 7) * CODE_CELLS.length;
    const reset = smoothstep(EDITOR_LOOP - 0.7, EDITOR_LOOP, t);
    let i = 0;
    put(out, i++, 0, 3.5, -1.2, 9.4, 5.9, 0.3, 0, INK);
    for (let n = 0; n < 3; n++) put(out, i++, -4.3 + n * 0.34, 6.1, -0.98, 0.2, 0.2, 0.14, 0, WHITE);
    for (let n = 0; n < CODE_CELLS.length; n++, i++) {
      const cell = CODE_CELLS[n];
      const shown = clamp01((typed - n) / 3) * (1 - reset);
      put(
        out,
        i,
        (cell.col - (CODE_COLS - 1) / 2) * 0.27,
        5.7 - cell.row * 0.32,
        -0.95 + (1 - shown) * 1.2,
        0.265 * shown,
        0.2 * shown,
        0.22 * shown,
        0,
        cell.color,
      );
    }
    for (let tile = 0; tile < TILES; tile++) {
      const passed = smoothstep(7.4 + tile * 0.4, 7.7 + tile * 0.4, t) * (1 - reset);
      const hop = Math.sin(passed * Math.PI) * 0.7;
      for (let n = 0; n < 16; n++, i++) {
        put(
          out,
          i,
          (tile - (TILES - 1) / 2) * 1.2 + ((n % 4) - 1.5) * 0.24,
          0.14 + hop,
          1.2 + (Math.floor(n / 4) - 1.5) * 0.24,
          0.22,
          0.22,
          0.22,
          0,
          INK,
          EMERALD,
          passed,
        );
      }
    }
    for (; i < COUNT; i++) hide(out, i);
  },
};

const PLATE = 18;
const PLATE_COLORS: readonly Rgb[] = [INK, COBALT, VERMILION];

/** Three plates with calls dropping through them. */
const layers: Formation = {
  camera: { azimuth: 0.78, elevation: 0.42, halfWidth: 4.9, halfHeight: 4.3, centerY: 2.5 },
  write(out, time) {
    let i = 0;
    for (let layer = 0; layer < 3; layer++) {
      for (let n = 0; n < PLATE * PLATE; n++, i++) {
        const x = ((n % PLATE) - (PLATE - 1) / 2) * 0.31;
        const z = (Math.floor(n / PLATE) - (PLATE - 1) / 2) * 0.31;
        const wave = Math.sin(Math.hypot(x, z) * 2.2 - time * 2 + layer * 1.3);
        put(out, i, x, 0.35 + layer * 2.1 + wave * 0.11, z, 0.285, 0.34, 0.285, 0, PLATE_COLORS[layer]);
      }
    }
    for (let n = 0; i < COUNT; n++, i++) {
      const run = time * 0.28 + hash(n);
      const u = fract(run);
      const seed = n + Math.floor(run) * 13;
      const size = 0.24 * Math.sin(u * Math.PI) ** 0.5;
      put(
        out,
        i,
        (Math.floor(hash(seed) * PLATE) - (PLATE - 1) / 2) * 0.31,
        5.6 - u * 5.2,
        (Math.floor(hash(seed + 3) * PLATE) - (PLATE - 1) / 2) * 0.31,
        size,
        size * 2,
        size,
        0,
        AMBER,
      );
    }
  },
};

/** Pixels of ">" then "_", as [column, row from the bottom]. */
const CHEVRON = [0, 1, 2, 3, 2, 1, 0].flatMap((col, row) => [
  [col, row],
  [col + 1, row],
]);
const CURSOR = [6, 7, 8, 9].map((col) => [col, 0]);
const PROMPT = [...CHEVRON, ...CURSOR];

/** A shell prompt, waiting. */
const prompt: Formation = {
  camera: { azimuth: 0.5, elevation: 0.32, halfWidth: 4.9, halfHeight: 4.2, centerY: 2.2 },
  write(out, time) {
    const on = smoothstep(-0.25, 0.25, Math.sin(time * 3.4));
    let i = 0;
    for (let pixel = 0; pixel < PROMPT.length; pixel++) {
      const [col, row] = PROMPT[pixel];
      const cursor = pixel >= CHEVRON.length;
      for (let n = 0; n < 36; n++, i++) {
        put(
          out,
          i,
          (col - 4.5) * 0.66 + ((n % 3) - 1) * 0.22,
          0.13 + row * 0.66 + (Math.floor(n / 3) % 3) * 0.22,
          (Math.floor(n / 9) - 1.5) * 0.22,
          0.205,
          0.205,
          0.205,
          0,
          INK,
          WHITE,
          cursor ? on : 0,
        );
      }
    }
    for (let n = 0; i < COUNT; n++, i++) {
      const angle = hash(n) * Math.PI * 2;
      const radius = 3.9 + hash(n + 1) * 2.4;
      const size = 0.08 + hash(n + 2) * 0.14;
      put(
        out,
        i,
        Math.cos(angle) * radius,
        size / 2,
        Math.sin(angle) * radius,
        size,
        size,
        size,
        hash(n + 4) * 3,
        INK,
      );
    }
  },
};

/** Same order as `chapters` in src/data/portfolio.ts. */
export const formations: readonly Formation[] = [block, rings, orderBook, gate, editor, layers, prompt];
