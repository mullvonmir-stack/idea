// Zentrale Typdefinitionen der App.

export interface Topic {
  id: string;
  name: string;
}

export interface WeekPlan {
  /** 1-basierte Wochennummer (Woche 1 = aktuelle Woche). */
  weekNumber: number;
  /** ISO-String des Wochenstarts. */
  startDate: string;
  /** ISO-String des Wochenendes. */
  endDate: string;
  /** Ist dies eine reine Puffer-/Wiederholungswoche? */
  isBuffer: boolean;
  /** Beschriftung der Pufferwoche. */
  bufferLabel?: string;
  /** Den Themenbloecken dieser Woche zugeordnete Themen. */
  topics: Topic[];
  /** Visuell hervorgehobene "straffe" Woche bei erhoehtem Risiko. */
  isTight: boolean;
}

export interface StudyPlan {
  /** ISO-Zeitpunkt der Generierung. */
  generatedAt: string;
  /** Liegt das Klausurdatum in der Vergangenheit / heute? */
  examInPast: boolean;
  /** Verbleibende Wochen bis zur Klausur (aufgerundet). */
  totalWeeks: number;
  /** Anzahl reiner Lern-Wochen (ohne Puffer). */
  studyWeeks: number;
  /** Anzahl der freigehaltenen Puffer-Wochen. */
  bufferWeeks: number;
  /** Anzahl der Themenbloecke zum Generierungszeitpunkt. */
  topicCount: number;
  /** Gesamte verfuegbare Lernzeit in Stunden. */
  totalHours: number;
  /** Durchschnittliche Stunden pro Thema. */
  hoursPerTopic: number;
  /** Ist der Plan zeitlich riskant (< 2 Std/Thema)? */
  isRisky: boolean;
  /** Warnhinweis bei Risiko. */
  riskMessage?: string;
  /** Woechentliche Aufschluesselung des Plans. */
  weeks: WeekPlan[];
}

export interface Module {
  id: string;
  name: string;
  /** Klausurdatum im Format yyyy-mm-dd. */
  examDate: string;
  /** Verfuegbare Lernzeit pro Woche in Stunden (1-20). */
  hoursPerWeek: number;
  /** Ziel-Note (1.0 - 4.0). */
  targetGrade: number;
  topics: Topic[];
  /** IDs bereits abgeschlossener Themen (Fortschritt). */
  completedTopics: string[];
  /** Zuletzt generierter Plan oder null. */
  plan: StudyPlan | null;
  /** ISO-Zeitpunkt der Erstellung. */
  createdAt: string;
}

/** Auswaehlbare Ziel-Noten im klassischen deutschen Notenschema. */
export const GRADE_OPTIONS = [
  1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0,
];

export const HOURS_MIN = 1;
export const HOURS_MAX = 20;
