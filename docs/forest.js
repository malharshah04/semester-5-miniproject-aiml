// Runs the random forest that src/export.py saved. The same answers give the same result as scikit-learn.
export function makeForest({ classes, columns, trees }) {
  const inputs = (a) => columns.map(([name, value]) => (value === undefined ? Number(a[name]) : a[name] === value ? 1 : 0));
  return (answers) => {
    const x = inputs(answers), sum = classes.map(() => 0), votes = [];
    for (const t of trees) { let n = t[0]; while (n.length === 4) n = t[x[n[0]] <= n[1] ? n[2] : n[3]]; const all = n[0] + n[1] + n[2]; let top = 0; n.forEach((v, i) => { sum[i] += v / all; if (v > n[top]) top = i; }); votes.push(classes[top]); }
    return { chance: Object.fromEntries(classes.map((c, i) => [c, sum[i] / trees.length])), votes };
  };
}
