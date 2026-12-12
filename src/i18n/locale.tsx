"use client";

import "dayjs/locale/de";
import "dayjs/locale/es";
import "dayjs/locale/fr";
import "dayjs/locale/ja";
import "dayjs/locale/ko";
import "dayjs/locale/pt-br";
import "dayjs/locale/zh-cn";
import "dayjs/locale/zh-tw";
import {
  createContext,
  Fragment,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { simplifiedChinese } from "./zh-CN";

export const languages = {
  en: "English",
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  "pt-BR": "Português (Brasil)",
  ja: "日本語",
  ko: "한국어",
} as const;

export type Locale = keyof typeof languages;
type TranslationCatalog = Readonly<Record<string, string>>;

const loaders = {
  "zh-TW": () => import("./messages/zh-TW.json"),
  es: () => import("./messages/es.json"),
  fr: () => import("./messages/fr.json"),
  de: () => import("./messages/de.json"),
  "pt-BR": () => import("./messages/pt-BR.json"),
  ja: () => import("./messages/ja.json"),
  ko: () => import("./messages/ko.json"),
} satisfies Record<
  Exclude<Locale, "en" | "zh-CN">,
  () => Promise<{ default: TranslationCatalog }>
>;

const catalogs = new Map<Locale, TranslationCatalog>([
  ["en", {}],
  ["zh-CN", simplifiedChinese],
]);
const loading = new Map<Locale, Promise<TranslationCatalog>>();

export function loadLocaleMessages(
  locale: Locale,
): Promise<TranslationCatalog> {
  const catalog = catalogs.get(locale);
  if (catalog) return Promise.resolve(catalog);
  const request = loading.get(locale);
  if (request) return request;
  if (locale === "en" || locale === "zh-CN") return Promise.resolve({});

  const load = loaders[locale]()
    .then(({ default: messages }) => {
      catalogs.set(locale, messages);
      return messages;
    })
    .finally(() => loading.delete(locale));
  loading.set(locale, load);
  return load;
}

const storageKey = "netbird-locale";
const changedEvent = "netbird-locale-changed";
let fallback: Locale = "en";
let selection = 0;

const serverLocale = (): Locale => "en";
const supported = (value: unknown): value is Locale =>
  typeof value === "string" && Object.hasOwn(languages, value);

function browserLocale(): Locale {
  try {
    const value = window.localStorage.getItem(storageKey);
    return supported(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function availableLocale(): Locale {
  const locale = browserLocale();
  return catalogs.has(locale) ? locale : "en";
}

function subscribe(listener: () => void) {
  const update = () => {
    const locale = browserLocale();
    if (catalogs.has(locale)) listener();
    else void loadLocaleMessages(locale).then(listener, listener);
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      selection++;
      update();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(changedEvent, update);
  update();
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changedEvent, update);
  };
}

function setLocale(value: string) {
  if (!supported(value)) return;
  const currentSelection = ++selection;
  const save = () => {
    if (selection !== currentSelection) return;
    fallback = value;
    try {
      window.localStorage.setItem(storageKey, value);
    } catch {
      // A blocked storage policy still allows a language choice in this tab.
    }
    window.dispatchEvent(new Event(changedEvent));
  };
  if (catalogs.has(value)) save();
  else void loadLocaleMessages(value).then(save, () => {});
}

type Variables = Record<string, string | number>;
type RichVariables = Record<string, ReactNode>;
export function translate(locale: Locale, text: string, variables?: Variables) {
  const messages = catalogs.get(locale);
  const template =
    messages && Object.hasOwn(messages, text) ? messages[text] : text;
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
  const locale = useSyncExternalStore(subscribe, availableLocale, serverLocale);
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
