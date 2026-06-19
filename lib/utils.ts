// Kleine Hilfsfunktionen ohne Abhaengigkeiten.

/** Erzeugt eine eindeutige ID (mit Fallback fuer aeltere Umgebungen). */
export function uid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const fullDateFmt = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const dayMonthFmt = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "short",
});

/** Formatiert ein ISO-Datum als "TT.MM.JJJJ". */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "–";
  return fullDateFmt.format(d);
}

/** Formatiert ein ISO-Datum als "TT. Mon". */
export function formatDayMonth(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "–";
  return dayMonthFmt.format(d);
}

/** Deutsche Notendarstellung mit Komma, z. B. "1,7". */
export function gradeLabel(grade: number): string {
  return grade.toFixed(1).replace(".", ",");
}
