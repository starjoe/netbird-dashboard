"use client";

import { useEffect, useState } from "react";
const STORAGE_KEY = "netbird-experiments";

interface ExperimentStorage {
  [experimentId: string]: string;
}

function getStoredExperiments(): ExperimentStorage {
  if (typeof window === "undefined") return {};

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

function storeExperiment(experimentId: string, variant: string): void {
  if (typeof window === "undefined") return;

  try {
    const experiments = getStoredExperiments();
    experiments[experimentId] = variant;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(experiments));
  } catch {
    // Silently fail if localStorage is not available
  }
}

function selectRandomVariant(variants: string[]): string {
  return variants[Math.floor(Math.random() * variants.length)];
}

export function useExperiment<T extends Record<string, any>>(
  experimentId: string,
  variants: T,
): [T[keyof T], string] {
  const keys = Object.keys(variants);
  const [choice, setChoice] = useState(() => chooseVariant(experimentId, keys));
  const key = choice.key;
  if (choice.id !== experimentId || (experimentId && (key ? !keys.includes(key) : keys.length > 0))) {
    setChoice(chooseVariant(experimentId, keys));
  }
  useEffect(() => {
    if (experimentId && key) storeExperiment(experimentId, key);
  }, [experimentId, key]);
  const selected = key || keys[0] || "";
  return [selected ? variants[selected] : null, selected];
}

function chooseVariant(id: string, keys: string[]) {
  if (!id || keys.length === 0) return { id, key: "" };
  const stored = getStoredExperiments()[id];
  return { id, key: keys.includes(stored) ? stored : selectRandomVariant(keys) };
}
