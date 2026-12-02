# Data Conflicts & PACC Decisions Required

1. **Dashboard Card 6 (`tab2.6` vs `tab2.2.1` - Files Referred to the Anti-Corruption Prosecution)**
   - `tab2.6` ("Cases received" total column, all sources) reports: **2022: 91, 2023: 55, 2024: 44, 2025: 73**.
   - `tab2.6` ("Anti-Corruption Commission" source column) reports: **2022: 58, 2023: 35, 2024: 31, 2025: 41**.
   - `tab2.2.1` ("Referral to the Attorney General", files row) reports: **2022: 61, 2023: 33, 2024: 38, 2025: 38**.
   - **Action**: Dashboard Card 6 currently displays the total received by the Anti-Corruption Prosecution (`tab2.6` total: 91, 55, 44, 73), while Main Indicator 6 displays `tab2.2.1` (61, 33, 38, 38). PACC should confirm whether Card 6 should show total received or only Commission-referred files.

2. **Main Indicators with No Matching Source Sheet (Marked "Under Development")**
   - **Indicator 16**: No matching sheet in `finaldata_formatted_unified_v5.xlsx`.
   - **Indicator 17**: No matching sheet in `finaldata_formatted_unified_v5.xlsx`.
   - **Indicator 25**: No matching sheet in `finaldata_formatted_unified_v5.xlsx`.

3. **Main Indicators with Source Data Held Unpublished by Policy (Marked "Under Development")**
   - **Indicator 26** (`tab2.24`) and **Indicator 28** (`tab2.26` / `tab2.26` SDG 16.5.1): Source data exists in the workbook, but these indicators are kept unpublished via `src/data/publication-policy.ts` pending PACC confirmation.
