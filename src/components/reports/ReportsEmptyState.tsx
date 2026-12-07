import { Inbox } from "lucide-react";
import { useLocale } from "@/i18n";

export function ReportsEmptyState() {
  const { t } = useLocale();
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">
        <Inbox aria-hidden="true" className="h-8 w-8 text-accent" />
      </div>
      <p className="mt-4 text-lg font-bold text-primary">{t("reports.emptyTitle")}</p>
    </div>
  );
}
