import { useCallback, useEffect, useMemo, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { createTheme } from "@mui/material/styles";
import { API_BASE } from "@/api/config";
import {
  OPEN_END_MINUTES,
  OPEN_START_MINUTES,
  SLOT_STEP_MINUTES
} from "@/constants/appointments";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useAppointments } from "@/features/appointments/hooks/useAppointments";
import { AppointmentListSection } from "@/features/appointments/components/AppointmentListSection";
import { CancelModal } from "@/features/appointments/components/CancelModal";
import { useLanguagePreference } from "@/hooks/useLanguagePreference";
import { useThemePreference } from "@/hooks/useThemePreference";
import { AppHeader } from "@/components/layout/AppHeader";
import { HomePage } from "@/pages/HomePage";
import { SuccessPage } from "@/pages/SuccessPage";
import { CancelSuccessPage } from "@/pages/CancelSuccessPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { formatLocalDateTime, isSameDay, startOfDay } from "@/utils/datetime";

type HealthStatus = "idle" | "checking" | "ok" | "fail";

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const { language, setLanguage, t, locale, dateFnsLocale, isHebrew } = useLanguagePreference();
  const { darkMode, toggleDarkMode } = useThemePreference();
  const {
    mode,
    setMode,
    authError,
    tokens,
    user,
    handleSignup,
    handleSignin,
    handleSignOut,
    updateProfile
  } = useAuth();

  const onAppointmentsAuthFailure = useCallback(() => {
    handleSignOut();
  }, [handleSignOut]);

  const {
    appointments,
    loading,
    bookingError,
    setBookingError,
    cancelTarget,
    setCancelTarget,
    successDetails,
    cancelDetails,
    handleCreate,
    confirmCancel,
    resetTransientDetails
  } = useAppointments(Boolean(tokens), onAppointmentsAuthFailure);

  const [healthStatus, setHealthStatus] = useState<HealthStatus>("idle");
  const [healthMessage, setHealthMessage] = useState<string>("");
  const [appointmentDate, setAppointmentDate] = useState<Date | null>(() => startOfDay(new Date()));
  const [appointmentTime, setAppointmentTime] = useState<number | null>(null);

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
  const timeSlots = useMemo(() => {
    const slots: number[] = [];
    for (let minutes = OPEN_START_MINUTES; minutes <= OPEN_END_MINUTES; minutes += SLOT_STEP_MINUTES) {
      slots.push(minutes);
    }
    return slots;
  }, []);

  const isTimeDisabled = useCallback(
    (date: Date, minutes: number) => {
      if (!appointmentDate) {
        return true;
      }
      const slotDate = new Date(date);
      slotDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
      if (slotDate < new Date()) {
        return true;
      }
      return appointments.some((appointment) => {
        const appointmentDateValue = new Date(appointment.starts_at);
        return (
          isSameDay(appointmentDateValue, date) &&
          appointmentDateValue.getHours() * 60 + appointmentDateValue.getMinutes() === minutes
        );
      });
    },
    [appointmentDate, appointments]
  );

  useEffect(() => {
    if (!appointmentDate || appointmentTime === null) {
      return;
    }
    if (isTimeDisabled(appointmentDate, appointmentTime)) {
      setAppointmentTime(null);
    }
  }, [appointmentDate, appointmentTime, isTimeDisabled]);

  async function onSignin(event: React.FormEvent<HTMLFormElement>) {
    const success = await handleSignin(event);
    if (success) {
      navigate("/");
    }
  }

  async function onCreate(event: React.FormEvent<HTMLFormElement>) {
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
      await handleCreate({
        starts_at: startsAt,
        service,
        notes
      });
      formEl.reset();
      navigate("/success");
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

  async function onConfirmCancel() {
    try {
      await confirmCancel();
      navigate("/cancel-success");
    } catch {
      setCancelTarget(null);
    }
  }

  function onSignOut() {
    handleSignOut();
    resetTransientDetails();
    navigate("/");
  }

  const showAppointments = Boolean(tokens) && location.pathname === "/";

  return (
    <div className="min-h-screen bg-sand text-ink dark:bg-[#0f0f0f] dark:text-sand">
      <AppHeader
        language={language}
        setLanguage={setLanguage}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        onHealthCheck={handleHealthCheck}
        healthStatus={healthStatus}
        healthMessage={healthMessage}
        isAuthenticated={Boolean(tokens)}
        t={t}
        onOpenSettings={() => navigate("/settings")}
        onSignOut={onSignOut}
      />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              isAuthenticated={Boolean(tokens)}
              mode={mode}
              authError={authError}
              onSetMode={setMode}
              onSignin={onSignin}
              onSignup={handleSignup}
              bookingError={bookingError}
              onCreate={onCreate}
              appointmentDate={appointmentDate}
              setAppointmentDate={setAppointmentDate}
              appointmentTime={appointmentTime}
              setAppointmentTime={setAppointmentTime}
              minDate={minDate}
              maxDate={maxDate}
              timeSlots={timeSlots}
              isTimeDisabled={isTimeDisabled}
              muiTheme={muiTheme}
              dateFnsLocale={dateFnsLocale}
              t={t}
            />
          }
        />
        <Route path="/success" element={<SuccessPage details={successDetails} locale={locale} t={t} />} />
        <Route
          path="/cancel-success"
          element={<CancelSuccessPage details={cancelDetails} locale={locale} t={t} />}
        />
        <Route path="/settings" element={<SettingsPage t={t} user={user} onSave={updateProfile} />} />
      </Routes>

      <AppointmentListSection
        show={showAppointments}
        appointments={appointments}
        loading={loading}
        locale={locale}
        t={t}
        onCancelClick={setCancelTarget}
      />

      <CancelModal
        cancelTarget={cancelTarget}
        locale={locale}
        isHebrew={isHebrew}
        t={t}
        onClose={() => setCancelTarget(null)}
        onConfirm={onConfirmCancel}
      />
    </div>
  );
}
