# Data Mapping: Excel Source -> Generated Module

Source file: `docs/source-data/finaldata_formatted_unified_v5.xlsx`
Generated module: `src/data/generated/observatory-data.ts` (via `scripts/import-finaldata.mjs`)
Years covered: `2022`, `2023`, `2024`, `2025` (`2026` left empty for admin data entry).

## Dashboard Cards (9 Cards)

| Card ID | Sheet | Table Title | Columns Used | Aggregation / Policy Applied |
|---|---|---|---|---|
| `legislation` | `tab1.1` | عدد التشريعات التي تم إقرارها أو تعديلها ذات الصلة بالنزاهة والشفافية والوقاية من الفساد | Decree-Law, Presidential decree, Regulation, Instructions, Total | None (types allowed) |
| `complaints_by_source` | `tab2.1.1` | عدد الشكاوى والبلاغات الواردة لهيئة مكافحة الفساد حسب مصدر التقديم | Individuals (Male + Female + Jointly), Institutions, Anonymous/Unknown, Total | Gender split of individuals collapsed into `individuals` |
| `complaints_by_method` | `tab2.1.4` | توزيع الشكاوى والبلاغات الواردة حسب طريقة الاستلام | In-person, Official bodies, Monitoring, Electronic, Total | Small-number rule (`1-4` -> "أقل من 5" / "Less than 5") on Monitoring |
| `completed_complaints` | `tab2.3` | جدول رقم (12): عدد الشكاوى والبلاغات المنجزة الإجمالي (قبل وبعد التحقيق) | Dismissal, Lack of jurisdiction, Referral to Attorney General, Total | Only Table 12 used; carried-over footnote shown |
| `investigation_by_crime` | `tab2.2.2` | عدد الملفات التحقيقية المنجزة لدى الهيئة حسب التكييف القانوني | All 14 legal characterization rows + Total | Collapsed into 5 general crime categories; carried-over footnote shown |
| `files_referred_to_prosecution` | `tab2.6` | ملفات التحقيق الجزائي الواردة لنيابة جرائم الفساد حسب مصدر وورودها وجنس المشتبه بهم | Total column of Cases received (91, 55, 44, 73) | Source breakdown & suspects/gender columns dropped; carried-over footnote shown |
| `cases_referred_to_court` | `tab2.8.1+tab2.9` | ملفات التحقيق الجزائي المنجزة لدى نيابة جرائم الفساد... والمتهمين المحالين لمحكمة جرائم الفساد | Referral to the Anti-Corruption Court (31, 39, 35, 34) | Other procedures & gender columns dropped; carried-over footnote shown |
| `cases_adjudicated` | `tab2.11+tab2.10` | القضايا المفصولة بحكم في محكمة جرائم الفساد حسب نتيجة الحكم وعدد المدانين | Conviction (7, 6, 8, 12), Total (17, 11, 12, 29) | Grouped into Convictions vs Other Outcomes; carried-over footnote shown |
| `convicted_in_court` | `tab2.11+tab2.10` | القضايا المفصولة بحكم في محكمة جرائم الفساد حسب نتيجة الحكم وعدد المدانين | Number of convicted persons (10, 10, 12, 13) | Carried-over footnote shown |

## Main Indicators (Visible)

- **1**: `tab1.1` (total)
- **3**: `tab2.1.1` (total)
- **4**: `tab2.2.2` (total)
- **5**: `tab2.3` (Table 12 total)
- **6**: `tab2.2.1` (files row, Referral to Attorney General: 61, 33, 38, 38)
- **8**: `tab2.6` (total received: 91, 55, 44, 73)
- **9**: `tab2.8.1+tab2.9` (cases completed total: 47, 64, 57, 51)
- **11**: `tab2.8.1+tab2.9` (defendants referred to court total, no gender: 60, 101, 65, 84)
- **12**: `tab2.11+tab2.10` (total adjudicated: 17, 11, 12, 29)
- **13**: `tab2.11+tab2.10` (convicted persons: 10, 10, 12, 13)
- **14**: `tab2.12` (criminal funds per currency ILS, JOD, USD, no conversion)
- **20**: `tab2.18.1` (protection requests total, no gender: 32, 15, 26, 28)
- **23**: `tab2.21.1` (yearly total of obligees, no sector/category: 4740, 3942, 3852, 3406)
- **24**: `tab2.22` (declarations distributed: 3933, 3327, 4504, 2177; targeted entities: 140, 130, 33, 31)
