import { dashboardData, type SubTable } from "@/data/dashboardData";
import { YEARS } from "@/components/site/EnforcementCharts";

export type YearFilter = Set<number>;

export const nf = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("en-US"));

/** Summary cards on the dashboard page, updated by the year filter. */
export interface SummaryKpi {
  id: string;
  value: number | string;
  label: string;
  labelEn: string;
  suffix?: string;
}

export function getDashboardSummary(selected: YearFilter): SummaryKpi[] {
  const yearArray = YEARS.filter((y) => selected.has(y) || selected.size === 0);

  const sumYearCol = (table: SubTable, year: number, colIdx: number): number => {
    const row = table.data.find((r) => Number(r[0]) === year);
    if (!row) return 0;
    return typeof row[colIdx] === "number" ? (row[colIdx] as number) : 0;
  };

  const sumComplaints = yearArray.reduce(
    (s, y) => s + sumYearCol(dashboardData.complaintsBySource, y, 6),
    0,
  );
  const sumCompleted = yearArray.reduce(
    (s, y) => s + sumYearCol(dashboardData.completedComplaints.totalAtCommission, y, 4),
    0,
  );
  const sumLegis = yearArray.reduce((s, y) => s + sumYearCol(dashboardData.legislations, y, 5), 0);
  const sumReferred = yearArray.reduce(
    (s, y) => s + sumYearCol(dashboardData.filesReferredToProsecutionBySource, y, 5),
    0,
  );
  const sumConvicted = yearArray.reduce(
    (s, y) => s + sumYearCol(dashboardData.courtVerdictResults, y, 6),
    0,
  );
  const sumProcedures = yearArray.reduce(
    (s, y) => s + sumYearCol(dashboardData.prosecutionFilesCompletedByProcedure, y, 5),
    0,
  );
  const sumDefendants = yearArray.reduce(
    (s, y) => s + sumYearCol(dashboardData.defendantsReferredToCourtByGender, y, 3),
    0,
  );
  const sumVerdicts = yearArray.reduce(
    (s, y) => s + sumYearCol(dashboardData.courtVerdictResults, y, 5),
    0,
  );

  return [
    {
      id: "complaints",
      value: nf(sumComplaints),
      label: "إجمالي الشكاوى والبلاغات الواردة",
      labelEn: "Total complaints and reports received",
    },
    {
      id: "completed",
      value: nf(sumCompleted),
      label: "إجمالي الشكاوى والبلاغات المنجزة لدى هيئة مكافحة الفساد",
      labelEn: "Total complaints and reports completed at the Anti-Corruption Commission",
    },
    {
      id: "legislations",
      value: nf(sumLegis),
      label: "التشريعات المُقرّة أو المُعدّلة لتعزيز النزاهة والشفافية والوقاية من الفساد",
      labelEn: "Legislation enacted or amended on integrity, transparency, and prevention",
    },
    {
      id: "referred",
      value: nf(sumReferred),
      label: "ملفات التحقيق الجزائي الواردة إلى نيابة مكافحة الفساد",
      labelEn: "Investigation files received by the Anti-Corruption Prosecution",
    },
    {
      id: "convicted",
      value: nf(sumConvicted),
      label: "إجمالي المدانين في محكمة مكافحة الفساد",
      labelEn: "Total convicted persons in the Anti-Corruption Court",
    },
    {
      id: "procedures",
      value: nf(sumProcedures),
      label: "ملفات التحقيق الجزائي المنجزة لدى نيابة مكافحة الفساد",
      labelEn: "Investigation files completed by the Anti-Corruption Prosecution",
    },
    {
      id: "defendants",
      value: nf(sumDefendants),
      label: "المتهمون الأفراد المحالون إلى محكمة مكافحة الفساد",
      labelEn: "Defendants referred to the Anti-Corruption Court",
    },
    {
      id: "verdicts",
      value: nf(sumVerdicts),
      label: "القضايا المفصولة بحكم في محكمة مكافحة الفساد",
      labelEn: "Cases adjudicated by the Anti-Corruption Court",
    },
  ];
}

interface SpotlightKpi {
  id: string;
  value: string;
  isPercent?: boolean;
  label: string;
  labelEn: string;
  hint?: string;
  hintEn?: string;
  basis?: { part: number; total: number };
}

const FORGERY = "التزوير/إعطاء مصدقات كاذبة/استعمال سند مزور";

export function getSpotlight(selected: YearFilter): SpotlightKpi[] {
  const years = YEARS.filter((year) => selected.size === 0 || selected.has(year));
  const counts = (row: SubTable["data"][number] | undefined, column: number) => {
    const value = row?.[column];
    return typeof value === "number" ? value : 0;
  };
  const yearTotal = (table: SubTable, column: number) =>
    years.reduce(
      (sum, year) =>
        sum +
        counts(
          table.data.find((row) => row[0] === year),
          column,
        ),
      0,
    );
  const categoryTotal = (table: SubTable, category: string) => {
    const row = table.data.find(([label]) => label === category);
    return years.reduce((sum, year) => sum + counts(row, table.columns.indexOf(String(year))), 0);
  };
  const classificationTotal = (table: SubTable) =>
    years.reduce(
      (sum, year) => sum + counts(table.total_row, table.columns.indexOf(String(year))),
      0,
    );

  const ratio = (part: number, total: number) => ({
    value: total ? ((part / total) * 100).toFixed(1) : "—",
    isPercent: true,
    basis: { part, total },
  });

  const data = dashboardData;
  const complaints = yearTotal(data.complaintsBySource, 6);
  const referredOffenses = data.investigationFilesReferredToProsecutionBySectorAndCrime.byCrime;
  const defendants = yearTotal(data.defendantsReferredToCourtByGender, 3);

  return [
    {
      id: "female-participation",
      ...ratio(yearTotal(data.complaintsBySource, 2), complaints),
      label: "نسبة الشكاوى والبلاغات التي قدّمتها إناث إلى هيئة مكافحة الفساد",
      labelEn:
        "Share of complaints and reports submitted by women to the Anti-Corruption Commission",
    },
    {
      id: "top-crime",
      ...ratio(
        categoryTotal(data.complaintsByCrimeQualification, "إساءة استعمال السلطة"),
        complaints,
      ),
      label: "نسبة الشكاوى والبلاغات المصنّفة أولياً ضمن إساءة استعمال السلطة",
      labelEn: "Share of complaints and reports initially classified as abuse of power",
      hint: "«إساءة استعمال السلطة» تصنيف عام يشمل صوراً متعددة من جرائم الفساد.",
      hintEn: "Abuse of power is a broad classification covering multiple forms of corruption.",
    },
    {
      id: "personal-attendance",
      ...ratio(
        categoryTotal(data.complaintsByReceiptMethod, "الحضور الشخصي وتسليم باليد"),
        complaints,
      ),
      label: "نسبة الشكاوى والبلاغات المقدّمة بالحضور الشخصي والتسليم باليد",
      labelEn: "Share of complaints and reports submitted in person or delivered by hand",
    },
    {
      id: "electronic",
      ...ratio(
        categoryTotal(data.complaintsByReceiptMethod, "الوسائل والتطبيقات الإلكترونية"),
        complaints,
      ),
      label: "نسبة الشكاوى والبلاغات المقدّمة عبر الوسائل والتطبيقات الإلكترونية",
      labelEn: "Share of complaints and reports submitted through electronic channels",
    },
    {
      id: "forgery-files",
      ...ratio(categoryTotal(referredOffenses, FORGERY), classificationTotal(referredOffenses)),
      label: "نسبة تكييفات التزوير في الملفات المحالة من الهيئة إلى نيابة جرائم الفساد",
      labelEn:
        "Share of forgery classifications in files referred by the Commission to the Anti-Corruption Prosecution",
      hint: "قد يضمّ الملف التحقيقي الواحد أكثر من تكييف قانوني.",
      hintEn: "One investigation file may contain several legal classifications.",
    },
    {
      id: "suspects",
      value: nf(yearTotal(data.suspectsReferredToProsecution, 3)),
      label: "عدد المشتبه بهم المحالين من هيئة مكافحة الفساد إلى نيابة جرائم الفساد",
      labelEn:
        "Suspects referred by the Anti-Corruption Commission to the Anti-Corruption Prosecution",
    },
    {
      id: "pacc-source",
      ...ratio(
        yearTotal(data.filesReferredToProsecutionBySource, 1),
        yearTotal(data.filesReferredToProsecutionBySource, 5),
      ),
      label: "نسبة ملفات التحقيق الجزائي الواردة من الهيئة إلى نيابة جرائم الفساد",
      labelEn:
        "Share of criminal investigation files received by the Prosecution from the Commission",
    },
    {
      id: "to-court",
      value: nf(defendants),
      label: "عدد المتهمين من الأشخاص الطبيعيين المحالين إلى محكمة جرائم الفساد",
      labelEn: "Individual defendants referred to the Anti-Corruption Court",
    },
    {
      id: "court-top-crime",
      ...ratio(
        categoryTotal(data.prosecutionFilesByIndictment, FORGERY),
        classificationTotal(data.prosecutionFilesByIndictment),
      ),
      label: "نسبة تكييفات التزوير الواردة في قرارات الاتهام",
      labelEn: "Share of forgery classifications recorded in indictments",
    },
    {
      id: "male-share",
      ...ratio(yearTotal(data.defendantsReferredToCourtByGender, 1), defendants),
      label: "نسبة الذكور بين المتهمين من الأشخاص الطبيعيين المحالين إلى محكمة جرائم الفساد",
      labelEn: "Share of men among individual defendants referred to the Anti-Corruption Court",
    },
    {
      id: "conviction-rate",
      ...ratio(yearTotal(data.courtVerdictResults, 1), yearTotal(data.courtVerdictResults, 5)),
      label: "نسبة أحكام الإدانة من القضايا المفصولة بحكم في محكمة جرائم الفساد",
      labelEn: "Share of convictions among cases decided by judgment in the Anti-Corruption Court",
    },
  ];
}
