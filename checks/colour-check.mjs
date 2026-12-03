// Known-answer check that ../index.html shows its theme colours exactly as written (three.js r170 from ./vendor/).
// The page turns three.js colour management off and outputs linear sRGB, so a hex colour must reach the
// shaders unchanged: hexRGB(0xff5a3c) is exactly [1, 90/255, 60/255], and every theme colour round-trips to its bytes.
// With colour management left on (the r152+ default), three.js converts the hex to linear light first, and the
// lights, needles and tinsel come out much darker.
// Also checks the import map pins both three.js entries to 0.170.0.
// Usage: node colour-check.mjs            (checks the page)
//        control: node control-colour.mjs (same check with colour management left on; must fail)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as THREE from './vendor/three.module.js';

const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8');

export function check(colourManagement) {
  assert.equal(THREE.REVISION, '170', 'checks/vendor/three.module.js is not r170');
  const pins = html.match(/three@[\d.]+\//g) || [];
  assert.deepEqual(pins, ['three@0.170.0/', 'three@0.170.0/'], `import map pins: ${pins.join(', ')}`);

  const off = html.indexOf('THREE.ColorManagement.enabled = false;');
  const hexLine = html.match(/^const hexRGB = .*$/m);
  const themes = html.match(/^const THEMES = \{[\s\S]*?\n\};$/m);
  assert.ok(off > 0 && hexLine && themes, 'colour management line, hexRGB or THEMES not found in index.html');
  assert.ok(off < hexLine.index, 'hexRGB is defined before colour management is turned off');

  // The switch is global and only applies to Colors built after it, so it has to come before the
  // first `new THREE.Color` in the file as well — not merely before hexRGB. BG was built earlier
  // than the switch until 2026-12-04 and reached the shader as rgb(0, 0, 1) rather than #04060e.
  const firstColor = html.indexOf('new THREE.Color(');
  assert.ok(firstColor > 0, 'no `new THREE.Color(` found in index.html');
  assert.ok(off < firstColor, 'a THREE.Color is built before colour management is turned off');

  THREE.ColorManagement.enabled = colourManagement;
  const { hexRGB, THEMES } = new Function('THREE', `${hexLine[0]}\n${themes[0]}\nreturn { hexRGB, THEMES };`)(THREE);

  assert.deepEqual(hexRGB(0xff5a3c), [1, 90 / 255, 60 / 255], `hexRGB(0xff5a3c) = ${hexRGB(0xff5a3c)}`);
  let n = 0;
  for (const [name, th] of Object.entries(THEMES)) {
    for (const hex of [th.dark, th.bright, th.tinsel, th.star, ...th.balls, ...th.lights]) {
      const bytes = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
      assert.deepEqual(hexRGB(hex).map((c) => Math.round(c * 255)), bytes, `${name}: 0x${hex.toString(16)} changed on the way to the shader`);
      n++;
    }
  }
  return n;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const n = check(false);
  console.log('three.js r170 pinned in both import map entries: ok');
  console.log(`colour management off: hexRGB(0xff5a3c) = [1, 90/255, 60/255]; all ${n} theme colours reach the shaders unchanged: ok`);
}
