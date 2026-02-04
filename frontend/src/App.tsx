import { useEffect, useRef, useState } from "react";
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
  created_at: string;
};

const services = [
  "Classic Cut",
  "Skin Fade",
  "Beard Trim",
  "Buzz Cut",
  "Kids Cut"
];

type View = "home" | "success";

type HealthStatus = "idle" | "checking" | "ok" | "fail";

export default function App() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [authError, setAuthError] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [tokens, setTokens] = useState<TokenPair | null>(() => tokenStore.get());
  const [user, setUser] = useState<UserOut | null>(null);
  const [view, setView] = useState<View>("home");
  const [healthStatus, setHealthStatus] = useState<HealthStatus>("idle");
  const [healthMessage, setHealthMessage] = useState<string>("");
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const dateTimeRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!tokens) {
      setUser(null);
      return;
    }
    void loadUser();
    void loadAppointments();
  }, [tokens]);

  useEffect(() => {
    if (!tokens || view !== "home") {
      return;
    }
    const input = dateTimeRef.current;
    if (input?.showPicker) {
      try {
        input.showPicker();
      } catch {
        // Some browsers require a user gesture for showPicker.
      }
    }
  }, [tokens, view]);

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
          full_name: form.get("full_name")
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
      setView("home");
    } catch (error) {
      setAuthError((error as Error).message);
    }
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBookingError(null);
    const form = new FormData(event.currentTarget);
    try {
      await apiFetch<Appointment>("/appointments/", {
        method: "POST",
        body: JSON.stringify({
          starts_at: form.get("starts_at"),
          service: form.get("service"),
          notes: form.get("notes")
        })
      });
      event.currentTarget.reset();
      setView("success");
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
    await apiFetch(`/appointments/${cancelTarget.id}`, { method: "DELETE" });
    setCancelTarget(null);
    await loadAppointments();
  }

  function handleSignOut() {
    tokenStore.clear();
    setTokens(null);
    setUser(null);
    setAppointments([]);
    setView("home");
  }

  function openPicker() {
    const input = dateTimeRef.current;
    if (input?.showPicker) {
      try {
        input.showPicker();
      } catch {
        // Some browsers require a user gesture for showPicker.
      }
      return;
    }
    input?.focus();
  }

  return (
    <div className="min-h-screen bg-sand">
      <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8">
        <div>
          <p className="small-link">BarberBook</p>
          <h1 className="font-display text-3xl font-semibold text-ink">Schedule with ease.</h1>
          {tokens ? (
            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-charcoal">
              Signed in as {user?.email ?? "..."}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <button className="button-ghost" onClick={handleHealthCheck}>
            Health check
          </button>
          {healthStatus !== "idle" ? (
            <span className="text-xs uppercase tracking-[0.2em] text-charcoal">
              {healthStatus === "checking" ? "Checking..." : healthMessage}
            </span>
          ) : null}
          {tokens ? (
            <button className="button-ghost" onClick={handleSignOut}>
              Sign out
            </button>
          ) : null}
        </div>
      </header>

      {view === "success" ? (
        <main className="mx-auto w-full max-w-3xl px-6 pb-12">
          <section className="card p-8 text-center">
            <h2 className="font-display text-3xl text-ink">Booked successfully</h2>
            <p className="mt-3 text-sm text-charcoal">
              Your appointment has been scheduled. We will see you soon.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                className="button-primary"
                onClick={() => {
                  setView("home");
                }}
              >
                Back to homepage
              </button>
              <button
                className="button-ghost"
                onClick={() => {
                  setView("home");
                  openPicker();
                }}
              >
                Book another
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main className="mx-auto grid w-full max-w-5xl gap-6 px-6 pb-12 lg:grid-cols-[1.1fr_1fr]">
          <section className="card p-6">
            <h2 className="font-display text-2xl text-ink">Next available chair</h2>
            <p className="mt-2 text-sm text-charcoal">
              Keep your cuts on track. Book in seconds and get back to your day.
            </p>
            <div className="mt-8 space-y-3 text-sm text-charcoal">
              <div className="flex items-center justify-between border-b border-clay/60 pb-2">
                <span>Average service time</span>
                <span className="font-semibold text-ink">35 mins</span>
              </div>
              <div className="flex items-center justify-between border-b border-clay/60 pb-2">
                <span>Open hours</span>
                <span className="font-semibold text-ink">9:00 - 19:00</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Walk-ins</span>
                <span className="font-semibold text-ink">Limited</span>
              </div>
            </div>
          </section>

          {!tokens ? (
            <section className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-ink">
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
                <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink">
                  {authError}
                </p>
              ) : null}

              {mode === "signin" ? (
                <form className="mt-6 space-y-4" onSubmit={handleSignin}>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal">Email</label>
                    <input className="input mt-2" name="email" type="email" required />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal">Password</label>
                    <input className="input mt-2" name="password" type="password" required />
                  </div>
                  <button className="button-primary w-full" type="submit">
                    Sign in
                  </button>
                </form>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={handleSignup}>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal">
                      Full name
                    </label>
                    <input className="input mt-2" name="full_name" type="text" />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal">Email</label>
                    <input className="input mt-2" name="email" type="email" required />
                  </div>
                  <div>
                    <label className="text-xs uppercase tracking-[0.2em] text-charcoal">Password</label>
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
                <h2 className="font-display text-2xl text-ink">Book an appointment</h2>
                <p className="text-xs uppercase tracking-[0.2em] text-charcoal">
                  30-min slots
                </p>
              </div>

              {bookingError ? (
                <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink">
                  {bookingError}
                </p>
              ) : null}

              <form className="mt-6 space-y-4" onSubmit={handleCreate}>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-charcoal">Date & time</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <input
                      ref={dateTimeRef}
                      className="input flex-1"
                      name="starts_at"
                      type="datetime-local"
                      step={1800}
                      required
                    />
                    <button className="button-ghost" type="button" onClick={openPicker}>
                      Open picker
                    </button>
                  </div>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-charcoal">Service</label>
                  <select className="input mt-2" name="service" defaultValue={services[0]}>
                    {services.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs uppercase tracking-[0.2em] text-charcoal">Notes</label>
                  <textarea className="input mt-2" name="notes" rows={3} />
                </div>
                <button className="button-primary w-full" type="submit">
                  Book now
                </button>
              </form>
            </section>
          )}
        </main>
      )}

      {tokens && view === "home" ? (
        <section className="mx-auto w-full max-w-5xl px-6 pb-12">
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-ink">Your appointments</h3>
              {loading ? <span className="text-xs text-charcoal">Loading...</span> : null}
            </div>
            <div className="mt-6 grid gap-3">
              {appointments.length === 0 ? (
                <p className="text-sm text-charcoal">No appointments yet. Book your first one.</p>
              ) : (
                appointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-clay/60 bg-white px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-ink">{appointment.service}</p>
                      <p className="text-xs text-charcoal">
                        {new Date(appointment.starts_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-charcoal">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-6">
          <div className="card w-full max-w-md p-6">
            <h3 className="font-display text-xl text-ink">Cancel appointment?</h3>
            <p className="mt-2 text-sm text-charcoal">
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
