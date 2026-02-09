import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SettingsPage } from "@/pages/SettingsPage";
import { translations } from "@/features/i18n/translations";

describe("SettingsPage", () => {
  it("shows success message after save", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(async () => {});

    render(
      <MemoryRouter>
        <SettingsPage
          t={translations.en}
          user={{
            id: "1",
            email: "user@example.com",
            full_name: "User One",
            phone_number: "0501234567",
            created_at: "2026-01-01T00:00:00"
          }}
          onSave={onSave}
        />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSave).toHaveBeenCalled();
    expect(await screen.findByText("Changes saved.")).toBeInTheDocument();
  });

  it("shows error message when save fails", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(async () => {
      throw new Error("Save failed");
    });

    render(
      <MemoryRouter>
        <SettingsPage
          t={translations.en}
          user={{
            id: "1",
            email: "user@example.com",
            full_name: "User One",
            phone_number: "0501234567",
            created_at: "2026-01-01T00:00:00"
          }}
          onSave={onSave}
        />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(await screen.findByText("Save failed")).toBeInTheDocument();
  });
});
