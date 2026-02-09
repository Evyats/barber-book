export type Appointment = {
  id: string;
  starts_at: string;
  service: string;
  notes?: string | null;
  created_at: string;
};

export type AppointmentDetails = {
  startsAt: string;
  service: string;
  notes: string;
};
