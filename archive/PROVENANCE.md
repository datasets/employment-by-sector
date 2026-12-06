# Provenance

All files were fetched on 2026-11-29 by `scripts/fetch.mjs` with the User-Agent `datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. Every request below answered HTTP 200. `archive/sources.json` lists the files of the latest fetch with sizes and SHA-256 hashes; each refresh may replace them. The table is the first release (ILOEST Nov. 2025 edition, ILOSTAT last update 04/03/2026 07:40:00).

| File | URL | sha256 |
|---|---|---|
| `EMP_2EMP_SEX_ECO_NB_A.csv.gz` | https://rplumber.ilo.org/data/indicator?id=EMP_2EMP_SEX_ECO_NB_A&format=.csv.gz | `5f48aa7491314ddcf253f57450af0dd0f55c6c994d3afd742a604b2bac48334d` |
| `toc-indicator.csv` | https://rplumber.ilo.org/metadata/toc/indicator/?lang=en&format=.csv | `b8ca63869417d271d4ce9a09eccaca9b84887e0a2aa0dc35220d24bf67564bfe` |
| `dic-ref_area.csv` | https://rplumber.ilo.org/metadata/dic/?var=ref_area&lang=en&format=.csv | `290a5c5879713826646803136bca8fdce9ae5fc4ddedc3956c8c2a9c3369dd8f` |
| `dic-classif1.csv` | https://rplumber.ilo.org/metadata/dic/?var=classif1&lang=en&format=.csv | `96c35bce59b46dfa88df360b90df9e008fcc0c8ff09e5e05beb9d396860fe91d` |
| `dic-obs_status.csv` | https://rplumber.ilo.org/metadata/dic/?var=obs_status&lang=en&format=.csv | `4f78a0a382c92e52fca71e94ef8f544fafb8bb3f877d1fcc5cb0de838eb9424a` |
| `dataflow-DF_EMP_2EMP_SEX_ECO_NB.xml` | https://sdmx.ilo.org/rest/dataflow/ILO/DF_EMP_2EMP_SEX_ECO_NB?detail=full | `14b2b807d4c4c85797c70fc7a5be93397326b15f5b5eacf2ce7ebbf551d3d9d6` |
| `ilo-rights-and-permissions.html` | https://www.ilo.org/rights-and-permissions | `7ed67d5bb1a538ea431617322a574d35da79b55288a2445021602b72550a7de5` |

Notes:

- Data come from ILOSTAT's keyless bulk download service (rplumber.ilo.org), the documented machine route listed on its bulk download page (https://rplumber.ilo.org/files/website/bulk/indicator.html). No API key is needed.
- The ILOSTAT website itself (ilostat.ilo.org, including its terms-of-use and ILOEST description pages) answered HTTP 403 to the house User-Agent on 2026-11-29, so those pages are not archived. We did not work around the block. The licence is taken from the ILO's own Rights and permissions page on www.ilo.org (archived), which governs ILO datasets; the definitions and caveats are taken from the SDMX dataflow (archived). The 403 is on the website only: the data and metadata services answer scripted requests.
- `toc-indicator.csv` keeps only the header and this indicator's row of ILOSTAT's table of contents: the edition label ("Employment by sex and economic activity -- ILO modelled estimates, Nov. 2025 (thousands)"), database ILOEST, years 1991-2025, 276 areas, 781,326 records.
- The source CSV has columns ref_area, source, indicator, sex, classif1, time, obs_value, obs_status. Classifications kept: broad sectors (ECO_SECTOR_TOTAL, AGR, IND, SER) and the 14 ISIC Rev.4 groups (ECO_ISIC4_A ... RSTU). Left in the archived file: ECO_SECTOR_NAG (non-agriculture = industry + services), the ILO "aggregate" grouping (ECO_AGGREGATE_*), ECO_ISIC4_TOTAL (equals the broad-sector total), and the female and male split of the ISIC groups.
- Status flags in the source: only `A` ("Adjusted" in ILO's code list, `dic-obs_status.csv`) and empty. No 2025 value carries `A`. On that basis, build.mjs flags years after the last `A` year as provisional; this is a publisher inference, not an ILO status designation.
- Five countries lack some years entirely (no rows in ILO's file): LBN 2024-2025, PSE 2023-2025, SDN 2023-2025, SSD 2024-2025, UKR 2022-2025.
- Build-time checks (`scripts/build.mjs`, every build): agriculture + industry + services = total; the 14 ISIC groups = total, and A = agriculture, B+C+DE+F = industry, G...RSTU = services; female + male = total; no sector above its total; no negative or missing values; no duplicates; every area code has a name and a type. Tolerance: 0.1% of the total or 0.01 thousand (ILO rounds to 0.001 thousand). The largest relative gaps found were 0.04% (ISIC groups vs total) and 0.02% (sectors vs total).

## Licence

From the ILO's Rights and permissions page, https://www.ilo.org/rights-and-permissions (archived copy above), quoted verbatim:

> Data
>
> Published as of 3 May 2023
>
> As of 3 May 2023, databases and datasets together with the accompanying referential metadata are covered by the Creative Commons CC BY 4.0 licence. This licence does not apply to microdata submitted by or obtained from constituents and partner institutions that is restricted solely to the ILO's use.

and, from the same page:

> All ILO knowledge products published on or after 3 May 2023 by the ILO or on its behalf will be available for use or reuse without needing to request permission – as long as the ILO is cited as the source of material. The policy also covers all materials published or made available by the ILO ranging from reports and publications to videos and datasets.

The Nov. 2025 ILOEST edition (ILOSTAT last update 4 March 2026) was published after 3 May 2023, and these are aggregate modelled estimates, not restricted microdata, so CC BY 4.0 applies. The page sets no restriction on automated or bulk download, redistribution or commercial reuse. We label the licence `CC-BY-4.0`. Changes made: two tidy tables from one long file, labels added, shares of total employment computed, aggregates typed, final year flagged provisional. This is not an ILO product and is not endorsed by the ILO.

Citation: International Labour Organization. ILO Modelled Estimates (ILOEST), Nov. 2025: Employment by sex and economic activity (EMP_2EMP_SEX_ECO_NB_A). ILOSTAT. Retrieved 29 November 2026.

## Definitions (SDMX dataflow DF_EMP_2EMP_SEX_ECO_NB, quoted)

> Imputed observations are not based on national data, are subject to high uncertainty and should not be used for country comparisons or rankings. This series is based on the 13th ICLS definitions. The employed comprise all persons of working age who, during a specified brief period, were in one of the following categories: a) paid employment (whether at work or with a job but not at work); or b) self-employment (whether at work or with an enterprise but not at work). Data disaggregated by economic activity are provided according to the latest version of the International Standard Industrial Classification of All Economic Activities (ISIC) available for that year. Data may have been regrouped from national classifications, which may not be strictly compatible with ISIC.

## Refresh of 2026-12-06 (ILOEST Nov. 2026 edition, ILOSTAT last update 04/12/2026 22:24:10)

The Nov. 2026 edition changed the source in three ways. It publishes all 21 ISIC Rev.4 sections (A to U) instead of the groups DE, HJ, LMN and RSTU, so `scripts/build.mjs` adds those sections back into the 14 groups (the build then failed on the missing groups until this was done). It adds 2026. It covers 270 areas, not 276: Eritrea, Western Sahara, the US Virgin Islands, North Korea, Equatorial Guinea, the Central African Republic and the Channel Islands are gone and one aggregate (X38) is new. Afghanistan, South Sudan and Syria now have no estimates after 2021, 2014 and 2012. The current hashes are in `sources.json`.
