import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Brightness4, Brightness7 } from "@mui/icons-material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { StaticDatePicker } from "@mui/x-date-pickers/StaticDatePicker";
import { ContainerTextFlip } from "@/components/ui/container-text-flip";
import { API_BASE, apiFetch, tokenStore, type TokenPair } from "./api";
import { enUS, he as heLocale } from "date-fns/locale";
import type { Locale } from "date-fns";

type Appointment = {
  id: string;
  starts_at: string;
  service: string;
  notes?: string | null;
  created_at: string;
};

type UserOut = {
  id: string;
  email: string;
  full_name?: string | null;
  phone_number?: string | null;
  created_at: string;
};

const services = [
  "Classic Cut",
  "Skin Fade",
  "Beard Trim",
  "Buzz Cut",
  "Kids Cut"
];

type HealthStatus = "idle" | "checking" | "ok" | "fail";

type SuccessDetails = {
  startsAt: string;
  service: string;
  notes: string;
};

type CancelDetails = {
  startsAt: string;
  service: string;
  notes: string;
};

type Language = "en" | "he";

const translations = {
  en: {
    appName: "BarberBook",
    appNameAlt: "BarberBook",
    tagline: "Schedule with ease.",
    checking: "Checking...",
    backendOnline: "Backend online",
    backendUnexpected: "Unexpected response",
    backendOffline: "Backend offline",
    healthCheck: "Health check",
    account: "Account",
    signOut: "Sign out",
    nextAvailableTitle: "Next available chair",
    nextAvailableCopy: "Keep your cuts on track. Book in seconds and get back to your day.",
    avgServiceTime: "Average service time",
    openHours: "Open hours",
    openDays: "Days open",
    sundayThursday: "Sunday - Thursday",
    welcomeBack: "Welcome back",
    createAccountTitle: "Create your account",
    signUp: "Sign up",
    signIn: "Sign in",
    email: "Email",
    password: "Password",
    fullName: "Full name",
    phone: "Phone",
    createAccount: "Create account",
    bookAppointment: "Book an appointment",
    slots30: "30-min slots",
    chooseDateTimeError: "Please choose a date and time.",
    dateTime: "Date & time",
    timeSlots: "Available times",
    service: "Service",
    notes: "Notes",
    bookNow: "Book now",
    bookedSuccessfully: "Booked successfully",
    appointmentScheduledCopy: "Your appointment has been scheduled. We will see you soon.",
    details: "Details",
    when: "When",
    noNotes: "No notes",
    detailsFallback: "We couldn't load the details. Please check your appointments on the home page.",
    backToHomepage: "Back to homepage",
    bookAnother: "Book another",
    appointmentCanceled: "Appointment canceled",
    appointmentRemovedCopy: "Your appointment has been removed from the schedule.",
    accountSettings: "Account settings",
    back: "Back",
    settingsCopy: "Update your name, email, and phone number. Password changes are disabled.",
    changesSaved: "Changes saved.",
    saveChanges: "Save changes",
    yourAppointments: "Your appointments",
    loading: "Loading...",
    noAppointments: "No appointments yet. Book your first one.",
    cancel: "Cancel",
    cancelAppointment: "Cancel appointment?",
    keep: "Keep",
    yesCancel: "Yes, cancel"
  },
  he: {
    appName: "BarberBook",
    appNameAlt: "ברברבוק",
    tagline: "קבעו תור בקלות.",
    checking: "בודק...",
    backendOnline: "השרת זמין",
    backendUnexpected: "תגובה לא צפויה",
    backendOffline: "השרת לא זמין",
    healthCheck: "בדיקת מערכת",
    account: "חשבון",
    signOut: "התנתק",
    nextAvailableTitle: "התור הבא",
    nextAvailableCopy: "שמרו על קצב התספורות. קבעו תור בשניות וחזרו ליום שלכם.",
    avgServiceTime: "משך שירות ממוצע",
    openHours: "שעות פעילות",
    openDays: "ימי פעילות",
    sundayThursday: "ראשון - חמישי",
    welcomeBack: "ברוך שובך",
    createAccountTitle: "יצירת חשבון",
    signUp: "הרשמה",
    signIn: "כניסה",
    email: "אימייל",
    password: "סיסמה",
    fullName: "שם מלא",
    phone: "טלפון",
    createAccount: "צור חשבון",
    bookAppointment: "קביעת תור",
    slots30: "משבצות של 30 דק'",
    chooseDateTimeError: "אנא בחרו תאריך ושעה.",
    dateTime: "תאריך ושעה",
    timeSlots: "שעות זמינות",
    service: "שירות",
    notes: "הערות",
    bookNow: "קבע תור",
    bookedSuccessfully: "התור נקבע בהצלחה",
    appointmentScheduledCopy: "התור נקבע. נתראה בקרוב.",
    details: "פרטים",
    when: "מתי",
    noNotes: "ללא הערות",
    detailsFallback: "לא הצלחנו לטעון את הפרטים. בדקו את התורים בדף הבית.",
    backToHomepage: "חזרה לדף הבית",
    bookAnother: "קבע תור נוסף",
    appointmentCanceled: "התור בוטל",
    appointmentRemovedCopy: "התור הוסר מהמערכת.",
    accountSettings: "הגדרות חשבון",
    back: "חזרה",
    settingsCopy: "עדכנו שם, אימייל ומספר טלפון. שינוי סיסמה אינו זמין.",
    changesSaved: "השינויים נשמרו.",
    saveChanges: "שמירת שינויים",
    yourAppointments: "התורים שלך",
    loading: "טוען...",
    noAppointments: "אין תורים עדיין. קבעו את הראשון.",
    cancel: "בטל",
    cancelAppointment: "לבטל את התור?",
    keep: "השאר",
    yesCancel: "כן, בטל"
  }
} as const;

const localeByLanguage: Record<Language, string> = {
  en: "en-US",
  he: "he-IL"
};

const dateFnsLocaleByLanguage: Record<Language, Locale> = {
  en: enUS,
  he: heLocale
};

function formatDateTime(value: string, locale: string) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString(locale);
}

function formatLocalDateTime(value: Date) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  const hours = String(value.getHours()).padStart(2, "0");
  const minutes = String(value.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}:00`;
}

function startOfDay(value: Date) {
  const next = new Date(value);
  next.setHours(0, 0, 0, 0);
  return next;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const OPEN_START_MINUTES = 9 * 60;
const OPEN_END_MINUTES = 19 * 60;
const SLOT_STEP_MINUTES = 30;

export default function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [authError, setAuthError] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [tokens, setTokens] = useState<TokenPair | null>(() => tokenStore.get());
  const [user, setUser] = useState<UserOut | null>(null);
  const [healthStatus, setHealthStatus] = useState<HealthStatus>("idle");
  const [healthMessage, setHealthMessage] = useState<string>("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [successDetails, setSuccessDetails] = useState<SuccessDetails | null>(null);
  const [cancelDetails, setCancelDetails] = useState<CancelDetails | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState<boolean>(false);
  const [appointmentDate, setAppointmentDate] = useState<Date | null>(() => startOfDay(new Date()));
  const [appointmentTime, setAppointmentTime] = useState<number | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();
  const t = translations[language];
  const locale = localeByLanguage[language];
  const isHebrew = language === "he";
  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? "dark" : "light"
        }
      }),
    [darkMode]
  );

  const minDate = useMemo(() => startOfDay(new Date()), []);
  const maxDate = useMemo(() => {
    const next = startOfDay(new Date());
    next.setDate(next.getDate() + 14);
    return next;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "he" ? "he" : "en";
    document.documentElement.dir = language === "he" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    const saved = localStorage.getItem("barberbook_theme");
    if (saved === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    if (!tokens) {
      setUser(null);
      return;
    }
    void loadUser();
    void loadAppointments();
  }, [tokens]);

  useEffect(() => {
    if (!appointmentDate || appointmentTime === null) {
      return;
    }
    if (isTimeDisabled(appointmentDate, appointmentTime)) {
      setAppointmentTime(null);
    }
  }, [appointmentDate, appointments]);

  async function loadUser() {
    try {
      const data = await apiFetch<UserOut>("/auth/me");
      setUser(data);
    } catch {
      tokenStore.clear();
      setTokens(null);
      setUser(null);
    }
  }

  async function loadAppointments() {
    setLoading(true);
    try {
      const data = await apiFetch<Appointment[]>("/appointments/");
      setAppointments(data);
    } catch {
      tokenStore.clear();
      setTokens(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch<UserOut>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
          full_name: form.get("full_name"),
          phone_number: form.get("phone_number")
        })
      });
      setMode("signin");
    } catch (error) {
      setAuthError((error as Error).message);
    }
  }

  async function handleSignin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    const form = new FormData(event.currentTarget);
    try {
      const tokens = await apiFetch<TokenPair>("/auth/signin", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password")
        })
      });
      tokenStore.set(tokens);
      setTokens(tokens);
      navigate("/");
    } catch (error) {
      setAuthError((error as Error).message);
    }
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingError(null);

    if (!appointmentDate || appointmentTime === null) {
      setBookingError(t.chooseDateTimeError);
      return;
    }

    const combined = new Date(appointmentDate);
    combined.setHours(Math.floor(appointmentTime / 60), appointmentTime % 60, 0, 0);
    const startsAt = formatLocalDateTime(combined);
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const service = String(form.get("service") ?? "");
    const notes = String(form.get("notes") ?? "");

    try {
      await apiFetch<Appointment>("/appointments/", {
        method: "POST",
        body: JSON.stringify({
          starts_at: startsAt,
          service,
          notes
        })
      });
      formEl.reset();
      const details: SuccessDetails = {
        startsAt,
        service,
        notes
      };
      setSuccessDetails(details);
      navigate("/success");
      await loadAppointments();
    } catch (error) {
      setBookingError((error as Error).message);
    }
  }

  async function handleHealthCheck() {
    setHealthStatus("checking");
    try {
      const response = await fetch(`${API_BASE}/`);
      if (!response.ok) {
        throw new Error("Backend did not respond");
      }
      const data = (await response.json()) as { status?: string };
      setHealthStatus(data.status === "ok" ? "ok" : "fail");
      setHealthMessage(data.status === "ok" ? t.backendOnline : t.backendUnexpected);
    } catch {
      setHealthStatus("fail");
      setHealthMessage(t.backendOffline);
    }
  }

  async function confirmCancel() {
    if (!cancelTarget) {
      return;
    }
    const details: CancelDetails = {
      startsAt: cancelTarget.starts_at,
      service: cancelTarget.service,
      notes: cancelTarget.notes ?? ""
    };
    await apiFetch(`/appointments/${cancelTarget.id}`, { method: "DELETE" });
    setCancelTarget(null);
    setCancelDetails(details);
    navigate("/cancel-success");
    await loadAppointments();
  }

  async function handleSettingsSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSettingsError(null);
    setSettingsSaved(false);
    const form = new FormData(event.currentTarget);
    try {
      const updated = await apiFetch<UserOut>("/auth/me", {
        method: "PUT",
        body: JSON.stringify({
          full_name: form.get("full_name"),
          email: form.get("email"),
          phone_number: form.get("phone_number")
        })
      });
      setUser(updated);
      setSettingsSaved(true);
    } catch (error) {
      setSettingsError((error as Error).message);
    }
  }

  function handleSignOut() {
    tokenStore.clear();
    setTokens(null);
    setUser(null);
    setAppointments([]);
    setSuccessDetails(null);
    setCancelDetails(null);
    navigate("/");
  }

  function toggleDarkMode() {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("barberbook_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("barberbook_theme", "light");
    }
  }

  const showAppointments = tokens && location.pathname === "/";
  const timeSlots = useMemo(() => {
    const slots: number[] = [];
    for (let minutes = OPEN_START_MINUTES; minutes <= OPEN_END_MINUTES; minutes += SLOT_STEP_MINUTES) {
      slots.push(minutes);
    }
    return slots;
  }, []);

  function isTimeDisabled(date: Date, minutes: number) {
    if (!appointmentDate) {
      return true;
    }
    const slotDate = new Date(date);
    slotDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    if (slotDate < new Date()) {
      return true;
    }
    return appointments.some((appointment) => {
      const appointmentDate = new Date(appointment.starts_at);
      return isSameDay(appointmentDate, date) && appointmentDate.getHours() * 60 + appointmentDate.getMinutes() === minutes;
    });
  }

  function formatSlot(minutes: number) {
    const hours = Math.floor(minutes / 60);
    const mins = String(minutes % 60).padStart(2, "0");
    return `${hours}:${mins}`;
  }

  return (
    <div className="min-h-screen bg-sand text-ink dark:bg-[#0f0f0f] dark:text-sand">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8">
        <div className="flex items-center gap-3">
          <Link to="/" className="inline-flex items-center">
            <ContainerTextFlip
              words={[t.appName, t.appNameAlt]}
              interval={4000}
              className="px-4 py-2 text-xl md:text-2xl"
              textClassName="font-display"
            />
          </Link>
          <span className="text-sm font-semibold text-charcoal/70 dark:text-sand/60">
            {t.tagline}
          </span>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
          <button
            aria-label="English"
            className={`button-ghost h-9 w-9 p-0 text-lg ${language === "en" ? "!bg-ink !text-sand dark:!bg-sand dark:!text-ink" : ""}`}
            onClick={() => setLanguage("en")}
            style={{ fontFamily: "Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji" }}
          >
            🇺🇸
          </button>
          <button
            aria-label="Hebrew"
            className={`button-ghost h-9 w-9 p-0 text-lg ${language === "he" ? "!bg-ink !text-sand dark:!bg-sand dark:!text-ink" : ""}`}
            onClick={() => setLanguage("he")}
            style={{ fontFamily: "Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji" }}
          >
            🇮🇱
          </button>
            <button className="button-ghost h-9 w-9 p-0" onClick={toggleDarkMode}>
              {darkMode ? <Brightness7 className="h-6 w-6" /> : <Brightness4 className="h-6 w-6" />}
            </button>
            <button className="button-ghost" onClick={handleHealthCheck}>
              {t.healthCheck}
            </button>
            {tokens ? (
              <button className="button-ghost" onClick={() => navigate("/settings")}>
                {t.account}
              </button>
            ) : null}
            {tokens ? (
              <button className="button-ghost" onClick={handleSignOut}>
                {t.signOut}
              </button>
            ) : null}
          </div>
          {healthStatus !== "idle" ? (
            <span className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
              {healthStatus === "checking" ? t.checking : healthMessage}
            </span>
          ) : null}
        </div>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <main className="mx-auto grid w-full max-w-5xl gap-6 px-6 pb-12 lg:grid-cols-[1.1fr_1fr]">
              <section className="card p-6">
                <h2 className="font-display text-2xl text-ink dark:text-sand">{t.nextAvailableTitle}</h2>
                <p className="mt-2 text-sm text-charcoal dark:text-sand/70">
                  {t.nextAvailableCopy}
                </p>
                <div className="mt-6 grid gap-3 text-sm text-charcoal dark:text-sand/70 sm:grid-cols-3">
                  <div className="rounded-xl border border-clay/60 bg-white px-4 py-3 dark:border-charcoal/70 dark:bg-charcoal/70">
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60 dark:text-sand/60">{t.avgServiceTime}</p>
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

              {!tokens ? (
                <section className="card p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl text-ink dark:text-sand">
                      {mode === "signin" ? t.welcomeBack : t.createAccountTitle}
                    </h2>
                    <button
                      className="small-link"
                      onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                    >
                      {mode === "signin" ? t.signUp : t.signIn}
                    </button>
                  </div>

                  {authError ? (
                    <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
                      {authError}
                    </p>
                  ) : null}

                  {mode === "signin" ? (
                    <form className="mt-6 space-y-4" onSubmit={handleSignin}>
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
                    <form className="mt-6 space-y-4" onSubmit={handleSignup}>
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
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                      {t.slots30}
                    </p>
                  </div>

                  {bookingError ? (
                    <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
                      {bookingError}
                    </p>
                  ) : null}

                  <form className="mt-6 space-y-4" onSubmit={handleCreate}>
                    <div>
                      <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                        {t.dateTime}
                      </label>
                      <div className="mt-3 rounded-2xl border border-clay/60 bg-white p-3 dark:border-charcoal/70 dark:bg-charcoal/70">
                        <ThemeProvider theme={muiTheme}>
                          <LocalizationProvider
                            dateAdapter={AdapterDateFns}
                            adapterLocale={dateFnsLocaleByLanguage[language]}
                          >
                            <StaticDatePicker
                              value={appointmentDate}
                              onChange={(value) => setAppointmentDate(value)}
                              minDate={minDate}
                              maxDate={maxDate}
                              disablePast
                              displayStaticWrapperAs="desktop"
                              showToolbar={false}
                              slotProps={{ actionBar: { actions: [] } }}
                            />
                          </LocalizationProvider>
                        </ThemeProvider>
                      </div>
                      <div className="mt-4 grid gap-2">
                        <p className="text-xs uppercase tracking-[0.2em] text-charcoal/60 dark:text-sand/60">{t.timeSlots}</p>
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
                      <select className="input mt-2" name="service" defaultValue={services[0]}>
                        {services.map((service) => (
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
          }
        />
        <Route
          path="/success"
          element={
            <main className="mx-auto w-full max-w-3xl px-6 pb-12">
              <section className="card p-8 text-center">
                <h2 className="font-display text-3xl text-ink dark:text-sand">{t.bookedSuccessfully}</h2>
                <p className="mt-3 text-sm text-charcoal dark:text-sand/70">
                  {t.appointmentScheduledCopy}
                </p>
                {successDetails ? (
                  <div className="mt-6 rounded-2xl border border-clay/60 bg-white px-5 py-4 text-left text-sm text-charcoal dark:border-charcoal/70 dark:bg-charcoal/60 dark:text-sand/70">
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">{t.details}</p>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>{t.when}</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {formatDateTime(successDetails.startsAt, locale)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>{t.service}</span>
                      <span className="font-semibold text-ink dark:text-sand">{successDetails.service}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span>{t.notes}</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {successDetails.notes || t.noNotes}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-charcoal dark:text-sand/70">
                    {t.detailsFallback}
                  </p>
                )}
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
          }
        />
        <Route
          path="/cancel-success"
          element={
            <main className="mx-auto w-full max-w-3xl px-6 pb-12">
              <section className="card p-8 text-center">
                <h2 className="font-display text-3xl text-ink dark:text-sand">{t.appointmentCanceled}</h2>
                <p className="mt-3 text-sm text-charcoal dark:text-sand/70">
                  {t.appointmentRemovedCopy}
                </p>
                {cancelDetails ? (
                  <div className="mt-6 rounded-2xl border border-clay/60 bg-white px-5 py-4 text-left text-sm text-charcoal dark:border-charcoal/70 dark:bg-charcoal/60 dark:text-sand/70">
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">{t.details}</p>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>{t.when}</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {formatDateTime(cancelDetails.startsAt, locale)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>{t.service}</span>
                      <span className="font-semibold text-ink dark:text-sand">{cancelDetails.service}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span>{t.notes}</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {cancelDetails.notes || t.noNotes}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-charcoal dark:text-sand/70">
                    {t.detailsFallback}
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link className="button-primary" to="/">
                    {t.backToHomepage}
                  </Link>
                </div>
              </section>
            </main>
          }
        />
        <Route
          path="/settings"
          element={
            <main className="mx-auto w-full max-w-3xl px-6 pb-12">
              <section className="card p-8">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl text-ink dark:text-sand">{t.accountSettings}</h2>
                  <Link className="small-link" to="/">
                    {t.back}
                  </Link>
                </div>
                <p className="mt-2 text-sm text-charcoal dark:text-sand/70">
                  {t.settingsCopy}
                </p>

                {settingsError ? (
                  <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
                    {settingsError}
                  </p>
                ) : null}
                {settingsSaved ? (
                  <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
                    {t.changesSaved}
                  </p>
                ) : null}

                <form className="mt-6 space-y-4" onSubmit={handleSettingsSubmit}>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                      {t.fullName}
                    </label>
                    <input
                      className="input mt-2"
                      name="full_name"
                      type="text"
                      defaultValue={user?.full_name ?? ""}
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                      {t.phone}
                    </label>
                    <input
                      className="input mt-2"
                      name="phone_number"
                      type="tel"
                      defaultValue={user?.phone_number ?? ""}
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                      {t.email}
                    </label>
                    <input
                      className="input mt-2"
                      name="email"
                      type="email"
                      defaultValue={user?.email ?? ""}
                      required
                    />
                  </div>
                  <button className="button-primary w-full" type="submit">
                    {t.saveChanges}
                  </button>
                </form>
              </section>
            </main>
          }
        />
      </Routes>

      {showAppointments ? (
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
                      <button
                        className="button-ghost"
                        type="button"
                        onClick={() => setCancelTarget(appointment)}
                      >
                        {t.cancel}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      ) : null}

      {cancelTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
          <div className="card w-full max-w-md p-6 bg-white dark:bg-charcoal">
            <h3 className="font-display text-xl text-ink dark:text-sand">{t.cancelAppointment}</h3>
            <p className="mt-2 text-sm text-charcoal dark:text-sand/70">
              {isHebrew
                ? `${cancelTarget.service} בתאריך ${formatDateTime(cancelTarget.starts_at, locale)}`
                : `${cancelTarget.service} on ${formatDateTime(cancelTarget.starts_at, locale)}`}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button className="button-ghost" onClick={() => setCancelTarget(null)}>
                {t.keep}
              </button>
              <button className="button-primary" onClick={confirmCancel}>
                {t.yesCancel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
