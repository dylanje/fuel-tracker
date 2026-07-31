import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";
import en from "./locales/en.json";

// Add new languages here as they're translated — same keys, new file.
// e.g. import es from "./locales/es.json";
const resources = {
  en: { translation: en },
};

const deviceLanguage = Localization.getLocales()[0]?.languageCode ?? "en";

i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage in resources ? deviceLanguage : "en",
  fallbackLng: "en",
  interpolation: {
    escapeValue: false, // React already escapes output
  },
});

export default i18n;
