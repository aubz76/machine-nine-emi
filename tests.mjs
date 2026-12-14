// SPDX-License-Identifier: GPL-3.0-or-later
// Based on the Machine Nine Visualiser by OmaBot (Aubz's crew), December 2026.
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const script = html.split("<script>")[1].split("</script>")[0];
// syntax-check the whole app script without running DOM code paths
new Function(script.replace(/"use strict";/, ""));
// extract pure helpers
const grab = name => {
  const start = script.indexOf(`function ${name}`);
  if (start < 0) throw new Error("missing " + name);
  let depth = 0;
  for (let i = script.indexOf("{", start); i < script.length; i++) {
    if (script[i] === "{") depth++;
    if (script[i] === "}" && --depth === 0) return script.slice(start, i + 1);
  }
  throw new Error("unbalanced " + name);
};
const clampSrc = script.match(/const clamp=[^;]+;/)[0];
const parseTSrc = script.match(/const parseT=[\s\S]*?undefined;\};/)[0];
const sandbox = {};
new Function("sandbox", clampSrc + parseTSrc +
  grab("grainMaths") + grab("pcOfHz") + grab("meterVote") + grab("encodeWav") +
  ";Object.assign(sandbox,{clamp,parseT,grainMaths,pcOfHz,meterVote,encodeWav});")(sandbox);
const { grainMaths, pcOfHz, meterVote, encodeWav, parseT } = sandbox;
let pass = 0, fail = 0;
const t = (name, cond, detail="") => { cond ? pass++ : fail++;
  console.log((cond ? "ok" : "FAIL") + " - " + name + (detail ? " " + detail : "")); };
// grain maths
let g = grainMaths(180, 60, 0.35);
t("grain L = freezeLen", Math.abs(g.L - 0.35) < 1e-9, JSON.stringify(g));
t("grain s0 = pos-L", Math.abs(g.s0 - 59.65) < 1e-9);
g = grainMaths(0.5, 0.4, 0.6);
t("grain L capped at half duration", Math.abs(g.L - 0.25) < 1e-9, JSON.stringify(g));
g = grainMaths(180, 0.1, 0.35);
t("grain s0 clamped at 0", g.s0 === 0, JSON.stringify(g));
g = grainMaths(10, 10, 0.35);
t("grain s0 clamped at end", Math.abs(g.s0 - (10 - 0.42)) < 1e-9, JSON.stringify(g));
// chroma mapping
t("A440 -> pc 9 weight ~1", pcOfHz(440).pc === 9 && pcOfHz(440).weight > 0.99);
t("C4 261.63 -> pc 0", pcOfHz(261.63).pc === 0);
t("F#4 370 -> pc 6", pcOfHz(369.99).pc === 6);
t("quarter-tone weight ~0", pcOfHz(440 * Math.pow(2, 0.5/12)).weight < 0.01,
  String(pcOfHz(440 * Math.pow(2, 0.5/12)).weight));
// tempo/meter vote: synthetic ac favouring 4 vs 3
const ac4 = l => (l % 100 === 0 ? 1 : 0.1);
let v = 0; for (let i = 0; i < 4; i++) v = meterVote(ac4, 25, v);
t("vote moves toward 4/4", v > 0.4, String(v));
const ac3 = l => (l % 75 === 0 ? 1 : 0.1);
v = 0; for (let i = 0; i < 4; i++) v = meterVote(ac3, 25, v);
t("vote moves toward 6/8", v < -0.4, String(v));
t("vote clamped", meterVote(ac4, 25, 1) === 1);
t("vote held when lag too long", meterVote(ac4, 90, 0.2) === 0.2);
// WAV encoder
const wavOut = encodeWav([new Float32Array(480).fill(0.5), new Float32Array(480).fill(-0.5)], 48000);
const buf = wavOut instanceof ArrayBuffer ? wavOut : await wavOut.arrayBuffer();
const dv = new DataView(buf);
const str = (o, n) => [...Array(n)].map((_, i) => String.fromCharCode(dv.getUint8(o + i))).join("");
t("wav RIFF/WAVE", str(0,4) === "RIFF" && str(8,4) === "WAVE");
t("wav size", buf.byteLength === 44 + 480 * 4, String(buf.byteLength));
t("wav channels/rate/bits", dv.getUint16(22,true) === 2 && dv.getUint32(24,true) === 48000 && dv.getUint16(34,true) === 16);
t("wav sample +0.5", dv.getInt16(44, true) === Math.round(0.5 * 0x7fff), String(dv.getInt16(44,true)));
t("wav sample -0.5", dv.getInt16(46, true) === Math.round(-0.5 * 0x8000), String(dv.getInt16(46,true)));
// parseT
t("parseT 1:23.5", parseT("1:23.5") === 83.5);
t("parseT seconds", parseT("42") === 42);
t("parseT empty null", parseT("") === null);
t("parseT junk undefined", parseT("abc") === undefined);
// licence + credits present
t("GPL header", html.includes("SPDX-License-Identifier: GPL-3.0-or-later"));
t("OmaBot credit", html.includes("OmaBot (Aubz's crew)"));
t("Lyre + Roadie credit", html.includes("Lyre") && html.includes("Roadie"));
t("no CDN", !/https?:\/\/cdn|src="http/.test(html));
console.log(`\n${pass} tests passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
