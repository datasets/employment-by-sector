// Builds data/employment-by-sector.csv (broad sectors, by sex) and
// data/employment-by-activity.csv (ISIC Rev.4 section groups, both sexes) from
// ILOSTAT's EMP_2EMP_SEX_ECO_NB_A (ILO modelled estimates) as fetched into
// archive/ by scripts/fetch.mjs. Fails if the parts do not add up.
// Run from the dataset root: node scripts/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const sources = JSON.parse(readFileSync("archive/sources.json", "utf8"));

function parseCSV(s) {
  s = s.replace(/^﻿/, "");
  const rows = []; let row = [], f = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(f); rows.push(row); row = []; f = "";
    } else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}
const table = (text) => { const [h, ...b] = parseCSV(text); return b.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };

const raw = table(gunzipSync(readFileSync(`archive/${sources.indicator}.csv.gz`)).toString("utf8"));
const areaName = Object.fromEntries(table(readFileSync("archive/dic-ref_area.csv", "utf8")).map((r) => [r.ref_area, r["ref_area.label"]]));
const fail = [];

// ILO aggregates that are neither regions nor income groups.
const OTHER = new Set(["X82", "X83", "X84", "X85", "X87", "X88", "X89", "X90", "X91", "X92", "X97", "X98", "X99", "XA1"]);
function areaType(code) {
  const name = areaName[code];
  if (!name) { fail.push(`no name for ${code}`); return ""; }
  if (/^[A-Z]{3}$/.test(code) && !/^X/.test(code)) return "country";
  if (code === "X01") return "world";
  if (OTHER.has(code)) return "other_grouping";
  if (/^World: (Low|Lower-middle|Upper-middle|High) income$/.test(name)) return "world_income_group";
  if (/: (Low|Lower-middle|Upper-middle|High) income$/.test(name)) return "region_income_group";
  if (/^X[0-9A-Z]{2}$/.test(code) && !name.includes(":")) return "region";
  fail.push(`unclassified area ${code} ${name}`); return "";
}

const SEX = { SEX_T: "total", SEX_F: "female", SEX_M: "male" };
const SECTORS = [["ECO_SECTOR_TOTAL", "total"], ["ECO_SECTOR_AGR", "agriculture"], ["ECO_SECTOR_IND", "industry"], ["ECO_SECTOR_SER", "services"]];
// ILOEST publishes ISIC Rev.4 sections in these 14 groups. Broad sector per ILO: A = agriculture; B-F = industry; G-U = services.
const ACTIVITIES = [
  ["A", "Agriculture; forestry and fishing", "agriculture"],
  ["B", "Mining and quarrying", "industry"],
  ["C", "Manufacturing", "industry"],
  ["DE", "Utilities (electricity, gas, water supply, sewerage and waste)", "industry"],
  ["F", "Construction", "industry"],
  ["G", "Wholesale and retail trade; repair of motor vehicles and motorcycles", "services"],
  ["HJ", "Transport, storage and communication", "services"],
  ["I", "Accommodation and food service activities", "services"],
  ["K", "Financial and insurance activities", "services"],
  ["LMN", "Real estate; business and administrative activities", "services"],
  ["O", "Public administration and defence; compulsory social security", "services"],
  ["P", "Education", "services"],
  ["Q", "Human health and social work activities", "services"],
  ["RSTU", "Other services", "services"],
];

const v = new Map(); // area|sex|year|classif -> {value, status}
const areas = new Set(), years = new Set(), present = new Set(); // area|year pairs with data
for (const r of raw) {
  if (r.indicator !== "EMP_2EMP_SEX_ECO_NB") fail.push(`indicator ${r.indicator}`);
  if (!(r.sex in SEX)) fail.push(`sex ${r.sex}`);
  if (!["", "A"].includes(r.obs_status)) fail.push(`unexpected obs_status ${r.obs_status}`);
  const x = Number(r.obs_value);
  if (r.obs_value === "" || !Number.isFinite(x) || x < 0) fail.push(`bad value ${JSON.stringify(r)}`);
  const k = `${r.ref_area}|${r.sex}|${r.time}|${r.classif1}`;
  if (v.has(k)) fail.push(`duplicate ${k}`);
  v.set(k, { x, s: r.obs_status });
  areas.add(r.ref_area); years.add(+r.time); present.add(`${r.ref_area}|${r.time}`);
}
// From the Nov. 2026 edition ILOEST publishes all 21 ISIC Rev.4 sections (A to U); earlier editions
// published D+E, H+J, L+M+N and R+S+T+U as single groups. We keep the 14 groups and add the sections up,
// rounded to the 0.001 thousand ILO uses. A group counts as adjusted (status A) only when every section is.
for (const parts of ["DE", "HJ", "LMN", "RSTU"]) {
  for (const k of [...v.keys()]) {
    const [a, s, y, c] = k.split("|");
    if (c !== `ECO_ISIC4_${parts[0]}`) continue;
    const gk = `${a}|${s}|${y}|ECO_ISIC4_${parts}`;
    if (v.has(gk)) continue; // ILO still publishes the group itself
    const ps = [...parts].map((p) => v.get(`${a}|${s}|${y}|ECO_ISIC4_${p}`));
    if (ps.some((o) => !o)) { fail.push(`missing section of ${parts} ${a} ${s} ${y}`); continue; }
    v.set(gk, { x: Math.round(ps.reduce((t, o) => t + o.x, 0) * 1000) / 1000, s: ps.every((o) => o.s === "A") ? "A" : "" });
  }
}
const yearList = [...years].sort((a, b) => a - b);
// Final years with no ILO-adjusted national observation anywhere: rest on the model alone. Flag them provisional.
const lastAdjusted = Math.max(...raw.filter((r) => r.obs_status === "A").map((r) => +r.time));
const get = (a, s, y, c) => { const o = v.get(`${a}|${s}|${y}|${c}`); if (!o) fail.push(`missing ${a} ${s} ${y} ${c}`); return o ?? { x: NaN, s: "" }; };

// Build-time checks: parts add up to totals (ILO rounds to 0.001 thousand; allow 0.1% of the total or 0.01 thousand).
const near = (a, b, t) => Math.abs(a - b) <= Math.max(0.001 * t, 0.01);
const areaList = [...areas].sort((a, b) => (a.startsWith("X") - b.startsWith("X")) || a.localeCompare(b));
for (const a of areaList) for (const y of yearList) for (const s of Object.keys(SEX)) {
  if (!present.has(`${a}|${y}`)) continue;
  const T = get(a, s, y, "ECO_SECTOR_TOTAL").x;
  const parts = ["AGR", "IND", "SER"].map((c) => get(a, s, y, `ECO_SECTOR_${c}`).x);
  if (!near(parts.reduce((p, q) => p + q, 0), T, T)) fail.push(`sectors do not sum to total ${a} ${s} ${y}`);
  if (parts.some((p) => p > T + 0.01)) fail.push(`sector above total ${a} ${s} ${y}`);
  const secs = ACTIVITIES.map(([c]) => get(a, s, y, `ECO_ISIC4_${c}`).x);
  if (!near(secs.reduce((p, q) => p + q, 0), T, T)) fail.push(`ISIC groups do not sum to total ${a} ${s} ${y}`);
  for (const [sector, code] of [["agriculture", "AGR"], ["industry", "IND"], ["services", "SER"]]) {
    const sum = ACTIVITIES.filter((r) => r[2] === sector).reduce((p, [c]) => p + get(a, s, y, `ECO_ISIC4_${c}`).x, 0);
    if (!near(sum, get(a, s, y, `ECO_SECTOR_${code}`).x, T)) fail.push(`ISIC groups do not sum to ${sector} ${a} ${s} ${y}`);
  }
  if (s === "SEX_T" && !near(get(a, "SEX_F", y, "ECO_SECTOR_TOTAL").x + get(a, "SEX_M", y, "ECO_SECTOR_TOTAL").x, T, T)) fail.push(`female + male != total ${a} ${y}`);
}

const q = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const num = (x) => String(Math.round(x * 1000) / 1000);
const pct = (x, t) => (t > 0 ? String(Math.round((x / t) * 100 * 1000) / 1000) : "");
const sectorRows = ["area_code,area,area_type,year,sex,sector,employment_thousands,share_of_total_pct,obs_status,provisional"];
const activityRows = ["area_code,area,area_type,year,activity_code,activity,sector,employment_thousands,share_of_total_pct,obs_status,provisional"];
for (const a of areaList) {
  const type = areaType(a), name = q(areaName[a] ?? "");
  for (const y of yearList) {
    if (!present.has(`${a}|${y}`)) continue; // ILO publishes no estimate for a few conflict-affected country-years
    const prov = y > lastAdjusted ? "true" : "false";
    for (const s of Object.keys(SEX)) {
      const T = get(a, s, y, "ECO_SECTOR_TOTAL").x;
      for (const [c, sector] of SECTORS) {
        const o = get(a, s, y, c);
        sectorRows.push([a, name, type, y, SEX[s], sector, num(o.x), pct(o.x, T), o.s, prov].join(","));
      }
    }
    const T = get(a, "SEX_T", y, "ECO_SECTOR_TOTAL").x;
    for (const [c, label, sector] of ACTIVITIES) {
      const o = get(a, "SEX_T", y, `ECO_ISIC4_${c}`);
      activityRows.push([a, name, type, y, c, q(label), sector, num(o.x), pct(o.x, T), o.s, prov].join(","));
    }
  }
}

if (fail.length) { console.error([...new Set(fail)].slice(0, 30).join("\n")); console.error(`${fail.length} build check failures`); process.exit(1); }
writeFileSync("data/employment-by-sector.csv", sectorRows.join("\n") + "\n");
writeFileSync("data/employment-by-activity.csv", activityRows.join("\n") + "\n");
const gaps = areaList.flatMap((a) => yearList.filter((y) => !present.has(`${a}|${y}`)).map((y) => `${a} ${y}`));
console.log(`no ILO estimate (no rows): ${gaps.join(", ")}`);
console.log(`edition ${sources.edition}; years ${yearList[0]}-${yearList.at(-1)} (provisional after ${lastAdjusted}); ${areaList.length} areas`);
console.log(`employment-by-sector.csv ${sectorRows.length - 1} rows; employment-by-activity.csv ${activityRows.length - 1} rows`);
