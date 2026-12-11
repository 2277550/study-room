const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const outputDir = path.join(root, "artifacts");
const edgePath = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const url = "http://127.0.0.1:4173/";

fs.mkdirSync(outputDir, { recursive: true });

function getSeconds(display) {
  const [minutes, seconds] = display.split(":").map(Number);
  return minutes * 60 + seconds;
}

async function run() {
  const browser = await chromium.launch({
    executablePath: edgePath,
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
  });
  const page = await context.newPage();
  const pageErrors = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") {
      pageErrors.push(message.text());
    }
  });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);

  const title = await page.title();
  const initialMobileMetrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }));

  await page.screenshot({
    path: path.join(outputDir, "mobile-cdp.png"),
    fullPage: false,
  });
  await page.screenshot({
    path: path.join(outputDir, "mobile-full-cdp.png"),
    fullPage: true,
  });

  await page.locator("#primaryTimerButton").click();
  await page.waitForTimeout(1200);
  const timerStarted = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      display: document.getElementById("timerDisplay").textContent,
      button: document.getElementById("primaryTimerText").textContent,
      running: stored.timer.running,
    };
  });
  await page.locator("#primaryTimerButton").click();
  const timerPaused = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      running: stored.timer.running,
      remaining: stored.timer.remaining,
    };
  });

  await page.locator("#primaryTimerButton").click();
  await page.waitForTimeout(650);
  const beforeReload = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      running: stored.timer.running,
      display: document.getElementById("timerDisplay").textContent,
    };
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1150);
  const refreshRecovery = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      running: stored.timer.running,
      remaining: stored.timer.remaining,
      display: document.getElementById("timerDisplay").textContent,
      status: document.getElementById("timerStatus").textContent,
    };
  });
  await page.locator("#primaryTimerButton").click();

  const taskCheckbox = page.locator('[data-task-check="calculus-1"]');
  const taskBefore = await taskCheckbox.isChecked();
  if (!taskBefore) {
    await taskCheckbox.check();
  }
  await page.waitForTimeout(100);
  const taskState = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      checked: document.querySelector('[data-task-check="calculus-1"]').checked,
      storedDone: stored.tasks.find((task) => task.id === "calculus-1").done,
      progress: document.getElementById("progressValue").textContent,
    };
  });

  const goalInput = page.locator("[data-goal-input]").first();
  const goalText = "期末复习：整理一页重点";
  await goalInput.fill(goalText);
  await page.waitForTimeout(300);
  const goalState = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      inputValue: document.querySelector("[data-goal-input]").value,
      storedText: stored.goals[0].text,
    };
  });

  await page.locator("#checkInButton").click();
  const checkInState = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      count: stored.checkInDates.length,
      disabled: document.getElementById("checkInButton").disabled,
      streak: document.getElementById("streakDays").textContent,
      message: document.getElementById("checkInMessage").textContent,
    };
  });

  await page.locator("#heroStudyButton").click();
  await page.waitForTimeout(500);
  const immersiveState = await page.evaluate(() => ({
    open: document.getElementById("immersive").classList.contains("is-open"),
    ariaHidden: document.getElementById("immersive").getAttribute("aria-hidden"),
    timer: document.getElementById("immersiveTime").textContent,
    task: document.getElementById("immersiveTaskText").textContent,
    progress: document.getElementById("immersiveProgressValue").textContent,
  }));
  await page.screenshot({
    path: path.join(outputDir, "immersive-mobile-cdp.png"),
    fullPage: false,
  });
  await page.locator("#exitImmersiveButton").click();
  await page.waitForTimeout(250);

  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.waitForTimeout(400);
  const desktopMetrics = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }));
  await page.screenshot({
    path: path.join(outputDir, "desktop-cdp.png"),
    fullPage: false,
  });

  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("june-study-room-v1"));
    data.pomodorosToday = 0;
    data.focusMinutesToday = 0;
    data.timer = {
      mode: "focus",
      duration: 25 * 60,
      remaining: 1,
      running: true,
      endAt: Date.now() - 1000,
    };
    localStorage.setItem("june-study-room-v1", JSON.stringify(data));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  const completionState = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem("june-study-room-v1"));
    return {
      mode: stored.timer.mode,
      pomodoros: stored.pomodorosToday,
      focusMinutes: stored.focusMinutesToday,
      remaining: stored.timer.remaining,
    };
  });

  const failures = [];
  if (!title.includes("六月铃的自习室")) failures.push("Page title is missing.");
  if (initialMobileMetrics.scrollWidth !== initialMobileMetrics.innerWidth) {
    failures.push("Mobile page has horizontal overflow.");
  }
  if (desktopMetrics.scrollWidth !== desktopMetrics.innerWidth) {
    failures.push("Desktop page has horizontal overflow.");
  }
  if (!timerStarted.running || timerStarted.button !== "暂停一下") {
    failures.push("Timer did not start correctly.");
  }
  if (timerPaused.running) failures.push("Timer did not pause correctly.");
  if (!refreshRecovery.running || refreshRecovery.status !== "正在专注") {
    failures.push("Timer did not recover after reload.");
  }
  if (getSeconds(refreshRecovery.display) >= getSeconds(beforeReload.display)) {
    failures.push("Timer lost elapsed time after reload.");
  }
  if (!taskState.checked || !taskState.storedDone || taskState.progress === "0%") {
    failures.push("Task completion did not update progress.");
  }
  if (goalState.inputValue !== goalText || goalState.storedText !== goalText) {
    failures.push("Goal text did not persist.");
  }
  if (checkInState.count !== 1 || !checkInState.disabled || checkInState.streak !== "1") {
    failures.push("Daily check-in did not persist correctly.");
  }
  if (!immersiveState.open || immersiveState.ariaHidden !== "false") {
    failures.push("Immersive study mode did not open.");
  }
  if (
    completionState.mode !== "break" ||
    completionState.pomodoros !== 1 ||
    completionState.focusMinutes !== 25 ||
    completionState.remaining !== 5 * 60
  ) {
    failures.push("Completed focus session did not roll into a break.");
  }
  if (pageErrors.length) {
    failures.push(`Browser errors: ${pageErrors.join(" | ")}`);
  }

  const report = {
    title,
    initialMobileMetrics,
    desktopMetrics,
    timerStarted,
    timerPaused,
    beforeReload,
    refreshRecovery,
    taskState,
    goalState,
    checkInState,
    immersiveState,
    completionState,
    pageErrors,
  };

  await context.close();
  await browser.close();

  if (failures.length) {
    console.error(JSON.stringify({ failures, report }, null, 2));
    process.exitCode = 1;
    return;
  }
  console.log(JSON.stringify({ failures, report }, null, 2));
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
