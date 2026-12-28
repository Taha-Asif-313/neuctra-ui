// Checks the formulas of the spreadsheet template: node scripts/check-sheet-math.mjs
import assert from "node:assert/strict";
import { valueOf } from "../components/gallery/templates/sheetMath.js";

const cells = { A1: "Name", B1: "10", B2: "2.5", B3: "-4", C1: "=C2", C2: "=C1", D1: "=B1*2" };
const run = (text) => valueOf({ ...cells, Z1: text }, "Z1");
for (const [text, value] of [["7", 7], ["Hello", "Hello"], ["=1+2*3", 7], ["=(1+2)*3", 9], ["=10-4-3", 3], ["=-B3*2", 8], ["=B1*20%", 2], ["=sum(B1:B3)", 8.5], ["=SUM(B3:B1)", 8.5], ["=SUM(A1:B2)", 12.5], ["=AVERAGE(B1,B2)", 6.25], ["=MAX(B1:B3)-MIN(B1:B3)", 14], ["=COUNT(A1:B3)", 3], ["=D1/B2", 8], ["=B9+1", 1]]) assert.equal(run(text), value, text);
for (const text of ["=", "=1+", "=1/0", "=A1+1", "=C1", "=Z1", "=NOPE(1)", "=(1", "=1 2", "=B1:B2", "=1&2"]) assert.throws(() => run(text), text);
console.log("sheet math: all checks passed");
