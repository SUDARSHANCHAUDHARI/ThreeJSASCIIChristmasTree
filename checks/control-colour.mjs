// Control for colour-check.mjs: the same check with three.js colour management left on (its default). It must fail.
import { check } from './colour-check.mjs';

check(true);
console.log('control passed: colour-check cannot tell converted colours');
