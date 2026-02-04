import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Calendar } from "@/components/ui/calendar";
import { ContainerTextFlip } from "@/components/ui/container-text-flip";
import { API_BASE, apiFetch, tokenStore, type TokenPair } from "./api";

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

function formatDateTime(value: string) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString();
}

function formatDateForInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildDateTimeString(date: Date, time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const value = new Date(date);
  value.setHours(hours, minutes, 0, 0);
  const datePart = formatDateForInput(value);
  const hoursPart = String(value.getHours()).padStart(2, "0");
  const minutesPart = String(value.getMinutes()).padStart(2, "0");
  return `${datePart}T${hoursPart}:${minutesPart}:00`;
}

function buildTimeSlots() {
  const slots: string[] = [];
  for (let hour = 9; hour <= 18; hour += 1) {
    slots.push(`${String(hour).padStart(2, "0")}:00`);
    slots.push(`${String(hour).padStart(2, "0")}:30`);
  }
  return slots;
}

export default function App() {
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
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>("09:00");
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  const timeSlots = useMemo(() => buildTimeSlots(), []);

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

    if (!selectedDate || !selectedTime) {
      setBookingError("Please choose a date and time.");
      return;
    }

    const startsAt = buildDateTimeString(selectedDate, selectedTime);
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
      setHealthMessage(data.status === "ok" ? "Backend online" : "Unexpected response");
    } catch {
      setHealthStatus("fail");
      setHealthMessage("Backend offline");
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
  const today = useMemo(() => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    return date;
  }, []);

  return (
    <div className="min-h-screen bg-sand text-ink dark:bg-[#0f0f0f] dark:text-sand">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8">
        <div>
          <Link to="/" className="inline-flex items-center">
            <ContainerTextFlip
              words={["BarberBook", "BarberBook"]}
              interval={4000}
              className="px-4 py-2 text-xl md:text-2xl"
              textClassName="font-display"
            />
          </Link>
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink dark:text-sand">
            Schedule with ease.
          </h1>
          {tokens ? (
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
              Signed in as {user?.email ?? "..."}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <button className="button-ghost" onClick={toggleDarkMode}>
            {darkMode ? "Light mode" : "Dark mode"}
          </button>
          {healthStatus !== "idle" ? (
            <span className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
              {healthStatus === "checking" ? "Checking..." : healthMessage}
            </span>
          ) : null}
          <button className="button-ghost" onClick={handleHealthCheck}>
            Health check
          </button>
          {tokens ? (
            <button className="button-ghost" onClick={() => navigate("/settings")}>
              Account
            </button>
          ) : null}
          {tokens ? (
            <button className="button-ghost" onClick={handleSignOut}>
              Sign out
            </button>
          ) : null}
        </div>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            <main className="mx-auto grid w-full max-w-5xl gap-6 px-6 pb-12 lg:grid-cols-[1.1fr_1fr]">
              <section className="card p-6">
                <h2 className="font-display text-2xl text-ink dark:text-sand">Next available chair</h2>
                <p className="mt-2 text-sm text-charcoal dark:text-sand/70">
                  Keep your cuts on track. Book in seconds and get back to your day.
                </p>
                <div className="mt-8 space-y-3 text-sm text-charcoal dark:text-sand/70">
                  <div className="flex items-center justify-between border-b border-clay/60 pb-2 dark:border-charcoal/60">
                    <span>Average service time</span>
                    <span className="font-semibold text-ink dark:text-sand">35 mins</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-clay/60 pb-2 dark:border-charcoal/60">
                    <span>Open hours</span>
                    <span className="font-semibold text-ink dark:text-sand">9:00 - 19:00</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Walk-ins</span>
                    <span className="font-semibold text-ink dark:text-sand">Limited</span>
                  </div>
                </div>
              </section>

              {!tokens ? (
                <section className="card p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl text-ink dark:text-sand">
                      {mode === "signin" ? "Welcome back" : "Create your account"}
                    </h2>
                    <button
                      className="small-link"
                      onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                    >
                      {mode === "signin" ? "Sign up" : "Sign in"}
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
                          Email
                        </label>
                        <input className="input mt-2" name="email" type="email" required />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                          Password
                        </label>
                        <input className="input mt-2" name="password" type="password" required />
                      </div>
                      <button className="button-primary w-full" type="submit">
                        Sign in
                      </button>
                    </form>
                  ) : (
                    <form className="mt-6 space-y-4" onSubmit={handleSignup}>
                      <div>
                        <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                          Full name
                        </label>
                        <input className="input mt-2" name="full_name" type="text" />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                          Phone
                        </label>
                        <input className="input mt-2" name="phone_number" type="tel" />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                          Email
                        </label>
                        <input className="input mt-2" name="email" type="email" required />
                      </div>
                      <div>
                        <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                          Password
                        </label>
                        <input className="input mt-2" name="password" type="password" required />
                      </div>
                      <button className="button-primary w-full" type="submit">
                        Create account
                      </button>
                    </form>
                  )}
                </section>
              ) : (
                <section className="card p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl text-ink dark:text-sand">Book an appointment</h2>
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                      30-min slots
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
                        Date
                      </label>
                      <div className="mt-2">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          disabled={{ before: today }}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                        Time
                      </label>
                      <select
                        className="input mt-2"
                        value={selectedTime}
                        onChange={(event) => setSelectedTime(event.target.value)}
                      >
                        {timeSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
                        Service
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
                      <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">Notes</label>
                      <textarea className="input mt-2" name="notes" rows={3} />
                    </div>
                    <button className="button-primary w-full" type="submit">
                      Book now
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
                <h2 className="font-display text-3xl text-ink dark:text-sand">Booked successfully</h2>
                <p className="mt-3 text-sm text-charcoal dark:text-sand/70">
                  Your appointment has been scheduled. We will see you soon.
                </p>
                {successDetails ? (
                  <div className="mt-6 rounded-2xl border border-clay/60 bg-white px-5 py-4 text-left text-sm text-charcoal dark:border-charcoal/70 dark:bg-charcoal/60 dark:text-sand/70">
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">Details</p>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>When</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {formatDateTime(successDetails.startsAt)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>Service</span>
                      <span className="font-semibold text-ink dark:text-sand">{successDetails.service}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span>Notes</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {successDetails.notes || "No notes"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-charcoal dark:text-sand/70">
                    We couldn't load the details. Please check your appointments on the home page.
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link className="button-primary" to="/">
                    Back to homepage
                  </Link>
                  <Link className="button-ghost" to="/">
                    Book another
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
                <h2 className="font-display text-3xl text-ink dark:text-sand">Appointment canceled</h2>
                <p className="mt-3 text-sm text-charcoal dark:text-sand/70">
                  Your appointment has been removed from the schedule.
                </p>
                {cancelDetails ? (
                  <div className="mt-6 rounded-2xl border border-clay/60 bg-white px-5 py-4 text-left text-sm text-charcoal dark:border-charcoal/70 dark:bg-charcoal/60 dark:text-sand/70">
                    <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">Details</p>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>When</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {formatDateTime(cancelDetails.startsAt)}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-b border-clay/40 pb-2 dark:border-charcoal/60">
                      <span>Service</span>
                      <span className="font-semibold text-ink dark:text-sand">{cancelDetails.service}</span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span>Notes</span>
                      <span className="font-semibold text-ink dark:text-sand">
                        {cancelDetails.notes || "No notes"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-charcoal dark:text-sand/70">
                    We couldn't load the details. Please check your appointments on the home page.
                  </p>
                )}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link className="button-primary" to="/">
                    Back to homepage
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
                  <h2 className="font-display text-2xl text-ink dark:text-sand">Account settings</h2>
                  <Link className="small-link" to="/">
                    Back
                  </Link>
                </div>
                <p className="mt-2 text-sm text-charcoal dark:text-sand/70">
                  Update your name, email, and phone number. Password changes are disabled.
                </p>

                {settingsError ? (
                  <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
                    {settingsError}
                  </p>
                ) : null}
                {settingsSaved ? (
                  <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
                    Changes saved.
                  </p>
                ) : null}

                <form className="mt-6 space-y-4" onSubmit={handleSettingsSubmit}>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">Full name</label>
                    <input
                      className="input mt-2"
                      name="full_name"
                      type="text"
                      defaultValue={user?.full_name ?? ""}
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">Phone</label>
                    <input
                      className="input mt-2"
                      name="phone_number"
                      type="tel"
                      defaultValue={user?.phone_number ?? ""}
                    />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">Email</label>
                    <input
                      className="input mt-2"
                      name="email"
                      type="email"
                      defaultValue={user?.email ?? ""}
                      required
                    />
                  </div>
                  <button className="button-primary w-full" type="submit">
                    Save changes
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
              <h3 className="font-display text-xl text-ink dark:text-sand">Your appointments</h3>
              {loading ? <span className="text-xs text-charcoal dark:text-sand/60">Loading...</span> : null}
            </div>
            <div className="mt-6 grid gap-3">
              {appointments.length === 0 ? (
                <p className="text-sm text-charcoal dark:text-sand/70">No appointments yet. Book your first one.</p>
              ) : (
                appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-clay/60 bg-white px-4 py-3 text-sm dark:border-charcoal/70 dark:bg-charcoal/70"
                  >
                    <div>
                      <p className="font-semibold text-ink dark:text-sand">{appointment.service}</p>
                      <p className="text-xs text-charcoal dark:text-sand/70">
                        {new Date(appointment.starts_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-charcoal dark:text-sand/60">
                        {appointment.notes || "No notes"}
                      </span>
                      <button
                        className="button-ghost"
                        type="button"
                        onClick={() => setCancelTarget(appointment)}
                      >
                        Cancel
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
          <div className="card w-full max-w-md p-6">
            <h3 className="font-display text-xl text-ink dark:text-sand">Cancel appointment?</h3>
            <p className="mt-2 text-sm text-charcoal dark:text-sand/70">
              {cancelTarget.service} on {new Date(cancelTarget.starts_at).toLocaleString()}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button className="button-ghost" onClick={() => setCancelTarget(null)}>
                Keep
              </button>
              <button className="button-primary" onClick={confirmCancel}>
                Yes, cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
