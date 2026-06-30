// Wait until the HTML is fully loaded before running any code
document.addEventListener("DOMContentLoaded", function () {
  initTheme();
  initProfileSettings();
  setTodayDate();
  initNavigation();
  initSidebar();
  initHeaderPanels();
  initSettingsPanel();
  initTodoPage();
  initPageContent();
  updateGlobalPageHeader(getCurrentPageName());
});

// Called from initTodoPage to refresh counts after clearing tasks
let refreshTodoUI = null;

// Which day the sidebar Today block is showing
let sidebarDayMode = "today";
let sidebarCustomDate = "";

// ===== PAGE HEADERS (shared top bar on every page) =====

const PAGE_HEADERS = {
  home: { icon: "🏠", title: "Home", subtitle: "Welcome back" },
  todo: { icon: "🌸", title: "To-Do List", subtitle: "Manage your tasks for today", themeEmoji: "bloom" },
  calendar: { icon: "🗓️", title: "Calendar", subtitle: "Plan your week at a glance" },
  pomodoro: { icon: "⏱️", title: "Pomodoro", subtitle: "Focus timer and breaks" },
  schedule: { icon: "📅", title: "Schedule", subtitle: "Your daily class and study blocks" },
  subjects: { icon: "📚", title: "Subjects", subtitle: "Track progress across your classes" },
  notes: { icon: "📝", title: "Notes", subtitle: "Quick study notes and reminders" },
  goals: { icon: "🎯", title: "Goals", subtitle: "Weekly targets to stay on track" },
};

// Update the shared header when switching pages
function updateGlobalPageHeader(pageName) {
  const config = PAGE_HEADERS[pageName];
  if (!config) return;

  const iconEl = document.getElementById("globalPageIcon");
  const titleEl = document.getElementById("globalPageTitle");
  const subtitleEl = document.getElementById("globalPageSubtitle");

  if (iconEl) {
    // To-Do icon uses theme emoji (bloom); other pages use a fixed icon
    if (config.themeEmoji) {
      iconEl.setAttribute("data-theme-emoji", config.themeEmoji);
      if (typeof applyEmojiTheme === "function") {
        applyEmojiTheme();
      }
    } else {
      iconEl.removeAttribute("data-theme-emoji");
      iconEl.textContent = config.icon;
    }
  }
  if (titleEl) titleEl.textContent = config.title;

  if (subtitleEl) {
    if (pageName === "home") {
      subtitleEl.innerHTML =
        'Welcome back, <span id="homeStudentName">' +
        escapeHtml(profileState.name) +
        "</span>!";
    } else {
      subtitleEl.textContent = config.subtitle;
    }
  }
}

// Safe text for inserting into HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ===== PROFILE SETTINGS (saved in localStorage) =====

const PROFILE_STORAGE_KEY = "studyflow-profile";

const PROFILE_DEFAULTS = {
  name: "Alex Student",
  avatar: "A",
  grade: "Year 10",
  dailyTaskGoal: 5,
  dailyFocusGoal: 2,
  favoriteSubject: "Math",
};

let profileState = {
  name: PROFILE_DEFAULTS.name,
  avatar: PROFILE_DEFAULTS.avatar,
  grade: PROFILE_DEFAULTS.grade,
  dailyTaskGoal: PROFILE_DEFAULTS.dailyTaskGoal,
  dailyFocusGoal: PROFILE_DEFAULTS.dailyFocusGoal,
  favoriteSubject: PROFILE_DEFAULTS.favoriteSubject,
};

function loadProfile() {
  const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
  if (!saved) return;

  try {
    const data = JSON.parse(saved);
    profileState.name = data.name || PROFILE_DEFAULTS.name;
    profileState.avatar = data.avatar || PROFILE_DEFAULTS.avatar;
    profileState.grade = data.grade || PROFILE_DEFAULTS.grade;
    profileState.dailyTaskGoal = data.dailyTaskGoal || PROFILE_DEFAULTS.dailyTaskGoal;
    profileState.dailyFocusGoal = data.dailyFocusGoal || PROFILE_DEFAULTS.dailyFocusGoal;
    profileState.favoriteSubject = data.favoriteSubject || PROFILE_DEFAULTS.favoriteSubject;
  } catch (error) {
    // If saved data is broken, keep defaults
  }
}

function saveProfile() {
  readProfileFromForm();
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileState));
  applyProfileToUI();

  const message = document.getElementById("profileSaveMessage");
  if (message) {
    message.hidden = false;
    setTimeout(function () {
      message.hidden = true;
    }, 2000);
  }
}

function readProfileFromForm() {
  const nameInput = document.getElementById("settingStudentName");
  const gradeInput = document.getElementById("settingGrade");
  const taskGoalInput = document.getElementById("settingDailyGoal");
  const focusGoalInput = document.getElementById("settingFocusGoal");
  const subjectInput = document.getElementById("settingFavoriteSubject");
  const activeAvatar = document.querySelector(".avatar-pick.active");

  if (nameInput) profileState.name = nameInput.value.trim() || PROFILE_DEFAULTS.name;
  if (gradeInput) profileState.grade = gradeInput.value.trim();
  if (taskGoalInput) profileState.dailyTaskGoal = Number(taskGoalInput.value) || PROFILE_DEFAULTS.dailyTaskGoal;
  if (focusGoalInput) profileState.dailyFocusGoal = Number(focusGoalInput.value) || PROFILE_DEFAULTS.dailyFocusGoal;
  if (subjectInput) profileState.favoriteSubject = subjectInput.value.trim();
  if (activeAvatar) profileState.avatar = activeAvatar.getAttribute("data-avatar");
}

function applyProfileToUI() {
  const headerLetter = document.getElementById("headerAvatarLetter");
  const profileAvatar = document.getElementById("profileAvatarLarge");
  const profileName = document.getElementById("profileDisplayName");
  const profileGrade = document.getElementById("profileGradeLine");
  const profileFavorite = document.getElementById("profileFavoriteSubject");
  const profileGoals = document.getElementById("profileDailyGoals");
  const homeName = document.getElementById("homeStudentName");

  if (headerLetter) headerLetter.textContent = profileState.avatar;
  if (profileAvatar) profileAvatar.textContent = profileState.avatar;
  if (profileName) profileName.textContent = profileState.name;
  if (profileGrade) profileGrade.textContent = profileState.grade;
  if (profileFavorite) profileFavorite.textContent = profileState.favoriteSubject;
  if (profileGoals) {
    profileGoals.textContent =
      profileState.dailyTaskGoal + " tasks · " + profileState.dailyFocusGoal + "h focus";
  }
  if (homeName) homeName.textContent = profileState.name;

  fillProfileForm();
  updateGlobalPageHeader(getCurrentPageName());
}

function fillProfileForm() {
  const nameInput = document.getElementById("settingStudentName");
  const gradeInput = document.getElementById("settingGrade");
  const taskGoalInput = document.getElementById("settingDailyGoal");
  const focusGoalInput = document.getElementById("settingFocusGoal");
  const subjectInput = document.getElementById("settingFavoriteSubject");

  if (nameInput) nameInput.value = profileState.name;
  if (gradeInput) gradeInput.value = profileState.grade;
  if (taskGoalInput) taskGoalInput.value = profileState.dailyTaskGoal;
  if (focusGoalInput) focusGoalInput.value = profileState.dailyFocusGoal;
  if (subjectInput) subjectInput.value = profileState.favoriteSubject;

  document.querySelectorAll(".avatar-pick").forEach(function (btn) {
    btn.classList.toggle(
      "active",
      btn.getAttribute("data-avatar") === profileState.avatar
    );
  });
}

function getCurrentPageName() {
  const activePage = document.querySelector(".page.active");
  return activePage ? activePage.id : "todo";
}

function initProfileSettings() {
  loadProfile();
  applyProfileToUI();

  document.querySelectorAll(".avatar-pick").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".avatar-pick").forEach(function (b) {
        b.classList.remove("active");
      });
      btn.classList.add("active");
    });
  });

  const saveBtn = document.getElementById("saveProfileBtn");
  if (saveBtn) {
    saveBtn.addEventListener("click", saveProfile);
  }

  const editInSettingsBtn = document.getElementById("profileOpenSettingsBtn");
  if (editInSettingsBtn) {
    editInSettingsBtn.addEventListener("click", function () {
      const profileOverlay = document.getElementById("profileOverlay");
      if (profileOverlay) profileOverlay.hidden = true;
      openSettings();
    });
  }
}

// ===== PAGE SWITCHING =====

// Switch visible page and highlight the matching sidebar button
function showPage(pageName) {
  const pages = document.querySelectorAll(".page");
  const navButtons = document.querySelectorAll(".nav-btn");

  pages.forEach(function (page) {
    page.classList.remove("active");
  });

  navButtons.forEach(function (button) {
    button.classList.remove("active");
  });

  const selectedPage = document.getElementById(pageName);
  if (selectedPage) {
    selectedPage.classList.add("active");
  }

  const selectedButton = document.querySelector(
    '.nav-btn[data-page="' + pageName + '"]'
  );
  if (selectedButton) {
    selectedButton.classList.add("active");
  }

  closeAllOverlays();
  updateGlobalPageHeader(pageName);
}

// Close every popup overlay (task modal, settings, profile)
function closeAllOverlays() {
  closeModal();
  const settingsOverlay = document.getElementById("settingsOverlay");
  const profileOverlay = document.getElementById("profileOverlay");
  if (settingsOverlay) settingsOverlay.hidden = true;
  if (profileOverlay) profileOverlay.hidden = true;
}

// ===== SIDEBAR =====

function initSidebar() {
  const addTaskBtn = document.getElementById("sidebarAddTask");

  if (addTaskBtn) {
    addTaskBtn.addEventListener("click", function () {
      showPage("todo");
      const taskInput = document.getElementById("taskInput");
      if (taskInput) {
        taskInput.focus();
        taskInput.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  initDaySelector();
  updateSidebarToday();
}

// Today / Tomorrow / Custom day picker in the sidebar
function initDaySelector() {
  const dayPills = document.querySelectorAll(".day-pill");
  const datePicker = document.getElementById("sidebarDayPicker");

  dayPills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      const mode = pill.getAttribute("data-day-mode");
      sidebarDayMode = mode;

      dayPills.forEach(function (p) {
        p.classList.remove("active");
      });
      pill.classList.add("active");

      if (mode === "custom" && datePicker) {
        datePicker.hidden = false;
        if (!datePicker.value) {
          datePicker.value = formatDateInputValue(new Date());
        }
        sidebarCustomDate = datePicker.value;
      } else if (datePicker) {
        datePicker.hidden = true;
      }

      updateSidebarToday();
    });
  });

  if (datePicker) {
    datePicker.addEventListener("change", function () {
      sidebarCustomDate = datePicker.value;
      sidebarDayMode = "custom";
      dayPills.forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-day-mode") === "custom");
      });
      updateSidebarToday();
    });
  }
}

// Format a Date as YYYY-MM-DD for <input type="date">
function formatDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// Placeholder stats for Tomorrow and custom dates (ready to replace with real data later)
function getDayOverviewData(mode, customDate) {
  const pendingEl = document.getElementById("pendingCount");
  const completedEl = document.getElementById("completedCount");
  const realPending = pendingEl ? pendingEl.textContent : "0";
  const realCompleted = completedEl ? completedEl.textContent : "0";

  if (mode === "today") {
    return {
      label: "Today's Overview",
      tasksLeft: realPending,
      completed: realCompleted,
      focusHours: "1.5h",
      nextSchedule: "Math class · 2:00 PM",
    };
  }

  if (mode === "tomorrow") {
    return {
      label: "Tomorrow's Overview",
      tasksLeft: "4",
      completed: "0",
      focusHours: "2h",
      nextSchedule: "Science · 9:00 AM",
    };
  }

  let dateLabel = "Overview";
  if (customDate) {
    const parsed = new Date(customDate + "T12:00:00");
    dateLabel =
      "Overview for " +
      parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
  }

  return {
    label: dateLabel,
    tasksLeft: "3",
    completed: "1",
    focusHours: "1h",
    nextSchedule: "Study block · 3:00 PM",
  };
}

// Update sidebar Today block and sync Home page summary
function updateSidebarToday() {
  const data = getDayOverviewData(sidebarDayMode, sidebarCustomDate);

  const labelEl = document.getElementById("sidebarOverviewLabel");
  const tasksLeftEl = document.getElementById("sidebarTasksLeft");
  const completedEl = document.getElementById("sidebarCompleted");
  const focusEl = document.getElementById("sidebarFocusHours");
  const nextEl = document.getElementById("sidebarNextSchedule");

  if (labelEl) labelEl.textContent = data.label;
  if (tasksLeftEl) tasksLeftEl.textContent = data.tasksLeft;
  if (completedEl) completedEl.textContent = data.completed;
  if (focusEl) focusEl.textContent = data.focusHours;
  if (nextEl) nextEl.textContent = data.nextSchedule;

  syncHomePageStats();
}

// Open Settings from header icon or sidebar footer
function openSettings() {
  closeAllOverlays();
  const settingsOverlay = document.getElementById("settingsOverlay");
  if (settingsOverlay) {
    settingsOverlay.hidden = false;
  }
}

// Open Profile and refresh displayed stats
function openProfile() {
  closeAllOverlays();
  updateProfileStats();
  applyProfileToUI();
  const profileOverlay = document.getElementById("profileOverlay");
  if (profileOverlay) {
    profileOverlay.hidden = false;
  }
}

// Copy student name from Settings into the Profile panel (legacy helper — profile uses saveProfile now)
function syncProfileName() {
  applyProfileToUI();
}

// Fill calendar date and sync Home page from To-Do counts
function initPageContent() {
  const calendarDate = document.getElementById("calendarTodayDate");
  const miniCalMonth = document.getElementById("miniCalMonth");

  const now = new Date();
  const longDate = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (calendarDate) {
    calendarDate.textContent = longDate;
  }

  if (miniCalMonth) {
    miniCalMonth.textContent = now.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }

  syncHomePageStats();
}

// Copy live To-Do counts onto the Home page
function syncHomePageStats() {
  const total = document.getElementById("totalCount");
  const completed = document.getElementById("completedCount");
  const pending = document.getElementById("pendingCount");

  const homeTotal = document.getElementById("homeTotalTasks");
  const homeCompleted = document.getElementById("homeCompletedTasks");
  const homePending = document.getElementById("homePendingTasks");
  const homeTasksLeft = document.getElementById("homeTasksLeft");
  const homeFocus = document.getElementById("homeFocusHours");

  if (total && homeTotal) homeTotal.textContent = total.textContent;
  if (completed && homeCompleted) homeCompleted.textContent = completed.textContent;
  if (pending && homePending) homePending.textContent = pending.textContent;
  if (pending && homeTasksLeft) homeTasksLeft.textContent = pending.textContent;
  if (homeFocus) homeFocus.textContent = "1.5h";
}

function initNavigation() {
  const navButtons = document.querySelectorAll(".nav-btn");

  navButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const pageName = button.getAttribute("data-page");
      showPage(pageName);
    });
  });

  // Clicking the date in the To-Do header opens the Calendar page
  const todayDateEl = document.getElementById("todayDate");
  if (todayDateEl) {
    todayDateEl.addEventListener("click", function () {
      showPage("calendar");
    });
  }
}

// ===== EMOJI ICONS FOR TASK BUTTONS =====

const taskIcons = {
  priority: "🍅",
  date: "🗓️",
  field: "📒",
  subjects: "📚",
};

// Show today's date in the shared header (e.g. "Monday, June 30")
function setTodayDate() {
  const todayDateEl = document.getElementById("todayDate");
  if (!todayDateEl) return;

  const now = new Date();
  const options = { weekday: "long", month: "long", day: "numeric" };
  todayDateEl.textContent = now.toLocaleDateString("en-US", options);
}

// ===== MODAL STATE =====

let activeTaskCard = null;
let activeModalType = null;
let modalOverlay = null;
let modalTitle = null;
let modalBody = null;

// User's custom fields and subjects (shared across all tasks)
let userFields = ["General", "School", "Work", "Personal"];
let userSubjects = ["Math", "Science", "English", "History"];

function closeModal() {
  if (modalOverlay) {
    modalOverlay.hidden = true;
  }
  activeTaskCard = null;
  activeModalType = null;
}

// ===== SETTINGS & PROFILE PANELS =====

function initHeaderPanels() {
  const settingsBtn = document.getElementById("settingsBtn");
  const profileBtn = document.getElementById("profileBtn");
  const settingsOverlay = document.getElementById("settingsOverlay");
  const profileOverlay = document.getElementById("profileOverlay");
  const settingsClose = document.getElementById("settingsClose");
  const settingsCloseBtn = document.getElementById("settingsCloseBtn");
  const profileClose = document.getElementById("profileClose");
  const profileCloseBtn = document.getElementById("profileCloseBtn");

  // Open Settings / Profile from To-Do header icons
  if (settingsBtn) {
    settingsBtn.addEventListener("click", openSettings);
  }

  if (profileBtn) {
    profileBtn.addEventListener("click", openProfile);
  }

  // Close Settings
  if (settingsClose) {
    settingsClose.addEventListener("click", function () {
      settingsOverlay.hidden = true;
    });
  }
  if (settingsCloseBtn) {
    settingsCloseBtn.addEventListener("click", function () {
      settingsOverlay.hidden = true;
    });
  }

  // Close Profile
  if (profileClose) {
    profileClose.addEventListener("click", function () {
      profileOverlay.hidden = true;
    });
  }
  if (profileCloseBtn) {
    profileCloseBtn.addEventListener("click", function () {
      profileOverlay.hidden = true;
    });
  }

  // Close when clicking the dark shadow behind
  if (settingsOverlay) {
    settingsOverlay.addEventListener("click", function (event) {
      if (event.target === settingsOverlay) {
        settingsOverlay.hidden = true;
      }
    });
  }
  if (profileOverlay) {
    profileOverlay.addEventListener("click", function (event) {
      if (event.target === profileOverlay) {
        profileOverlay.hidden = true;
      }
    });
  }
}

// ===== SETTINGS PANEL (visual options + clear completed tasks) =====

function initSettingsPanel() {
  // Appearance, accent, and language are handled by theme.js

  const clearBtn = document.getElementById("clearCompletedBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearCompletedTasks);
  }

  // Reset app data — placeholder only
  const resetBtn = document.getElementById("resetAppDataBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      window.alert("Reset app data is coming soon. Your tasks are safe for now.");
    });
  }
}

// Remove every completed task from the list
function clearCompletedTasks() {
  const taskList = document.getElementById("taskList");
  if (!taskList) {
    return;
  }

  const completedTasks = taskList.querySelectorAll(".task-card.completed");

  if (completedTasks.length === 0) {
    return;
  }

  const confirmed = window.confirm(
    "Remove " + completedTasks.length + " completed task(s) from your list?"
  );

  if (!confirmed) {
    return;
  }

  completedTasks.forEach(function (task) {
    task.remove();
  });

  // Refresh dashboard counts and sidebar Today card
  if (typeof refreshTodoUI === "function") {
    refreshTodoUI();
  }
}

// Update profile stats from the dashboard counters
function updateProfileStats() {
  const completedCount = document.getElementById("completedCount");
  const profileCompleted = document.getElementById("profileCompleted");

  if (completedCount && profileCompleted) {
    profileCompleted.textContent = completedCount.textContent;
  }
}

// ===== TO-DO PAGE =====

function initTodoPage() {
  const addTaskForm = document.getElementById("addTaskForm");
  const taskInput = document.getElementById("taskInput");
  const taskList = document.getElementById("taskList");
  const emptyState = document.getElementById("emptyState");
  const filterEmptyState = document.getElementById("filterEmptyState");
  const filterButtons = document.querySelectorAll(".filter-btn");

  modalOverlay = document.getElementById("modalOverlay");
  modalTitle = document.getElementById("modalTitle");
  modalBody = document.getElementById("modalBody");
  const modalClose = document.getElementById("modalClose");
  const modalSave = document.getElementById("modalSave");

  const totalCount = document.getElementById("totalCount");
  const completedCount = document.getElementById("completedCount");
  const pendingCount = document.getElementById("pendingCount");
  const highPriorityCount = document.getElementById("highPriorityCount");
  const progressPercent = document.getElementById("progressPercent");
  const progressFill = document.getElementById("progressFill");

  if (!addTaskForm || !taskInput || !taskList || !modalOverlay) {
    return;
  }

  let currentFilter = "all";

  // Close modal when clicking the shadow behind
  modalOverlay.addEventListener("click", function (event) {
    if (event.target === modalOverlay) {
      closeModal();
    }
  });

  modalClose.addEventListener("click", closeModal);
  modalSave.addEventListener("click", saveModal);

  function getAllTasks() {
    return taskList.querySelectorAll(".task-card");
  }

  function formatDate(dateString) {
    if (!dateString) {
      return "No date";
    }
    const date = new Date(dateString + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function updateDashboard() {
    const tasks = getAllTasks();
    let total = tasks.length;
    let completed = 0;
    let pending = 0;
    let highPriority = 0;

    tasks.forEach(function (task) {
      const isCompleted = task.classList.contains("completed");
      const priority = task.getAttribute("data-priority");

      if (isCompleted) {
        completed = completed + 1;
      } else {
        pending = pending + 1;
      }

      if (priority === "high") {
        highPriority = highPriority + 1;
      }
    });

    totalCount.textContent = total;
    completedCount.textContent = completed;
    pendingCount.textContent = pending;
    highPriorityCount.textContent = highPriority;

    let percent = 0;
    if (total > 0) {
      percent = Math.round((completed / total) * 100);
    }
    progressPercent.textContent = percent + "%";
    progressFill.style.width = percent + "%";

    if (total === 0) {
      emptyState.hidden = false;
      filterEmptyState.hidden = true;
    } else {
      emptyState.hidden = true;
    }

    // Keep sidebar "Today" card in sync
    updateSidebarToday();
  }

  function taskMatchesFilter(task) {
    const isCompleted = task.classList.contains("completed");
    const priority = task.getAttribute("data-priority");

    if (currentFilter === "all") return true;
    if (currentFilter === "active") return !isCompleted;
    if (currentFilter === "completed") return isCompleted;
    if (currentFilter === "high") return priority === "high";
    return true;
  }

  function applyFilter() {
    const tasks = getAllTasks();
    let visibleCount = 0;

    tasks.forEach(function (task) {
      if (taskMatchesFilter(task)) {
        task.classList.remove("hidden-by-filter");
        visibleCount = visibleCount + 1;
      } else {
        task.classList.add("hidden-by-filter");
      }
    });

    if (tasks.length > 0 && visibleCount === 0) {
      filterEmptyState.hidden = false;
    } else {
      filterEmptyState.hidden = true;
    }
  }

  // Refresh badges shown on a task card (only show what the user set)
  function updateTaskBadges(card) {
    const badges = card.querySelector(".task-badges");
    badges.innerHTML = "";

    const field = card.getAttribute("data-field") || "General";
    const subject = card.getAttribute("data-subject") || "";
    const priority = card.getAttribute("data-priority") || "medium";
    const dueDate = card.getAttribute("data-due-date") || "";
    const dueTime = card.getAttribute("data-due-time") || "";
    const hasTime = card.getAttribute("data-has-time") === "true";
    const repeat = card.getAttribute("data-repeat") || "none";
    const repeatDays = (card.getAttribute("data-repeat-days") || "")
      .split(",")
      .filter(Boolean);
    const reminder = card.getAttribute("data-reminder") || "none";

    // Field badge — only if user picked something other than General
    if (field !== "General") {
      const fieldBadge = document.createElement("span");
      fieldBadge.className = "badge badge-category";
      if (field === "School") fieldBadge.classList.add("badge-category-school");
      else if (field === "Work") fieldBadge.classList.add("badge-category-work");
      else if (field === "Personal") fieldBadge.classList.add("badge-category-personal");
      fieldBadge.textContent = field;
      badges.appendChild(fieldBadge);
    }

    // Subject badge — only if user picked a subject
    if (subject) {
      const subjectBadge = document.createElement("span");
      subjectBadge.className = "badge badge-category badge-category-school";
      subjectBadge.textContent = subject;
      badges.appendChild(subjectBadge);
    }

    // Priority badge — always show (low, medium, or high)
    const priorityBadge = document.createElement("span");
    priorityBadge.className = "badge badge-priority";
    priorityBadge.textContent = capitalize(priority);
    badges.appendChild(priorityBadge);

    // Date / repeat / time badge — only if user set something in the date panel
    const dateParts = [];

    if (dueDate) {
      let dateText = "Due: " + formatDate(dueDate);
      if (hasTime && dueTime) {
        dateText = dateText + " at " + dueTime;
      }
      dateParts.push(dateText);
    } else if (hasTime && dueTime) {
      dateParts.push("Time: " + dueTime);
    }

    if (repeat === "daily") {
      dateParts.push("Daily");
    } else if (repeat === "weekly") {
      let weeklyText = "Weekly";
      if (repeatDays.length > 0) {
        weeklyText = weeklyText + " (" + formatWeekdays(repeatDays) + ")";
      }
      dateParts.push(weeklyText);
    }

    if (dateParts.length > 0) {
      const dueBadge = document.createElement("span");
      dueBadge.className = "badge badge-due";
      dueBadge.textContent = dateParts.join(" · ");
      badges.appendChild(dueBadge);
    }

    // Reminder badge — only if user picked a reminder
    if (reminder !== "none") {
      const reminderBadge = document.createElement("span");
      reminderBadge.className = "badge badge-due";
      reminderBadge.textContent = "Reminder: " + getReminderLabel(reminder);
      badges.appendChild(reminderBadge);
    }

    // Hide the badge row completely when nothing was set
    badges.hidden = badges.children.length === 0;

    updateIconStates(card);
  }

  // Turn weekday keys into short labels (e.g. mon, wed -> Mon, Wed)
  function formatWeekdays(days) {
    const labels = {
      mon: "Mon",
      tue: "Tue",
      wed: "Wed",
      thu: "Thu",
      fri: "Fri",
      sat: "Sat",
      sun: "Sun",
    };
    return days
      .map(function (day) {
        return labels[day] || day;
      })
      .join(", ");
  }

  function getReminderLabel(value) {
    const labels = {
      none: "None",
      at_time: "At time",
      "5min": "5 min before",
      "15min": "15 min before",
      "1hour": "1 hour before",
      "1day": "1 day before",
    };
    return labels[value] || value;
  }

  function updateIconStates(card) {
    const priority = card.getAttribute("data-priority") || "medium";
    const dueDate = card.getAttribute("data-due-date") || "";
    const dueTime = card.getAttribute("data-due-time") || "";
    const hasTime = card.getAttribute("data-has-time") === "true";
    const repeat = card.getAttribute("data-repeat") || "none";
    const reminder = card.getAttribute("data-reminder") || "none";
    const field = card.getAttribute("data-field") || "";
    const subject = card.getAttribute("data-subject") || "";

    const priorityBtn = card.querySelector('[data-icon="priority"]');
    const dateBtn = card.querySelector('[data-icon="date"]');
    const fieldBtn = card.querySelector('[data-icon="field"]');
    const subjectsBtn = card.querySelector('[data-icon="subjects"]');

    if (priorityBtn) {
      priorityBtn.classList.add("is-set");
    }
    if (dateBtn) {
      const hasDateSettings =
        dueDate !== "" ||
        repeat !== "none" ||
        (hasTime && dueTime !== "") ||
        reminder !== "none";
      dateBtn.classList.toggle("is-set", hasDateSettings);
    }
    if (fieldBtn) {
      fieldBtn.classList.toggle("is-set", field !== "" && field !== "General");
    }
    if (subjectsBtn) {
      subjectsBtn.classList.toggle("is-set", subject !== "");
    }
  }

  // Create a small icon button on the task card
  function createIconButton(type, card) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "task-icon-btn";
    btn.setAttribute("data-icon", type);
    btn.title = capitalize(type);
    btn.innerHTML = taskIcons[type];

    btn.addEventListener("click", function () {
      openModal(type, card);
    });

    return btn;
  }

  // Open the modal panel for a specific icon type
  function openModal(type, card) {
    activeTaskCard = card;
    activeModalType = type;
    modalOverlay.hidden = false;

    if (type === "priority") {
      modalTitle.textContent = "Priority";
      renderPriorityModal(card);
    } else if (type === "date") {
      modalTitle.textContent = "Due Date & Reminder";
      renderDateModal(card);
    } else if (type === "field") {
      modalTitle.textContent = "Field";
      renderFieldModal(card);
    } else if (type === "subjects") {
      modalTitle.textContent = "Subjects";
      renderSubjectsModal(card);
    }
  }

  // ----- PRIORITY PANEL -----
  function renderPriorityModal(card) {
    const current = card.getAttribute("data-priority") || "medium";

    modalBody.innerHTML =
      '<p class="modal-label">Select priority</p>' +
      '<div class="priority-options">' +
      '<button type="button" class="priority-option" data-value="low">Low</button>' +
      '<button type="button" class="priority-option" data-value="medium">Medium</button>' +
      '<button type="button" class="priority-option" data-value="high">High</button>' +
      "</div>";

    const options = modalBody.querySelectorAll(".priority-option");
    options.forEach(function (btn) {
      if (btn.getAttribute("data-value") === current) {
        btn.classList.add("active");
      }
      btn.addEventListener("click", function () {
        options.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");
      });
    });
  }

  // ----- DATE PANEL -----
  function renderDateModal(card) {
    const dueDate = card.getAttribute("data-due-date") || "";
    const dueTime = card.getAttribute("data-due-time") || "";
    const hasTime = card.getAttribute("data-has-time") === "true";
    const repeat = card.getAttribute("data-repeat") || "none";
    const repeatDays = (card.getAttribute("data-repeat-days") || "").split(",").filter(Boolean);
    const reminder = card.getAttribute("data-reminder") || "none";

    modalBody.innerHTML =
      '<div class="modal-field-block">' +
      '<label class="modal-label" for="modalDueDate">Due date</label>' +
      '<input type="date" id="modalDueDate" class="modal-input" value="' + dueDate + '">' +
      "</div>" +
      '<div class="modal-field-block">' +
      '<span class="modal-label">Repeat</span>' +
      '<div class="repeat-options">' +
      '<button type="button" class="repeat-btn" data-repeat="none">None</button>' +
      '<button type="button" class="repeat-btn" data-repeat="daily">Daily</button>' +
      '<button type="button" class="repeat-btn" data-repeat="weekly">Weekly</button>' +
      "</div>" +
      '<div id="weekdayRow" class="weekday-row" hidden>' +
      buildWeekdayButtons(repeatDays) +
      "</div>" +
      "</div>" +
      '<div class="modal-field-block">' +
      '<label class="modal-checkbox-row">' +
      '<input type="checkbox" id="modalHasTime"' + (hasTime ? " checked" : "") + ">" +
      "Add a specific time" +
      "</label>" +
      '<input type="time" id="modalDueTime" class="modal-input" value="' + dueTime + '"' +
      (hasTime ? "" : " hidden") + ">" +
      "</div>" +
      '<div class="modal-field-block">' +
      '<label class="modal-label" for="modalReminder">Reminder</label>' +
      '<select id="modalReminder" class="modal-select">' +
      '<option value="none">No reminder</option>' +
      '<option value="at_time">At time of task</option>' +
      '<option value="5min">5 minutes before</option>' +
      '<option value="15min">15 minutes before</option>' +
      '<option value="1hour">1 hour before</option>' +
      '<option value="1day">1 day before</option>' +
      "</select>" +
      "</div>";

    document.getElementById("modalReminder").value = reminder;

    // Repeat button logic
    const repeatBtns = modalBody.querySelectorAll(".repeat-btn");
    const weekdayRow = document.getElementById("weekdayRow");

    repeatBtns.forEach(function (btn) {
      if (btn.getAttribute("data-repeat") === repeat) {
        btn.classList.add("active");
      }
      if (repeat === "weekly") {
        weekdayRow.hidden = false;
      }

      btn.addEventListener("click", function () {
        repeatBtns.forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");

        if (btn.getAttribute("data-repeat") === "weekly") {
          weekdayRow.hidden = false;
        } else {
          weekdayRow.hidden = true;
        }
      });
    });

    // Weekday toggle buttons
    modalBody.querySelectorAll(".weekday-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.classList.toggle("active");
      });
    });

    // Time checkbox
    const hasTimeCheck = document.getElementById("modalHasTime");
    const timeInput = document.getElementById("modalDueTime");

    hasTimeCheck.addEventListener("change", function () {
      timeInput.hidden = !hasTimeCheck.checked;
    });
  }

  function buildWeekdayButtons(selectedDays) {
    const days = [
      { key: "mon", label: "M" },
      { key: "tue", label: "T" },
      { key: "wed", label: "W" },
      { key: "thu", label: "T" },
      { key: "fri", label: "F" },
      { key: "sat", label: "S" },
      { key: "sun", label: "S" },
    ];

    let html = "";
    days.forEach(function (day) {
      const isActive = selectedDays.indexOf(day.key) !== -1;
      html +=
        '<button type="button" class="weekday-btn' +
        (isActive ? " active" : "") +
        '" data-day="' +
        day.key +
        '">' +
        day.label +
        "</button>";
    });
    return html;
  }

  // ----- FIELD PANEL -----
  function renderFieldModal(card) {
    const currentField = card.getAttribute("data-field") || "General";

    let chipsHtml = "";
    userFields.forEach(function (field) {
      const isActive = field === currentField;
      chipsHtml +=
        '<button type="button" class="chip' +
        (isActive ? " active" : "") +
        '" data-field="' +
        field +
        '">' +
        field +
        "</button>";
    });

    modalBody.innerHTML =
      '<p class="modal-label">Choose a field</p>' +
      '<div id="fieldChipList" class="chip-list">' +
      chipsHtml +
      "</div>" +
      '<p class="modal-label">Add a new field</p>' +
      '<div class="add-new-row">' +
      '<input type="text" id="newFieldInput" class="modal-input" placeholder="New field name">' +
      '<button type="button" id="addFieldBtn" class="add-new-btn" title="Add field">+</button>' +
      "</div>";

    // Select a field chip
    modalBody.querySelectorAll("#fieldChipList .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        modalBody.querySelectorAll("#fieldChipList .chip").forEach(function (c) {
          c.classList.remove("active");
        });
        chip.classList.add("active");
      });
    });

    // Add new field
    document.getElementById("addFieldBtn").addEventListener("click", function () {
      const input = document.getElementById("newFieldInput");
      const name = input.value.trim();
      if (name === "" || userFields.indexOf(name) !== -1) return;

      userFields.push(name);
      renderFieldModal(card);
      // Re-select the new field
      const newChip = modalBody.querySelector('[data-field="' + name + '"]');
      if (newChip) newChip.classList.add("active");
    });
  }

  // ----- SUBJECTS PANEL -----
  function renderSubjectsModal(card) {
    const currentSubject = card.getAttribute("data-subject") || "";

    let chipsHtml = "";
    userSubjects.forEach(function (subject) {
      const isActive = subject === currentSubject;
      chipsHtml +=
        '<button type="button" class="chip' +
        (isActive ? " active" : "") +
        '" data-subject="' +
        subject +
        '">' +
        subject +
        "</button>";
    });

    modalBody.innerHTML =
      '<div class="modal-field-block">' +
      '<p class="modal-label">Your subjects</p>' +
      '<div id="subjectChipList" class="chip-list">' +
      chipsHtml +
      "</div>" +
      "</div>" +
      '<div class="modal-field-block">' +
      '<p class="modal-label">Add a new subject</p>' +
      '<div class="add-new-row">' +
      '<input type="text" id="newSubjectInput" class="modal-input" placeholder="New subject name">' +
      '<button type="button" id="addSubjectBtn" class="add-new-btn" title="Add subject">+</button>' +
      "</div>" +
      "</div>";

    modalBody.querySelectorAll("#subjectChipList .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        modalBody.querySelectorAll("#subjectChipList .chip").forEach(function (c) {
          c.classList.remove("active");
        });
        chip.classList.add("active");
      });
    });

    document.getElementById("addSubjectBtn").addEventListener("click", function () {
      const input = document.getElementById("newSubjectInput");
      const name = input.value.trim();
      if (name === "" || userSubjects.indexOf(name) !== -1) return;

      userSubjects.push(name);
      renderSubjectsModal(card);
      const newChip = modalBody.querySelector('[data-subject="' + name + '"]');
      if (newChip) newChip.classList.add("active");
    });
  }

  // Save modal changes to the active task card
  function saveModal() {
    if (!activeTaskCard || !activeModalType) return;

    const card = activeTaskCard;

    if (activeModalType === "priority") {
      const active = modalBody.querySelector(".priority-option.active");
      if (active) {
        card.setAttribute("data-priority", active.getAttribute("data-value"));
      }
    }

    if (activeModalType === "date") {
      const dueDate = document.getElementById("modalDueDate").value;
      const hasTime = document.getElementById("modalHasTime").checked;
      const dueTime = document.getElementById("modalDueTime").value;
      const reminder = document.getElementById("modalReminder").value;

      const activeRepeat = modalBody.querySelector(".repeat-btn.active");
      const repeat = activeRepeat ? activeRepeat.getAttribute("data-repeat") : "none";

      const selectedDays = [];
      modalBody.querySelectorAll(".weekday-btn.active").forEach(function (btn) {
        selectedDays.push(btn.getAttribute("data-day"));
      });

      card.setAttribute("data-due-date", dueDate);
      card.setAttribute("data-has-time", hasTime ? "true" : "false");
      card.setAttribute("data-due-time", hasTime ? dueTime : "");
      card.setAttribute("data-repeat", repeat);
      card.setAttribute("data-repeat-days", selectedDays.join(","));
      card.setAttribute("data-reminder", reminder);
    }

    if (activeModalType === "field") {
      const activeChip = modalBody.querySelector("#fieldChipList .chip.active");
      if (activeChip) {
        card.setAttribute("data-field", activeChip.getAttribute("data-field"));
      }
    }

    if (activeModalType === "subjects") {
      const activeChip = modalBody.querySelector("#subjectChipList .chip.active");
      if (activeChip) {
        card.setAttribute("data-subject", activeChip.getAttribute("data-subject"));
      }
    }

    updateTaskBadges(card);
    updateDashboard();
    applyFilter();
    closeModal();
  }

  // Add a new task card
  function addTask(event) {
    event.preventDefault();

    const taskText = taskInput.value.trim();
    if (taskText === "") return;

    const card = document.createElement("li");
    card.className = "task-card";
    card.setAttribute("data-priority", "medium");
    card.setAttribute("data-field", "General");
    card.setAttribute("data-subject", "");
    card.setAttribute("data-due-date", "");
    card.setAttribute("data-due-time", "");
    card.setAttribute("data-has-time", "false");
    card.setAttribute("data-repeat", "none");
    card.setAttribute("data-repeat-days", "");
    card.setAttribute("data-reminder", "none");

    // Checkbox
    const checkWrap = document.createElement("label");
    checkWrap.className = "task-check-wrap";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";

    const customCheck = document.createElement("span");
    customCheck.className = "custom-check";

    checkbox.addEventListener("change", function () {
      card.classList.toggle("completed", checkbox.checked);
      updateDashboard();
      applyFilter();
    });

    checkWrap.appendChild(checkbox);
    checkWrap.appendChild(customCheck);

    // Title and badges
    const cardBody = document.createElement("div");
    cardBody.className = "task-card-body";

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = taskText;

    const badges = document.createElement("div");
    badges.className = "task-badges";

    cardBody.appendChild(title);
    cardBody.appendChild(badges);

    // Icon buttons + delete
    const actions = document.createElement("div");
    actions.className = "task-card-actions";

    actions.appendChild(createIconButton("priority", card));
    actions.appendChild(createIconButton("date", card));
    actions.appendChild(createIconButton("field", card));
    actions.appendChild(createIconButton("subjects", card));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      card.remove();
      updateDashboard();
      applyFilter();
    });

    card.appendChild(checkWrap);
    card.appendChild(cardBody);
    card.appendChild(actions);
    card.appendChild(deleteBtn);

    taskList.appendChild(card);
    updateTaskBadges(card);

    taskInput.value = "";
    updateDashboard();
    applyFilter();
  }

  addTaskForm.addEventListener("submit", addTask);

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      filterButtons.forEach(function (btn) {
        btn.classList.remove("active");
      });
      button.classList.add("active");
      currentFilter = button.getAttribute("data-filter");
      applyFilter();
    });
  });

  updateDashboard();

  // Let Settings "Clear completed" refresh the list after deleting tasks
  refreshTodoUI = function () {
    updateDashboard();
    applyFilter();
  };
}
