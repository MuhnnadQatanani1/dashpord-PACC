import { OBSERVATORY_DATA } from "@/data/generated/observatory-data";
import { formatCount } from "@/lib/publication-format";
import { TERMS } from "@/i18n/terms";

export const YEARS = [2022, 2023, 2024, 2025] as const;
export type YearFilter = Set<number>;

export interface SummaryKpi {
  id: string;
  value: number | string;
  label: string;
  labelEn: string;
  suffix?: string;
}

export function getDashboardSummary(selected: YearFilter): SummaryKpi[] {
  const inYears = <T extends { year: string }>(rows: readonly T[]) =>
    rows.filter((r) => selected.size === 0 || selected.has(Number(r.year)));

  const sumComplaints = inYears(OBSERVATORY_DATA.complaintsBySource).reduce((s, r) => s + r.total, 0);
  const sumElectronic = inYears(OBSERVATORY_DATA.complaintsByMethod).reduce((s, r) => s + r.electronic, 0);
  const sumCompleted = inYears(OBSERVATORY_DATA.completedComplaints).reduce((s, r) => s + r.total, 0);
  const sumInvestigations = inYears(OBSERVATORY_DATA.investigationByCrime).reduce((s, r) => s + r.total, 0);
  const sumProsecution = inYears(OBSERVATORY_DATA.prosecutionReceived).reduce((s, r) => s + r.totalReceived, 0);
  const sumCourt = inYears(OBSERVATORY_DATA.prosecutionAndCourt).reduce((s, r) => s + r.casesReferredToCourt, 0);
  const sumVerdicts = inYears(OBSERVATORY_DATA.courtVerdicts).reduce((s, r) => s + r.total, 0);
  const sumConvicted = inYears(OBSERVATORY_DATA.courtVerdicts).reduce((s, r) => s + r.convictedPersons, 0);

  return [
    {
      id: "complaints",
      value: formatCount(sumComplaints, "en"),
      label: `إجمالي ${TERMS.concepts.complaintsAndReports.ar}`,
      labelEn: `Total ${TERMS.concepts.complaintsAndReports.en}`,
    },
    {
      id: "electronic",
      value: formatCount(sumElectronic, "en"),
      label: `${TERMS.concepts.complaintsAndReports.ar} إلكترونياً`,
      labelEn: `Electronic ${TERMS.concepts.complaintsAndReports.en}`,
    },
    {
      id: "completed",
      value: formatCount(sumCompleted, "en"),
      label: TERMS.dashboardCards.completedComplaints.ar,
      labelEn: TERMS.dashboardCards.completedComplaints.en,
    },
    {
      id: "investigations",
      value: formatCount(sumInvestigations, "en"),
      label: TERMS.dashboardCards.investigationByCrime.ar,
      labelEn: TERMS.dashboardCards.investigationByCrime.en,
    },
    {
      id: "prosecution",
      value: formatCount(sumProsecution, "en"),
      label: TERMS.dashboardCards.filesReferredToProsecution.ar,
      labelEn: TERMS.dashboardCards.filesReferredToProsecution.en,
    },
    {
      id: "court",
      value: formatCount(sumCourt, "en"),
      label: TERMS.dashboardCards.casesReferredToCourt.ar,
      labelEn: TERMS.dashboardCards.casesReferredToCourt.en,
    },
    {
      id: "verdicts",
      value: formatCount(sumVerdicts, "en"),
      label: TERMS.dashboardCards.casesAdjudicated.ar,
      labelEn: TERMS.dashboardCards.casesAdjudicated.en,
    },
    {
      id: "convicted",
      value: formatCount(sumConvicted, "en"),
      label: TERMS.dashboardCards.convictedInCourt.ar,
      labelEn: TERMS.dashboardCards.convictedInCourt.en,
    },
  ];
}
