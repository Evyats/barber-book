import { apiFetch } from "@/api/client";
import type { TokenPair } from "@/types/auth";
import type { Appointment } from "@/types/appointments";
import type { UserOut } from "@/types/user";

export function getCurrentUser() {
  return apiFetch<UserOut>("/auth/me");
}

export function signUp(payload: {
  email: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
  full_name: FormDataEntryValue | null;
  phone_number: FormDataEntryValue | null;
}) {
  return apiFetch<UserOut>("/auth/signup", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function signIn(payload: {
  email: FormDataEntryValue | null;
  password: FormDataEntryValue | null;
}) {
  return apiFetch<TokenPair>("/auth/signin", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function updateCurrentUser(payload: {
  full_name: FormDataEntryValue | null;
  email: FormDataEntryValue | null;
  phone_number: FormDataEntryValue | null;
}) {
  return apiFetch<UserOut>("/auth/me", {
    method: "PUT",
    body: JSON.stringify(payload)
  });
}

export function listAppointments() {
  return apiFetch<Appointment[]>("/appointments/");
}

export function createAppointment(payload: {
  starts_at: string;
  service: string;
  notes: string;
}) {
  return apiFetch<Appointment>("/appointments/", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function deleteAppointment(appointmentId: string) {
  return apiFetch(`/appointments/${appointmentId}`, { method: "DELETE" });
}
