import { Link } from "react-router-dom";
import { Brightness4, Brightness7 } from "@mui/icons-material";
import { ContainerTextFlip } from "@/components/ui/container-text-flip";
import type { Language, TranslationMap } from "@/features/i18n/translations";

type Props = {
  language: Language;
  setLanguage: (language: Language) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  onHealthCheck: () => void;
  healthStatus: "idle" | "checking" | "ok" | "fail";
  healthMessage: string;
  isAuthenticated: boolean;
  t: TranslationMap;
  onOpenSettings: () => void;
  onSignOut: () => void;
};

export function AppHeader({
  language,
  setLanguage,
  darkMode,
  toggleDarkMode,
  onHealthCheck,
  healthStatus,
  healthMessage,
  isAuthenticated,
  t,
  onOpenSettings,
  onSignOut
}: Props) {
  return (
    <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-8">
      <div className="flex items-center gap-3">
        <Link to="/" className="inline-flex items-center">
          <ContainerTextFlip
            words={[t.appName, t.appNameAlt]}
            interval={4000}
            className="px-4 py-2 text-xl md:text-2xl"
            textClassName="font-display"
          />
        </Link>
        <span className="text-sm font-semibold text-charcoal/70 dark:text-sand/60">{t.tagline}</span>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-2">
          <button
            aria-label="English"
            className={`button-ghost h-9 w-9 p-0 text-lg ${language === "en" ? "!bg-ink !text-sand dark:!bg-sand dark:!text-ink" : ""}`}
            onClick={() => setLanguage("en")}
            style={{ fontFamily: "Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji" }}
          >
            🇺🇸
          </button>
          <button
            aria-label="Hebrew"
            className={`button-ghost h-9 w-9 p-0 text-lg ${language === "he" ? "!bg-ink !text-sand dark:!bg-sand dark:!text-ink" : ""}`}
            onClick={() => setLanguage("he")}
            style={{ fontFamily: "Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji" }}
          >
            🇮🇱
          </button>
          <button className="button-ghost h-9 w-9 p-0" onClick={toggleDarkMode} aria-label="Toggle theme">
            {darkMode ? <Brightness7 className="h-6 w-6" /> : <Brightness4 className="h-6 w-6" />}
          </button>
          <button className="button-ghost" onClick={onHealthCheck}>
            {t.healthCheck}
          </button>
          {isAuthenticated ? (
            <button className="button-ghost" onClick={onOpenSettings}>
              {t.account}
            </button>
          ) : null}
          {isAuthenticated ? (
            <button className="button-ghost" onClick={onSignOut}>
              {t.signOut}
            </button>
          ) : null}
        </div>
        {healthStatus !== "idle" ? (
          <span className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-sand/60">
            {healthStatus === "checking" ? t.checking : healthMessage}
          </span>
        ) : null}
      </div>
    </header>
  );
}
