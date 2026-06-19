"use client";

import { KeyboardEvent, ReactNode, useState } from "react";
import {
  CalendarDays,
  Clock,
  Hash,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import {
  GRADE_OPTIONS,
  HOURS_MAX,
  HOURS_MIN,
  Module,
  Topic,
} from "@/lib/types";
import { gradeLabel, uid } from "@/lib/utils";

interface ModuleFormProps {
  module: Module;
  onUpdate: (patch: Partial<Module>) => void;
  onGenerate: () => void;
}

export default function ModuleForm({
  module,
  onUpdate,
  onGenerate,
}: ModuleFormProps) {
  const [topicDraft, setTopicDraft] = useState("");

  function addTopic() {
    const name = topicDraft.trim();
    if (!name) return;
    const topic: Topic = { id: uid(), name };
    onUpdate({ topics: [...module.topics, topic] });
    setTopicDraft("");
  }

  function handleTopicKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      addTopic();
    } else if (
      e.key === "Backspace" &&
      topicDraft === "" &&
      module.topics.length > 0
    ) {
      // Komfort: leeres Feld + Backspace entfernt das zuletzt hinzugefuegte Thema.
      removeTopic(module.topics[module.topics.length - 1].id);
    }
  }

  function removeTopic(id: string) {
    onUpdate({
      topics: module.topics.filter((t) => t.id !== id),
      completedTopics: module.completedTopics.filter((c) => c !== id),
    });
  }

  return (
    <div className="space-y-6">
      {/* Modulname als grosse, inline editierbare Ueberschrift */}
      <input
        value={module.name}
        onChange={(e) => onUpdate({ name: e.target.value })}
        placeholder="Modulname (z. B. Analysis II)"
        className="w-full bg-transparent text-3xl font-bold tracking-tight text-ink placeholder:text-ink/25 focus:outline-none"
        aria-label="Modulname"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        {/* Klausurdatum */}
        <Field icon={<CalendarDays className="h-3.5 w-3.5" />} label="Klausurdatum">
          <input
            type="date"
            value={module.examDate}
            onChange={(e) => onUpdate({ examDate: e.target.value })}
            className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink focus:border-ink/40 focus:outline-none"
          />
        </Field>

        {/* Ziel-Note */}
        <Field icon={<Target className="h-3.5 w-3.5" />} label="Ziel-Note">
          <select
            value={module.targetGrade}
            onChange={(e) =>
              onUpdate({ targetGrade: parseFloat(e.target.value) })
            }
            className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink focus:border-ink/40 focus:outline-none"
          >
            {GRADE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {gradeLabel(g)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {/* Verfuegbare Zeit pro Woche */}
      <Field
        icon={<Clock className="h-3.5 w-3.5" />}
        label="Verfuegbare Zeit pro Woche"
      >
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={HOURS_MIN}
            max={HOURS_MAX}
            step={1}
            value={module.hoursPerWeek}
            onChange={(e) =>
              onUpdate({ hoursPerWeek: parseInt(e.target.value, 10) })
            }
            className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-ink/10 accent-sage"
            aria-label="Stunden pro Woche"
          />
          <span className="w-16 shrink-0 text-right text-sm font-semibold text-ink">
            {module.hoursPerWeek} Std
          </span>
        </div>
      </Field>

      {/* Themenbloecke */}
      <Field
        icon={<Hash className="h-3.5 w-3.5" />}
        label="Themenbloecke (Enter zum Hinzufuegen)"
      >
        <div className="rounded-xl border border-ink/15 bg-white p-2.5 focus-within:border-ink/40">
          {module.topics.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {module.topics.map((t) => (
                <span
                  key={t.id}
                  className="inline-flex items-center gap-1 rounded-lg bg-ink/5 px-2.5 py-1 text-xs font-medium text-ink"
                >
                  {t.name}
                  <button
                    onClick={() => removeTopic(t.id)}
                    className="text-ink/40 transition hover:text-ink"
                    aria-label={`Thema "${t.name}" entfernen`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
          <input
            value={topicDraft}
            onChange={(e) => setTopicDraft(e.target.value)}
            onKeyDown={handleTopicKey}
            placeholder="Thema eingeben und Enter druecken…"
            className="w-full bg-transparent px-1 py-1 text-sm text-ink placeholder:text-ink/30 focus:outline-none"
          />
        </div>
      </Field>

      {/* Plan generieren */}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          onClick={onGenerate}
          className="inline-flex items-center gap-2 rounded-xl bg-sage px-5 py-3 text-sm font-semibold text-ink shadow-sm transition hover:brightness-95 active:scale-[0.99]"
        >
          <Sparkles className="h-4 w-4" />
          {module.plan ? "Plan neu generieren" : "Plan generieren"}
        </button>
        {module.topics.length === 0 && (
          <span className="text-xs text-ink/40">
            Tipp: Fuege Themenbloecke hinzu fuer einen genaueren Plan.
          </span>
        )}
      </div>
    </div>
  );
}

function Field({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink/50">
        {icon}
        {label}
      </span>
      {children}
    </label>
  );
}
