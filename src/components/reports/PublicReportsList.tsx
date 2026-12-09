import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getReports, type ReportCategory, type ReportItem } from "@/lib/reports.functions";
import { useLocale } from "@/i18n";
import { ReportCard } from "@/components/reports/ReportCard";
import { ReportsEmptyState } from "@/components/reports/ReportsEmptyState";

export function PublicReportsList({ category }: { category?: ReportCategory }) {
  const { t } = useLocale();
  const fetchReports = useServerFn(getReports);
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["public-reports", category ?? "all"],
    queryFn: () => fetchReports({ data: undefined }),
  });

  const list = reports
    .filter((r: ReportItem) => (category ? r.category === category : true))
    .sort((a, b) => (b.publish_date || "").localeCompare(a.publish_date || ""));

  if (isLoading) {
    return <p className="py-10 text-center text-muted-foreground">{t("common.loading")}</p>;
  }

  if (list.length === 0) return <ReportsEmptyState />;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {list.map((report) => (
        <ReportCard key={report.id} report={report} />
      ))}
    </div>
  );
}
