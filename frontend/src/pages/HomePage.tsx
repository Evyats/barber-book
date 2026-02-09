import { ThemeProvider, type Theme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { StaticDatePicker } from "@mui/x-date-pickers/StaticDatePicker";
import type { Locale } from "date-fns";
import type { AuthMode } from "@/features/auth/hooks/useAuth";
import type { TranslationMap } from "@/features/i18n/translations";
import { SERVICES } from "@/constants/appointments";
import { formatSlot } from "@/utils/datetime";

type Props = {
  isAuthenticated: boolean;
  mode: AuthMode;
  authError: string | null;
  onSetMode: (mode: AuthMode) => void;
  onSignin: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  onSignup: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  bookingError: string | null;
  onCreate: (event: React.FormEvent<HTMLFormElement>) => Promise<void>;
  appointmentDate: Date | null;
  setAppointmentDate: (value: Date | null) => void;
  appointmentTime: number | null;
  setAppointmentTime: (value: number | null) => void;
  minDate: Date;
  maxDate: Date;
  timeSlots: number[];
  isTimeDisabled: (date: Date, minutes: number) => boolean;
  muiTheme: Theme;
  dateFnsLocale: Locale;
  t: TranslationMap;
};

export function HomePage({
  isAuthenticated,
  mode,
  authError,
  onSetMode,
  onSignin,
  onSignup,
  bookingError,
  onCreate,
  appointmentDate,
  setAppointmentDate,
  appointmentTime,
  setAppointmentTime,
  minDate,
  maxDate,
  timeSlots,
  isTimeDisabled,
  muiTheme,
  dateFnsLocale,
  t
}: Props) {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-6 px-6 pb-12 lg:grid-cols-[1.1fr_1fr]">
      <section className="card p-6">
        <h2 className="font-display text-2xl text-ink dark:text-sand">{t.nextAvailableTitle}</h2>
        <p className="mt-2 text-sm text-charcoal dark:text-sand/70">{t.nextAvailableCopy}</p>
        <div className="mt-6 grid gap-3 text-sm text-charcoal dark:text-sand/70 sm:grid-cols-3">
          <div className="rounded-xl border border-clay/60 bg-white px-4 py-3 dark:border-charcoal/70 dark:bg-charcoal/70">
            <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60 dark:text-sand/60">
              {t.avgServiceTime}
            </p>
            <p className="mt-2 font-semibold text-ink dark:text-sand">35 mins</p>
          </div>
          <div className="rounded-xl border border-clay/60 bg-white px-4 py-3 dark:border-charcoal/70 dark:bg-charcoal/70">
            <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60 dark:text-sand/60">{t.openHours}</p>
            <p className="mt-2 font-semibold text-ink dark:text-sand">9:00 - 19:00</p>
          </div>
          <div className="rounded-xl border border-clay/60 bg-white px-4 py-3 dark:border-charcoal/70 dark:bg-charcoal/70">
            <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60 dark:text-sand/60">{t.openDays}</p>
            <p className="mt-2 font-semibold text-ink dark:text-sand">{t.sundayThursday}</p>
          </div>
        </div>
      </section>

      {!isAuthenticated ? (
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink dark:text-sand">
              {mode === "signin" ? t.welcomeBack : t.createAccountTitle}
            </h2>
            <button className="small-link" onClick={() => onSetMode(mode === "signin" ? "signup" : "signin")}>
              {mode === "signin" ? t.signUp : t.signIn}
            </button>
          </div>

          {authError ? (
            <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
              {authError}
            </p>
          ) : null}

          {mode === "signin" ? (
            <form className="mt-6 space-y-4" onSubmit={onSignin}>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                  {t.email}
                </label>
                <input className="input mt-2" name="email" type="email" required />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                  {t.password}
                </label>
                <input className="input mt-2" name="password" type="password" required />
              </div>
              <button className="button-primary w-full" type="submit">
                {t.signIn}
              </button>
            </form>
          ) : (
            <form className="mt-6 space-y-4" onSubmit={onSignup}>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                  {t.fullName}
                </label>
                <input className="input mt-2" name="full_name" type="text" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                  {t.phone}
                </label>
                <input className="input mt-2" name="phone_number" type="tel" />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                  {t.email}
                </label>
                <input className="input mt-2" name="email" type="email" required />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                  {t.password}
                </label>
                <input className="input mt-2" name="password" type="password" required />
              </div>
              <button className="button-primary w-full" type="submit">
                {t.createAccount}
              </button>
            </form>
          )}
        </section>
      ) : (
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-ink dark:text-sand">{t.bookAppointment}</h2>
            <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">{t.slots30}</p>
          </div>

          {bookingError ? (
            <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
              {bookingError}
            </p>
          ) : null}

          <form className="mt-6 space-y-4" onSubmit={onCreate}>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                {t.dateTime}
              </label>
              <div className="mt-3 rounded-2xl border border-clay/60 bg-white p-3 dark:border-charcoal/70 dark:bg-charcoal/70">
                <ThemeProvider theme={muiTheme}>
                  <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={dateFnsLocale}>
                    <StaticDatePicker
                      value={appointmentDate}
                      onChange={(value) => setAppointmentDate(value)}
                      minDate={minDate}
                      maxDate={maxDate}
                      disablePast
                      displayStaticWrapperAs="desktop"
                      slotProps={{ actionBar: { actions: [] } }}
                    />
                  </LocalizationProvider>
                </ThemeProvider>
              </div>
              <div className="mt-4 grid gap-2">
                <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60 dark:text-sand/60">
                  {t.timeSlots}
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {timeSlots.map((slot) => {
                    const disabled = !appointmentDate || isTimeDisabled(appointmentDate, slot);
                    const active = appointmentTime === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        className={`button-ghost h-10 text-sm ${active ? "!bg-ink !text-sand dark:!bg-sand dark:!text-ink" : ""} ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
                        onClick={() => {
                          if (!disabled) {
                            setAppointmentTime(slot);
                          }
                        }}
                        disabled={disabled}
                      >
                        {formatSlot(slot)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                {t.service}
              </label>
              <select className="input mt-2" name="service" defaultValue={SERVICES[0]}>
                {SERVICES.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                {t.notes}
              </label>
              <textarea className="input mt-2" name="notes" rows={3} />
            </div>
            <button className="button-primary w-full" type="submit">
              {t.bookNow}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
