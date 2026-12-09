import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { FileText, Download, ArrowLeft, ArrowRight, Calendar } from "lucide-react";
import { getReports, type ReportItem } from "@/lib/reports.functions";
import { useLocale } from "@/i18n";
import { TERMS } from "@/i18n/terms";

function getCategoryLabel(category: string, locale: "ar" | "en"): string {
  const map: Record<string, { ar: string; en: string }> = {
    annual: TERMS.reportTabs.annual,
    specialized: TERMS.reportTabs.specialized,
    surveys: TERMS.reportTabs.surveys,
    international: TERMS.reportTabs.international,
  };
  return map[category]?.[locale] ?? category;
}

export function LatestReportsSection() {
  const { locale, dir } = useLocale();
  const isAr = locale === "ar";
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  const { data: reports, isLoading } = useQuery({
    queryKey: ["home-latest-reports"],
    queryFn: async () => {
      const list = await getReports({ data: undefined });
      return [...list]
        .sort((a, b) => (b.publish_date || "").localeCompare(a.publish_date || ""))
        .slice(0, 3);
    },
  });

  if (!isLoading && (!reports || reports.length === 0)) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8" dir={dir}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="section-title text-3xl md:text-4xl">
          {TERMS.pages.latestReports[locale]}
        </h2>
        <Link
          to="/reports"
          className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold transition-colors"
        >
          <span>{isAr ? "عرض جميع التقارير" : "View all reports"}</span>
          <ArrowIcon className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-72 animate-pulse rounded-xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {reports!.map((report: ReportItem) => {
            const title = isAr ? report.title_ar : report.title_en || report.title_ar;
            const pdfHref = report.file_url || `/api/reports/${report.id}/file`;
            return (
              <article
                key={report.id}
                className="flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex h-36 items-center justify-center bg-gradient-to-br from-navy/10 via-navy/5 to-gold/10">
                  <FileText className="h-12 w-12 text-navy/40" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-navy/10 px-2.5 py-0.5 text-xs font-medium text-navy">
                      {getCategoryLabel(report.category, locale)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {report.publish_date}
                    </span>
                  </div>
                  <h3 className="mb-4 line-clamp-2 flex-1 text-base font-bold text-foreground">
                    <Link
                      to="/reports/$reportId"
                      params={{ reportId: report.id }}
                      className="hover:text-navy transition-colors"
                    >
                      {title}
                    </Link>
                  </h3>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
                    <Link
                      to="/reports/$reportId"
                      params={{ reportId: report.id }}
                      className="text-xs font-semibold text-navy hover:underline"
                    >
                      {isAr ? "التفاصيل" : "Details"}
                    </Link>
                    <a
                      href={pdfHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-md bg-navy px-3 py-1.5 text-xs font-medium text-white hover:bg-navy/90 transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{isAr ? "تحميل PDF" : "Download PDF"}</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
