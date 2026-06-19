// Einmaliges Hilfsskript: startet einen Headless-Browser, befuellt die App mit
// zwei Demo-Modulen, generiert die Plaene ueber die echte UI und erstellt
// Screenshots des gerenderten Interfaces (-> docs/). Nicht Teil der App selbst.
//
// Nutzung:
//   npm run build && npm run start        # App auf http://localhost:3000
//   npm install --no-save puppeteer       # Headless-Browser (einmalig)
//   node scripts/screenshot.js

const puppeteer = require("puppeteer");

const BASE = process.env.BASE_URL || "http://localhost:3000";

function iso(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

function topics(names) {
  return names.map((name, i) => ({ id: `t${i}-${Math.random().toString(36).slice(2, 8)}`, name }));
}

const analysisTopics = topics([
  "Mehrdimensionale Differentiation",
  "Taylor-Entwicklung",
  "Extrema unter Nebenbedingungen",
  "Mehrfachintegrale",
  "Kurven- & Wegintegrale",
  "Satz von Gauss",
  "Satz von Stokes",
]);

const statistikTopics = topics([
  "Deskriptive Statistik",
  "Wahrscheinlichkeitsraeume",
  "Zufallsvariablen",
  "Erwartungswert & Varianz",
  "Verteilungen",
  "Schaetzer",
  "Konfidenzintervalle",
  "Hypothesentests",
  "Lineare Regression",
]);

const modules = [
  {
    id: "mod-analysis",
    name: "Analysis II",
    examDate: iso(45),
    hoursPerWeek: 5,
    targetGrade: 1.3,
    topics: analysisTopics,
    completedTopics: [analysisTopics[0].id, analysisTopics[1].id],
    plan: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: "mod-statistik",
    name: "Statistik",
    examDate: iso(12),
    hoursPerWeek: 4,
    targetGrade: 2.7,
    topics: statistikTopics,
    completedTopics: [],
    plan: null,
    createdAt: new Date().toISOString(),
  },
];

(async () => {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--force-color-profile=srgb"],
    defaultViewport: { width: 1440, height: 960, deviceScaleFactor: 2 },
  });
  const page = await browser.newPage();

  // Seite einmal laden, damit localStorage fuer die Origin verfuegbar ist.
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate((mods) => {
    localStorage.setItem("reverse-scheduler:modules:v1", JSON.stringify(mods));
  }, modules);

  // Neu laden -> Module werden aus dem localStorage hydriert.
  await page.reload({ waitUntil: "networkidle0" });

  const WIDTH = 1440;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // Hilfsfunktion: Button anhand des Textes klicken.
  async function clickButtonByText(text) {
    const handle = await page.evaluateHandle((t) => {
      const btns = Array.from(document.querySelectorAll("button"));
      return btns.find((b) => b.textContent && b.textContent.trim().includes(t)) || null;
    }, text);
    const el = handle.asElement();
    if (el) await el.click();
    return Boolean(el);
  }

  // Passt die Viewport-Hoehe an den vollen Inhalt des Hauptbereichs an, damit
  // auch der gesamte Lernplan (interner Scroll-Bereich) erfasst wird.
  async function captureFitted(path) {
    const height = await page.evaluate(() => {
      const main = document.querySelector("main");
      const h = main ? main.scrollHeight : document.body.scrollHeight;
      return Math.min(Math.ceil(h) + 24, 6000);
    });
    await page.setViewport({ width: WIDTH, height, deviceScaleFactor: 2 });
    await wait(250);
    await page.screenshot({ path, fullPage: false });
    console.log("-> " + path);
  }

  // ---- Screenshot 1: Analysis II (mit Puffer-Wochen + Fortschritt) ----
  await clickButtonByText("Plan generieren");
  await wait(600);
  // Kompakte Vorschau der Hauptansicht (Standard-Viewport).
  await page.screenshot({ path: "docs/screenshot-main.png", fullPage: false });
  console.log("-> docs/screenshot-main.png");
  // Vollstaendiger Plan.
  await captureFitted("docs/screenshot-plan.png");

  // ---- Screenshot 2: Statistik (Risiko-Warnung, straffer Zeitplan) ----
  await page.setViewport({ width: WIDTH, height: 960, deviceScaleFactor: 2 });
  const switched = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll('[role="button"]'));
    const target = items.find((el) => el.textContent && el.textContent.includes("Statistik"));
    if (target) { target.click(); return true; }
    return false;
  });
  if (switched) {
    await wait(300);
    await clickButtonByText("Plan generieren");
    await wait(600);
    await captureFitted("docs/screenshot-risk.png");
  }

  // ---- Screenshot 3: Leerzustand ----
  await page.setViewport({ width: WIDTH, height: 960, deviceScaleFactor: 2 });
  await page.evaluate(() => localStorage.removeItem("reverse-scheduler:modules:v1"));
  await page.reload({ waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: "docs/screenshot-empty.png", fullPage: false });
  console.log("-> docs/screenshot-empty.png");

  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
