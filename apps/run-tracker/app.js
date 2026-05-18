// === Constants ===
const STORAGE_KEY = 'runTracker';
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TYPE_CONFIG = {
  easy:  { label: 'Easy Run', minKm: 3, maxKm: 8 },
  tempo: { label: 'Tempo',    minKm: 3, maxKm: 6 },
  long:  { label: 'Long Run', minKm: 5, maxKm: 12 },
  rest:  { label: 'Rest',     minKm: 0, maxKm: 0 },
};

// === Date Helpers ===
function todayStr() {
  return new Date().toLocaleDateString('en-CA');
}

function getMondayOf(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatDateShort(d) {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function addDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function weekId(mondayDate) {
  return mondayDate.toLocaleDateString('en-CA');
}

// === Data Layer ===
function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn('Load failed:', e); }
  return null;
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) { console.warn('Save failed:', e); }
}

function initData() {
  let data = loadData();
  if (!data) {
    data = { weeks: [], totalCompletedRuns: 0 };
    const monday = getMondayOf(new Date());
    const week = generateWeek(data, monday);
    data.weeks.push(week);
    saveData(data);
  }
  return data;
}

function resetData() {
  localStorage.removeItem(STORAGE_KEY);
  return initData();
}

// === Week Generation Algorithm ===
function generateWeek(data, mondayDate) {
  const prevWeeks = data.weeks;
  const lastWeek = prevWeeks.length > 0 ? prevWeeks[prevWeeks.length - 1] : null;

  // Analyse previous week
  let prevCompleted = 0;
  let prevAvgFeel = null;
  let prevTotalDist = 0;
  let prevSkips = 0;

  if (lastWeek) {
    const completedDays = lastWeek.days.filter(d => d.completed === true && d.type !== 'rest');
    prevCompleted = completedDays.length;
    prevTotalDist = completedDays.reduce((s, d) => s + d.distanceKm, 0);
    prevSkips = lastWeek.days.filter(d => d.completed === false && d.type !== 'rest').length;
    const feels = completedDays.filter(d => d.feelRating != null).map(d => d.feelRating);
    if (feels.length > 0) {
      prevAvgFeel = feels.reduce((a, b) => a + b, 0) / feels.length;
    }
  }

  const totalCompleted = data.totalCompletedRuns;

  // Decide weekly structure: how many run days (3-5), which types
  let runDays = 3; // default starter
  if (lastWeek) {
    // Base on previous week's completion
    if (prevCompleted >= 4 && prevAvgFeel !== null && prevAvgFeel >= 3.5) {
      runDays = Math.min(prevCompleted + 1, 5);
    } else if (prevCompleted >= 3 && (prevAvgFeel === null || prevAvgFeel >= 3.0)) {
      runDays = prevCompleted;
    } else if (prevSkips >= 2 || (prevAvgFeel !== null && prevAvgFeel < 2.5)) {
      runDays = Math.max(prevCompleted - 1, 2);
    } else {
      runDays = 3;
    }
  }
  runDays = Math.max(2, Math.min(5, runDays));

  // Build the 7-day plan
  const dayPlan = buildDayPlan(runDays, totalCompleted, prevAvgFeel, prevTotalDist, prevSkips);
  const rationale = buildWeekRationale(runDays, prevAvgFeel, prevCompleted, prevSkips, totalCompleted);

  const days = dayPlan.map((session, i) => ({
    dayIndex: i,
    dayName: DAYS[i],
    date: addDays(mondayDate, i).toLocaleDateString('en-CA'),
    type: session.type,
    distanceKm: session.distance,
    completed: null,   // null = pending, true = done, false = skipped
    feelRating: null,  // 1-5 or null
  }));

  return {
    weekId: weekId(mondayDate),
    mondayDate: mondayDate.toLocaleDateString('en-CA'),
    days,
    rationale,
  };
}

function buildDayPlan(runDays, totalCompleted, prevAvgFeel, prevTotalDist, prevSkips) {
  // Assign run types to specific days
  // Preferred pattern: spread runs across the week with rest between
  const patterns = {
    2: [0, 3],           // Mon, Thu
    3: [0, 2, 4],        // Mon, Wed, Fri
    4: [0, 2, 4, 6],     // Mon, Wed, Fri, Sun
    5: [0, 1, 3, 4, 6],  // Mon, Tue, Thu, Fri, Sun
  };

  const runSlots = patterns[runDays];

  // Assign types: mostly easy, one tempo if 3+ runs, one long if 4+ runs
  const types = [];
  for (let i = 0; i < runDays; i++) types.push('easy');

  // Add variety based on volume
  if (runDays >= 3 && (prevAvgFeel === null || prevAvgFeel >= 2.5)) {
    // Put tempo mid-week
    const tempoIdx = Math.floor(runDays / 2);
    types[tempoIdx] = 'tempo';
  }
  if (runDays >= 4 && (prevAvgFeel === null || prevAvgFeel >= 3.0)) {
    // Long run on last run day
    types[types.length - 1] = 'long';
  }

  // Override: if feeling rough, all easy
  if (prevAvgFeel !== null && prevAvgFeel < 2.5) {
    types.fill('easy');
  }

  // Calculate distances
  const baseProgression = Math.min(totalCompleted * 0.15, 4); // slow ramp, max +4km

  const feelMultiplier = prevAvgFeel !== null
    ? (prevAvgFeel < 2.0 ? 0.8 : prevAvgFeel < 3.0 ? 0.9 : prevAvgFeel < 4.0 ? 1.0 : prevAvgFeel < 4.5 ? 1.05 : 1.1)
    : 1.0;

  const skipPenalty = prevSkips >= 2 ? 0.85 : 1.0;

  // Build full 7-day array
  const plan = [];
  let runIdx = 0;

  for (let d = 0; d < 7; d++) {
    if (runSlots.includes(d)) {
      const type = types[runIdx];
      const cfg = TYPE_CONFIG[type];
      const startDist = type === 'easy' ? 4 : type === 'tempo' ? 3.5 : 5;
      let dist = (startDist + baseProgression) * feelMultiplier * skipPenalty;
      dist = Math.round(dist * 2) / 2;
      dist = Math.max(cfg.minKm, Math.min(cfg.maxKm, dist));
      plan.push({ type, distance: dist });
      runIdx++;
    } else {
      plan.push({ type: 'rest', distance: 0 });
    }
  }

  return plan;
}

function buildWeekRationale(runDays, prevAvgFeel, prevCompleted, prevSkips, totalCompleted) {
  if (totalCompleted === 0) {
    return "Your first week — let's build a solid foundation with easy runs.";
  }
  if (prevSkips >= 2) {
    return 'Scaled back this week to keep things manageable.';
  }
  if (prevAvgFeel !== null && prevAvgFeel < 2.5) {
    return 'Lighter week — your recent runs have been tough. Focus on recovery.';
  }
  if (prevAvgFeel !== null && prevAvgFeel >= 4.0 && prevCompleted >= 3) {
    return 'Great week last week! Stepping things up a little.';
  }
  if (runDays > prevCompleted) {
    return 'Adding an extra run day this week to build volume.';
  }
  return 'Consistent training — keep showing up and the fitness will follow.';
}

// === App State ===
let appData;
let viewWeekIndex; // index into data.weeks[]
let loggingDayIndex; // which day is being logged
let logCompleted; // modal state
let logFeel;      // modal state

// === Rendering ===
function renderAll() {
  const week = appData.weeks[viewWeekIndex];
  renderWeekNav();
  renderSummary(week);
  renderPlan(week);
  renderGenerateButton();
  renderPastWeeks();
}

function renderWeekNav() {
  const week = appData.weeks[viewWeekIndex];
  const monday = new Date(week.mondayDate + 'T00:00:00');
  const sunday = addDays(monday, 6);
  const isCurrentWeek = viewWeekIndex === appData.weeks.length - 1;

  const label = document.getElementById('weekLabel');
  if (isCurrentWeek) {
    label.textContent = 'This Week';
  } else {
    label.textContent = formatDateShort(monday) + ' — ' + formatDateShort(sunday);
  }

  document.getElementById('prevWeekBtn').disabled = viewWeekIndex === 0;
  document.getElementById('nextWeekBtn').disabled = viewWeekIndex === appData.weeks.length - 1;
}

function renderSummary(week) {
  const runDays = week.days.filter(d => d.type !== 'rest');
  const completed = runDays.filter(d => d.completed === true);
  const totalDist = completed.reduce((s, d) => s + d.distanceKm, 0);
  const feels = completed.filter(d => d.feelRating != null).map(d => d.feelRating);
  const avgFeel = feels.length > 0 ? (feels.reduce((a, b) => a + b, 0) / feels.length) : null;

  document.getElementById('weekCompleted').textContent = completed.length + '/' + runDays.length;
  document.getElementById('weekDistance').textContent = totalDist.toFixed(1) + ' km';
  document.getElementById('weekFeel').textContent = avgFeel !== null ? avgFeel.toFixed(1) : '—';
}

function renderPlan(week) {
  const body = document.getElementById('planBody');
  const rationale = document.getElementById('planRationale');
  rationale.textContent = week.rationale;

  body.innerHTML = week.days.map((day, i) => {
    let rowClass = 'plan-row';
    if (day.completed === true) rowClass += ' plan-row--completed';
    else if (day.completed === false) rowClass += ' plan-row--skipped';

    const typeClass = 'plan-row__type plan-row__type--' + day.type;
    const distStr = day.distanceKm > 0 ? day.distanceKm + ' km' : '';
    const typeLabel = TYPE_CONFIG[day.type].label;

    let statusHtml = '';
    if (day.type === 'rest') {
      // Rest days auto-complete
      statusHtml = '<span style="font-size:0.8rem;color:var(--color-rest)">Rest day</span>';
    } else if (day.completed === true) {
      const feelStr = day.feelRating != null ? ' &middot; Feel: ' + day.feelRating + '/5' : '';
      statusHtml = '<span class="status-icon status-icon--done">&#10003;</span><span class="plan-row__feel">Done' + feelStr + '</span>';
    } else if (day.completed === false) {
      statusHtml = '<span class="status-icon status-icon--skip">&#10007;</span><span class="plan-row__feel">Skipped</span>';
    } else {
      statusHtml = '<button class="btn--log" data-day="' + i + '">Log</button>';
    }

    return '<div class="' + rowClass + '">' +
      '<span class="plan-row__day">' + day.dayName + '</span>' +
      '<span class="' + typeClass + '">' + typeLabel + '</span>' +
      '<span class="plan-row__distance">' + distStr + '</span>' +
      '<span class="plan-row__status">' + statusHtml + '</span>' +
      '</div>';
  }).join('');

  // Attach log button events
  body.querySelectorAll('.btn--log').forEach(btn => {
    btn.addEventListener('click', () => openLogModal(parseInt(btn.dataset.day)));
  });
}

function renderGenerateButton() {
  const btn = document.getElementById('generateBtn');
  const currentWeek = appData.weeks[appData.weeks.length - 1];
  const isViewingCurrent = viewWeekIndex === appData.weeks.length - 1;

  // Show generate button if viewing current week and all run days are logged
  const runDays = currentWeek.days.filter(d => d.type !== 'rest');
  const allLogged = runDays.every(d => d.completed !== null);

  btn.hidden = !(isViewingCurrent && allLogged);
}

function renderPastWeeks() {
  const container = document.getElementById('pastWeeks');
  const emptyMsg = document.getElementById('emptyHistory');

  // All weeks except the current viewed one
  const pastWeeks = appData.weeks.slice(0, -1).reverse();

  if (pastWeeks.length === 0) {
    container.innerHTML = '';
    emptyMsg.hidden = false;
    return;
  }

  emptyMsg.hidden = true;
  container.innerHTML = pastWeeks.map(week => {
    const monday = new Date(week.mondayDate + 'T00:00:00');
    const sunday = addDays(monday, 6);
    const runDays = week.days.filter(d => d.type !== 'rest');
    const completed = runDays.filter(d => d.completed === true);
    const totalDist = completed.reduce((s, d) => s + d.distanceKm, 0);

    const dots = week.days.map(d => {
      let cls = 'past-week__dot ';
      if (d.type === 'rest') cls += 'past-week__dot--rest';
      else if (d.completed === true) cls += 'past-week__dot--completed';
      else if (d.completed === false) cls += 'past-week__dot--skipped';
      else cls += 'past-week__dot--pending';
      return '<span class="' + cls + '">' + d.dayName.charAt(0) + '</span>';
    }).join('');

    return '<div class="past-week">' +
      '<div class="past-week__header">' +
        '<span class="past-week__dates">' + formatDateShort(monday) + ' — ' + formatDateShort(sunday) + '</span>' +
        '<span class="past-week__stats">' + completed.length + '/' + runDays.length + ' runs &middot; ' + totalDist.toFixed(1) + ' km</span>' +
      '</div>' +
      '<div class="past-week__days">' + dots + '</div>' +
    '</div>';
  }).join('');
}

// === Log Modal ===
function openLogModal(dayIndex) {
  const week = appData.weeks[viewWeekIndex];
  const day = week.days[dayIndex];

  loggingDayIndex = dayIndex;
  logCompleted = true;
  logFeel = null;

  document.getElementById('modalRunInfo').textContent =
    day.dayName + ' — ' + TYPE_CONFIG[day.type].label + ' ' + day.distanceKm + ' km';

  // Reset modal state
  document.getElementById('toggleYes').classList.add('selected');
  document.getElementById('toggleNo').classList.remove('selected');
  document.getElementById('feelSection').hidden = false;
  document.querySelectorAll('.feel-btn').forEach(b => b.classList.remove('selected'));

  document.getElementById('logModal').hidden = false;
}

function closeLogModal() {
  document.getElementById('logModal').hidden = true;
  loggingDayIndex = null;
}

function setupModalEvents() {
  const toggleYes = document.getElementById('toggleYes');
  const toggleNo = document.getElementById('toggleNo');
  const feelSection = document.getElementById('feelSection');

  toggleYes.addEventListener('click', () => {
    logCompleted = true;
    toggleYes.classList.add('selected');
    toggleNo.classList.remove('selected');
    feelSection.hidden = false;
  });

  toggleNo.addEventListener('click', () => {
    logCompleted = false;
    logFeel = null;
    toggleNo.classList.add('selected');
    toggleYes.classList.remove('selected');
    feelSection.hidden = true;
    document.querySelectorAll('.feel-btn').forEach(b => b.classList.remove('selected'));
  });

  document.querySelectorAll('.feel-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.feel-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      logFeel = parseInt(btn.dataset.feel);
    });
  });

  document.getElementById('saveLogBtn').addEventListener('click', () => {
    if (loggingDayIndex === null) return;
    const week = appData.weeks[viewWeekIndex];
    const day = week.days[loggingDayIndex];

    day.completed = logCompleted;
    day.feelRating = logCompleted ? logFeel : null;

    if (logCompleted && day.type !== 'rest') {
      appData.totalCompletedRuns++;
    }

    saveData(appData);
    closeLogModal();
    renderAll();
  });

  document.getElementById('cancelLogBtn').addEventListener('click', closeLogModal);

  // Close on overlay click
  document.getElementById('logModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeLogModal();
  });
}

// === Main Events ===
function setupEvents() {
  // Week navigation
  document.getElementById('prevWeekBtn').addEventListener('click', () => {
    if (viewWeekIndex > 0) {
      viewWeekIndex--;
      renderAll();
    }
  });

  document.getElementById('nextWeekBtn').addEventListener('click', () => {
    if (viewWeekIndex < appData.weeks.length - 1) {
      viewWeekIndex++;
      renderAll();
    }
  });

  // Generate next week
  document.getElementById('generateBtn').addEventListener('click', () => {
    const lastWeek = appData.weeks[appData.weeks.length - 1];
    const lastMonday = new Date(lastWeek.mondayDate + 'T00:00:00');
    const nextMonday = addDays(lastMonday, 7);
    const newWeek = generateWeek(appData, nextMonday);
    appData.weeks.push(newWeek);
    viewWeekIndex = appData.weeks.length - 1;
    saveData(appData);
    renderAll();
  });

  // Reset
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('Reset all data? This cannot be undone.')) {
      appData = resetData();
      viewWeekIndex = 0;
      renderAll();
    }
  });

  setupModalEvents();
}

// === Init ===
document.addEventListener('DOMContentLoaded', () => {
  try {
    localStorage.setItem('__test__', '1');
    localStorage.removeItem('__test__');
  } catch (e) {
    document.body.innerHTML = '<p style="padding:2rem;color:red;">localStorage is not available.</p>';
    return;
  }

  appData = initData();
  viewWeekIndex = appData.weeks.length - 1;

  // Auto-mark rest days as completed
  appData.weeks.forEach(week => {
    week.days.forEach(day => {
      if (day.type === 'rest' && day.completed === null) {
        day.completed = true;
      }
    });
  });
  saveData(appData);

  renderAll();
  setupEvents();
});
