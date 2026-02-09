import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CancelModal } from "@/features/appointments/components/CancelModal";
import { translations } from "@/features/i18n/translations";

describe("CancelModal", () => {
  it("renders and confirms cancellation action", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const onConfirm = vi.fn();

    render(
      <CancelModal
        cancelTarget={{
          id: "1",
          starts_at: "2026-01-01T10:00:00",
          service: "Classic Cut",
          notes: "",
          created_at: "2026-01-01T09:00:00"
        }}
        locale="en-US"
        isHebrew={false}
        t={translations.en}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByRole("dialog", { name: "Cancel appointment?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Yes, cancel" }));
    expect(onConfirm).toHaveBeenCalled();
  });
});
