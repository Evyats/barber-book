import { useCallback, useEffect, useState } from "react";
import { createAppointment, deleteAppointment, listAppointments } from "@/api/endpoints";
import { tokenStore } from "@/api/tokenStore";
import type { Appointment, AppointmentDetails } from "@/types/appointments";

export function useAppointments(isAuthenticated: boolean, onAuthFailure: () => void) {
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [successDetails, setSuccessDetails] = useState<AppointmentDetails | null>(null);
  const [cancelDetails, setCancelDetails] = useState<AppointmentDetails | null>(null);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listAppointments();
      setAppointments(data);
    } catch {
      tokenStore.clear();
      setAppointments([]);
      onAuthFailure();
    } finally {
      setLoading(false);
    }
  }, [onAuthFailure]);

  useEffect(() => {
    if (!isAuthenticated) {
      setAppointments([]);
      return;
    }
    void loadAppointments();
  }, [isAuthenticated, loadAppointments]);

  async function handleCreate(payload: { starts_at: string; service: string; notes: string }) {
    await createAppointment(payload);
    setSuccessDetails({
      startsAt: payload.starts_at,
      service: payload.service,
      notes: payload.notes
    });
    await loadAppointments();
  }

  async function confirmCancel() {
    if (!cancelTarget) {
      return;
    }
    const details: AppointmentDetails = {
      startsAt: cancelTarget.starts_at,
      service: cancelTarget.service,
      notes: cancelTarget.notes ?? ""
    };
    await deleteAppointment(cancelTarget.id);
    setCancelTarget(null);
    setCancelDetails(details);
    await loadAppointments();
  }

  function resetTransientDetails() {
    setSuccessDetails(null);
    setCancelDetails(null);
  }

  return {
    appointments,
    loading,
    bookingError,
    setBookingError,
    cancelTarget,
    setCancelTarget,
    successDetails,
    cancelDetails,
    setCancelDetails,
    handleCreate,
    confirmCancel,
    loadAppointments,
    resetTransientDetails
  };
}
