// Lokaler Reverse-Scheduler – rein mathematische Plan-Generierung.
// Es werden keine externen APIs benoetigt.

import { Module, StudyPlan, Topic, WeekPlan } from "./types";

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MS_PER_WEEK = 7 * MS_PER_DAY;

/** Schwelle (Stunden/Thema), unterhalb derer der Plan als riskant gilt. */
export const RISK_THRESHOLD_HOURS = 2;

export const RISK_MESSAGE =
  "Achtung: Sehr straffer Zeitplan – Erhoehtes Risiko. Fokus auf Kern-Themen setzen!";

export const BUFFER_LABEL = "Active Recall & Intensiv-Wiederholung";

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/**
 * Verteilt die Themen chronologisch und moeglichst gleichmaessig auf
 * `weeks` Lern-Wochen. Die Reihenfolge der Themen bleibt erhalten.
 */
function distributeTopics(topics: Topic[], weeks: number): Topic[][] {
  const buckets: Topic[][] = Array.from({ length: Math.max(weeks, 0) }, () => []);
  if (weeks <= 0 || topics.length === 0) return buckets;

  topics.forEach((topic, index) => {
    // Proportionale Zuordnung: gleichmaessige, chronologische Verteilung.
    const weekIndex = Math.min(
      weeks - 1,
      Math.floor((index * weeks) / topics.length),
    );
    buckets[weekIndex].push(topic);
  });

  return buckets;
}

/**
 * Erzeugt aus den Modul-Parametern einen kompletten Lernplan.
 *
 * @param module Das Modul mit Klausurdatum, Stunden/Woche, Ziel-Note, Themen.
 * @param now    Referenzzeitpunkt (Standard: jetzt) – injizierbar fuer Tests.
 */
export function generatePlan(module: Module, now: Date = new Date()): StudyPlan {
  const today = startOfDay(now);
  const exam = startOfDay(new Date(module.examDate));

  // 1) Verbleibende Wochen bis zur Klausur, aufgerundet, mindestens 1.
  const diffMs = exam.getTime() - today.getTime();
  const examInPast = diffMs <= 0;
  const totalWeeks = Math.max(1, Math.ceil(diffMs / MS_PER_WEEK));

  // 2) Puffer-Logik fuer Top-Noten (Ziel-Note <= 1,7).
  let bufferWeeks = 0;
  if (module.targetGrade <= 1.7) {
    if (totalWeeks > 4) {
      // Mehr als 4 Wochen Zeit: die letzten 2 Wochen komplett freihalten.
      bufferWeeks = 2;
    } else {
      // Sonst: nur die letzten 20 % der verbleibenden Zeit als Puffer.
      bufferWeeks = Math.round(totalWeeks * 0.2);
    }
  }
  // Niemals alle Wochen aufbrauchen – mindestens eine echte Lern-Woche behalten.
  bufferWeeks = Math.min(bufferWeeks, Math.max(0, totalWeeks - 1));
  const studyWeeks = totalWeeks - bufferWeeks;

  // 3) Themen chronologisch auf die Lern-Wochen verteilen.
  const distributed = distributeTopics(module.topics, studyWeeks);

  // 4) Risiko-Warnung: Gesamt-Lernzeit / Anzahl Themen.
  const topicCount = module.topics.length;
  const totalHours = totalWeeks * module.hoursPerWeek;
  const hoursPerTopic = topicCount > 0 ? totalHours / topicCount : 0;
  const isRisky = topicCount > 0 && hoursPerTopic < RISK_THRESHOLD_HOURS;

  // Hoechste Themenlast pro Woche – um die "straffsten" Wochen zu markieren.
  const maxLoad = distributed.reduce(
    (max, bucket) => Math.max(max, bucket.length),
    0,
  );

  const weeks: WeekPlan[] = [];
  for (let i = 0; i < totalWeeks; i++) {
    const start = new Date(today.getTime() + i * MS_PER_WEEK);
    const end = new Date(start.getTime() + 6 * MS_PER_DAY);
    const isBuffer = i >= studyWeeks;
    const topics = isBuffer ? [] : distributed[i];

    weeks.push({
      weekNumber: i + 1,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      isBuffer,
      bufferLabel: isBuffer ? BUFFER_LABEL : undefined,
      topics,
      isTight:
        isRisky && !isBuffer && topics.length > 0 && topics.length === maxLoad,
    });
  }

  return {
    generatedAt: new Date().toISOString(),
    examInPast,
    totalWeeks,
    studyWeeks,
    bufferWeeks,
    topicCount,
    totalHours,
    hoursPerTopic,
    isRisky,
    riskMessage: isRisky ? RISK_MESSAGE : undefined,
    weeks,
  };
}
