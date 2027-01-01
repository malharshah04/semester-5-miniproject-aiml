import { makeForest } from "./forest.js";
import { SECTIONS, START } from "./questions.js";
const $ = (s) => document.querySelector(s), answers = { ...START };
const bubble = (q, v, mark, label) => `<label class="b"><input type="radio" name="${q}" value="${v}"><i>${mark}</i>${label}</label>`;
$("#sections").innerHTML = SECTIONS.map(([name, list]) => `<section class="${list.length > 6 ? "long" : ""}"><h2>${name}</h2>${list.map(([q, ask, opts]) => `<fieldset><legend>${ask}</legend>${opts === "two"
  ? `<div class="two"><div><span>Tens</span>${[0, 1, 2, 3, 4, 5, 6, 7].map((n) => bubble(`${q}-t`, n, n, "")).join("")}</div><div><span>Ones</span>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => bubble(`${q}-o`, n, n, "")).join("")}</div></div>`
  : `<div>${opts.map(([v, l], i) => bubble(q, v, typeof v === "number" ? v : "ABCDE"[i], l)).join("")}</div>`}</fieldset>`).join("")}</section>`).join("");
document.querySelectorAll(".b").forEach((b) => { const q = b.firstChild.name.split("-")[0], ask = SECTIONS.flatMap((s) => s[1]).find((x) => x[0] === q)[1]; if (!b.textContent.replace(/[\dA-E]/, "").trim()) b.firstChild.setAttribute("aria-label", `${ask} ${b.firstChild.value}`); });
const model = await fetch("model.json").then((r) => r.json()), run = makeForest(model);
$("#truth").textContent = `On ${model.unseen.length} students it had never seen, this model was right ${model.correct} times. That is better than guessing, and not good enough to judge anyone.`;
$("#trees").innerHTML = "<i></i>".repeat(model.trees.length);
const NAMES = { High: ["Strong", "14 or more out of 20", "--h"], Medium: ["Pass", "10 to 13 out of 20", "--m"], Low: ["Fail", "9 or less out of 20", "--l"] };
let help = false, real = null, score = [0, 0];
const clean = (q, v) => (typeof START[q] === "number" ? +v : v);
const withChange = (name, v) => { const [q, part] = name.split("-"); if (!part) return { ...answers, [q]: clean(q, v) }; const n = answers[q]; return { ...answers, [q]: part === "t" ? +v * 10 + (n % 10) : Math.floor(n / 10) * 10 + +v }; };
const best = (c) => Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
function show() {
  const { chance, votes } = run(answers), g = best(chance), [word, range, col] = NAMES[g], order = ["High", "Medium", "Low"];
  $("#grade").textContent = word; $("#grade").style.setProperty("--c", g === "Medium" ? "#b36b00" : `var(${col})`); $("#meaning").textContent = `${range}, with ${Math.round(chance[g] * 100)}% of the vote.`;
  const sorted = order.flatMap((o) => votes.filter((v) => v === o)); [...$("#trees").children].forEach((t, i) => { t.className = sorted[i]; });
  $("#trees").setAttribute("aria-label", `${model.trees.length} trees voted`); order.forEach((o, i) => { $(".key").children[i].textContent = `${NAMES[o][0]} ${votes.filter((v) => v === o).length}`; });
  document.querySelectorAll(".b input").forEach((i) => { const [q, part] = i.name.split("-"), v = answers[q], n = part === "t" ? Math.floor(v / 10) : part === "o" ? v % 10 : v; i.checked = String(n) === i.value; });
  $("#real").textContent = real ? `The real student got ${real.grade} out of 20. ${g === real.group ? "The model was right." : "The model was wrong."}${score[1] > 1 ? ` ${score[0]} right out of ${score[1]} so far.` : ""}` : "";
  // For every empty bubble: how many points would the chance of passing move if this were the answer?
  const pass = 1 - chance.Low;
  document.querySelectorAll(".b").forEach((b) => { const i = b.firstChild, mark = b.querySelector("i"); mark.dataset.m ??= mark.textContent; const d = help && !i.checked ? Math.round((1 - run(withChange(i.name, i.value)).chance.Low - pass) * 100) : 0; b.classList.toggle("up", d > 0); b.classList.toggle("down", d < 0); b.style.setProperty("--s", `${Math.min(100, Math.abs(d) * 6 + 8)}%`); mark.textContent = d ? `${d > 0 ? "+" : "−"}${Math.abs(d)}` : mark.dataset.m; });
}
$("#sheet").addEventListener("change", (e) => { const i = e.target; Object.assign(answers, withChange(i.name, i.value)); real = null; show(); });
$("#what").onclick = () => { help = !help; document.body.classList.toggle("help", help); $("#what").setAttribute("aria-pressed", help); $("#what").textContent = help ? "Hide the numbers" : "What changes it?"; show(); };
let order = model.unseen.map((_, i) => i).sort(() => Math.random() - .5), at = 0;
$("#next").onclick = () => { real = model.unseen[order[at++ % order.length]]; Object.assign(answers, real.answers); if (at <= order.length) { score[1]++; if (best(run(answers).chance) === real.group) score[0]++; } $("#next").textContent = "Next real student"; show(); };
// The pencil follows the mouse and leans as it moves.
const pen = $("#pencil"); let lean = 0;
addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; lean += (e.movementX * .6 - lean) * .2; pen.style.opacity = e.target.closest?.(".sheet") ? 1 : 0; pen.style.transform = `translate(${e.clientX}px,${e.clientY - 50 * 210 / 260}px) rotate(${Math.max(-16, Math.min(16, lean)) - 14}deg)`; });
document.addEventListener("mouseleave", () => { pen.style.opacity = 0; });
$("#sheet").addEventListener("submit", (e) => e.preventDefault()); show();
