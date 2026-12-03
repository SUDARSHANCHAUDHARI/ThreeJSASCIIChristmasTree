// Known-answer check for the maths in ../index.html. It cuts the page's own code out of the file and runs it.
// 1. Tree outline: envelope() is 0.46 wide at the bottom of the foliage (y = 0.14) and 0.02 at the top (y = 0.90),
//    0.44 * 2^-1.05 + 0.02 = 0.23251 halfway, and narrows all the way up. The star sits above the foliage.
// 2. Growth runs bottom-up: growTime() is 0.3 s at the ground, 6.0 s at the top, 3.15 s at half height.
// 3. ASCII ramp: the shader's glyph index is 0 (' ') for black, 11 ('o') at brightness 0.5, 15 ('W') at 0.80,
//    16 ('@') from 0.82 up, and never 17 (past the end of the 17-glyph ramp) at full brightness.
// 4. Countdown to 25 December in local time: 24 Dec 00:00 is 1 day; 2 Dec 01:38:01 is 22 days 22:21:59;
//    on the 25th it says Merry Christmas; 26 Dec 2026 is 364 days from the next one, 26 Dec 2027 is 365 (2028 leap year).
// 5. rng() is deterministic per seed, stays in [0, 1), and its gauss() has mean 0 and spread 1.
// Usage: node tree-check.mjs             (checks the page)
//        control: node control-month.mjs (same check with December written as month 12; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');

const line = (start) => {
  const m = html.match(new RegExp(`^${start}.*$`, 'm'));
  assert.ok(m, `"${start}" not found in index.html`);
  return m[0];
};
const fn = (name) => {
  const m = html.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}\\n`));
  assert.ok(m, `${name}() not found in index.html`);
  return m[0];
};

export function pageCode() {
  return [line('const Y0 = '), line('const T_GROW = '), line('const RAMP = '), line('const envelope = '),
    line('const growTime = '), fn('rng'), fn('countdownLines')].join('\n');
}

export function glyphExpr() {
  const m = html.match(/float idx = (.+?);/);
  assert.ok(m, 'glyph index not found in the ASCII shader');
  assert.ok(html.includes('uCount: { value: RAMP.length }'), 'uCount is not the ramp length');
  return m[1];
}

const near = (a, b, tol) => Math.abs(a - b) <= tol;

export function check(code, expr = glyphExpr()) {
  const { Y0, Y1, STAR_Y, RAMP, envelope, growTime, rng, countdownLines } = new Function(
    `${code}; return { Y0, Y1, STAR_Y, RAMP, envelope, growTime, rng, countdownLines };`)();

  // 1. outline
  assert.ok(near(envelope(Y0), 0.46, 1e-12) && near(envelope(Y1), 0.02, 1e-12), `envelope ends ${envelope(Y0)}, ${envelope(Y1)}`);
  assert.ok(near(envelope((Y0 + Y1) / 2), 0.23251, 5e-5), `envelope halfway ${envelope((Y0 + Y1) / 2)}`);
  assert.equal(envelope(0), envelope(Y0), 'envelope not clamped below the foliage');
  assert.equal(envelope(1), envelope(Y1), 'envelope not clamped above the foliage');
  for (let i = 1; i <= 100; i++) {
    const y = Y0 + (Y1 - Y0) * i / 100;
    assert.ok(envelope(y) < envelope(y - (Y1 - Y0) / 100), `tree does not narrow at y = ${y}`);
  }
  assert.ok(STAR_Y > Y1, 'star is not above the foliage');

  // 2. growth
  assert.ok(near(growTime(0), 0.3, 1e-12) && near(growTime(Y1), 6.0, 1e-12) && near(growTime(Y1 / 2), 3.15, 1e-12),
    `growTime ${growTime(0)}, ${growTime(Y1 / 2)}, ${growTime(Y1)}`);
  assert.equal(growTime(2), growTime(Y1), 'growTime not clamped at the top');

  // 3. glyphs
  const glsl = { floor: Math.floor, pow: Math.pow, clamp: (x, a, b) => Math.min(Math.max(x, a), b) };
  const idx = new Function('lum', 'uCount', 'floor', 'pow', 'clamp', `return ${expr};`);
  const glyph = (lum) => idx(lum, RAMP.length, glsl.floor, glsl.pow, glsl.clamp);
  assert.equal(RAMP.length, 17, 'ramp length changed');
  const want = [[0, 0, ' '], [0.5, 11, 'o'], [0.8, 15, 'W'], [0.82, 16, '@'], [1, 16, '@']];
  for (const [lum, i, ch] of want) {
    assert.equal(glyph(lum), i, `brightness ${lum}: glyph ${glyph(lum)}, expected ${i}`);
    assert.equal(RAMP[glyph(lum)], ch);
  }
  for (let k = 1; k <= 1000; k++) assert.ok(glyph(k / 1000) >= glyph((k - 1) / 1000), 'glyph index not monotonic');

  // 4. countdown (local time, as the page uses)
  const cd = (...a) => countdownLines(new Date(...a)).join(' | ');
  const cases = [
    [[2026, 11, 24, 0, 0, 0], '1 DAYS | 00:00:00 | UNTIL CHRISTMAS'],
    [[2026, 11, 24, 23, 59, 59], '0 DAYS | 00:00:01 | UNTIL CHRISTMAS'],
    [[2026, 11, 2, 1, 38, 1], '22 DAYS | 22:21:59 | UNTIL CHRISTMAS'],
    [[2026, 11, 25, 12, 0, 0], 'MERRY | CHRISTMAS! | '],
    [[2026, 11, 26, 0, 0, 0], '364 DAYS | 00:00:00 | UNTIL CHRISTMAS'],
    [[2027, 11, 26, 0, 0, 0], '365 DAYS | 00:00:00 | UNTIL CHRISTMAS'],
  ];
  for (const [a, w] of cases) assert.equal(cd(...a), w, `countdown at ${new Date(...a).toString()}`);

  // 5. random numbers
  const a = rng(7), b = rng(7);
  for (let i = 0; i < 1000; i++) assert.equal(a(), b(), 'rng is not deterministic');
  const r = rng(11);
  let sum = 0, gs = 0, gs2 = 0;
  const N = 200000;
  for (let i = 0; i < N; i++) {
    const u = r();
    assert.ok(u >= 0 && u < 1, `rng out of range: ${u}`);
    sum += u;
    const g = r.gauss(0, 1);
    gs += g; gs2 += g * g;
  }
  const mean = gs / N, sd = Math.sqrt(gs2 / N - mean * mean);
  assert.ok(near(sum / N, 0.5, 0.005) && near(mean, 0, 0.01) && near(sd, 1, 0.01), `rng mean ${sum / N}, gauss ${mean}, ${sd}`);

  return { half: envelope((Y0 + Y1) / 2), cases: cases.length, mean, sd };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = check(pageCode());
  console.log(`envelope 0.46 -> 0.02, halfway ${r.half.toFixed(5)}; grows bottom-up 0.3 s -> 6.0 s; star above the foliage: ok`);
  console.log(`glyph index: 0 ' ', 0.5 'o', 0.8 'W', 0.82 '@', 1.0 '@' (never past the ramp), monotonic: ok`);
  console.log(`countdown: ${r.cases} known dates ok (1 day, 0:00:01, 22 d 22:21:59, Merry Christmas, 364 and 365 days)`);
  console.log(`rng deterministic, in [0, 1); gauss mean ${r.mean.toFixed(4)}, sd ${r.sd.toFixed(4)}: ok`);
}
