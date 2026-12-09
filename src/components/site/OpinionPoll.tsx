import { useId, useState, type FormEvent } from "react";
import { Star } from "lucide-react";
import { useLocale } from "@/i18n";
import { submitOpinionPoll } from "@/lib/opinion-poll.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function OpinionPoll() {
  const { t, dir, locale } = useLocale();
  const feedbackId = useId();
  const [rating, setRating] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (rating == null || isSubmitting) return;

    setIsSubmitting(true);
    setError("");

    try {
      await submitOpinionPoll({
        data: {
          rating,
          feedback,
          locale,
          page_path:
            typeof window === "undefined"
              ? undefined
              : `${window.location.pathname}${window.location.search}`,
          user_agent: typeof window === "undefined" ? undefined : window.navigator.userAgent,
        },
      });
      setSubmitted(true);
    } catch (err) {
      console.error("[opinion-poll] submit failed", err);
      setError(t("poll.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section dir={dir} className="exec-box text-start text-primary shadow-sm">
      {submitted ? (
        <div className={`flex items-center gap-3 ${locale === "ar" ? "text-right" : "text-left"}`}>
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
            <Star className="h-5 w-5 fill-current" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold leading-6 text-primary">{t("poll.thanksTitle")}</h2>
            <p className="text-sm leading-6 text-foreground/75">{t("poll.thanksDesc")}</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-soft">
              <Star className="h-5 w-5 fill-current" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold leading-7 text-primary">{t("poll.footerTitle")}</h2>
              <p className="text-sm leading-6 text-foreground/75">
                {t("poll.footerDesc")} -{" "}
                <strong className="font-bold text-primary">{t("poll.footerTime")}</strong>
              </p>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-base font-semibold text-foreground">
              {t("poll.ratingLabel")}
            </legend>
            <div dir="ltr" className="grid w-full max-w-xs grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = rating === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRating(value)}
                    className={`focus-ring flex h-12 items-center justify-center rounded-lg border text-xl font-bold tabular-nums transition-colors sm:h-14 sm:text-2xl ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-primary/15 bg-card text-foreground hover:border-primary/40 hover:bg-primary/5"
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor={feedbackId}
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              {t("poll.feedbackLabel")}
            </label>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:gap-3">
              <Input
                id={feedbackId}
                value={feedback}
                onChange={(event) => setFeedback(event.target.value)}
                className="h-12 min-w-0 border-primary/15 bg-white"
              />
              <Button
                type="submit"
                className="h-12 px-3 sm:px-5"
                disabled={rating == null || isSubmitting}
              >
                {isSubmitting ? t("poll.submitting") : t("poll.submit")}
              </Button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
