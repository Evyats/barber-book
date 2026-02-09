import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { TranslationMap } from "@/features/i18n/translations";
import type { UserOut } from "@/types/user";

type Props = {
  t: TranslationMap;
  user: UserOut | null;
  onSave: (payload: { full_name: string; email: string; phone_number: string }) => Promise<unknown>;
};

export function SettingsPage({ t, user, onSave }: Props) {
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [settingsSaved, setSettingsSaved] = useState<boolean>(false);
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    setFullName(user?.full_name ?? "");
    setPhoneNumber(user?.phone_number ?? "");
    setEmail(user?.email ?? "");
  }, [user]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSettingsError(null);
    setSettingsSaved(false);
    try {
      await onSave({
        full_name: fullName,
        email,
        phone_number: phoneNumber
      });
      setSettingsSaved(true);
    } catch (error) {
      setSettingsError((error as Error).message);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 pb-12">
      <section className="card p-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-ink dark:text-sand">{t.accountSettings}</h2>
          <Link className="small-link" to="/">
            {t.back}
          </Link>
        </div>
        <p className="mt-2 text-sm text-charcoal dark:text-sand/70">{t.settingsCopy}</p>

        {settingsError ? (
          <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
            {settingsError}
          </p>
        ) : null}
        {settingsSaved ? (
          <p className="mt-4 rounded-xl bg-ink/5 px-3 py-2 text-sm text-ink dark:bg-sand/10 dark:text-sand">
            {t.changesSaved}
          </p>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
              {t.fullName}
            </label>
            <input
              className="input mt-2"
              name="full_name"
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
              {t.phone}
            </label>
            <input
              className="input mt-2"
              name="phone_number"
              type="tel"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
              {t.email}
            </label>
            <input
              className="input mt-2"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <button className="button-primary w-full" type="submit">
            {t.saveChanges}
          </button>
        </form>
      </section>
    </main>
  );
}
