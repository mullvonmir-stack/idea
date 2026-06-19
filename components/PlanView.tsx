"use client";

import {
  AlertTriangle,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  Circle,
  Coffee,
  RefreshCw,
} from "lucide-react";
import { Module, StudyPlan } from "@/lib/types";
import { formatDayMonth } from "@/lib/utils";

interface PlanViewProps {
  module: Module;
  plan: StudyPlan;
  onToggleTopic: (topicId: string) => void;
}

export default function PlanView({ module, plan, onToggleTopic }: PlanViewProps) {
  const total = module.topics.length;
  const completed = module.completedTopics.filter((id) =>
    module.topics.some((t) => t.id === id),
  ).length;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Wurden Themen seit der Generierung veraendert? Dann Plan veraltet.
  const planTopicIds = plan.weeks.flatMap((w) => w.topics.map((t) => t.id));
  const currentIds = module.topics.map((t) => t.id);
  const outdated =
    planTopicIds.length !== currentIds.length ||
    planTopicIds.some((id) => !currentIds.includes(id)) ||
    currentIds.some((id) => !planTopicIds.includes(id));

  return (
    <section className="mt-12">
      <div className="mb-5 flex items-center gap-2">
        <CalendarRange className="h-5 w-5 text-ink" />
        <h2 className="text-lg font-semibold text-ink">Dein Lernplan</h2>
      </div>

      {/* Zusammenfassung – dunkelblaue Karte */}
      <div className="rounded-2xl bg-ink p-6 text-cream">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="Wochen gesamt" value={`${plan.totalWeeks}`} />
          <Stat label="Lern-Wochen" value={`${plan.studyWeeks}`} />
          <Stat label="Puffer-Wochen" value={`${plan.bufferWeeks}`} />
          <Stat
            label="Std / Thema"
            value={total > 0 ? plan.hoursPerTopic.toFixed(1) : "–"}
          />
        </div>

        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-xs text-cream/70">
            <span>Fortschritt</span>
            <span>
              {completed}/{total} Themen · {percent} %
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-cream/15">
            <div
              className="h-full rounded-full bg-sage transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Hinweise */}
      {plan.examInPast && (
        <Notice tone="amber" icon={<CalendarClock className="h-4 w-4" />}>
          Das Klausurdatum liegt in der Vergangenheit oder ist heute. Der Plan
          zeigt eine letzte Intensiv-Woche.
        </Notice>
      )}

      {plan.isRisky && plan.riskMessage && (
        <Notice tone="amber" icon={<AlertTriangle className="h-4 w-4" />}>
          {plan.riskMessage}
        </Notice>
      )}

      {outdated && (
        <Notice tone="ink" icon={<RefreshCw className="h-4 w-4" />}>
          Die Themen wurden seit der letzten Generierung geaendert. Generiere den
          Plan neu, um ihn zu aktualisieren.
        </Notice>
      )}

      {/* Wochen-Aufschluesselung */}
      <div className="mt-6 space-y-3">
        {plan.weeks.map((w) => (
          <div
            key={w.weekNumber}
            className={`rounded-2xl border p-4 transition ${
              w.isBuffer
                ? "border-sage/60 bg-sage/15"
                : w.isTight
                  ? "border-amber-300 bg-amber-50"
                  : "border-ink/10 bg-white"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${
                    w.isBuffer ? "bg-sage text-ink" : "bg-ink text-cream"
                  }`}
                >
                  {w.weekNumber}
                </span>
                <span className="text-sm font-medium text-ink">
                  Woche {w.weekNumber}
                </span>
              </div>
              <span className="text-xs text-ink/45">
                {formatDayMonth(w.startDate)} – {formatDayMonth(w.endDate)}
              </span>
            </div>

            {w.isBuffer ? (
              <div className="mt-3 flex items-center gap-2 text-sm font-medium text-ink/80">
                <Coffee className="h-4 w-4" />
                {w.bufferLabel}
              </div>
            ) : w.topics.length === 0 ? (
              <p className="mt-3 text-sm text-ink/40">
                Freie Woche – Wiederholung &amp; Vertiefung
              </p>
            ) : (
              <ul className="mt-3 space-y-1">
                {w.topics.map((t) => {
                  const done = module.completedTopics.includes(t.id);
                  return (
                    <li key={t.id}>
                      <button
                        onClick={() => onToggleTopic(t.id)}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-ink transition hover:bg-ink/5"
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-ink/30" />
                        )}
                        <span className={done ? "text-ink/40 line-through" : ""}>
                          {t.name}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {w.isTight && (
              <p className="mt-2 flex items-center gap-1 px-2 text-xs font-medium text-amber-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                Straffe Woche – Kern-Themen priorisieren
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-2xl font-semibold leading-none">{value}</p>
      <p className="mt-1.5 text-xs text-cream/60">{label}</p>
    </div>
  );
}

function Notice({
  tone,
  icon,
  children,
}: {
  tone: "amber" | "ink";
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  const styles =
    tone === "amber"
      ? "border-amber-300 bg-amber-100 text-amber-900"
      : "border-ink/15 bg-ink/5 text-ink/80";
  return (
    <div
      className={`mt-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${styles}`}
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span>{children}</span>
    </div>
  );
}
