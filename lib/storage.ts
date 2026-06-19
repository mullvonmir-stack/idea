// Persistenz der Module im localStorage des Browsers.

import { Module } from "./types";

const STORAGE_KEY = "reverse-scheduler:modules:v1";

/** Laedt alle gespeicherten Module. Liefert [] bei fehlenden/ungueltigen Daten. */
export function loadModules(): Module[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Module[];
  } catch {
    return [];
  }
}

/** Speichert alle Module. Fehler (z. B. Quota) werden still ignoriert. */
export function saveModules(modules: Module[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(modules));
  } catch {
    // Speicherfehler bewusst ignorieren – die App bleibt funktionsfaehig.
  }
}
