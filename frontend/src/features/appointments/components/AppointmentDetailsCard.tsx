import type { AppointmentDetails } from "@/types/appointments";
import { formatDateTime } from "@/utils/datetime";
import type { TranslationMap } from "@/features/i18n/translations";

type Props = {
  details: AppointmentDetails | null;
  locale: string;
  t: TranslationMap;
};

export function AppointmentDetailsCard({ details, locale, t }: Props) {
  if (!details) {
    return <p className="mt-4 text-sm text-charcoal dark:text-sand/70">{t.detailsFallback}</p>;
  }

  return (
    <div className="mt-6 rounded-2xl border border-clay/60 bg-white px-5 py-4 text-left text-sm text-charcoal dark:border-charcoal/70 dark:bg-charcoal/60 dark:text-sand/70">
      <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">{t.details}</p>
      <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
        <span>{t.when}</span>
        <span className="font-semibold text-ink dark:text-sand">
          {formatDateTime(details.startsAt, locale)}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
        <span>{t.service}</span>
        <span className="font-semibold text-ink dark:text-sand">{details.service}</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span>{t.notes}</span>
        <span className="font-semibold text-ink dark:text-sand">{details.notes || t.noNotes}</span>
      </div>
    </div>
  );
}
