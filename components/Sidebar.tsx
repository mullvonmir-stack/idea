"use client";

import { CalendarDays, GraduationCap, Plus, Trash2 } from "lucide-react";
import { Module } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface SidebarProps {
  modules: Module[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({
  modules,
  activeId,
  onSelect,
  onCreate,
  onDelete,
}: SidebarProps) {
  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-ink/10 bg-cream">
      <div className="flex items-center gap-2 px-5 pb-4 pt-6">
        <GraduationCap className="h-6 w-6 text-ink" />
        <h1 className="text-lg font-semibold tracking-tight text-ink">
          Reverse Scheduler
        </h1>
      </div>

      <div className="px-3">
        <button
          onClick={onCreate}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-semibold text-ink transition hover:brightness-95 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          Neues Modul
        </button>
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-6">
        {modules.length === 0 ? (
          <p className="px-2 py-8 text-center text-sm leading-relaxed text-ink/40">
            Noch keine Module.
            <br />
            Lege dein erstes Modul an.
          </p>
        ) : (
          modules.map((m) => {
            const active = m.id === activeId;
            return (
              <div
                key={m.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelect(m.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(m.id);
                  }
                }}
                className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition ${
                  active ? "bg-ink text-cream" : "text-ink hover:bg-ink/5"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {m.name || "Unbenanntes Modul"}
                  </p>
                  <p
                    className={`flex items-center gap-1 text-xs ${
                      active ? "text-cream/60" : "text-ink/45"
                    }`}
                  >
                    <CalendarDays className="h-3 w-3" />
                    {formatDate(m.examDate)}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(m.id);
                  }}
                  className={`ml-2 shrink-0 rounded-lg p-1.5 opacity-0 transition group-hover:opacity-100 ${
                    active
                      ? "text-cream hover:bg-cream/20"
                      : "text-ink/50 hover:bg-ink/10"
                  }`}
                  aria-label="Modul loeschen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </nav>

      <div className="border-t border-ink/10 px-5 py-4 text-xs text-ink/40">
        Lokal gespeichert · 100 % offline
      </div>
    </aside>
  );
}
