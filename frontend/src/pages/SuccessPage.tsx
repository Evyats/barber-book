import { Link } from "react-router-dom";
import type { AppointmentDetails } from "@/types/appointments";
import type { TranslationMap } from "@/features/i18n/translations";
import { AppointmentDetailsCard } from "@/features/appointments/components/AppointmentDetailsCard";

type Props = {
  details: AppointmentDetails | null;
  locale: string;
  t: TranslationMap;
};

export function SuccessPage({ details, locale, t }: Props) {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-12">
      <section className="card p-8 text-center">
        <h2 className="font-display text-3xl text-ink dark:text-sand">{t.bookedSuccessfully}</h2>
        <p className="mt-3 text-sm text-charcoal dark:text-sand/70">{t.appointmentScheduledCopy}</p>
        <AppointmentDetailsCard details={details} locale={locale} t={t} />
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link className="button-primary" to="/">
            {t.backToHomepage}
          </Link>
          <Link className="button-ghost" to="/">
            {t.bookAnother}
          </Link>
        </div>
      </section>
    </main>
  );
}
