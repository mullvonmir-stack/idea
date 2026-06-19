# Reverse Scheduler

Eine extrem minimalistische, ästhetische Produktivitäts-App für Studierende.
Sie berechnet aus **Klausurdatum**, **wöchentlicher Lernzeit** und **Wunsch-Note**
einen maßgeschneiderten Lernplan – rein mathematisch, vollständig lokal und
**ohne externe API-Kosten**.

## Features

- **Reverse-Scheduling**: Der Plan wird rückwärts vom Klausurtag berechnet.
- **Module-Sidebar**: Mehrere Fächer parallel verwalten.
- **Tag-basierte Themenblöcke**: Thema eintippen, mit **Enter** als Tag hinzufügen.
- **Puffer-Logik für Top-Noten**: Bei Ziel-Note ≤ 1,7 werden Wiederholungswochen
  (»Active Recall & Intensiv-Wiederholung«) automatisch freigehalten.
- **Risiko-Warnung**: Bei < 2 Stunden pro Thema erscheint ein gelber Hinweis und
  die straffsten Wochen werden hervorgehoben.
- **Fortschritts-Tracking**: Themen abhaken, Fortschrittsbalken in Salbeigrün.
- **localStorage**: Module und Pläne überleben einen Page-Refresh.

## Vorschau

| Modul + Lernplan | Risiko-Warnung | Leerzustand |
| --- | --- | --- |
| ![Hauptansicht mit Lernplan](docs/screenshot-main.png) | ![Risiko-Warnung bei straffem Zeitplan](docs/screenshot-risk.png) | ![Leerzustand](docs/screenshot-empty.png) |

Der vollständige Plan inkl. der freigehaltenen Puffer-Wochen:
![Vollständiger Lernplan](docs/screenshot-plan.png)

> Die Screenshots wurden mit [`scripts/screenshot.js`](scripts/screenshot.js)
> automatisch aus der laufenden App erzeugt (Headless-Chromium).

## Tech-Stack

- [Next.js 14](https://nextjs.org/) (App Router, `'use client'`)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide React](https://lucide.dev/) (Icons)
- TypeScript

## Farb-Theme

| Rolle | Farbe |
| --- | --- |
| Hintergrund (Creme-Beige) | `#FDFBF7` |
| Texte / Karten (Dunkelblau) | `#1E293B` |
| Akzent (Salbeigrün) | `#86EFAC` |

## Schnellstart

```bash
npm install
npm run dev
```

Anschließend [http://localhost:3000](http://localhost:3000) im Browser öffnen.

Produktiv-Build:

```bash
npm run build
npm run start
```

## Der Plan-Algorithmus

Die gesamte Logik liegt in [`lib/planAlgorithm.ts`](lib/planAlgorithm.ts) und ist
frei von Seiteneffekten (der Referenzzeitpunkt ist injizierbar, was Tests
erleichtert):

1. **Verbleibende Wochen** = `ceil((Klausur − heute) / 1 Woche)`, mindestens 1.
2. **Puffer-Logik** (nur bei Ziel-Note ≤ 1,7):
   - mehr als 4 Wochen Zeit → die **letzten 2 Wochen** komplett frei,
   - sonst → die **letzten 20 %** der verbleibenden Zeit als Puffer.
   - Es bleibt immer mindestens eine echte Lern-Woche erhalten.
3. **Themenverteilung**: chronologisch und gleichmäßig auf die Lern-Wochen.
4. **Risiko-Check**: `Gesamt-Lernzeit (verbleibende Wochen × Std/Woche) ÷ Themen`.
   Liegt das Ergebnis unter **2 Std/Thema**, wird der Plan als riskant markiert.

## Projektstruktur

```
app/
  layout.tsx          # Root-Layout + Metadaten + globale Styles
  page.tsx            # Verdrahtung von Sidebar & Hauptbereich (Client)
  globals.css         # Tailwind + Theme + Slider-/Scrollbar-Styling
components/
  Sidebar.tsx         # Modulliste + "Neues Modul"
  MainContent.tsx     # Aktives Modul (Formular + Plan) / Leerzustand
  ModuleForm.tsx      # Eingabeformular inkl. Tag-Input
  PlanView.tsx        # Darstellung des generierten Plans
hooks/
  useModules.ts       # State + localStorage-Synchronisation
lib/
  planAlgorithm.ts    # Reine Berechnungslogik des Lernplans
  storage.ts          # localStorage laden/speichern
  types.ts            # Typdefinitionen + Konstanten
  utils.ts            # ID-/Datums-/Formatierungshelfer
```

Alle Daten bleiben im Browser – es werden keine Server-Requests durchgeführt.
