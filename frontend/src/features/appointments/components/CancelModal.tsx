import { useEffect, useRef } from "react";
import type { Appointment } from "@/types/appointments";
import type { TranslationMap } from "@/features/i18n/translations";
import { formatDateTime } from "@/utils/datetime";

type Props = {
  cancelTarget: Appointment | null;
  locale: string;
  isHebrew: boolean;
  t: TranslationMap;
  onClose: () => void;
  onConfirm: () => void;
};

export function CancelModal({ cancelTarget, locale, isHebrew, t, onClose, onConfirm }: Props) {
  const keepButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (cancelTarget) {
      keepButtonRef.current?.focus();
    }
  }, [cancelTarget]);

  useEffect(() => {
    if (!cancelTarget) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cancelTarget, onClose]);

  if (!cancelTarget) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <div
        className="card w-full max-w-md bg-white p-6 dark:bg-charcoal"
        role="dialog"
        aria-modal="true"
        aria-label={t.cancelAppointment}
      >
        <h3 className="font-display text-xl text-ink dark:text-sand">{t.cancelAppointment}</h3>
        <p className="mt-2 text-sm text-charcoal dark:text-sand/70">
          {isHebrew
            ? `${cancelTarget.service} בתאריך ${formatDateTime(cancelTarget.starts_at, locale)}`
            : `${cancelTarget.service} on ${formatDateTime(cancelTarget.starts_at, locale)}`}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button ref={keepButtonRef} className="button-ghost" onClick={onClose}>
            {t.keep}
          </button>
          <button className="button-primary" onClick={onConfirm}>
            {t.yesCancel}
          </button>
        </div>
      </div>
    </div>
  );
}
