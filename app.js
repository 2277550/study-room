(() => {
  "use strict";

  const STORAGE_KEY = "june-study-room-v1";
  const TIMER_DURATIONS = Object.freeze({
    focus: 25 * 60,
    break: 5 * 60,
  });
  const TASK_CATEGORIES = Object.freeze([
    { id: "calculus", name: "数分", english: "Calculus", tone: "blue" },
    { id: "linear", name: "线代", english: "Linear Algebra", tone: "rose" },
    { id: "coding", name: "程序", english: "Programming", tone: "taro" },
    { id: "english", name: "英语", english: "English", tone: "lavender" },
  ]);
  const WEEKDAY_NAMES = ["日", "一", "二", "三", "四", "五", "六"];
  const LONG_WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  const EN_MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const EN_WEEKDAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const elements = {
    dateMain: document.getElementById("dateMain"),
    dateEnglish: document.getElementById("dateEnglish"),
    greetingText: document.getElementById("greetingText"),
    saveState: document.getElementById("saveState"),
    timerRing: document.getElementById("timerRing"),
    timerDisplay: document.getElementById("timerDisplay"),
    timerStatus: document.getElementById("timerStatus"),
    timerCaption: document.getElementById("timerCaption"),
    modeFocusButton: document.getElementById("modeFocusButton"),
    modeBreakButton: document.getElementById("modeBreakButton"),
    primaryTimerButton: document.getElementById("primaryTimerButton"),
    primaryTimerIcon: document.getElementById("primaryTimerIcon"),
    primaryTimerText: document.getElementById("primaryTimerText"),
    resetTimerButton: document.getElementById("resetTimerButton"),
    timerPanel: document.getElementById("focus"),
    currentTaskButton: document.getElementById("currentTaskButton"),
    currentTaskText: document.getElementById("currentTaskText"),
    focusMinutes: document.getElementById("focusMinutes"),
    pomodoroCount: document.getElementById("pomodoroCount"),
    goalList: document.getElementById("goalList"),
    goalCount: document.getElementById("goalCount"),
    addGoalButton: document.getElementById("addGoalButton"),
    taskGroups: document.getElementById("taskGroups"),
    taskSummary: document.getElementById("taskSummary"),
    progressValue: document.getElementById("progressValue"),
    progressFill: document.getElementById("progressFill"),
    progressTrack: document.getElementById("progressTrack"),
    progressHint: document.getElementById("progressHint"),
    progressTaskCount: document.getElementById("progressTaskCount"),
    progressPomodoroCount: document.getElementById("progressPomodoroCount"),
    checkInButton: document.getElementById("checkInButton"),
    checkInButtonText: document.getElementById("checkInButtonText"),
    checkInMessage: document.getElementById("checkInMessage"),
    streakDays: document.getElementById("streakDays"),
    weekDots: document.getElementById("weekDots"),
    toast: document.getElementById("toast"),
    immersive: document.getElementById("immersive"),
    immersiveTime: document.getElementById("immersiveTime"),
    immersiveTimerFill: document.getElementById("immersiveTimerFill"),
    immersiveModeText: document.getElementById("immersiveModeText"),
    immersiveTaskText: document.getElementById("immersiveTaskText"),
    immersivePrimaryButton: document.getElementById("immersivePrimaryButton"),
    immersivePrimaryIcon: document.getElementById("immersivePrimaryIcon"),
    immersivePrimaryText: document.getElementById("immersivePrimaryText"),
    immersiveResetButton: document.getElementById("immersiveResetButton"),
    immersiveModeButton: document.getElementById("immersiveModeButton"),
    immersiveNextTaskButton: document.getElementById("immersiveNextTaskButton"),
    immersiveProgressValue: document.getElementById("immersiveProgressValue"),
    immersiveProgressFill: document.getElementById("immersiveProgressFill"),
    topStudyButton: document.getElementById("topStudyButton"),
    heroStudyButton: document.getElementById("heroStudyButton"),
    exitImmersiveButton: document.getElementById("exitImmersiveButton"),
    navLinks: [...document.querySelectorAll(".desktop-nav .nav-link, .mobile-nav a")],
  };

  let state = loadState();
  let toastTimeout = null;
  let saveFlashTimeout = null;
  let saveTimer = null;
  let isImmersiveOpen = false;

  function makeId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return `${prefix}-${window.crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function getDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function dateFromKey(key) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day, 12, 0, 0, 0);
  }

  function addDays(date, count) {
    const next = new Date(date);
    next.setDate(next.getDate() + count);
    return next;
  }

  function getDefaultTasks() {
    return [
      {
        id: "calculus-1",
        category: "calculus",
        text: "整理极限与连续的错题",
        done: false,
      },
      {
        id: "calculus-2",
        category: "calculus",
        text: "完成第七章课后题 1 - 6",
        done: false,
      },
      {
        id: "linear-1",
        category: "linear",
        text: "复习矩阵的秩与线性方程组",
        done: false,
      },
      {
        id: "linear-2",
        category: "linear",
        text: "整理两个容易混淆的结论",
        done: false,
      },
      {
        id: "coding-1",
        category: "coding",
        text: "完成数据结构作业 · 二叉树",
        done: false,
      },
      {
        id: "coding-2",
        category: "coding",
        text: "刷 2 道 LeetCode 简单题",
        done: false,
      },
      {
        id: "english-1",
        category: "english",
        text: "精听一篇六级听力材料",
        done: false,
      },
      {
        id: "english-2",
        category: "english",
        text: "背诵 40 个核心词汇",
        done: false,
      },
    ];
  }

  function getDefaultGoals() {
    return [
      { id: "goal-1", text: "整理数分第七章的错题", done: false },
      { id: "goal-2", text: "背 40 个英语单词", done: false },
      { id: "goal-3", text: "完成线代作业的第一部分", done: false },
    ];
  }

  function createDefaultState() {
    return {
      version: 1,
      date: getDateKey(),
      goals: getDefaultGoals(),
      tasks: getDefaultTasks(),
      timer: {
        mode: "focus",
        duration: TIMER_DURATIONS.focus,
        remaining: TIMER_DURATIONS.focus,
        running: false,
        endAt: null,
      },
      focusMinutesToday: 0,
      pomodorosToday: 0,
      currentTaskId: "calculus-1",
      checkInDates: [],
    };
  }

  function normalizeGoal(goal, index) {
    goal = goal && typeof goal === "object" ? goal : {};
    return {
      id: typeof goal.id === "string" && goal.id ? goal.id : `goal-${Date.now()}-${index}`,
      text: typeof goal.text === "string" ? goal.text.slice(0, 80) : "",
      done: Boolean(goal.done),
    };
  }

  function normalizeTask(task, index) {
    task = task && typeof task === "object" ? task : {};
    const validCategory = TASK_CATEGORIES.some((category) => category.id === task.category);
    return {
      id: typeof task.id === "string" && task.id ? task.id : `task-${Date.now()}-${index}`,
      category: validCategory ? task.category : "calculus",
      text: typeof task.text === "string" ? task.text.slice(0, 100) : "",
      done: Boolean(task.done),
    };
  }

  function normalizeState(saved) {
    const defaults = createDefaultState();
    if (!saved || typeof saved !== "object") {
      return defaults;
    }

    const timer = saved.timer && typeof saved.timer === "object" ? saved.timer : {};
    const mode = timer.mode === "break" ? "break" : "focus";
    const defaultDuration = TIMER_DURATIONS[mode];
    const duration = Number.isFinite(Number(timer.duration))
      ? Math.max(1, Math.round(Number(timer.duration)))
      : defaultDuration;
    const remaining = Number.isFinite(Number(timer.remaining))
      ? Math.min(duration, Math.max(0, Math.round(Number(timer.remaining))))
      : duration;
    const endAt = Number(timer.endAt);

    const normalized = {
      ...defaults,
      ...saved,
      version: 1,
      goals: Array.isArray(saved.goals)
        ? saved.goals.map(normalizeGoal).filter((goal) => goal.text !== undefined)
        : defaults.goals,
      tasks: Array.isArray(saved.tasks)
        ? saved.tasks.map(normalizeTask).filter((task) => task.text !== undefined)
        : defaults.tasks,
      timer: {
        mode,
        duration,
        remaining,
        running: Boolean(timer.running && Number.isFinite(endAt) && endAt > 0),
        endAt: Number.isFinite(endAt) ? endAt : null,
      },
      focusMinutesToday: Math.max(0, Number(saved.focusMinutesToday) || 0),
      pomodorosToday: Math.max(0, Math.round(Number(saved.pomodorosToday) || 0)),
      currentTaskId: typeof saved.currentTaskId === "string" ? saved.currentTaskId : null,
      checkInDates: Array.isArray(saved.checkInDates)
        ? [...new Set(saved.checkInDates.filter((date) => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)))]
        : [],
    };

    if (normalized.goals.length === 0) {
      normalized.goals = [];
    }
    if (normalized.tasks.length === 0) {
      normalized.tasks = [];
    }

    return normalized;
  }

  function rollStateToToday(saved) {
    return {
      ...saved,
      date: getDateKey(),
      goals: saved.goals.map((goal) => ({ ...goal, done: false })),
      tasks: saved.tasks.map((task) => ({ ...task, done: false })),
      timer: {
        mode: "focus",
        duration: TIMER_DURATIONS.focus,
        remaining: TIMER_DURATIONS.focus,
        running: false,
        endAt: null,
      },
      focusMinutesToday: 0,
      pomodorosToday: 0,
      currentTaskId: null,
    };
  }

  function loadState() {
    const today = getDateKey();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return createDefaultState();
      }
      let normalized = normalizeState(JSON.parse(raw));
      if (normalized.date !== today) {
        normalized = rollStateToToday(normalized);
      }
      return normalized;
    } catch (error) {
      console.warn("Unable to load study room data.", error);
      return createDefaultState();
    }
  }

  function saveState(showConfirmation = false) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (showConfirmation) {
        flashSaved();
      }
    } catch (error) {
      console.warn("Unable to save study room data.", error);
      if (elements.saveState) {
        elements.saveState.textContent = "本地保存不可用";
      }
    }
  }

  function scheduleSave() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => saveState(false), 180);
  }

  function flashSaved() {
    window.clearTimeout(saveFlashTimeout);
    elements.saveState.classList.add("is-saving");
    const textNode = elements.saveState.lastChild;
    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      textNode.textContent = " 已保存";
    }
    saveFlashTimeout = window.setTimeout(() => {
      elements.saveState.classList.remove("is-saving");
      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        textNode.textContent = " 已在本机保存";
      }
    }, 1100);
  }

  function showToast(message) {
    window.clearTimeout(toastTimeout);
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    toastTimeout = window.setTimeout(() => {
      elements.toast.classList.remove("is-visible");
    }, 3200);
  }

  function formatTimer(seconds) {
    const safeSeconds = Math.max(0, Math.ceil(Number(seconds) || 0));
    const minutes = Math.floor(safeSeconds / 60);
    const rest = safeSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  }

  function getRemainingFromClock() {
    if (!state.timer.running || !state.timer.endAt) {
      return state.timer.remaining;
    }
    return Math.max(0, Math.ceil((state.timer.endAt - Date.now()) / 1000));
  }

  function getCompletedTasks() {
    return state.tasks.filter((task) => task.done);
  }

  function getPendingTasks() {
    return state.tasks.filter((task) => !task.done);
  }

  function getCurrentTask() {
    const pending = getPendingTasks();
    if (pending.length === 0) {
      return null;
    }
    const selected = pending.find((task) => task.id === state.currentTaskId);
    if (selected) {
      return selected;
    }
    state.currentTaskId = pending[0].id;
    return pending[0];
  }

  function getCategory(categoryId) {
    return TASK_CATEGORIES.find((category) => category.id === categoryId) || TASK_CATEGORIES[0];
  }

  function calculateProgress() {
    const total = state.tasks.length;
    const completed = getCompletedTasks().length;
    const taskRatio = total > 0 ? completed / total : 0;
    const focusRatio = Math.min(state.pomodorosToday / 4, 1);
    return Math.round(taskRatio * 70 + focusRatio * 30);
  }

  function calculateStreak(dates) {
    const set = new Set(dates);
    const todayKey = getDateKey();
    let cursor = dateFromKey(todayKey);

    if (!set.has(todayKey)) {
      cursor = addDays(cursor, -1);
    }

    let streak = 0;
    while (set.has(getDateKey(cursor))) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return streak;
  }

  function renderDateAndGreeting() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekday = LONG_WEEKDAYS[now.getDay()];
    const hour = now.getHours();

    elements.dateMain.textContent = `${month}月${day}日 · ${weekday}`;
    elements.dateEnglish.textContent = `${EN_WEEKDAYS[now.getDay()]} · ${EN_MONTHS[now.getMonth()]} ${day}`;

    let greeting = "今天也慢慢来";
    if (hour < 6) {
      greeting = "夜深了，记得留一点时间休息";
    } else if (hour < 11) {
      greeting = "早上好，先做一件小事";
    } else if (hour < 14) {
      greeting = "中午好，按自己的节奏来";
    } else if (hour < 19) {
      greeting = "下午好，把心放回当下";
    } else if (hour < 23) {
      greeting = "晚上好，安静地学一会儿";
    } else {
      greeting = "今天辛苦了，记得早些休息";
    }
    elements.greetingText.textContent = greeting;
  }

  function renderTimer() {
    const timer = state.timer;
    const display = formatTimer(timer.remaining);
    const isBreak = timer.mode === "break";
    const duration = timer.duration || TIMER_DURATIONS[timer.mode];
    const progressRatio = Math.max(0, Math.min(1, timer.remaining / duration));
    const progressDegrees = Math.round(progressRatio * 360);
    const isPausedMidway = !timer.running && timer.remaining < timer.duration && timer.remaining > 0;
    const isReady = timer.remaining === timer.duration && !timer.running;

    elements.timerDisplay.textContent = display;
    elements.timerDisplay.setAttribute(
      "aria-label",
      `剩余 ${Math.floor(timer.remaining / 60)} 分 ${timer.remaining % 60} 秒`,
    );
    elements.timerDisplay.setAttribute(
      "datetime",
      `PT${Math.floor(timer.remaining / 60)}M${timer.remaining % 60}S`,
    );
    elements.timerRing.style.setProperty("--progress", `${progressDegrees}deg`);
    elements.modeFocusButton.classList.toggle("is-active", !isBreak);
    elements.modeBreakButton.classList.toggle("is-active", isBreak);
    elements.modeFocusButton.setAttribute("aria-pressed", String(!isBreak));
    elements.modeBreakButton.setAttribute("aria-pressed", String(isBreak));

    if (timer.running) {
      elements.timerStatus.textContent = isBreak ? "正在休息" : "正在专注";
      elements.timerCaption.textContent = isBreak ? "让眼睛和思绪都放松一下" : "安静地，只做这一件事";
    } else if (isPausedMidway) {
      elements.timerStatus.textContent = "已暂停";
      elements.timerCaption.textContent = "准备好时再继续";
    } else {
      elements.timerStatus.textContent = isBreak ? "准备休息" : "准备专注";
      elements.timerCaption.textContent = isBreak ? "休息也是为了走得更远" : "留一点安静给自己";
    }

    const primaryText = timer.running ? "暂停一下" : isPausedMidway ? "继续专注" : isBreak ? "开始休息" : "开始专注";
    elements.primaryTimerText.textContent = primaryText;
    elements.primaryTimerIcon.innerHTML = `<use href="${timer.running ? "#icon-pause" : "#icon-play"}"></use>`;
    elements.immersivePrimaryText.textContent = timer.running ? "暂停一下" : isPausedMidway ? "继续专注" : isBreak ? "开始休息" : "开始专注";
    elements.immersivePrimaryIcon.innerHTML = `<use href="${timer.running ? "#icon-pause" : "#icon-play"}"></use>`;

    elements.immersiveTime.textContent = display;
    elements.immersiveTime.setAttribute(
      "datetime",
      `PT${Math.floor(timer.remaining / 60)}M${timer.remaining % 60}S`,
    );
    elements.immersiveTimerFill.style.transform = `scaleX(${progressRatio})`;
    elements.immersiveModeText.textContent = isBreak
      ? timer.running
        ? "休息中 · 5 分钟"
        : "准备休息 · 5 分钟"
      : timer.running
        ? "专注中 · 25 分钟"
        : isPausedMidway
          ? "专注暂停 · 等你回来"
          : "准备专注 · 25 分钟";
    elements.immersiveModeButton.textContent = isBreak ? "切换到学习" : "切换到休息";
    elements.timerPanel.classList.toggle("is-running", timer.running);

    elements.focusMinutes.textContent = String(Math.round(state.focusMinutesToday));
    elements.pomodoroCount.textContent = String(state.pomodorosToday);
    renderCurrentTask();
  }

  function renderCurrentTask() {
    const currentTask = getCurrentTask();
    const label = currentTask ? currentTask.text : "今日任务已经全部完成";
    elements.currentTaskText.textContent = label;
    elements.immersiveTaskText.textContent = label;
    elements.currentTaskButton.title = currentTask
      ? "切换到下一个未完成任务"
      : "今日任务已全部完成";
  }

  function renderGoals() {
    const completed = state.goals.filter((goal) => goal.done).length;
    elements.goalCount.textContent = `${completed} / ${state.goals.length}`;

    if (state.goals.length === 0) {
      elements.goalList.innerHTML = `<p class="goal-empty">还没有目标。写下一件今天最想完成的小事。</p>`;
      return;
    }

    elements.goalList.innerHTML = state.goals
      .map(
        (goal) => `
          <div class="goal-row ${goal.done ? "is-done" : ""}" data-goal-id="${escapeHtml(goal.id)}">
            <input
              class="check-control"
              type="checkbox"
              data-goal-check="${escapeHtml(goal.id)}"
              ${goal.done ? "checked" : ""}
              aria-label="完成目标：${escapeHtml(goal.text || "未填写目标")}"
            />
            <input
              class="goal-input"
              type="text"
              maxlength="80"
              value="${escapeHtml(goal.text)}"
              data-goal-input="${escapeHtml(goal.id)}"
              placeholder="写下一个轻量的小目标"
              aria-label="编辑学习目标"
            />
            <button class="goal-remove" type="button" data-remove-goal="${escapeHtml(goal.id)}" aria-label="删除这个目标">
              <svg aria-hidden="true"><use href="#icon-x"></use></svg>
            </button>
          </div>
        `,
      )
      .join("");
  }

  function renderTasks() {
    const completed = getCompletedTasks().length;
    elements.taskSummary.textContent = `${completed} / ${state.tasks.length} 已完成`;

    elements.taskGroups.innerHTML = TASK_CATEGORIES.map((category) => {
      const tasks = state.tasks.filter((task) => task.category === category.id);
      const done = tasks.filter((task) => task.done).length;
      const current = getCurrentTask();
      return `
        <section class="task-group" data-tone="${category.tone}" aria-labelledby="category-${category.id}">
          <div class="task-group-header">
            <div class="task-category">
              <span class="category-dot" aria-hidden="true"></span>
              <strong id="category-${category.id}">${category.name}</strong>
              <small>${category.english}</small>
            </div>
            <span class="task-group-count">${done} / ${tasks.length}</span>
          </div>
          ${tasks
            .map(
              (task) => `
                <div class="task-row ${task.done ? "is-done" : ""} ${current && current.id === task.id ? "is-current" : ""}">
                  <label class="task-check-label">
                    <input
                      class="check-control"
                      type="checkbox"
                      data-task-check="${escapeHtml(task.id)}"
                      ${task.done ? "checked" : ""}
                      aria-label="完成任务：${escapeHtml(task.text)}"
                    />
                    <span class="task-text">${escapeHtml(task.text)}</span>
                  </label>
                  <button
                    class="task-focus-button"
                    type="button"
                    data-focus-task="${escapeHtml(task.id)}"
                    title="设为当前专注任务"
                    aria-label="将 ${escapeHtml(task.text)} 设为当前专注任务"
                    ${task.done ? "disabled" : ""}
                  >
                    <svg aria-hidden="true"><use href="#icon-target"></use></svg>
                  </button>
                </div>
              `,
            )
            .join("")}
          <form class="task-add-form" data-task-category="${category.id}">
            <svg aria-hidden="true"><use href="#icon-plus"></use></svg>
            <input
              type="text"
              maxlength="100"
              placeholder="添加一个小任务，按 Enter 保存"
              aria-label="为${category.name}添加任务"
            />
          </form>
        </section>
      `;
    }).join("");
  }

  function renderProgress() {
    const progress = calculateProgress();
    const completed = getCompletedTasks().length;
    const total = state.tasks.length;
    let hint = "从一个小目标开始吧。";
    if (progress >= 100) {
      hint = "今天的节奏很完整，记得好好休息。";
    } else if (progress >= 70) {
      hint = "已经很接近今天的小终点啦。";
    } else if (progress >= 35) {
      hint = "节拍很稳，再专注一小会儿。";
    } else if (progress > 0) {
      hint = "已经开始了，今天会慢慢变好。";
    }

    elements.progressValue.textContent = `${progress}%`;
    elements.progressFill.style.width = `${progress}%`;
    elements.progressTrack.setAttribute("aria-valuenow", String(progress));
    elements.progressHint.textContent = hint;
    elements.progressTaskCount.textContent = `${completed} / ${total}`;
    elements.progressPomodoroCount.textContent = `${state.pomodorosToday} / 4`;
    elements.immersiveProgressValue.textContent = `${progress}%`;
    elements.immersiveProgressFill.style.width = `${progress}%`;

    renderCheckIn();
  }

  function renderCheckIn() {
    const today = getDateKey();
    const checkedIn = state.checkInDates.includes(today);
    const streak = calculateStreak(state.checkInDates);

    elements.streakDays.textContent = String(streak);
    elements.checkInButton.disabled = checkedIn;
    elements.checkInButton.classList.toggle("is-checked", checkedIn);
    elements.checkInButtonText.textContent = checkedIn ? "今日已打卡" : "完成今日打卡";
    elements.checkInMessage.textContent = checkedIn
      ? "今天也有认真学习，真棒！"
      : "今天认真学过的每一分钟，都算数。";

    const todayDate = dateFromKey(today);
    const days = [];
    const dateSet = new Set(state.checkInDates);
    for (let offset = -6; offset <= 0; offset += 1) {
      const date = addDays(todayDate, offset);
      const key = getDateKey(date);
      days.push({
        key,
        label: WEEKDAY_NAMES[date.getDay()],
        done: dateSet.has(key),
        today: key === today,
      });
    }

    elements.weekDots.innerHTML = days
      .map(
        (day) => `
          <span class="day-dot ${day.done ? "is-done" : ""} ${day.today ? "is-today" : ""}" title="${day.key}${day.done ? " 已打卡" : ""}">
            <small>${day.label}</small>
            <span>
              <svg aria-hidden="true"><use href="#icon-check"></use></svg>
            </span>
          </span>
        `,
      )
      .join("");
  }

  function renderAll() {
    renderDateAndGreeting();
    renderTimer();
    renderGoals();
    renderTasks();
    renderProgress();
  }

  function startTimer() {
    ensureCurrentDay();
    if (state.timer.remaining <= 0) {
      state.timer.duration = TIMER_DURATIONS[state.timer.mode];
      state.timer.remaining = state.timer.duration;
    }
    state.timer.running = true;
    state.timer.endAt = Date.now() + state.timer.remaining * 1000;
    saveState(true);
    renderTimer();
  }

  function pauseTimer() {
    state.timer.remaining = getRemainingFromClock();
    state.timer.running = false;
    state.timer.endAt = null;
    saveState(true);
    renderTimer();
  }

  function toggleTimer() {
    if (state.timer.running) {
      pauseTimer();
    } else {
      startTimer();
    }
  }

  function resetTimer() {
    state.timer.duration = TIMER_DURATIONS[state.timer.mode];
    state.timer.remaining = state.timer.duration;
    state.timer.running = false;
    state.timer.endAt = null;
    saveState(true);
    renderTimer();
    showToast(state.timer.mode === "focus" ? "番茄钟已回到 25 分钟。" : "休息计时已回到 5 分钟。");
  }

  function setTimerMode(mode) {
    if (mode !== "focus" && mode !== "break") {
      return;
    }
    if (state.timer.mode === mode) {
      return;
    }
    state.timer.mode = mode;
    state.timer.duration = TIMER_DURATIONS[mode];
    state.timer.remaining = state.timer.duration;
    state.timer.running = false;
    state.timer.endAt = null;
    saveState(true);
    renderTimer();
    showToast(mode === "focus" ? "切换到 25 分钟专注。" : "切换到 5 分钟休息，放松一下。");
  }

  function completeTimer() {
    const completedMode = state.timer.mode;
    state.timer.running = false;
    state.timer.endAt = null;

    if (completedMode === "focus") {
      state.pomodorosToday += 1;
      state.focusMinutesToday += Math.round(state.timer.duration / 60);
      state.timer.mode = "break";
      state.timer.duration = TIMER_DURATIONS.break;
      state.timer.remaining = TIMER_DURATIONS.break;
      showToast("一个番茄钟完成啦。奶油替你伸了个懒腰，休息 5 分钟吧。");
    } else {
      state.timer.mode = "focus";
      state.timer.duration = TIMER_DURATIONS.focus;
      state.timer.remaining = TIMER_DURATIONS.focus;
      showToast("休息结束。准备好时，再开始下一轮专注。");
    }

    saveState(true);
    renderAll();
  }

  function tickTimer() {
    ensureCurrentDay();
    if (!state.timer.running) {
      return;
    }
    const remaining = getRemainingFromClock();
    if (remaining <= 0) {
      completeTimer();
      return;
    }
    if (remaining !== state.timer.remaining) {
      state.timer.remaining = remaining;
      renderTimer();
    }
  }

  function ensureCurrentDay() {
    const today = getDateKey();
    if (state.date === today) {
      return;
    }
    state = rollStateToToday(state);
    saveState(false);
    renderAll();
    showToast("新的一天开始了，昨天的学习记录仍留在本机。");
  }

  function cycleCurrentTask() {
    const pending = getPendingTasks();
    if (!pending.length) {
      showToast("今天的任务已经完成了，给自己一点休息时间吧。");
      return;
    }
    const currentIndex = pending.findIndex((task) => task.id === state.currentTaskId);
    const nextTask = pending[(currentIndex + 1) % pending.length];
    state.currentTaskId = nextTask.id;
    saveState(false);
    renderCurrentTask();
    renderTasks();
    showToast(`当前专注任务：${nextTask.text}`);
  }

  function setCurrentTask(taskId) {
    const task = state.tasks.find((item) => item.id === taskId && !item.done);
    if (!task) {
      return;
    }
    state.currentTaskId = task.id;
    saveState(false);
    renderCurrentTask();
    renderTasks();
    showToast(`已设为当前任务：${task.text}`);
  }

  function addGoal() {
    if (state.goals.length >= 6) {
      showToast("今天的目标已经足够具体啦，先专注完成手边这些吧。");
      return;
    }
    state.goals.push({ id: makeId("goal"), text: "", done: false });
    saveState(false);
    renderGoals();
    const inputs = elements.goalList.querySelectorAll(".goal-input");
    const lastInput = inputs[inputs.length - 1];
    if (lastInput) {
      lastInput.focus();
    }
  }

  function addTask(categoryId, text) {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }
    const count = state.tasks.filter((task) => task.category === categoryId).length;
    if (count >= 8) {
      showToast("这一类任务已经很满了，先完成几项再添加吧。");
      return;
    }
    state.tasks.push({
      id: makeId("task"),
      category: categoryId,
      text: trimmed.slice(0, 100),
      done: false,
    });
    saveState(true);
    renderTasks();
    renderProgress();
    renderCurrentTask();
  }

  function checkIn() {
    const today = getDateKey();
    if (state.checkInDates.includes(today)) {
      return;
    }
    state.checkInDates.push(today);
    state.checkInDates = [...new Set(state.checkInDates)].sort();
    saveState(true);
    renderProgress();
    const streak = calculateStreak(state.checkInDates);
    showToast(`今天也有认真学习，真棒！已连续打卡 ${streak} 天。`);
  }

  function openImmersive() {
    isImmersiveOpen = true;
    document.body.classList.add("is-immersive");
    elements.immersive.classList.add("is-open");
    elements.immersive.setAttribute("aria-hidden", "false");
    renderTimer();
    window.setTimeout(() => elements.exitImmersiveButton.focus({ preventScroll: true }), 60);
  }

  function closeImmersive() {
    isImmersiveOpen = false;
    document.body.classList.remove("is-immersive");
    elements.immersive.classList.remove("is-open");
    elements.immersive.setAttribute("aria-hidden", "true");
    elements.topStudyButton.focus({ preventScroll: true });
  }

  function setActiveNavigation(hash) {
    elements.navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === hash);
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  elements.primaryTimerButton.addEventListener("click", toggleTimer);
  elements.immersivePrimaryButton.addEventListener("click", toggleTimer);
  elements.resetTimerButton.addEventListener("click", resetTimer);
  elements.immersiveResetButton.addEventListener("click", resetTimer);
  elements.modeFocusButton.addEventListener("click", () => setTimerMode("focus"));
  elements.modeBreakButton.addEventListener("click", () => setTimerMode("break"));
  elements.immersiveModeButton.addEventListener("click", () => {
    setTimerMode(state.timer.mode === "focus" ? "break" : "focus");
  });
  elements.currentTaskButton.addEventListener("click", cycleCurrentTask);
  elements.immersiveNextTaskButton.addEventListener("click", cycleCurrentTask);
  elements.addGoalButton.addEventListener("click", addGoal);
  elements.checkInButton.addEventListener("click", checkIn);
  elements.topStudyButton.addEventListener("click", openImmersive);
  elements.heroStudyButton.addEventListener("click", openImmersive);
  elements.exitImmersiveButton.addEventListener("click", closeImmersive);

  elements.goalList.addEventListener("input", (event) => {
    const input = event.target.closest("[data-goal-input]");
    if (!input) {
      return;
    }
    const goal = state.goals.find((item) => item.id === input.dataset.goalInput);
    if (!goal) {
      return;
    }
    goal.text = input.value.slice(0, 80);
    scheduleSave();
  });

  elements.goalList.addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-goal-check]");
    if (!checkbox) {
      return;
    }
    const goal = state.goals.find((item) => item.id === checkbox.dataset.goalCheck);
    if (!goal) {
      return;
    }
    goal.done = checkbox.checked;
    saveState(true);
    renderGoals();
  });

  elements.goalList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-goal]");
    if (!button) {
      return;
    }
    state.goals = state.goals.filter((goal) => goal.id !== button.dataset.removeGoal);
    saveState(true);
    renderGoals();
  });

  elements.taskGroups.addEventListener("change", (event) => {
    const checkbox = event.target.closest("[data-task-check]");
    if (!checkbox) {
      return;
    }
    const task = state.tasks.find((item) => item.id === checkbox.dataset.taskCheck);
    if (!task) {
      return;
    }
    task.done = checkbox.checked;
    if (task.done && state.currentTaskId === task.id) {
      state.currentTaskId = null;
    }
    saveState(true);
    renderTasks();
    renderProgress();
    renderTimer();
    if (task.done) {
      showToast(`已完成：${task.text}`);
    }
  });

  elements.taskGroups.addEventListener("click", (event) => {
    const button = event.target.closest("[data-focus-task]");
    if (!button) {
      return;
    }
    setCurrentTask(button.dataset.focusTask);
  });

  elements.taskGroups.addEventListener("submit", (event) => {
    const form = event.target.closest("[data-task-category]");
    if (!form) {
      return;
    }
    event.preventDefault();
    const input = form.querySelector("input");
    if (!input) {
      return;
    }
    addTask(form.dataset.taskCategory, input.value);
    input.value = "";
    input.focus();
  });

  elements.navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setActiveNavigation(link.getAttribute("href"));
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isImmersiveOpen) {
      closeImmersive();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tickTimer();
      renderDateAndGreeting();
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) {
      return;
    }
    try {
      const incoming = normalizeState(JSON.parse(event.newValue));
      if (incoming.date === getDateKey()) {
        state = incoming;
        renderAll();
      }
    } catch (error) {
      console.warn("Unable to sync study room data.", error);
    }
  });

  window.addEventListener("beforeunload", () => {
    if (state.timer.running) {
      saveState(false);
    }
  });

  function initializeApp() {
    if (state.timer.running) {
      const remaining = getRemainingFromClock();
      if (remaining <= 0) {
        completeTimer();
        return;
      }
      state.timer.remaining = remaining;
    }
    renderAll();
    saveState(false);
  }

  window.setInterval(tickTimer, 1000);
  window.setInterval(renderDateAndGreeting, 60 * 1000);

  initializeApp();
})();
