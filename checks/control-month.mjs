// Control for tree-check.mjs: the same check with December written as month 12 (JS months count from 0, the easy mistake). It must fail.
import { check, pageCode } from './tree-check.mjs';

const code = pageCode();
const wrong = code.replaceAll('11, 25)', '12, 25)').replace('getMonth() === 11', 'getMonth() === 12');
if (wrong === code) throw new Error('control did not change the page code; update the replacements');
check(wrong);
console.log('control passed: tree-check cannot tell a wrong Christmas date');
