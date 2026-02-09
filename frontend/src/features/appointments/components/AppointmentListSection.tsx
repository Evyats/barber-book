import type { Appointment } from "@/types/appointments";
import type { TranslationMap } from "@/features/i18n/translations";
import { formatDateTime } from "@/utils/datetime";

type Props = {
  show: boolean;
  appointments: Appointment[];
  loading: boolean;
  locale: string;
  t: TranslationMap;
  onCancelClick: (appointment: Appointment) => void;
};

export function AppointmentListSection({
  show,
  appointments,
  loading,
  locale,
  t,
  onCancelClick
}: Props) {
  if (!show) {
    return null;
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-6 pb-12">
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-ink dark:text-sand">{t.yourAppointments}</h3>
          {loading ? <span className="text-xs text-charcoal dark:text-sand/60">{t.loading}</span> : null}
        </div>
        <div className="mt-6 grid gap-3">
          {appointments.length === 0 ? (
            <p className="text-sm text-charcoal dark:text-sand/70">{t.noAppointments}</p>
          ) : (
            appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-clay/60 bg-white px-4 py-3 text-sm dark:border-charcoal/70 dark:bg-charcoal/70"
              >
                <div>
                  <p className="font-semibold text-ink dark:text-sand">{appointment.service}</p>
                  <p className="text-xs text-charcoal dark:text-sand/70">
                    {formatDateTime(appointment.starts_at, locale)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-charcoal dark:text-sand/60">
                    {appointment.notes || t.noNotes}
                  </span>
                  <button className="button-ghost" type="button" onClick={() => onCancelClick(appointment)}>
                    {t.cancel}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
