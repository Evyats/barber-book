import { enUS, he as heLocale } from "date-fns/locale";
import type { Locale } from "date-fns";

export type Language = "en" | "he";

export type TranslationMap = {
  appName: string;
  appNameAlt: string;
  tagline: string;
  checking: string;
  backendOnline: string;
  backendUnexpected: string;
  backendOffline: string;
  healthCheck: string;
  account: string;
  signOut: string;
  nextAvailableTitle: string;
  nextAvailableCopy: string;
  avgServiceTime: string;
  openHours: string;
  openDays: string;
  sundayThursday: string;
  welcomeBack: string;
  createAccountTitle: string;
  signUp: string;
  signIn: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  createAccount: string;
  bookAppointment: string;
  slots30: string;
  chooseDateTimeError: string;
  dateTime: string;
  timeSlots: string;
  service: string;
  notes: string;
  bookNow: string;
  bookedSuccessfully: string;
  appointmentScheduledCopy: string;
  details: string;
  when: string;
  noNotes: string;
  detailsFallback: string;
  backToHomepage: string;
  bookAnother: string;
  appointmentCanceled: string;
  appointmentRemovedCopy: string;
  accountSettings: string;
  back: string;
  settingsCopy: string;
  changesSaved: string;
  saveChanges: string;
  yourAppointments: string;
  loading: string;
  noAppointments: string;
  cancel: string;
  cancelAppointment: string;
  keep: string;
  yesCancel: string;
};

export const translations: Record<Language, TranslationMap> = {
  en: {
    appName: "BarberBook",
    appNameAlt: "BarberBook",
    tagline: "Schedule with ease.",
    checking: "Checking...",
    backendOnline: "Backend online",
    backendUnexpected: "Unexpected response",
    backendOffline: "Backend offline",
    healthCheck: "Health check",
    account: "Account",
    signOut: "Sign out",
    nextAvailableTitle: "Next available chair",
    nextAvailableCopy: "Keep your cuts on track. Book in seconds and get back to your day.",
    avgServiceTime: "Average service time",
    openHours: "Open hours",
    openDays: "Days open",
    sundayThursday: "Sunday - Thursday",
    welcomeBack: "Welcome back",
    createAccountTitle: "Create your account",
    signUp: "Sign up",
    signIn: "Sign in",
    email: "Email",
    password: "Password",
    fullName: "Full name",
    phone: "Phone",
    createAccount: "Create account",
    bookAppointment: "Book an appointment",
    slots30: "30-min slots",
    chooseDateTimeError: "Please choose a date and time.",
    dateTime: "Date & time",
    timeSlots: "Available times",
    service: "Service",
    notes: "Notes",
    bookNow: "Book now",
    bookedSuccessfully: "Booked successfully",
    appointmentScheduledCopy: "Your appointment has been scheduled. We will see you soon.",
    details: "Details",
    when: "When",
    noNotes: "No notes",
    detailsFallback: "We couldn't load the details. Please check your appointments on the home page.",
    backToHomepage: "Back to homepage",
    bookAnother: "Book another",
    appointmentCanceled: "Appointment canceled",
    appointmentRemovedCopy: "Your appointment has been removed from the schedule.",
    accountSettings: "Account settings",
    back: "Back",
    settingsCopy: "Update your name, email, and phone number. Password changes are disabled.",
    changesSaved: "Changes saved.",
    saveChanges: "Save changes",
    yourAppointments: "Your appointments",
    loading: "Loading...",
    noAppointments: "No appointments yet. Book your first one.",
    cancel: "Cancel",
    cancelAppointment: "Cancel appointment?",
    keep: "Keep",
    yesCancel: "Yes, cancel"
  },
  he: {
    appName: "BarberBook",
    appNameAlt: "ברברבוק",
    tagline: "קבעו תור בקלות.",
    checking: "בודק...",
    backendOnline: "השרת זמין",
    backendUnexpected: "תגובה לא צפויה",
    backendOffline: "השרת לא זמין",
    healthCheck: "בדיקת מערכת",
    account: "חשבון",
    signOut: "התנתק",
    nextAvailableTitle: "התור הבא",
    nextAvailableCopy: "שמרו על קצב התספורות. קבעו תור בשניות וחזרו ליום שלכם.",
    avgServiceTime: "משך שירות ממוצע",
    openHours: "שעות פעילות",
    openDays: "ימי פעילות",
    sundayThursday: "ראשון - חמישי",
    welcomeBack: "ברוך שובך",
    createAccountTitle: "יצירת חשבון",
    signUp: "הרשמה",
    signIn: "כניסה",
    email: "אימייל",
    password: "סיסמה",
    fullName: "שם מלא",
    phone: "טלפון",
    createAccount: "צור חשבון",
    bookAppointment: "קביעת תור",
    slots30: "משבצות של 30 דק'",
    chooseDateTimeError: "אנא בחרו תאריך ושעה.",
    dateTime: "תאריך ושעה",
    timeSlots: "שעות זמינות",
    service: "שירות",
    notes: "הערות",
    bookNow: "קבע תור",
    bookedSuccessfully: "התור נקבע בהצלחה",
    appointmentScheduledCopy: "התור נקבע. נתראה בקרוב.",
    details: "פרטים",
    when: "מתי",
    noNotes: "ללא הערות",
    detailsFallback: "לא הצלחנו לטעון את הפרטים. בדקו את התורים בדף הבית.",
    backToHomepage: "חזרה לדף הבית",
    bookAnother: "קבע תור נוסף",
    appointmentCanceled: "התור בוטל",
    appointmentRemovedCopy: "התור הוסר מהמערכת.",
    accountSettings: "הגדרות חשבון",
    back: "חזרה",
    settingsCopy: "עדכנו שם, אימייל ומספר טלפון. שינוי סיסמה אינו זמין.",
    changesSaved: "השינויים נשמרו.",
    saveChanges: "שמירת שינויים",
    yourAppointments: "התורים שלך",
    loading: "טוען...",
    noAppointments: "אין תורים עדיין. קבעו את הראשון.",
    cancel: "בטל",
    cancelAppointment: "לבטל את התור?",
    keep: "השאר",
    yesCancel: "כן, בטל"
  }
};

export const localeByLanguage: Record<Language, string> = {
  en: "en-US",
  he: "he-IL"
};

export const dateFnsLocaleByLanguage: Record<Language, Locale> = {
  en: enUS,
  he: heLocale
};
