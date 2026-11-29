// Downloads ILOSTAT's "Employment by sex and economic activity -- ILO modelled
// estimates" (indicator EMP_2EMP_SEX_ECO_NB_A, database ILOEST) from ILOSTAT's
// keyless bulk download service (rplumber.ilo.org), with the code lists it
// needs, the SDMX dataflow (definitions and caveats) and the ILO rights and
// permissions page, into archive/. Each file is recorded with its size and
// SHA-256 in archive/sources.json, with the edition read from ILOSTAT's
// table of contents (e.g. "Nov. 2025").
// Run from the dataset root: node scripts/fetch.mjs
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const ID = "EMP_2EMP_SEX_ECO_NB_A";
const R = "https://rplumber.ilo.org";
const FILES = [
  // name, url, required
  [`${ID}.csv.gz`, `${R}/data/indicator?id=${ID}&format=.csv.gz`, true],
  ["toc-indicator.csv", `${R}/metadata/toc/indicator/?lang=en&format=.csv`, true],
  ["dic-ref_area.csv", `${R}/metadata/dic/?var=ref_area&lang=en&format=.csv`, true],
  ["dic-classif1.csv", `${R}/metadata/dic/?var=classif1&lang=en&format=.csv`, true],
  ["dic-obs_status.csv", `${R}/metadata/dic/?var=obs_status&lang=en&format=.csv`, true],
  ["dataflow-DF_EMP_2EMP_SEX_ECO_NB.xml", "https://sdmx.ilo.org/rest/dataflow/ILO/DF_EMP_2EMP_SEX_ECO_NB?detail=full", true],
  // Licence page: archived for provenance only; it may refuse CI runners, so a failure keeps the old copy.
  ["ilo-rights-and-permissions.html", "https://www.ilo.org/rights-and-permissions", false],
];

async function get(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

const old = existsSync("archive/sources.json") ? JSON.parse(readFileSync("archive/sources.json", "utf8")) : { files: [] };
const files = [];
let toc;
for (const [name, url, required] of FILES) {
  let buf;
  try { buf = await get(url); }
  catch (e) {
    if (required) throw e;
    console.warn(`kept archived copy of ${name}: ${e.message}`);
    const prev = old.files.find((f) => f.name === name);
    if (prev) files.push(prev);
    continue;
  }
  if (name === "toc-indicator.csv") {
    // Keep only the header and this indicator's row: the full table of contents changes daily.
    const lines = buf.toString("utf8").replace(/^﻿/, "").split(/\r?\n/);
    const row = lines.find((l) => l.startsWith(`"${ID}"`));
    if (!row) throw new Error(`${ID} not in ILOSTAT table of contents`);
    toc = row;
    buf = Buffer.from(lines[0] + "\n" + row + "\n");
  }
  writeFileSync(`archive/${name}`, buf);
  files.push({ name, url, bytes: buf.length, sha256: createHash("sha256").update(buf).digest("hex") });
  console.log(name, buf.length);
}
const edition = toc.match(/ILO modelled estimates, ([^"(]+?) \(thousands\)/)?.[1];
if (!edition) throw new Error(`cannot read edition from: ${toc}`);
const lastUpdate = toc.match(/"(\d\d\/\d\d\/\d{4} [\d:]+)"/)?.[1] ?? null;
writeFileSync("archive/sources.json", JSON.stringify({ indicator: ID, edition, ilostat_last_update: lastUpdate, retrieved: new Date().toISOString().slice(0, 10), files }, null, 2) + "\n");
console.log("edition", edition, "last update", lastUpdate);
