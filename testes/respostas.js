const fs = require('fs'), vm = require('vm'); const R0 = require('path').join(__dirname, '..') + '/';
const ctx = { console, Math, JSON }; ctx.globalThis = ctx; ctx.window = ctx; vm.createContext(ctx);
const ler = (f) => vm.runInContext(fs.readFileSync(R0 + f, 'utf8'), ctx);
ler('js/math.js'); ler('js/expr.js'); ctx.CDI = {}; ler('js/livre.js');
const C = ctx.CDI;
const casos = [
 ['x + 3y + 4z = 8', 'x+3y+4z=8', 'eq', true],
 ['2x+6y+8z-16=0', 'x+3y+4z=8', 'eq', true],
 ['z = (8 - x - 3y)/4', 'x+3y+4z=8', 'eq', true],
 ['x+3y+4z=9', 'x+3y+4z=8', 'eq', false],
 ['x+3y+4z', 'x+3y+4z=8', 'eq', false],
 ['y - x + 2 = 0', 'y = x - 2', 'eq', true],
 ['x - y = 2', 'y = x - 2', 'eq', true],
 ['y = x + 2', 'y = x - 2', 'eq', false],
 ['z = -4x + 2y - 5', 'z=-4x+2y-5', 'eq', true],
 ['4x - 2y + z + 5 = 0', 'z=-4x+2y-5', 'eq', true],
 ['x+2y - (x+2y)^2/2', '(x+2y)-(1/2)(x+2y)^2', 'fn', true],
 ['x + 2y - x^2/2 - 2xy - 2y^2', '(x+2y)-(1/2)(x+2y)^2', 'fn', true],
 ['x + 2y - x^2/2 - 2xy', '(x+2y)-(1/2)(x+2y)^2', 'fn', false],
 ['φ = x^2 y + y', 'x^2y+y', 'fn', true],
 ['x^2 y + y + 1', 'x^2y+y', 'fn', false],
 ['ln(sqrt(x^2+y^2))', 'ln(x^2+y^2)/2', 'fnc', true],
 ['ln(x^2+y^2)/2 + 7', 'ln(x^2+y^2)/2', 'fnc', true],
 ['ln(x^2+y^2)', 'ln(x^2+y^2)/2', 'fnc', false],
 ['(1;1;1)+t(1;3;4)', '(1+t; 1+3t; 1+4t)', 'reta', true],
 ['(2; 4; 5) + t(-2;-6;-8)', '(1+t; 1+3t; 1+4t)', 'reta', true],
 ['(1+2s; 1+6s; 1+8s)', '(1+t; 1+3t; 1+4t)', 'reta', true],
 ['(1;1;1)+t(1;3;5)', '(1+t; 1+3t; 1+4t)', 'reta', false],
 ['(1;1;1)', '(1+t; 1+3t; 1+4t)', 'reta', false],
];
let ok = 0;
for (const [d, c, t, e] of casos) { let r; try { r = C.confereExpr(d, c, t); } catch (er) { r = 'ERRO ' + er.message; } if (r === e) ok++; else console.log('FALHOU', d, '|', c, t, '→', r); }
console.log(ok + '/' + casos.length);
if (ok !== casos.length) process.exit(1);
