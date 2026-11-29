# Fact check: employment-by-sector

Claim (README "What stands out"): in the ILO modelled estimates (ILOEST, Nov. 2025 edition), world aggregate (area_code X01), both sexes, the share of employment in agriculture fell from 42.9% in 1991 to 26.1% in 2024 (the latest year with `provisional` = false), while the number in agriculture fell only from 968 million to 929 million (-4%). Total employment rose from 2.26 billion to 3.56 billion; services rose from 35.3% to 50.4%. Services' share exceeded agriculture's in every year from 2001 (and in 1999, not 2000). README intro also uses: 2024 industry 23.6%; 189 countries and territories; 276 areas; 115,752 rows. PACK.md also uses: female 41.3% to 26.3% and male 43.9% to 25.9% in agriculture; 2025 provisional 25.8%.

Recompute (run in the dataset root):

```sh
node -e 'const L=require("fs").readFileSync("data/employment-by-sector.csv","utf8").trim().split("\n").slice(1).map(l=>{const f=[];let c="",q=false;for(const ch of l){if(ch==`"`)q=!q;else if(ch==","&&!q){f.push(c);c=""}else c+=ch}f.push(c);return{a:f[0],t:f[2],y:+f[3],s:f[4],sec:f[5],v:+f[6],p:+f[7],prov:f[9]}});const W=(y,sec,s="total")=>L.find(r=>r.a=="X01"&&r.y==y&&r.s==s&&r.sec==sec);const latest=Math.max(...L.filter(r=>r.prov=="false").map(r=>r.y));const yrs=[];for(let y=1991;y<=2025;y++)yrs.push(y);console.log(JSON.stringify({latestNonProvisional:latest,agrShare:[W(1991,"agriculture").p,W(latest,"agriculture").p],agrMillions:[W(1991,"agriculture").v/1000,W(latest,"agriculture").v/1000],agrPctChange:(W(latest,"agriculture").v/W(1991,"agriculture").v-1)*100,totalBillions:[W(1991,"total").v/1e6,W(latest,"total").v/1e6],servicesShare:[W(1991,"services").p,W(latest,"services").p],industryShare:[W(1991,"industry").p,W(latest,"industry").p],yearsServicesAboveAgriculture:yrs.filter(y=>W(y,"services").p>W(y,"agriculture").p),agrShare2025provisional:W(2025,"agriculture").p,femaleAgrShare:[W(1991,"agriculture","female").p,W(latest,"agriculture","female").p],maleAgrShare:[W(1991,"agriculture","male").p,W(latest,"agriculture","male").p],countries:new Set(L.filter(r=>r.t=="country").map(r=>r.a)).size,areas:new Set(L.map(r=>r.a)).size,rows:L.length}))'
```

Output:

```
{"latestNonProvisional":2024,"agrShare":[42.852,26.07],"agrMillions":[967.61732,928.720112],"agrPctChange":-4.019895799302143,"totalBillions":[2.258033853,3.5624310759999998],"servicesShare":[35.337,50.37],"industryShare":[21.811,23.56],"yearsServicesAboveAgriculture":[1999,2001,2002,2003,2004,2005,2006,2007,2008,2009,2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020,2021,2022,2023,2024,2025],"agrShare2025provisional":25.775,"femaleAgrShare":[41.313,26.332],"maleAgrShare":[43.852,25.895],"countries":189,"areas":276,"rows":115752}
```

Things to check: the X01 values for ECO_SECTOR_TOTAL/AGR/SER, SEX_T, 1991 and 2024 against the archived `archive/EMP_2EMP_SEX_ECO_NB_A.csv.gz` (raw `obs_value`, thousands); that 2025 is right to flag provisional (no `A` flag in any 2025 row; ILO's own label for 2025 could not be read because ilostat.ilo.org returns 403 to scripts); the meaning of the empty `obs_status` (among flags present in this extract, the code list defines A as Adjusted; blank has no label; other defined flags do not occur in this extract); the licence quote against https://www.ilo.org/rights-and-permissions; `node scripts/build.mjs` reruns with its sum checks passing.

PACK.md alt text also uses the range of the world industry share over 1991-2025 (20.557 to 23.616):

```sh
grep -E '^X01,World,world,[0-9]+,total,industry' data/employment-by-sector.csv | cut -d, -f8 | sort -n | sed -n '1p;$p'
```
