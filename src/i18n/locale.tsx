"use client";

import {
  createContext,
  Fragment,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { simplifiedChinese } from "./zh-CN";

export type Locale = "en" | "zh-CN";
export const languages = {
  en: "English",
  "zh-CN": "简体中文",
} satisfies Record<Locale, string>;
const storageKey = "netbird-locale";
const changedEvent = "netbird-locale-changed";
let fallback: Locale = "en";

const serverLocale = (): Locale => "en";
const supported = (value: unknown): value is Locale =>
  value === "en" || value === "zh-CN";

function browserLocale(): Locale {
  try {
    const value = window.localStorage.getItem(storageKey);
    return supported(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, listener);
  };
}

function setLocale(value: string) {
  if (!supported(value)) return;
  fallback = value;
  try {
    window.localStorage.setItem(storageKey, value);
  } catch {
    // A blocked storage policy still allows a language choice in this tab.
  }
  window.dispatchEvent(new Event(changedEvent));
}

type Variables = Record<string, string | number>;
type RichVariables = Record<string, ReactNode>;
export function translate(locale: Locale, text: string, variables?: Variables) {
  const template =
    locale === "zh-CN" && Object.hasOwn(simplifiedChinese, text)
      ? simplifiedChinese[text]
      : text;
  return variables
    ? template.replace(/\{(\w+)\}/g, (placeholder, name: string) =>
        Object.hasOwn(variables, name) ? String(variables[name]) : placeholder,
      )
    : template;
}

export function translateRich(
  locale: Locale,
  text: string,
  values: RichVariables,
) {
  return translate(locale, text)
    .split(/(\{\w+\})/)
    .map((part, index) => {
      const key = part.slice(1, -1);
      return part.startsWith("{") && Object.hasOwn(values, key) ? (
        <Fragment key={index}>{values[key]}</Fragment>
      ) : (
        part
      );
    });
}

const LocaleContext = createContext({
  locale: "en" as Locale,
  setLocale,
  t: (text: string, variables?: Variables) => translate("en", text, variables),
  rich: (text: string, values: RichVariables) =>
    translateRich("en", text, values),
});

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, browserLocale, serverLocale);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const context = useMemo(
    () => ({
      locale,
      setLocale,
      t: (text: string, variables?: Variables) =>
        translate(locale, text, variables),
      rich: (text: string, values: RichVariables) =>
        translateRich(locale, text, values),
    }),
    [locale],
  );
  return (
    <LocaleContext.Provider value={context}>{children}</LocaleContext.Provider>
  );
}

export const useLocale = () => useContext(LocaleContext);
