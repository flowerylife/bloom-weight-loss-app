// ============================================
// BLOOM — App Core
// State management, navigation, behavior engine
// ============================================

// ---- Global State ----
const BloomState = {
  user: {
    name: '',
    age: null,
    persona: null,  // teen | student | professional | mother
    goals: [],
    movementLevel: 'light',
    schedule: 'morning',
    confidenceScore: 3,
    eatingPattern: 'intuitive',
    mood: 'okay',
    streak: 7,
    longestStreak: 12,
    totalWins: 34,
    identityLevel: 2,  // 0-5: evolving self-concept
    growthMindsetScore: 72,
    joinDate: new Date(Date.now() - 7 * 86400000),
  },
  today: {
    date: new Date().toDateString(),
    morningCheckIn: false,
    mood: null,
    waterGlasses: 3,
    waterGoal: 8,
    movement: false,
    movementMinutes: 0,
    habits: {
      breakfast: false,
      mindfulEat: false,
      walk: false,
      sleep: false,
    },
    winsEarned: [],
    calorieMode: false,  // intentionally OFF by default
  },
  garden: generateGardenData(),
  habits: loadHabits(),
  notifications: [],
};

function generateGardenData() {
  const grid = [];
  for (let i = 0; i < 28; i++) {
    const daysAgo = 27 - i;
    const rand = Math.random();
    // More recent = more likely to bloom
    const bloomChance = daysAgo < 7 ? 0.75 : daysAgo < 14 ? 0.55 : 0.35;
    const level = rand < bloomChance ? Math.floor(rand * 4) + 1 : 0;
    grid.push({ day: i, level, emoji: level > 0 ? ['🌱','🌿','🌸','🌺'][level-1] : '' });
  }
  return grid;
}

function loadHabits() {
  return [
    { id: 'h1', name: 'Morning stretch', emoji: '🌅', streak: 7, done: false, category: 'movement' },
    { id: 'h2', name: 'Mindful breakfast', emoji: '🍓', streak: 3, done: false, category: 'nourish' },
    { id: 'h3', name: 'Drink water first', emoji: '💧', streak: 12, done: true, category: 'hydration' },
    { id: 'h4', name: '10-min walk', emoji: '🚶‍♀️', streak: 5, done: false, category: 'movement' },
    { id: 'h5', name: 'Eat without phone', emoji: '📵', streak: 2, done: false, category: 'mindful' },
    { id: 'h6', name: 'Wind down at 10pm', emoji: '🌙', streak: 4, done: false, category: 'sleep' },
  ];
}

// ---- Navigation ----
function navigate(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const page = document.getElementById(pageId);
  if (page) {
    page.classList.add('active');
    page.scrollTop = 0;
  }
  const navItem = document.querySelector(`[data-page="${pageId}"]`);
  if (navItem) navItem.classList.add('active');
  window.scrollTo(0, 0);
}

// ---- Onboarding State Machine ----
const OnboardingFlow = {
  step: 0,
  maxSteps: 6,
  data: {},

  next() {
    this.step = Math.min(this.step + 1, this.maxSteps);
    this.render();
  },
  back() {
    this.step = Math.max(this.step - 1, 0);
    this.render();
  },
  render() {
    const steps = document.querySelectorAll('.onboarding-step');
    steps.forEach((s, i) => {
      s.style.display = i === this.step ? 'flex' : 'none';
    });
    this.updateDots();
  },
  updateDots() {
    document.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('active', i === this.step);
    });
  },
  complete() {
    document.getElementById('onboarding').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    navigate('home');
    showToast('Welcome to Bloom, ' + (BloomState.user.name || 'beautiful') + '! 🌸');
  }
};

// ---- Habit Completion ----
function completeHabit(habitId) {
  const habit = BloomState.habits.find(h => h.id === habitId);
  if (!habit || habit.done) return;

  habit.done = true;
  habit.streak++;
  BloomState.today.winsEarned.push(habitId);
  BloomState.user.totalWins++;

  // Trigger tiny win animation
  triggerTinyWin(habitId);

  // Re-render habits
  renderHabits();

  // Growth mindset check-in after 3 habits
  const doneCount = BloomState.habits.filter(h => h.done).length;
  if (doneCount === 3) {
    setTimeout(() => showToast('You\'re building your identity as someone who nourishes herself 🌸'), 1500);
  }
}

function triggerTinyWin(habitId) {
  const el = document.querySelector(`[data-habit="${habitId}"]`);
  if (!el) return;
  confettiBurst(el);
  el.querySelector('.habit-check').innerHTML = '✓';
  el.classList.add('habit-done');
  showToast(getWinMessage());
}

function getWinMessage() {
  const messages = [
    'Another tiny win! 🎉',
    'Look at you go! 🌸',
    'This is who you\'re becoming ✨',
    'Small step, real progress 💫',
    'Your future self loves this 🌺',
    'Consistency is your superpower 🌿',
  ];
  return messages[Math.floor(Math.random() * messages.length)];
}

// ---- Water Tracking ----
function addWater() {
  if (BloomState.today.waterGlasses >= BloomState.today.waterGoal) return;
  BloomState.today.waterGlasses++;
  renderWater();
  if (BloomState.today.waterGlasses === BloomState.today.waterGoal) {
    showToast('Hydration complete! Your skin is glowing 💧');
    confettiBurstAt(document.getElementById('water-section'));
  }
}

function renderWater() {
  const container = document.getElementById('water-drops');
  if (!container) return;
  container.innerHTML = '';
  for (let i = 0; i < BloomState.today.waterGoal; i++) {
    const drop = document.createElement('span');
    drop.className = 'drop' + (i < BloomState.today.waterGlasses ? ' filled' : '');
    drop.textContent = '💧';
    drop.onclick = addWater;
    container.appendChild(drop);
  }
  const label = document.getElementById('water-label');
  if (label) {
    label.textContent = `${BloomState.today.waterGlasses} of ${BloomState.today.waterGoal} glasses`;
  }
}

// ---- Garden Render ----
function renderGarden() {
  const container = document.getElementById('garden-grid');
  if (!container) return;
  container.innerHTML = '';
  BloomState.garden.forEach(cell => {
    const el = document.createElement('div');
    el.className = `garden-cell${cell.level ? ' bloom-' + cell.level : ''}`;
    el.textContent = cell.emoji;
    el.title = cell.level ? `Day ${cell.day + 1}: bloomed!` : `Day ${cell.day + 1}`;
    container.appendChild(el);
  });
}

// ---- Habits Render ----
function renderHabits() {
  const container = document.getElementById('habits-list');
  if (!container) return;
  container.innerHTML = BloomState.habits.map(h => `
    <div class="habit-item card-sm ${h.done ? 'habit-done' : ''}" data-habit="${h.id}" onclick="completeHabit('${h.id}')">
      <div class="habit-left">
        <span class="habit-emoji">${h.emoji}</span>
        <div>
          <div class="body-md" style="font-weight:500">${h.name}</div>
          <div class="body-sm" style="color:var(--bloom-mid)">${h.streak} day streak 🔥</div>
        </div>
      </div>
      <div class="habit-check ${h.done ? 'checked' : ''}">${h.done ? '✓' : ''}</div>
    </div>
  `).join('');
}

// ---- Mood Check-in ----
function setMood(mood) {
  BloomState.today.mood = mood;
  BloomState.user.mood = mood;
  document.querySelectorAll('.emotion-btn').forEach(b => {
    b.classList.toggle('selected', b.dataset.mood === mood);
  });
  setTimeout(() => showMoodResponse(mood), 400);
}

function showMoodResponse(mood) {
  const responses = {
    great: 'You\'re radiating today! Let\'s build on that energy 🌟',
    good: 'Steady and strong — that\'s the goal 💪',
    okay: 'Okay is more than enough. Small steps still count 🌸',
    tired: 'Rest is part of the journey. Let\'s keep it gentle today 🌙',
    low: 'I\'m here with you. One tiny thing is all we need today 💕',
  };
  showToast(responses[mood] || 'Thanks for checking in 💕');
}

// ---- Growth Mindset Reframes ----
const GrowthMindset = {
  reframes: {
    missed_habit: [
      'Missing one day shows you had a hard day — not that you\'re failing.',
      'Every day is a fresh page. Yesterday\'s chapter is complete.',
      'Progress isn\'t linear. Your comeback starts now.',
    ],
    plateau: [
      'Your body is adapting — that\'s science, not failure.',
      'Non-scale victories are happening right now, even if you can\'t see them.',
      'Consistency over time is the whole game. You\'re playing it.',
    ],
    setback: [
      'What can this moment teach you? That\'s your growth data.',
      'The fact that you\'re here means you haven\'t given up.',
      'Every person who succeeded had this exact moment. They continued.',
    ],
  },
  getReframe(type) {
    const pool = this.reframes[type] || this.reframes.setback;
    return pool[Math.floor(Math.random() * pool.length)];
  }
};

// ---- Relapse Prevention (no guilt engine) ----
function handleRelapse(daysMissed) {
  const flows = {
    1: { title: 'Life happened. Welcome back.', msg: 'You didn\'t fail — you took a breath. Let\'s do one tiny thing right now.', cta: 'Do my tiny win', emoji: '🌸' },
    3: { title: 'Three days off? Totally normal.', msg: 'The most consistent people aren\'t perfect — they just return faster. Today is your return.', cta: 'Restart gently', emoji: '🌿' },
    7: { title: 'A week away. And you came back.', msg: 'That matters more than the gap. Your streak resets to 1, and that\'s actually a fresh start.', cta: 'Write my comeback', emoji: '✨' },
    30: { title: 'A whole month. And here you are.', msg: 'Returning after 30 days is harder than starting. It means you actually care. That\'s everything.', cta: 'Begin again', emoji: '🌺' },
  };
  const key = daysMissed >= 30 ? 30 : daysMissed >= 7 ? 7 : daysMissed >= 3 ? 3 : 1;
  return flows[key];
}

// ---- Future Self Messages (secret feature 1) ----
const FutureSelf = {
  messages: [
    'Hi — it\'s you, 6 months from now. The walk you almost skipped today? I\'m so glad you took it.',
    'From your future self: you won\'t remember the exact days. You\'ll remember how you started to feel different.',
    'You taught me that nourishing yourself isn\'t a punishment. It took time. It was worth it.',
    'The version of you who made tea instead of scrolling at midnight — that changed things.',
    'You\'re planting something real. I get to live in the garden you\'re growing right now.',
  ],
  getRandom() {
    return this.messages[Math.floor(Math.random() * this.messages.length)];
  }
};

// ---- Confetti ----
function confettiBurst(targetEl) {
  if (!targetEl) return;
  const rect = targetEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  confettiBurstAt(null, cx, cy);
}

function confettiBurstAt(el, x, y) {
  const colors = ['#F2A8B8','#B8D4C0','#FDDAB3','#D4C5E8','#2C2438'];
  if (el) {
    const r = el.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 2;
  }
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('div');
    p.className = 'win-particle';
    const angle = (i / 16) * Math.PI * 2;
    const dist = 40 + Math.random() * 60;
    p.style.cssText = `
      left:${x}px; top:${y}px; position:fixed; z-index:9999;
      background:${colors[i % colors.length]};
      --dx:${Math.cos(angle) * dist}px;
      --dy:${Math.sin(angle) * dist}px;
      --rot:${Math.random() * 360}deg;
    `;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
}

// ---- Toast ----
let toastTimer;
function showToast(msg) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---- Progress Ring ----
function setProgressRing(svgId, percent) {
  const ring = document.getElementById(svgId);
  if (!ring) return;
  const fill = ring.querySelector('.progress-ring__fill');
  const r = parseFloat(fill.getAttribute('r'));
  const circ = 2 * Math.PI * r;
  fill.style.strokeDasharray = circ;
  fill.style.strokeDashoffset = circ - (circ * percent / 100);
}

// ---- Slider sync ----
function syncSlider(input) {
  const val = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty('--val', val + '%');
}

// ---- Onboarding Choice Select ----
function selectChoice(el, group) {
  document.querySelectorAll(`[data-group="${group}"]`).forEach(b => b.classList.remove('selected'));
  el.classList.add('selected');
}

// ---- Time greeting ----
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// ---- Render home stats ----
function renderHomeStats() {
  const greet = document.getElementById('greeting-text');
  if (greet) greet.textContent = getGreeting() + ', ' + (BloomState.user.name || 'gorgeous') + ' 🌸';

  const streak = document.getElementById('streak-count');
  if (streak) streak.textContent = BloomState.user.streak;

  const wins = document.getElementById('wins-count');
  if (wins) wins.textContent = BloomState.user.totalWins;

  // Today's progress ring
  const totalHabits = BloomState.habits.length;
  const doneHabits = BloomState.habits.filter(h => h.done).length;
  const pct = Math.round((doneHabits / totalHabits) * 100);
  setProgressRing('home-ring', pct);

  const pctLabel = document.getElementById('ring-pct');
  if (pctLabel) pctLabel.textContent = pct + '%';

  renderWater();
  renderHabits();
  renderGarden();
}

// ---- Quote of the day ----
function getDailyQuote() {
  const quotes = [
    { text: 'You\'re not starting over. You\'re starting with experience.', author: 'Growth philosophy' },
    { text: 'The goal isn\'t to be perfect. It\'s to be consistent.', author: 'Bloom' },
    { text: 'Your body hears everything your mind says. Be kind.', author: 'Wellness wisdom' },
    { text: 'Small daily habits are the seeds of transformation.', author: 'James Clear' },
    { text: 'Progress, not perfection. Always.', author: 'Bloom' },
  ];
  const day = new Date().getDay();
  return quotes[day % quotes.length];
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  // Check if onboarding needed
  const onboarded = localStorage.getItem('bloom_onboarded');

  if (onboarded) {
    document.getElementById('onboarding').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    navigate('home');
    renderHomeStats();
  } else {
    document.getElementById('onboarding').style.display = 'block';
    document.getElementById('main-app').style.display = 'none';
    OnboardingFlow.render();
  }

  // Quote
  const q = getDailyQuote();
  const qEl = document.getElementById('daily-quote');
  if (qEl) qEl.innerHTML = `<em>"${q.text}"</em><br><small>— ${q.author}</small>`;

  // Future self message
  const fsEl = document.getElementById('future-self-msg');
  if (fsEl) fsEl.textContent = FutureSelf.getRandom();

  // Sliders
  document.querySelectorAll('input[type=range]').forEach(s => {
    syncSlider(s);
    s.addEventListener('input', () => syncSlider(s));
  });
});

// Export for HTML access
window.BloomState = BloomState;
window.navigate = navigate;
window.OnboardingFlow = OnboardingFlow;
window.completeHabit = completeHabit;
window.addWater = addWater;
window.setMood = setMood;
window.selectChoice = selectChoice;
window.showToast = showToast;
window.confettiBurstAt = confettiBurstAt;
window.renderHomeStats = renderHomeStats;
window.syncSlider = syncSlider;
window.GrowthMindset = GrowthMindset;
window.FutureSelf = FutureSelf;
window.handleRelapse = handleRelapse;
