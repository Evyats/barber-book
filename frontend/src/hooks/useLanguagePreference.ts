import { useEffect, useMemo, useState } from "react";
import {
  dateFnsLocaleByLanguage,
  localeByLanguage,
  translations,
  type Language
} from "@/features/i18n/translations";

export function useLanguagePreference() {
  const [language, setLanguage] = useState<Language>("en");
  const t = translations[language];
  const locale = localeByLanguage[language];
  const dateFnsLocale = dateFnsLocaleByLanguage[language];
  const isHebrew = useMemo(() => language === "he", [language]);

  useEffect(() => {
    document.documentElement.lang = language === "he" ? "he" : "en";
    document.documentElement.dir = language === "he" ? "rtl" : "ltr";
  }, [language]);

  return { language, setLanguage, t, locale, dateFnsLocale, isHebrew };
}
