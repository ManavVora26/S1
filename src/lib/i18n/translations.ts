import en from "@/messages/en.json";
import hi from "@/messages/hi.json";
import gu from "@/messages/gu.json";

export type SupportedLocale = "EN" | "HI" | "GU";

export type TranslationDict = typeof en;

const DICTS: Record<SupportedLocale, TranslationDict> = {
  EN: en,
  HI: hi,
  GU: gu,
};

export function normalizeLocale(value?: string | null): SupportedLocale {
  if (!value) return "EN";
  const upper = value.toUpperCase();
  if (upper === "HI" || upper === "GU" || upper === "EN") {
    return upper;
  }
  return "EN";
}

export function getTranslations(locale: SupportedLocale = "EN"): TranslationDict {
  return DICTS[locale] ?? DICTS.EN;
}

export const LOCALE_OPTIONS: { code: SupportedLocale; label: string; nativeLabel: string }[] = [
  { code: "EN", label: "English", nativeLabel: "English" },
  { code: "HI", label: "Hindi", nativeLabel: "हिंदी" },
  { code: "GU", label: "Gujarati", nativeLabel: "ગુજરાતી" },
];
