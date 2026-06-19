"use client";

import Sidebar from "@/components/Sidebar";
import MainContent from "@/components/MainContent";
import { useModules } from "@/hooks/useModules";
import { generatePlan } from "@/lib/planAlgorithm";

export default function Home() {
  const {
    modules,
    activeModule,
    activeId,
    hydrated,
    setActiveId,
    createModule,
    updateModule,
    deleteModule,
  } = useModules();

  function handleGenerate() {
    if (!activeModule) return;
    const plan = generatePlan(activeModule);
    updateModule(activeModule.id, { plan });
  }

  function handleToggleTopic(topicId: string) {
    if (!activeModule) return;
    const done = activeModule.completedTopics.includes(topicId);
    updateModule(activeModule.id, {
      completedTopics: done
        ? activeModule.completedTopics.filter((t) => t !== topicId)
        : [...activeModule.completedTopics, topicId],
    });
  }

  // Bis localStorage geladen ist: schlichter Ladezustand (kein Hydration-Flicker).
  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-cream text-ink/40">
        <span className="animate-pulse text-sm">Lädt…</span>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-cream">
      <Sidebar
        modules={modules}
        activeId={activeId}
        onSelect={setActiveId}
        onCreate={createModule}
        onDelete={deleteModule}
      />
      <MainContent
        module={activeModule}
        onUpdate={(patch) =>
          activeModule && updateModule(activeModule.id, patch)
        }
        onGenerate={handleGenerate}
        onToggleTopic={handleToggleTopic}
        onCreate={createModule}
      />
    </div>
  );
}
