China has 225 million fewer farm workers than in 1991, while India has 67 million more. Half the world's workers are now in services, up from about a third. Employment by sector and sex for 182 countries and the world, 1991 to 2026, from the International Labour Organization's modelled estimates.

## Coverage and sources

How many people work in agriculture, industry and services across 182 countries and territories, 1991 to 2026, from the International Labour Organization's modelled estimates (ILOEST, November 2026 edition) on ILOSTAT. Employment is given in thousands and as a share of total employment, by broad sector and sex, and by 14 groups of ISIC Rev.4 sections (manufacturing, construction, trade, education, health and so on) for both sexes together. It covers 182 countries and territories, the world, ILO regions and subregions, income groups and other groupings such as the EU and G20. In 2025 the world had 3.61 billion employed people: 50.9% in services, 25.8% in agriculture and 23.3% in industry.

**Modelled estimates, one edition at a time.** ILO uses statistical models to fill gaps in national survey data and improve comparability; some recent country-years remain absent, as listed below. ILO's own caveat: "Imputed observations are not based on national data, are subject to high uncertainty and should not be used for country comparisons or rankings." ILO revises the whole series in each edition, so do not mix these values with other editions or with national statistics.

## What stands out

The share of the world's workers employed in agriculture fell from 42.7% in 1991 to 25.8% in 2025, but the number of agricultural workers fell only from 960 million to 929 million (3%). The fall in share came from growth elsewhere: total employment rose from 2.25 billion to 3.61 billion, and services went from 35.3% to 50.9% of it. In the ILO modelled estimates, services employed more people worldwide than agriculture in every year from 1998 through 2026. All figures are ILO modelled estimates (Nov. 2026 edition) for the world aggregate, both sexes; 2025 is the latest year before our publisher-derived provisional flag applies.

## Data

`data/employment-by-sector.csv`: one row per area, year, sex and broad sector (116,088 rows).

- `area_code`: ISO 3166-1 alpha-3 for countries and territories; ILO codes X01 to XA1 for aggregates (X01 = World).
- `area`: ILOSTAT's name, e.g. "Africa: Low income".
- `area_type`: `country`, `world`, `world_income_group`, `region` (ILO region or subregion), `region_income_group` (a region split by income group) or `other_grouping` (EU 27 and 28, G7, G20, BRICS, ASEAN, APEC, MENA, Arab League, CARICOM, "World excluding ..."). Aggregates overlap: filter to `country` before counting or ranking countries.
- `year`: 1991-2026.
- `sex`: `total`, `female` or `male`.
- `sector`: `total`, `agriculture` (ISIC section A), `industry` (B-F: mining, manufacturing, utilities, construction) or `services` (G-U).
- `employment_thousands`: employed persons, thousands, as ILO publishes them.
- `share_of_total_pct`: percentage of total employment for the same area, year and sex, computed from ILO's thousands (3 decimals).
- `obs_status`: ILO's observation status. `A` is ILO's code for "Adjusted"; empty means ILO gives no flag. Aggregates carry no flag.
- `provisional`: Publisher-derived flag: true for 2026 because it follows the last year containing any ILO `A` (Adjusted) observation in the archived source (2025). This is our inference, not an ILO provisional designation. A blank observation status does not establish whether a value is observed, imputed or forecast; false does not mean actual. All years belong to the ILO modelled estimates series.

`data/employment-by-activity.csv`: one row per area, year and ISIC section group, both sexes (135,436 rows). Same area, year, value, share, status and provisional columns, plus:

- `activity_code` and `activity`: 14 ISIC Rev.4 groups (ILO publishes the 21 sections A to U since the Nov. 2026 edition; this table adds D+E, H+J, L+M+N and R+S+T+U back into the groups earlier editions used, so the groups stay comparable over time, and gives a group status `A` only when every section in it is `A`): A (agriculture, forestry and fishing), B (mining and quarrying), C (manufacturing), DE (utilities), F (construction), G (wholesale and retail trade), HJ (transport, storage and communication), I (accommodation and food), K (finance and insurance), LMN (real estate, business and administrative activities), O (public administration and defence), P (education), Q (health and social work), RSTU (other services).
- `sector`: the broad sector the group belongs to.

Within rounding tolerance, the activity groups sum to the broad sectors and the sectors sum to total employment. On every build, scripts/build.mjs checks these relationships and checks female plus male against both sexes for total employment. The sex split by ISIC group is in ILO's source file (archived in the repository's `archive/`), not in this CSV.

## Caveats

- These are modelled estimates, not national statistics. Where a country has no usable national data for a year, ILO imputes the value with statistical models (see the ILOEST database description); how much of each series is imputed varies by country and year. ILO advises against using imputed values for country comparisons or rankings. Regional, income-group and world aggregates are ILO's own; do not recompute them from the country rows.
- Employment follows the 13th ICLS definition: all persons of working age who, during a short reference period, were in paid employment or self-employment, including those temporarily away from work. Sectors follow ISIC; ILO notes that national classifications "may not be strictly compatible with ISIC".
- ILO publishes no estimates for some conflict-affected country-years: Afghanistan 2022-2026, Lebanon 2024-2026, the occupied Palestinian territory 2024-2026, Sudan 2023-2026, South Sudan 2015-2026, Syria 2013-2026 and Ukraine 2022-2026. They have no rows. The Nov. 2026 edition also no longer covers Eritrea, Western Sahara, the US Virgin Islands, North Korea, Equatorial Guinea, the Central African Republic or the Channel Islands, which the Nov. 2025 edition did.
- We label 2026 provisional by inference from the absence of ILO's A (Adjusted) flag.
- Each ILO edition revises past years. Values here are the Nov. 2026 edition.

## Source and licence

International Labour Organization, ILO Modelled Estimates (ILOEST), "Employment by sex and economic activity -- ILO modelled estimates, Nov. 2026 (thousands)", indicator EMP_2EMP_SEX_ECO_NB_A, ILOSTAT, from the bulk download https://rplumber.ilo.org/data/indicator?id=EMP_2EMP_SEX_ECO_NB_A&format=.csv.gz (ILOSTAT last update 4 December 2026; retrieved 2026-12-06). Definitions from the SDMX dataflow https://sdmx.ilo.org/rest/dataflow/ILO/DF_EMP_2EMP_SEX_ECO_NB and the ILOEST description, https://ilostat.ilo.org/databases/iloest/description/.

Licence: Creative Commons Attribution 4.0 International (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/. ILO Rights and permissions (https://www.ilo.org/rights-and-permissions): "As of 3 May 2023, databases and datasets together with the accompanying referential metadata are covered by the Creative Commons CC BY 4.0 licence." Credit: International Labour Organization, ILO Modelled Estimates (ILOEST), ILOSTAT. Changes: reshaped to two tidy tables, labels added, shares of total employment computed, aggregates typed, final year flagged provisional. This is not an official ILO product and ILO has not endorsed it.

This is a living dataset, updated annually: it is refreshed to each new ILO modelled estimates edition and to revisions within an edition. A monthly job (`.github/workflows/update.yml`) downloads the indicator from ILOSTAT's bulk service and rebuilds both CSVs, committing only when the data change; a new edition also opens an issue to update this README and the metadata. Earlier editions remain in the git history. `scripts/fetch.mjs` downloads the source files into `archive/` (listed with their hashes in `archive/sources.json`) and `scripts/build.mjs` rebuilds the CSVs from them.
