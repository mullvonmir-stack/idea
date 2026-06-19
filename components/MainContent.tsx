"use client";

import { CalendarRange, Plus } from "lucide-react";
import { Module } from "@/lib/types";
import ModuleForm from "./ModuleForm";
import PlanView from "./PlanView";

interface MainContentProps {
  module: Module | null;
  onUpdate: (patch: Partial<Module>) => void;
  onGenerate: () => void;
  onToggleTopic: (topicId: string) => void;
  onCreate: () => void;
}

export default function MainContent({
  module,
  onUpdate,
  onGenerate,
  onToggleTopic,
  onCreate,
}: MainContentProps) {
  if (!module) {
    return (
      <main className="flex h-full flex-1 items-center justify-center overflow-y-auto px-8">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink/5">
            <CalendarRange className="h-7 w-7 text-ink/60" />
          </div>
          <h2 className="text-xl font-semibold text-ink">
            Plane rueckwaerts vom Klausurtag
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/50">
            Lege ein Modul an, trage Klausurdatum, Lernzeit und Themen ein – und
            erhalte einen massgeschneiderten Wochenplan. Alles bleibt lokal in
            deinem Browser.
          </p>
          <button
            onClick={onCreate}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-sage px-5 py-3 text-sm font-semibold text-ink transition hover:brightness-95 active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" />
            Erstes Modul anlegen
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl px-8 py-10">
        <ModuleForm
          module={module}
          onUpdate={onUpdate}
          onGenerate={onGenerate}
        />
        {module.plan && (
          <PlanView
            module={module}
            plan={module.plan}
            onToggleTopic={onToggleTopic}
          />
        )}
      </div>
    </main>
  );
}
