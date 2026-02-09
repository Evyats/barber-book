import { createTheme } from "@mui/material/styles";
import { enUS } from "date-fns/locale";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HomePage } from "@/pages/HomePage";
import { translations } from "@/features/i18n/translations";

const baseProps = {
  isAuthenticated: false,
  mode: "signin" as const,
  authError: null,
  onSetMode: vi.fn(),
  onSignin: vi.fn(async () => {}),
  onSignup: vi.fn(async () => {}),
  bookingError: null,
  onCreate: vi.fn(async () => {}),
  appointmentDate: new Date(),
  setAppointmentDate: vi.fn(),
  appointmentTime: null,
  setAppointmentTime: vi.fn(),
  minDate: new Date(),
  maxDate: new Date(),
  timeSlots: [],
  isTimeDisabled: vi.fn(() => false),
  muiTheme: createTheme(),
  dateFnsLocale: enUS,
  t: translations.en
};

describe("HomePage", () => {
  it("toggles auth mode from sign-in to sign-up", async () => {
    const user = userEvent.setup();
    const onSetMode = vi.fn();
    render(<HomePage {...baseProps} onSetMode={onSetMode} />);

    await user.click(screen.getByRole("button", { name: "Sign up" }));
    expect(onSetMode).toHaveBeenCalledWith("signup");
  });
});
