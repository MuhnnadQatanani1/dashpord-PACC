# المرصد الوطني لمؤشرات النزاهة ومكافحة الفساد
# National Observatory for Integrity and Anti-Corruption Indicators

A national public portal for monitoring and analyzing integrity and anti-corruption indicators in Palestine, built with React 19, TypeScript, TanStack Start/Router/Query, Vite, Nitro, Tailwind CSS 4, Recharts, and an MSSQL backend, deployed on Vercel.

## Key Features & Architecture

- **Bilingual (Arabic RTL default / English LTR)**: Translations live in `src/i18n/ar.ts` and `src/i18n/en.ts`, backed by a single source of truth for official terminology in `src/i18n/terms.ts`.
- **Interactive Dashboard (`/dashboard`)**: 9 aggregated national indicator cards covering 2022–2025, with year filters, Count/Share toggles, toggleable data tables, and source footnotes.
- **Main Indicators (`/main-indicators`)**: 21 visible indicators (14 published with data, 7 marked "Under Development"), controlled centrally by `src/data/publication-policy.ts`.
- **Key Figures (`/indicators`)**: High-level national figures and ratios obeying the publication policy.
- **Reports & Publications (`/reports`)**: Annual Reports, Specialized Reports, Opinion Surveys, and International Spotlights, with structured report details and PDF downloads.
- **Unlinked SVG Map (`/map`)**: Retained as an unlinked route with `noindex` meta (not linked from navigation, search, or sitemap).

## Publication Policy

- Only aggregated national yearly totals and shares are published.
- Restricted breakdowns (governorate, sector, entity, job grade, gender, processing durations, detainees, fugitives, imprisonment details, staffing ratios) are excluded.
- **Small-number rule**: Counts from 1 to 4 are rendered as «أقل من 5» / "Less than 5" via `formatCount` and `formatShare` in `src/lib/publication-format.ts`.

## Data Pipeline & Verification

- **Source workbook**: `docs/source-data/finaldata_formatted_unified_v5.xlsx` (excluded from version control and Vercel builds via `.gitignore` and `.vercelignore`).
- **Import**: `node scripts/import-finaldata.mjs` reads only allowed sheets by name and emits `src/data/generated/observatory-data.ts`.
- **Verification**: `node scripts/verify-data.mjs` (runs automatically in `npm run build`) verifies that all sub-totals match stated totals and no restricted fields exist in generated data.
- **Terminology check**: `npm run check:terms` (`scripts/check-terms.mjs`) enforces official terminology across `src/`, `public/`, and `README.md`.
