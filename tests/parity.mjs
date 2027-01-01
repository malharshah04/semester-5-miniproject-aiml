// Checks that the browser version gives the same answers as scikit-learn. Run: node tests/parity.mjs
import { readFileSync } from "node:fs";
import { makeForest } from "../docs/forest.js";
const model = JSON.parse(readFileSync(new URL("../docs/model.json", import.meta.url))), expected = JSON.parse(readFileSync(new URL("./expected.json", import.meta.url))), run = makeForest(model);
let worst = 0, right = 0;
model.unseen.forEach((s, i) => { const { chance } = run(s.answers); model.classes.forEach((c, k) => { worst = Math.max(worst, Math.abs(chance[c] - expected[i][k])); }); if (Object.entries(chance).sort((a, b) => b[1] - a[1])[0][0] === s.group) right++; });
console.log(`${model.unseen.length} students, largest difference ${worst.toExponential(1)}, ${right} right`);
if (worst > 1e-5 || right !== model.correct) process.exit(1);
