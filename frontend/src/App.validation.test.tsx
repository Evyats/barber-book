import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "@/App";
import { translations } from "@/features/i18n/translations";

const mockedHandleCreate = vi.fn();
const mockedSetBookingError = vi.fn();

vi.mock("@/components/layout/AppHeader", () => ({
  AppHeader: () => <div>header</div>
}));

vi.mock("@/pages/SuccessPage", () => ({
  SuccessPage: () => <div>success</div>
}));

vi.mock("@/pages/CancelSuccessPage", () => ({
  CancelSuccessPage: () => <div>cancel-success</div>
}));

vi.mock("@/pages/SettingsPage", () => ({
  SettingsPage: () => <div>settings</div>
}));

vi.mock("@/features/appointments/components/AppointmentListSection", () => ({
  AppointmentListSection: () => null
}));

vi.mock("@/features/appointments/components/CancelModal", () => ({
  CancelModal: () => null
}));

vi.mock("@/pages/HomePage", () => ({
  HomePage: (props: { onCreate: (event: React.FormEvent<HTMLFormElement>) => Promise<void> }) => (
    <button
      onClick={() => {
        const form = document.createElement("form");
        const service = document.createElement("input");
        service.name = "service";
        service.value = "Classic Cut";
        form.appendChild(service);
        const notes = document.createElement("input");
        notes.name = "notes";
        notes.value = "";
        form.appendChild(notes);
        void props.onCreate({
          preventDefault() {},
          currentTarget: form
        } as React.FormEvent<HTMLFormElement>);
      }}
    >
      submit-booking
    </button>
  )
}));

vi.mock("@/hooks/useLanguagePreference", () => ({
  useLanguagePreference: () => ({
    language: "en",
    setLanguage: vi.fn(),
    t: translations.en,
    locale: "en-US",
    dateFnsLocale: {},
    isHebrew: false
  })
}));

vi.mock("@/hooks/useThemePreference", () => ({
  useThemePreference: () => ({
    darkMode: false,
    toggleDarkMode: vi.fn()
  })
}));

vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({
    mode: "signin",
    setMode: vi.fn(),
    authError: null,
    tokens: { access_token: "x", refresh_token: "y", token_type: "bearer" },
    user: null,
    handleSignup: vi.fn(),
    handleSignin: vi.fn(),
    handleSignOut: vi.fn(),
    updateProfile: vi.fn()
  })
}));

vi.mock("@/features/appointments/hooks/useAppointments", () => ({
  useAppointments: () => ({
    appointments: [],
    loading: false,
    bookingError: null,
    setBookingError: mockedSetBookingError,
    cancelTarget: null,
    setCancelTarget: vi.fn(),
    successDetails: null,
    cancelDetails: null,
    handleCreate: mockedHandleCreate,
    confirmCancel: vi.fn(),
    resetTransientDetails: vi.fn()
  })
}));

describe("App booking validation", () => {
  it("shows booking validation and does not call create when time is missing", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "submit-booking" }));
    expect(mockedSetBookingError).toHaveBeenCalledWith("Please choose a date and time.");
    expect(mockedHandleCreate).not.toHaveBeenCalled();
  });
});
