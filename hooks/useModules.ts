"use client";

import { useCallback, useEffect, useState } from "react";
import { Module } from "@/lib/types";
import { loadModules, saveModules } from "@/lib/storage";
import { uid } from "@/lib/utils";

/** Standard-Klausurdatum: ca. 6 Wochen in der Zukunft (yyyy-mm-dd). */
function defaultExamDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7 * 6);
  return d.toISOString().slice(0, 10);
}

/** Erzeugt ein leeres Modul mit sinnvollen Defaults. */
export function createEmptyModule(): Module {
  return {
    id: uid(),
    name: "Neues Modul",
    examDate: defaultExamDate(),
    hoursPerWeek: 6,
    targetGrade: 2.0,
    topics: [],
    completedTopics: [],
    plan: null,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Verwaltet die Liste der Module und synchronisiert sie mit dem localStorage.
 * `hydrated` zeigt an, dass die Daten aus dem Browser geladen wurden
 * (verhindert Hydration-Mismatches beim ersten Render).
 */
export function useModules() {
  const [modules, setModules] = useState<Module[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Initiales Laden aus dem localStorage (nur im Browser).
  useEffect(() => {
    const stored = loadModules();
    setModules(stored);
    setActiveId(stored[0]?.id ?? null);
    setHydrated(true);
  }, []);

  // Aenderungen persistieren – erst nach der Hydration.
  useEffect(() => {
    if (hydrated) saveModules(modules);
  }, [modules, hydrated]);

  // Aktive Auswahl gueltig halten (z. B. nach dem Loeschen).
  useEffect(() => {
    if (!hydrated) return;
    if (activeId && !modules.some((m) => m.id === activeId)) {
      setActiveId(modules[0]?.id ?? null);
    }
  }, [modules, activeId, hydrated]);

  const createModule = useCallback(() => {
    const m = createEmptyModule();
    setModules((prev) => [m, ...prev]);
    setActiveId(m.id);
  }, []);

  const updateModule = useCallback((id: string, patch: Partial<Module>) => {
    setModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    );
  }, []);

  const deleteModule = useCallback((id: string) => {
    setModules((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const activeModule = modules.find((m) => m.id === activeId) ?? null;

  return {
    modules,
    activeModule,
    activeId,
    hydrated,
    setActiveId,
    createModule,
    updateModule,
    deleteModule,
  };
}
