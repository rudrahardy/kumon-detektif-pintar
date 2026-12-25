(function () {
  'use strict';

  const STORAGE_KEYS = {
    bestMathPrefix: 'kdp_best_math_ms_l',
    bestDetScore: 'kdp_best_det_score',
    recentMysteries: 'kdp_recent_mysteries',
    soundEnabled: 'kdp_sound_enabled',
    selectedLevel: 'kdp_math_level',
    adaptiveState: 'kdp_adaptive_v1',
    typeFromRight: 'kdp_type_from_right'
  };

  const LEVEL_NAMES = {
    1: 'Level 1: Puluhan',
    2: 'Level 2: Ratusan',
    3: 'Level 3: Ribuan & Perkalian Dasar'
  };

  const ADAPTIVE_TARGET_SEC = {
    1: 150, // 2 menit 30 detik
    2: 210, // 3 menit 30 detik
    3: 300  // 5 menit
  };

  const ROUNDS_PER_SESSION = 5;
  const CLUE_POINTS = [100, 75, 50];

  const CATEGORY_ICONS = {
    'Sains': '🔬',
    'Tata Surya': '🪐',
    'Indonesia': '🇮🇩',
    'Hewan': '🐾',
    'Sejarah & Penemuan': '📜'
  };

  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  const state = {
    soundEnabled: loadJSON(STORAGE_KEYS.soundEnabled, true),
    activeMode: 'sprint', // 'sprint' | 'barmodel' | 'puzzle'
    mathLevel: clampLevel(loadJSON(STORAGE_KEYS.selectedLevel, 1)),
    adaptive: loadAdaptiveState(),
    pendingAdaptiveLevel: null,

    // Kumon Sprint
    questions: [],
    timerStarted: false,
    timerFinished: false,
    startTimeMs: 0,
    elapsedMs: 0,
    timerIntervalId: null,
    sprintCompleted: false,
    sprintMistakes: 0,
    typeFromRight: loadJSON(STORAGE_KEYS.typeFromRight, true),

    // Bar Model
    barModels: [],
    barCompleted: false,
    bmMistakes: 0,

    // Puzzle Arena (KenKen)
    puzzleKind: 'kenken',
    puzzleSize: 4, // 4 | 6
    puzzle: null,
    selectedCell: null, // [r, c]
    puzzleCompleted: false,
    puzzleHintsLeft: 2,
    pendingAvatarId: 'fox',

    // Reward & Detective
    detectiveUnlocked: false,
    unlockSource: 'Kumon Sprint',
    mysteriesDB: [],
    detectiveSession: [],
    roundIndex: 0,
    cluesShown: 1,
    roundAnswered: false,
    score: 0,
    roundResults: [],
    audioCtx: null
  };

  const el = {
    liveAnnouncer: document.getElementById('live-announcer'),
    confettiCanvas: document.getElementById('confetti-canvas'),
    soundToggle: document.getElementById('sound-toggle'),
    navMath: document.getElementById('nav-math'),
    navDetective: document.getElementById('nav-detective'),
    navRoom: document.getElementById('nav-room'),
    navReport: document.getElementById('nav-report'),

    viewMath: document.getElementById('view-math'),
    viewDetective: document.getElementById('view-detective'),
    viewSummary: document.getElementById('view-summary'),
    viewRoom: document.getElementById('view-room'),
    roomHeading: document.getElementById('room-heading'),
    roomContent: document.getElementById('room-content'),
    viewReport: document.getElementById('view-report'),
    reportHeading: document.getElementById('report-heading'),
    reportContent: document.getElementById('report-content'),

    // Tabs & level
    modeTabs: Array.from(document.querySelectorAll('.mode-tab')),
    panelSprint: document.getElementById('panel-sprint'),
    panelBarModel: document.getElementById('panel-barmodel'),
    panelPuzzle: document.getElementById('panel-puzzle'),
    levelBar: document.getElementById('level-bar'),
    levelSelect: document.getElementById('level-select'),
    levelPills: Array.from(document.querySelectorAll('.level-pill')),
    adaptiveToggle: document.getElementById('adaptive-toggle'),
    adaptiveToggleLabel: document.getElementById('adaptive-toggle-label'),
    adaptiveProgressText: document.getElementById('adaptive-progress-text'),

    // Shared unlock card
    mathUnlockCard: document.getElementById('math-unlock-card'),
    unlockTitle: document.getElementById('unlock-title'),
    unlockSubtitle: document.getElementById('unlock-subtitle'),
    unlockAdaptiveNote: document.getElementById('unlock-adaptive-note'),
    btnOpenDetective: document.getElementById('btn-open-detective'),
    btnApplyAdaptive: document.getElementById('btn-apply-adaptive'),
    btnNewAfterWin: document.getElementById('btn-new-after-win'),

    // Sprint
    mathHeading: document.getElementById('math-heading'),
    stopwatchDisplay: document.getElementById('stopwatch-display'),
    bestTimeDisplay: document.getElementById('best-time-display'),
    progressCount: document.getElementById('progress-count'),
    mathProgress: document.getElementById('math-progress'),
    mathStatusBanner: document.getElementById('math-status-banner'),
    mathForm: document.getElementById('math-form'),
    mathGroupsContainer: document.getElementById('math-groups-container'),
    mathActionBar: document.getElementById('math-action-bar'),
    btnResetMath: document.getElementById('btn-reset-math'),
    rtlTypeToggle: document.getElementById('rtl-type-toggle'),
    rtlToggleText: document.getElementById('rtl-toggle-text'),

    // Bar Model
    bmLevelBadge: document.getElementById('bm-level-badge'),
    bmProgressCount: document.getElementById('bm-progress-count'),
    bmProgress: document.getElementById('bm-progress'),
    bmStatusBanner: document.getElementById('bm-status-banner'),
    bmForm: document.getElementById('bm-form'),
    bmList: document.getElementById('bm-list'),
    bmActionBar: document.getElementById('bm-action-bar'),
    btnResetBm: document.getElementById('btn-reset-bm'),

    // Puzzle Arena (KenKen)
    puzzleSizeBtns: Array.from(document.querySelectorAll('[data-puzzle-size]')),
    puzzleHeading: document.getElementById('puzzle-heading'),
    puzzleHint: document.getElementById('puzzle-hint'),
    puzzleStatusBanner: document.getElementById('puzzle-status-banner'),
    puzzleBoard: document.getElementById('puzzle-board'),
    puzzleFilledCount: document.getElementById('puzzle-filled-count'),
    puzzleNumpad: document.getElementById('puzzle-numpad'),
    btnCheckPuzzle: document.getElementById('btn-check-puzzle'),
    btnPuzzleHint: document.getElementById('btn-puzzle-hint'),
    btnNewPuzzle: document.getElementById('btn-new-puzzle'),
    btnClearPuzzle: document.getElementById('btn-clear-puzzle'),

    // Header rewards & profile
    headerStreak: document.getElementById('header-streak'),
    headerStars: document.getElementById('header-stars'),
    headerCoins: document.getElementById('header-coins'),
    profileBtn: document.getElementById('profile-btn'),
    profileBtnAvatar: document.getElementById('profile-btn-avatar'),
    profileBtnName: document.getElementById('profile-btn-name'),
    badgeToast: document.getElementById('badge-toast'),
    profileDialog: document.getElementById('profile-dialog'),
    profileCloseBtn: document.getElementById('profile-close-btn'),
    profileSaveBtn: document.getElementById('profile-save-btn'),
    avatarStudioRoot: document.getElementById('avatar-studio-root'),

    // Detective
    detectiveHeading: document.getElementById('detective-heading'),
    detRoundDisplay: document.getElementById('det-round-display'),
    detScoreDisplay: document.getElementById('det-score-display'),
    detPotentialDisplay: document.getElementById('det-potential-display'),
    detCategoryBadge: document.getElementById('det-category-badge'),
    detClueCounter: document.getElementById('det-clue-counter'),
    detCluesList: document.getElementById('det-clues-list'),
    btnNextClue: document.getElementById('btn-next-clue'),
    btnSpeakDetective: document.getElementById('btn-speak-detective'),
    detOptionsGrid: document.getElementById('det-options-grid'),
    detFeedbackBox: document.getElementById('det-feedback-box'),
    detFeedbackHeader: document.getElementById('det-feedback-header'),
    btnSpeakFact: document.getElementById('btn-speak-fact'),
    detFactText: document.getElementById('det-fact-text'),
    btnNextRound: document.getElementById('btn-next-round'),

    // Summary
    summaryHeading: document.getElementById('summary-heading'),
    summaryTrophy: document.getElementById('summary-trophy'),
    summaryRank: document.getElementById('summary-rank'),
    summaryScore: document.getElementById('summary-score'),
    summaryCorrect: document.getElementById('summary-correct'),
    summaryUnlockSource: document.getElementById('summary-unlock-source'),
    summaryBestScore: document.getElementById('summary-best-score'),
    summaryRecapList: document.getElementById('summary-recap-list'),
    btnPlayAgain: document.getElementById('btn-play-again'),
    btnOpenReportSummary: document.getElementById('btn-open-report-summary'),
    btnViewMathSheet: document.getElementById('btn-view-math-sheet')
  };

  // ==================== HELPERS ====================
  function clampLevel(lvl) {
    const n = Number(lvl);
    return n === 1 || n === 2 || n === 3 ? n : 1;
  }

  function loadAdaptiveState() {
    const saved = loadJSON(STORAGE_KEYS.adaptiveState, null);
    return {
      enabled: saved && typeof saved.enabled === 'boolean' ? saved.enabled : true,
      goodStreak: saved && Number.isFinite(saved.goodStreak) ? saved.goodStreak : 0,
      hardStreak: saved && Number.isFinite(saved.hardStreak) ? saved.hardStreak : 0
    };
  }

  function saveAdaptiveState() {
    saveJSON(STORAGE_KEYS.adaptiveState, state.adaptive);
  }

  function renderAdaptiveUI() {
    el.adaptiveToggle.setAttribute('aria-pressed', String(state.adaptive.enabled));
    el.adaptiveToggleLabel.textContent = state.adaptive.enabled
      ? 'Mode Adaptif: Aktif'
      : 'Mode Adaptif: Mati';

    if (!state.adaptive.enabled) {
      el.adaptiveProgressText.textContent = 'Level diatur manual oleh orangtua/anak.';
      return;
    }

    if (state.mathLevel === 3) {
      el.adaptiveProgressText.textContent = 'Kamu sudah di level tertinggi! Terus jaga kecepatan & ketelitian.';
      return;
    }

    const done = Math.min(2, state.adaptive.goodStreak);
    const stars = '⭐'.repeat(done) + '☆'.repeat(2 - done);
    el.adaptiveProgressText.textContent = `Progres naik ke Level ${state.mathLevel + 1}: ${stars} (${done}/2 sesi lancar)`;
  }

  function evaluateAdaptive(source, mistakes, durationSec) {
    state.pendingAdaptiveLevel = null;
    if (!state.adaptive.enabled) {
      renderAdaptiveUI();
      return null;
    }

    let isGood = false;
    let isHard = false;

    if (source === 'sprint') {
      const targetSec = ADAPTIVE_TARGET_SEC[state.mathLevel] || 210;
      isGood = mistakes <= 2 && durationSec <= targetSec;
      isHard = mistakes >= 8;
    } else if (source === 'barmodel') {
      isGood = mistakes <= 1;
      isHard = mistakes >= 4;
    }

    if (isGood) {
      state.adaptive.goodStreak += 1;
      state.adaptive.hardStreak = 0;
    } else if (isHard) {
      state.adaptive.hardStreak += 1;
      state.adaptive.goodStreak = 0;
    } else {
      state.adaptive.goodStreak = 0;
      state.adaptive.hardStreak = 0;
    }

    let recommendation = null;
    if (state.adaptive.goodStreak >= 2 && state.mathLevel < 3) {
      const nextLvl = state.mathLevel + 1;
      state.pendingAdaptiveLevel = nextLvl;
      state.adaptive.goodStreak = 0;
      state.adaptive.hardStreak = 0;
      recommendation = {
        nextLevel: nextLvl,
        note: `🚀 Keren banget! Kamu lancar 2 kali berturut-turut. Siap naik ke ${LEVEL_NAMES[nextLvl]}!`,
        buttonLabel: `🚀 Naik ke Level ${nextLvl}`
      };
    } else if (state.adaptive.hardStreak >= 2 && state.mathLevel > 1) {
      const prevLvl = state.mathLevel - 1;
      state.pendingAdaptiveLevel = prevLvl;
      state.adaptive.goodStreak = 0;
      state.adaptive.hardStreak = 0;
      recommendation = {
        nextLevel: prevLvl,
        note: `🌱 Yuk mantapkan dulu di ${LEVEL_NAMES[prevLvl]} agar makin percaya diri!`,
        buttonLabel: `🌱 Coba Level ${prevLvl} Dulu`
      };
    }

    saveAdaptiveState();
    renderAdaptiveUI();
    return recommendation;
  }

  function loadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors
    }
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(ms) {
    const totalSec = Math.floor(ms / 1000);
    return `${String(Math.floor(totalSec / 60)).padStart(2, '0')}:${String(totalSec % 60).padStart(2, '0')}`;
  }

  function formatTimePrecise(ms) {
    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    return `${String(Math.floor(totalSec / 60)).padStart(2, '0')}:${String(totalSec % 60).padStart(2, '0')}.${tenths}`;
  }

  function announce(msg) {
    el.liveAnnouncer.textContent = '';
    window.setTimeout(() => {
      el.liveAnnouncer.textContent = msg;
    }, 30);
  }

  function setBanner(node, text, kind) {
    if (!text) {
      node.hidden = true;
      node.textContent = '';
      node.className = 'status-banner';
      return;
    }
    node.hidden = false;
    node.className = `status-banner is-${kind}`;
    node.textContent = text;
  }

  // ==================== AUDIO ====================
  function ensureAudioContext() {
    if (!state.soundEnabled) return null;
    if (!state.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      state.audioCtx = new Ctx();
    }
    if (state.audioCtx.state === 'suspended') {
      state.audioCtx.resume().catch(() => {});
    }
    return state.audioCtx;
  }

  function playTone(freq, duration, type = 'sine', offset = 0, volume = 0.08) {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playSound(kind) {
    if (!state.soundEnabled) return;
    if (kind === 'correct') {
      playTone(587.33, 0.14, 'triangle', 0, 0.09);
      playTone(880, 0.22, 'triangle', 0.1, 0.09);
    } else if (kind === 'wrong') {
      playTone(240, 0.15, 'sine', 0, 0.08);
      playTone(195, 0.2, 'sine', 0.12, 0.07);
    } else if (kind === 'clue') {
      playTone(523.25, 0.11, 'triangle', 0, 0.06);
      playTone(659.25, 0.14, 'triangle', 0.08, 0.06);
    } else if (kind === 'tap') {
      playTone(440, 0.06, 'sine', 0, 0.04);
    } else if (kind === 'win') {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        playTone(f, 0.28, 'triangle', i * 0.11, 0.1)
      );
    }
  }

  function updateSoundButton() {
    el.soundToggle.setAttribute('aria-pressed', String(state.soundEnabled));
    el.soundToggle.setAttribute('aria-label', state.soundEnabled ? 'Suara aktif' : 'Suara mati');
    el.soundToggle.querySelector('.sound-icon').textContent = state.soundEnabled ? '🔊' : '🔇';
  }

  // ==================== CONFETTI ====================
  function launchConfetti() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = el.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#F97316', '#FACC15', '#22C55E', '#38BDF8', '#6366F1', '#EC4899'];
    const particles = Array.from({ length: 90 }, () => ({
      x: window.innerWidth * (0.18 + Math.random() * 0.64),
      y: -12 - Math.random() * 70,
      vx: (Math.random() - 0.5) * 6,
      vy: 2.5 + Math.random() * 4.5,
      size: 6 + Math.random() * 7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    }));

    const start = performance.now();
    function frame(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.rot += p.vrot;
        if (elapsed > 1700) p.alpha = Math.max(0, 1 - (elapsed - 1700) / 800);
        if (p.alpha > 0 && p.y < window.innerHeight + 30) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          ctx.restore();
        }
      }

      if (alive > 0 && elapsed < 2600) {
        window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
    window.requestAnimationFrame(frame);
  }

  // ==================== LOAD QUESTIONS.JSON ====================
  async function loadQuestionsDatabase() {
    try {
      const res = await fetch('./questions.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : (Array.isArray(data.questions) ? data.questions : []);
      if (list.length > 0) {
        state.mysteriesDB = list;
        return;
      }
      throw new Error('questions.json kosong');
    } catch (err) {
      // Fallback otomatis saat dibuka langsung lewat file:// (CORS fetch)
      state.mysteriesDB = Array.isArray(window.DETECTIVE_MYSTERIES) ? window.DETECTIVE_MYSTERIES : [];
      console.info('Memakai data cadangan mysteries.js (questions.json tidak dapat diakses lewat file://).', err);
    }
  }

  // ==================== UNLOCK REWARD ====================
  function unlockDetective(sourceLabel, title, subtitle, adaptiveRec = null) {
    state.detectiveUnlocked = true;
    state.unlockSource = sourceLabel;
    el.unlockTitle.textContent = title;
    el.unlockSubtitle.textContent = subtitle;

    if (adaptiveRec) {
      el.unlockAdaptiveNote.hidden = false;
      el.unlockAdaptiveNote.textContent = adaptiveRec.note;
      el.btnApplyAdaptive.hidden = false;
      el.btnApplyAdaptive.textContent = adaptiveRec.buttonLabel;
      el.btnApplyAdaptive.dataset.targetLevel = String(adaptiveRec.nextLevel);
    } else {
      el.unlockAdaptiveNote.hidden = true;
      el.unlockAdaptiveNote.textContent = '';
      el.btnApplyAdaptive.hidden = true;
    }

    el.mathUnlockCard.hidden = false;
    updateNavState();
    playSound('win');
    launchConfetti();
    announce(`${title} ${subtitle}` + (adaptiveRec ? ` ${adaptiveRec.note}` : ''));
    el.mathUnlockCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => el.btnOpenDetective.focus(), 200);
  }

  function updateNavState() {
    const detBtn = el.navDetective;
    const detIcon = detBtn.querySelector('.pill-num');
    if (state.detectiveUnlocked) {
      detBtn.classList.remove('is-locked');
      detBtn.classList.add('is-unlocked');
      detBtn.setAttribute('aria-disabled', 'false');
      detIcon.textContent = '🔍';
    } else {
      detBtn.classList.add('is-locked');
      detBtn.classList.remove('is-unlocked', 'is-detective-active');
      detBtn.setAttribute('aria-disabled', 'true');
      detIcon.textContent = '🔒';
    }
  }

  function renderRoomSceneView() {
    if (!window.RoomStudio || !el.roomContent) return;
    window.RoomStudio.renderRoomView(el.roomContent, {
      onOpenAvatar: () => openProfileDialog(false),
      onUpdate: (kind) => {
        if (kind === 'buy') {
          playSound('win');
          launchConfetti();
        } else if (kind === 'wrong') {
          playSound('wrong');
        } else {
          playSound('tap');
        }
        refreshHeaderStatus();
      }
    });
  }

  function switchView(viewName) {
    if (window.RewardsEngine) window.RewardsEngine.stopSpeaking();
    el.viewMath.hidden = viewName !== 'math';
    el.viewDetective.hidden = viewName !== 'detective';
    el.viewSummary.hidden = viewName !== 'summary';
    el.viewRoom.hidden = viewName !== 'room';
    el.viewReport.hidden = viewName !== 'report';

    el.navMath.classList.toggle('is-active', viewName === 'math');
    el.navDetective.classList.toggle('is-detective-active', viewName === 'detective' || viewName === 'summary');
    el.navRoom.classList.toggle('is-room-active', viewName === 'room');
    el.navReport.classList.toggle('is-report-active', viewName === 'report');

    el.navMath.removeAttribute('aria-current');
    el.navDetective.removeAttribute('aria-current');
    el.navRoom.removeAttribute('aria-current');
    el.navReport.removeAttribute('aria-current');

    if (viewName === 'math') {
      el.navMath.setAttribute('aria-current', 'step');
      document.title = 'Latihan Matematika | Kumon & Detektif Pintar';
    } else if (viewName === 'detective') {
      el.navDetective.setAttribute('aria-current', 'step');
      document.title = `Ronde ${state.roundIndex + 1} Misi Detektif | Kumon & Detektif Pintar`;
    } else if (viewName === 'room') {
      el.navRoom.setAttribute('aria-current', 'step');
      document.title = 'Rumahku | Kumon & Detektif Pintar';
      renderRoomSceneView();
    } else if (viewName === 'report') {
      el.navReport.setAttribute('aria-current', 'step');
      document.title = 'Rapor & Grafik | Kumon & Detektif Pintar';
      if (window.ProgressTracker) {
        window.ProgressTracker.renderReport(el.reportContent, () => switchView('math'));
      }
    } else {
      el.navDetective.setAttribute('aria-current', 'step');
      document.title = 'Hasil Misi Detektif | Kumon & Detektif Pintar';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== MODE TABS & LEVEL ====================
  function setActiveMode(mode) {
    state.activeMode = mode;

    el.modeTabs.forEach((tab) => {
      const target = tab.id.replace('tab-', '');
      const active = target === mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    el.panelSprint.hidden = mode !== 'sprint';
    el.panelBarModel.hidden = mode !== 'barmodel';
    el.panelPuzzle.hidden = mode !== 'puzzle';

    // Hide level selector on Puzzle Arena (it has Sudoku/KenKen + 4x4/6x6 controls)
    el.levelBar.hidden = mode === 'puzzle';

    if (mode === 'puzzle' && !state.puzzle) {
      initPuzzleSession();
    } else if (mode === 'barmodel' && state.barModels.length === 0) {
      initBarModelSession();
    }
  }

  function syncLevelUI() {
    el.levelSelect.value = String(state.mathLevel);
    el.levelPills.forEach((pill) => {
      pill.classList.toggle('is-active', Number(pill.dataset.level) === state.mathLevel);
    });
    el.bmLevelBadge.textContent = `Level ${state.mathLevel}`;
    renderAdaptiveUI();
  }

  function setMathLevel(level, resetStreak = true) {
    const next = clampLevel(level);
    if (next === state.mathLevel) return;
    state.mathLevel = next;
    state.pendingAdaptiveLevel = null;
    if (resetStreak) {
      state.adaptive.goodStreak = 0;
      state.adaptive.hardStreak = 0;
      saveAdaptiveState();
    }
    saveJSON(STORAGE_KEYS.selectedLevel, next);
    syncLevelUI();
    initSprintSession(false);
    initBarModelSession();
    announce(`Tingkat kesulitan diubah ke ${LEVEL_NAMES[next]}`);
  }

  // ==================== MODE 1: KUMON SPRINT ====================
  function makeUnique(seen, generatorFn, fallbackFn) {
    for (let i = 0; i < 60; i++) {
      const item = generatorFn();
      const key = `${item.a}${item.op}${item.b}`;
      if (!seen.has(key) && item.answer > 0 && item.b > 0) {
        seen.add(key);
        return item;
      }
    }
    const fallback = fallbackFn();
    seen.add(`${fallback.a}${fallback.op}${fallback.b}`);
    return fallback;
  }

  function generateSprintSet(level) {
    const seen = new Set();

    function add2NoCarry() {
      const a1 = randInt(1, 5);
      const a0 = randInt(1, 6);
      const b1 = randInt(1, 8 - a1);
      const b0 = randInt(1, 9 - a0);
      return { a: a1 * 10 + a0, b: b1 * 10 + b0, op: '+', answer: (a1 + b1) * 10 + a0 + b0 };
    }

    function sub2NoBorrow() {
      const a1 = randInt(4, 9);
      const a0 = randInt(3, 9);
      const b1 = randInt(1, a1 - 1);
      const b0 = randInt(1, a0 - 1);
      return { a: a1 * 10 + a0, b: b1 * 10 + b0, op: '-', answer: (a1 - b1) * 10 + a0 - b0 };
    }

    function add2WithCarry() {
      const a1 = randInt(2, 6);
      const a0 = randInt(4, 9);
      const b1 = randInt(1, 8 - a1);
      const b0 = randInt(10 - a0, 9);
      const a = a1 * 10 + a0;
      const b = b1 * 10 + b0;
      return { a, b, op: '+', answer: a + b };
    }

    function sub2WithBorrow() {
      const a1 = randInt(5, 9);
      const a0 = randInt(0, 6);
      const b1 = randInt(1, a1 - 2);
      const b0 = randInt(a0 + 1, 9);
      const a = a1 * 10 + a0;
      const b = b1 * 10 + b0;
      return { a, b, op: '-', answer: a - b };
    }

    let groups;

    if (level === 1) {
      groups = [
        {
          tier: 1,
          title: 'Bagian 1: Tambah Mudah',
          chip: 'No. 1–5',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(seen, add2NoCarry, () => ({ a: 21 + k, b: 12 + k, op: '+', answer: 33 + k * 2 }))
          )
        },
        {
          tier: 2,
          title: 'Bagian 2: Kurang Mudah',
          chip: 'No. 6–10',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(seen, sub2NoBorrow, () => ({ a: 68 - k, b: 21 + k, op: '-', answer: 47 - k * 2 }))
          )
        },
        {
          tier: 3,
          title: 'Bagian 3: Tambah Menyimpan',
          chip: 'No. 11–15',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(seen, add2WithCarry, () => ({ a: 37 + k, b: 25 + k, op: '+', answer: 62 + k * 2 }))
          )
        },
        {
          tier: 4,
          title: 'Bagian 4: Kurang Meminjam',
          chip: 'No. 16–20',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(seen, sub2WithBorrow, () => ({ a: 82 - k, b: 36 + k, op: '-', answer: 46 - k * 2 }))
          )
        }
      ];
    } else if (level === 3) {
      groups = [
        {
          tier: 1,
          title: 'Bagian 1: Perkalian 2–5',
          chip: 'No. 1–5',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(
              seen,
              () => {
                const a = randInt(2, 5);
                const b = randInt(3, 9);
                return { a, b, op: '*', answer: a * b };
              },
              () => ({ a: 3, b: 4 + k, op: '*', answer: 3 * (4 + k) })
            )
          )
        },
        {
          tier: 2,
          title: 'Bagian 2: Perkalian 6–9',
          chip: 'No. 6–10',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(
              seen,
              () => {
                const a = randInt(6, 9);
                const b = randInt(3, 9);
                return { a, b, op: '*', answer: a * b };
              },
              () => ({ a: 6, b: 4 + k, op: '*', answer: 6 * (4 + k) })
            )
          )
        },
        {
          tier: 3,
          title: 'Bagian 3: Penjumlahan Ribuan',
          chip: 'No. 11–15',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(
              seen,
              () => {
                const a = randInt(1100, 4800);
                const b = k < 2 ? randInt(250, 950) : randInt(1050, 3900);
                return { a, b, op: '+', answer: a + b };
              },
              () => ({ a: 1250 + k * 100, b: 340 + k * 50, op: '+', answer: 1590 + k * 150 })
            )
          )
        },
        {
          tier: 4,
          title: 'Bagian 4: Pengurangan Ribuan',
          chip: 'No. 16–20',
          items: Array.from({ length: 5 }, (_, k) =>
            makeUnique(
              seen,
              () => {
                const a = randInt(2500, 8900);
                const b = k < 2 ? randInt(250, 950) : randInt(1050, a - 400);
                return { a, b, op: '-', answer: a - b };
              },
              () => ({ a: 4500 + k * 100, b: 1250 + k * 50, op: '-', answer: 3250 + k * 50 })
            )
          )
        }
      ];
    } else {
      // Level 2: Ratusan (small steps)
      groups = [
        {
          tier: 1,
          title: 'Bagian 1: Puluhan',
          chip: 'No. 1–5',
          items: [
            makeUnique(seen, add2NoCarry, () => ({ a: 23, b: 14, op: '+', answer: 37 })),
            makeUnique(seen, sub2NoBorrow, () => ({ a: 68, b: 23, op: '-', answer: 45 })),
            makeUnique(seen, add2WithCarry, () => ({ a: 37, b: 25, op: '+', answer: 62 })),
            makeUnique(seen, sub2WithBorrow, () => ({ a: 82, b: 36, op: '-', answer: 46 })),
            makeUnique(
              seen,
              () => (Math.random() < 0.5 ? add2WithCarry() : sub2WithBorrow()),
              () => ({ a: 58, b: 46, op: '+', answer: 104 })
            )
          ]
        },
        {
          tier: 2,
          title: 'Bagian 2: Ratusan ± Puluhan',
          chip: 'No. 6–10',
          items: [
            makeUnique(seen, () => {
              const h = randInt(1, 5), a1 = randInt(1, 4), a0 = randInt(1, 5);
              const b1 = randInt(1, 9 - a1), b0 = randInt(1, 9 - a0);
              const a = h * 100 + a1 * 10 + a0, b = b1 * 10 + b0;
              return { a, b, op: '+', answer: a + b };
            }, () => ({ a: 124, b: 35, op: '+', answer: 159 })),
            makeUnique(seen, () => {
              const h = randInt(1, 5), a1 = randInt(4, 8), a0 = randInt(4, 9);
              const b1 = randInt(1, a1 - 1), b0 = randInt(1, a0 - 1);
              const a = h * 100 + a1 * 10 + a0, b = b1 * 10 + b0;
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 268, b: 42, op: '-', answer: 226 })),
            makeUnique(seen, () => {
              const h = randInt(1, 6), a1 = randInt(1, 5), a0 = randInt(4, 9);
              const b1 = randInt(1, 8 - a1), b0 = randInt(10 - a0, 9);
              const a = h * 100 + a1 * 10 + a0, b = b1 * 10 + b0;
              return { a, b, op: '+', answer: a + b };
            }, () => ({ a: 147, b: 36, op: '+', answer: 183 })),
            makeUnique(seen, () => {
              const h = randInt(2, 6), a1 = randInt(3, 8), a0 = randInt(0, 6);
              const b1 = randInt(1, a1 - 1), b0 = randInt(a0 + 1, 9);
              const a = h * 100 + a1 * 10 + a0, b = b1 * 10 + b0;
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 352, b: 38, op: '-', answer: 314 })),
            makeUnique(seen, () => {
              if (Math.random() < 0.5) {
                const a = randInt(1, 7) * 100 + randInt(60, 94);
                const b = randInt(25, 68);
                return { a, b, op: '+', answer: a + b };
              }
              const a = randInt(2, 7) * 100 + randInt(10, 39);
              const b = randInt(41, 75);
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 284, b: 37, op: '+', answer: 321 }))
          ]
        },
        {
          tier: 3,
          title: 'Bagian 3: Ratusan + Ratusan',
          chip: 'No. 11–15',
          items: [
            makeUnique(seen, () => {
              const a = randInt(1, 4) * 100 + randInt(1, 6) * 10;
              const b = randInt(1, 4) * 100 + randInt(1, 6) * 10;
              return a + b < 1000 ? { a, b, op: '+', answer: a + b } : { a: 120, b: 230, op: '+', answer: 350 };
            }, () => ({ a: 140, b: 230, op: '+', answer: 370 })),
            makeUnique(seen, () => {
              const ah = randInt(1, 5), at = randInt(1, 5), ao = randInt(1, 5);
              const bh = randInt(1, 8 - ah), bt = randInt(1, 9 - at), bo = randInt(1, 9 - ao);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '+', answer: a + b };
            }, () => ({ a: 213, b: 145, op: '+', answer: 358 })),
            makeUnique(seen, () => {
              const ah = randInt(1, 4), at = randInt(1, 4), ao = randInt(4, 9);
              const bh = randInt(1, 8 - ah), bt = randInt(1, 8 - at), bo = randInt(10 - ao, 9);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '+', answer: a + b };
            }, () => ({ a: 136, b: 247, op: '+', answer: 383 })),
            makeUnique(seen, () => {
              const ah = randInt(1, 4), at = randInt(5, 9), ao = randInt(1, 5);
              const bh = randInt(1, 8 - ah), bt = randInt(10 - at, 9), bo = randInt(1, 9 - ao);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '+', answer: a + b };
            }, () => ({ a: 274, b: 152, op: '+', answer: 426 })),
            makeUnique(seen, () => {
              const ah = randInt(1, 4), at = randInt(4, 8), ao = randInt(5, 9);
              const bh = randInt(1, 8 - ah), bt = randInt(10 - at, 9), bo = randInt(10 - ao, 9);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '+', answer: a + b };
            }, () => ({ a: 368, b: 257, op: '+', answer: 625 }))
          ]
        },
        {
          tier: 4,
          title: 'Bagian 4: Ratusan − Ratusan',
          chip: 'No. 16–20',
          items: [
            makeUnique(seen, () => {
              const ah = randInt(4, 9), at = randInt(3, 9);
              const bh = randInt(1, ah - 2), bt = randInt(1, at - 1);
              const a = ah * 100 + at * 10, b = bh * 100 + bt * 10;
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 480, b: 230, op: '-', answer: 250 })),
            makeUnique(seen, () => {
              const ah = randInt(4, 9), at = randInt(3, 9), ao = randInt(3, 9);
              const bh = randInt(1, ah - 2), bt = randInt(1, at - 1), bo = randInt(1, ao - 1);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 576, b: 234, op: '-', answer: 342 })),
            makeUnique(seen, () => {
              const ah = randInt(4, 9), at = randInt(3, 8), ao = randInt(0, 6);
              const bh = randInt(1, ah - 2), bt = randInt(1, at - 1), bo = randInt(ao + 1, 9);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 452, b: 218, op: '-', answer: 234 })),
            makeUnique(seen, () => {
              const ah = randInt(5, 9), at = randInt(1, 5), ao = randInt(4, 9);
              const bh = randInt(1, ah - 2), bt = randInt(at + 1, 9), bo = randInt(1, ao - 1);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 628, b: 273, op: '-', answer: 355 })),
            makeUnique(seen, () => {
              const ah = randInt(5, 9), at = randInt(2, 6), ao = randInt(1, 6);
              const bh = randInt(1, ah - 2), bt = randInt(at + 1, 9), bo = randInt(ao + 1, 9);
              const a = ah * 100 + at * 10 + ao, b = bh * 100 + bt * 10 + bo;
              return { a, b, op: '-', answer: a - b };
            }, () => ({ a: 743, b: 386, op: '-', answer: 357 }))
          ]
        }
      ];
    }

    const questions = [];
    let idx = 0;
    groups.forEach((g) => {
      g.items.forEach((item) => {
        questions.push({
          index: idx++,
          tier: g.tier,
          a: item.a,
          b: item.b,
          op: item.op,
          answer: item.answer,
          locked: false,
          status: 'idle'
        });
      });
    });

    return { groups, questions };
  }

  function startStopwatch() {
    if (state.timerStarted || state.timerFinished) return;
    state.timerStarted = true;
    state.startTimeMs = performance.now();
    state.timerIntervalId = window.setInterval(() => {
      if (state.timerFinished) return;
      state.elapsedMs = performance.now() - state.startTimeMs;
      el.stopwatchDisplay.textContent = formatTime(state.elapsedMs);
    }, 200);
  }

  function stopStopwatch() {
    if (state.timerIntervalId) {
      window.clearInterval(state.timerIntervalId);
      state.timerIntervalId = null;
    }
    if (state.timerStarted && !state.timerFinished) {
      state.elapsedMs = performance.now() - state.startTimeMs;
      state.timerFinished = true;
      el.stopwatchDisplay.textContent = formatTimePrecise(state.elapsedMs);
    }
  }

  function resetStopwatch() {
    if (state.timerIntervalId) {
      window.clearInterval(state.timerIntervalId);
      state.timerIntervalId = null;
    }
    state.timerStarted = false;
    state.timerFinished = false;
    state.startTimeMs = 0;
    state.elapsedMs = 0;
    el.stopwatchDisplay.textContent = '00:00';
  }

  function bestKeyForLevel(level) {
    return `${STORAGE_KEYS.bestMathPrefix}${level}`;
  }

  function updateBestTimeDisplay() {
    const bestMs = loadJSON(bestKeyForLevel(state.mathLevel), null);
    el.bestTimeDisplay.textContent = bestMs ? formatTimePrecise(bestMs) : '--:--';
  }

  function formatOpSymbol(op) {
    if (op === '-') return '−';
    if (op === '*') return '×';
    return '+';
  }

  function formatOpWord(op) {
    if (op === '-') return 'kurang';
    if (op === '*') return 'kali';
    return 'tambah';
  }

  function renderSprintBoard(groups) {
    el.mathGroupsContainer.innerHTML = '';
    let globalIndex = 0;

    groups.forEach((group) => {
      const fieldset = document.createElement('fieldset');
      fieldset.className = 'math-group';
      fieldset.dataset.tier = String(group.tier);

      const legend = document.createElement('legend');
      legend.className = 'group-legend';
      legend.innerHTML = `
        <span class="group-legend-left">${group.title}</span>
        <span class="tier-chip">${group.chip}</span>
      `;
      fieldset.appendChild(legend);

      const list = document.createElement('div');
      list.className = 'questions-list';

      group.items.forEach(() => {
        const q = state.questions[globalIndex];
        const row = document.createElement('div');
        row.className = 'q-row q-stack-card';

        const cardTop = document.createElement('div');
        cardTop.className = 'q-card-top';

        const num = document.createElement('span');
        num.className = 'q-num';
        num.textContent = String(q.index + 1);
        num.setAttribute('aria-hidden', 'true');

        const status = document.createElement('span');
        status.className = 'q-status';
        status.setAttribute('aria-hidden', 'true');

        cardTop.append(num, status);

        const label = document.createElement('label');
        label.className = 'q-label q-stack-expr';
        const inputId = `q-input-${q.index}`;
        label.setAttribute('for', inputId);
        label.innerHTML = `
          <span class="q-top-num">${q.a}</span>
          <span class="q-bot-row">
            <span class="q-op-sign">${formatOpSymbol(q.op)}</span>
            <span class="q-bot-num">${q.b}</span>
          </span>
        `;

        const divider = document.createElement('div');
        divider.className = 'q-stack-line';
        divider.setAttribute('aria-hidden', 'true');

        const input = document.createElement('input');
        input.type = 'text';
        input.id = inputId;
        input.name = `q-${q.index}`;
        input.className = 'q-input q-stack-input';
        input.inputMode = 'numeric';
        input.autocomplete = 'off';
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('autocapitalize', 'none');
        input.setAttribute('spellcheck', 'false');
        input.maxLength = 5;
        input.enterKeyHint = q.index === state.questions.length - 1 ? 'done' : 'next';
        input.setAttribute('aria-label', `Soal nomor ${q.index + 1}: ${q.a} ${formatOpWord(q.op)} ${q.b}`);

        function clearWrongState() {
          if (q.status === 'wrong') {
            q.status = 'idle';
            row.classList.remove('is-wrong');
            input.removeAttribute('aria-invalid');
            status.textContent = '';
          }
        }

        // Mode ketik bersusun dari KANAN ke KIRI (Satuan -> Puluhan -> Ratusan)
        // Menggunakan beforeinput agar bekerja mulus di keyboard fisik & HP/tablet!
        input.addEventListener('beforeinput', (e) => {
          if (!state.typeFromRight || q.locked) return;
          if (e.isComposing) return;

          if (e.inputType === 'insertText' && typeof e.data === 'string' && /^\d+$/.test(e.data)) {
            e.preventDefault();
            const isAllSelected = input.selectionStart === 0 && input.selectionEnd === input.value.length && input.value.length > 0;
            const cur = isAllSelected ? '' : input.value;
            // Prepend digit(s) to the LEFT so the ones digit stays anchored on the right!
            const next = (e.data + cur).slice(-input.maxLength);
            input.value = next;
            try { input.setSelectionRange(0, 0); } catch {}
            if (next.length > 0 && !state.timerStarted) startStopwatch();
            clearWrongState();
            return;
          }

          if (e.inputType === 'deleteContentBackward') {
            e.preventDefault();
            const isAllSelected = input.selectionStart === 0 && input.selectionEnd === input.value.length && input.value.length > 0;
            input.value = isAllSelected ? '' : input.value.slice(1);
            try { input.setSelectionRange(0, 0); } catch {}
            clearWrongState();
          }
        });

        input.addEventListener('input', () => {
          if (q.locked) return;
          const cleaned = input.value.replace(/[^\d]/g, '');
          if (input.value !== cleaned) input.value = cleaned;
          if (cleaned.length > 0 && !state.timerStarted) startStopwatch();
          clearWrongState();
        });

        input.addEventListener('keydown', (e) => {
          if (e.isComposing) return;
          if (e.key === 'Enter') {
            e.preventDefault();
            focusNextUnlocked(q.index);
          }
        });

        row.append(cardTop, label, divider, input);
        list.appendChild(row);
        globalIndex++;
      });

      fieldset.appendChild(list);
      el.mathGroupsContainer.appendChild(fieldset);
    });
  }

  function focusNextUnlocked(currentIndex) {
    for (let i = currentIndex + 1; i < state.questions.length; i++) {
      if (!state.questions[i].locked) {
        const nextEl = document.getElementById(`q-input-${i}`);
        if (nextEl) {
          nextEl.focus();
          nextEl.select();
          return;
        }
      }
    }
    const currentInput = document.getElementById(`q-input-${currentIndex}`);
    if (currentInput && currentInput.value.trim() !== '') {
      for (let i = 0; i < currentIndex; i++) {
        const prevQ = state.questions[i];
        if (!prevQ.locked) {
          const prevEl = document.getElementById(`q-input-${i}`);
          if (prevEl && (prevEl.value.trim() === '' || prevQ.status === 'wrong')) {
            prevEl.focus();
            prevEl.select();
            return;
          }
        }
      }
    }
    checkSprintAnswers();
  }

  function checkSprintAnswers() {
    if (state.sprintCompleted) return;
    if (!state.timerStarted) startStopwatch();

    let correctCount = 0;
    let wrongCount = 0;
    let firstWrongInput = null;

    state.questions.forEach((q) => {
      const input = document.getElementById(`q-input-${q.index}`);
      const row = input.closest('.q-row');
      const status = row.querySelector('.q-status');

      if (q.locked) {
        correctCount++;
        return;
      }

      const raw = input.value.trim();
      const parsed = raw === '' ? NaN : Number(raw);

      if (parsed === q.answer) {
        q.locked = true;
        q.status = 'correct';
        correctCount++;
        row.classList.remove('is-wrong');
        row.classList.add('is-correct');
        input.readOnly = true;
        input.classList.add('is-locked');
        input.tabIndex = -1;
        input.removeAttribute('aria-invalid');
        input.setAttribute('aria-readonly', 'true');
        status.textContent = '✓';
      } else {
        q.status = 'wrong';
        wrongCount++;
        row.classList.remove('is-correct');
        row.classList.remove('is-wrong');
        void row.offsetWidth;
        row.classList.add('is-wrong');
        input.setAttribute('aria-invalid', 'true');
        status.textContent = '✗';
        if (!firstWrongInput) firstWrongInput = input;
      }
    });

    el.progressCount.textContent = `${correctCount} / 20`;
    el.mathProgress.value = correctCount;

    if (correctCount === state.questions.length) {
      state.sprintCompleted = true;
      stopStopwatch();

      const key = bestKeyForLevel(state.mathLevel);
      const prevBest = loadJSON(key, null);
      const isNewRecord = prevBest === null || state.elapsedMs < prevBest;
      if (isNewRecord) {
        saveJSON(key, Math.round(state.elapsedMs));
        updateBestTimeDisplay();
      }

      const timeStr = formatTimePrecise(state.elapsedMs);
      const elapsedSec = state.elapsedMs / 1000;
      if (window.ProgressTracker) {
        window.ProgressTracker.recordSession({
          mode: 'sprint',
          level: state.mathLevel,
          levelLabel: `Level ${state.mathLevel}`,
          durationSec: elapsedSec,
          correct: 20,
          total: 20,
          detail: state.sprintMistakes === 0
            ? (isNewRecord ? 'Rekor Baru · Sempurna' : 'Tanpa salah')
            : `${state.sprintMistakes}x perbaikan`
        });
      }
      const adaptiveRec = evaluateAdaptive('sprint', state.sprintMistakes, elapsedSec);
      const sprintCoins = 30
        + (state.sprintMistakes === 0 ? 20 : state.sprintMistakes <= 2 ? 10 : 0)
        + (isNewRecord ? 15 : 0);
      grantSessionReward(sprintCoins);
      setBanner(el.mathStatusBanner, '', 'info');
      el.mathActionBar.hidden = true;
      unlockDetective(
        `Kumon Sprint Lv ${state.mathLevel}`,
        isNewRecord ? 'Rekor Baru! 20/20 Benar!' : 'Hebat! 20/20 Benar!',
        `${LEVEL_NAMES[state.mathLevel]} selesai dalam ${timeStr}. Misi Detektif terbuka!`,
        adaptiveRec
      );
    } else {
      state.sprintMistakes += wrongCount;
      playSound('wrong');
      const msg = wrongCount === 1
        ? `Keren, ${correctCount}/20 benar! Tinggal 1 soal yang ditandai merah.`
        : `Bagus, ${correctCount}/20 benar! Perbaiki ${wrongCount} soal yang ditandai merah.`;
      setBanner(el.mathStatusBanner, msg, 'warn');
      announce(msg);
      if (firstWrongInput) {
        firstWrongInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => {
          firstWrongInput.focus();
          firstWrongInput.select();
        }, 120);
      }
    }
  }

  function initSprintSession(focusFirst = false) {
    resetStopwatch();
    state.sprintCompleted = false;
    state.sprintMistakes = 0;
    const generated = generateSprintSet(state.mathLevel);
    state.questions = generated.questions;
    el.mathHeading.textContent = `Kumon Sprint · ${LEVEL_NAMES[state.mathLevel]}`;
    el.mathActionBar.hidden = false;
    el.progressCount.textContent = '0 / 20';
    el.mathProgress.value = 0;
    setBanner(el.mathStatusBanner, '', 'info');
    updateBestTimeDisplay();
    renderSprintBoard(generated.groups);

    if (focusFirst) {
      const firstInput = document.getElementById('q-input-0');
      if (firstInput) firstInput.focus();
    }
  }

  // ==================== HEADER STATUS, AVATAR, COINS, STARS & BADGES ====================
  function refreshHeaderStatus() {
    if (!window.RewardsEngine) return;
    const profile = window.RewardsEngine.getProfile();
    const history = window.ProgressTracker ? window.ProgressTracker.getHistory() : [];
    const streak = window.RewardsEngine.computeStreak(history);
    const stars = window.RewardsEngine.getStarsInfo();

    if (el.profileBtnAvatar && window.AvatarStudio) {
      el.profileBtnAvatar.innerHTML = window.AvatarStudio.renderSVG(null, 28);
    }
    el.profileBtnName.textContent = profile.name || 'Avatar';
    el.headerStreak.textContent = `🔥 ${streak}`;
    el.headerStars.textContent = `⭐ ${stars.available}`;
    if (el.headerCoins && window.AvatarStudio) {
      const coins = window.AvatarStudio.getCoinsInfo();
      el.headerCoins.textContent = `🪙 ${coins.balance}`;
    }
  }
  window.__refreshHeaderStatus = refreshHeaderStatus;

  let badgeToastTimer = null;
  function showBadgeToast(message) {
    if (!el.badgeToast) return;
    el.badgeToast.hidden = false;
    el.badgeToast.textContent = message;
    if (badgeToastTimer) window.clearTimeout(badgeToastTimer);
    badgeToastTimer = window.setTimeout(() => {
      el.badgeToast.hidden = true;
    }, 3800);
  }

  function grantSessionReward(coinsEarned = 25) {
    if (!window.RewardsEngine) return;
    window.RewardsEngine.awardStar(1);
    if (window.AvatarStudio) {
      window.AvatarStudio.awardCoins(coinsEarned);
    }
    const history = window.ProgressTracker ? window.ProgressTracker.getHistory() : [];
    const newBadges = window.RewardsEngine.checkNewBadges(history);
    refreshHeaderStatus();
    if (newBadges.length > 0) {
      const b = newBadges[0];
      showBadgeToast(`🏅 ${b.emoji} ${b.title}! +${coinsEarned} 🪙 · +1 ⭐`);
    } else {
      showBadgeToast(`🎉 Hebat! +${coinsEarned} 🪙 Koin & +1 ⭐ Bintang!`);
    }
  }

  function openProfileDialog(onboarding = false) {
    if (!el.profileDialog || !window.AvatarStudio) return;
    if (el.profileSaveBtn) {
      el.profileSaveBtn.textContent = onboarding ? '🚀 Mulai Belajar!' : 'Simpan & Tutup';
    }
    window.AvatarStudio.renderStudio(el.avatarStudioRoot, {
      onboarding,
      getName: () => (window.RewardsEngine ? window.RewardsEngine.getProfile().name : ''),
      onNameChange: (val) => {
        if (window.RewardsEngine) {
          const cur = window.RewardsEngine.getProfile();
          window.RewardsEngine.setProfile(cur.avatarId, val);
          refreshHeaderStatus();
        }
      },
      onUpdate: (kind) => {
        if (kind === 'buy') {
          playSound('win');
          launchConfetti();
        } else if (kind === 'wrong') {
          playSound('wrong');
        } else {
          playSound('tap');
        }
        refreshHeaderStatus();
      }
    });
    if (typeof el.profileDialog.showModal === 'function') {
      el.profileDialog.showModal();
    } else {
      el.profileDialog.setAttribute('open', '');
    }
  }

  function closeProfileDialog() {
    if (!el.profileDialog) return;
    if (window.AvatarStudio) {
      window.AvatarStudio.markOnboarded();
      if (typeof window.AvatarStudio.clearPreview === 'function') {
        window.AvatarStudio.clearPreview();
      }
    }
    if (el.profileDialog.open && typeof el.profileDialog.close === 'function') {
      el.profileDialog.close();
    } else {
      el.profileDialog.removeAttribute('open');
    }
    refreshHeaderStatus();
    if (!el.viewReport.hidden && window.ProgressTracker) {
      window.ProgressTracker.renderReport(el.reportContent, () => switchView('math'));
    }
    if (!el.viewRoom.hidden) {
      renderRoomSceneView();
    }
  }

  // ==================== MODE 2: BAR MODEL (SINGAPORE MATH) ====================
  function initBarModelSession() {
    if (!window.BarModelEngine) return;
    state.barCompleted = false;
    state.bmMistakes = 0;
    state.barModels = window.BarModelEngine.generateSet(state.mathLevel).map((item) => ({
      ...item,
      locked: false,
      status: 'idle'
    }));

    el.bmLevelBadge.textContent = `Level ${state.mathLevel}`;
    el.bmProgressCount.textContent = '0 / 5';
    el.bmProgress.value = 0;
    el.bmActionBar.hidden = false;
    setBanner(el.bmStatusBanner, '', 'info');

    el.bmList.innerHTML = '';
    state.barModels.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'bm-card';
      card.dataset.bmCard = String(p.index);

      const typeLabel =
        p.type === 'comparison' ? 'Perbandingan' :
        p.type === 'equal-groups' ? 'Kelompok Sama' :
        'Bagian & Total';

      const canSpeak = window.RewardsEngine && window.RewardsEngine.supportsSpeech();
      const opHint = p.type === 'equal-groups'
        ? 'Cara: pakai perkalian (jumlah kotak × isi tiap kotak).'
        : p.missing === 'total' || p.missing === 'big'
          ? 'Cara: gabungkan kedua bagian dengan penjumlahan (+).'
          : 'Cara: cari bagian yang hilang dengan pengurangan (−).';

      card.innerHTML = `
        <div class="bm-card-head">
          <span class="bm-q-badge">Soal ${p.index + 1} · ${typeLabel}</span>
          <div class="bm-head-tools">
            ${canSpeak ? `<button type="button" class="chip-speak" data-bm-speak="${p.index}">🔊 Bacakan</button>` : ''}
            <button type="button" class="chip-hint" data-bm-hint="${p.index}">💡 Petunjuk</button>
            <span class="bm-card-status" aria-hidden="true"></span>
          </div>
        </div>
        <p class="bm-story">${p.story}</p>
        ${window.BarModelEngine.createDiagramHTML(p)}
        <div class="bm-hint-box" id="bm-hint-${p.index}" hidden>💡 ${p.hint} ${opHint}</div>
      `;

      const speakBtn = card.querySelector(`[data-bm-speak="${p.index}"]`);
      if (speakBtn) {
        speakBtn.addEventListener('click', () => {
          window.RewardsEngine.speakText(p.story);
        });
      }
      const hintBtn = card.querySelector(`[data-bm-hint="${p.index}"]`);
      const hintBox = card.querySelector(`#bm-hint-${p.index}`);
      if (hintBtn && hintBox) {
        hintBtn.addEventListener('click', () => {
          hintBox.hidden = !hintBox.hidden;
          playSound('clue');
        });
      }

      const input = card.querySelector('.bm-input');
      const statusEl = card.querySelector('.bm-card-status');

      input.addEventListener('input', () => {
        if (p.locked) return;
        const cleaned = input.value.replace(/[^\d]/g, '');
        if (input.value !== cleaned) input.value = cleaned;
        if (p.status === 'wrong') {
          p.status = 'idle';
          card.classList.remove('is-wrong');
          input.removeAttribute('aria-invalid');
          statusEl.textContent = '';
        }
      });

      input.addEventListener('keydown', (e) => {
        if (e.isComposing) return;
        if (e.key === 'Enter') {
          e.preventDefault();
          const next = state.barModels.find((m, i) => i > p.index && !m.locked);
          if (next) {
            const nextEl = document.getElementById(`bm-input-${next.index}`);
            if (nextEl) nextEl.focus();
          } else {
            checkBarModelAnswers();
          }
        }
      });

      el.bmList.appendChild(card);
    });
  }

  function checkBarModelAnswers() {
    if (state.barCompleted) return;
    let correct = 0;
    let wrong = 0;
    let firstWrong = null;

    state.barModels.forEach((p) => {
      const card = el.bmList.querySelector(`[data-bm-card="${p.index}"]`);
      const input = document.getElementById(`bm-input-${p.index}`);
      const statusEl = card.querySelector('.bm-card-status');

      if (p.locked) {
        correct++;
        return;
      }

      const raw = input.value.trim();
      const val = raw === '' ? NaN : Number(raw);

      if (val === p.answer) {
        p.locked = true;
        p.status = 'correct';
        correct++;
        card.classList.remove('is-wrong');
        card.classList.add('is-correct');
        input.readOnly = true;
        input.removeAttribute('aria-invalid');
        statusEl.textContent = '✓ Benar';
      } else {
        p.status = 'wrong';
        wrong++;
        card.classList.remove('is-correct');
        card.classList.remove('is-wrong');
        void card.offsetWidth;
        card.classList.add('is-wrong');
        input.setAttribute('aria-invalid', 'true');
        statusEl.textContent = '✗ Cek lagi';
        if (!firstWrong) firstWrong = input;
      }
    });

    el.bmProgressCount.textContent = `${correct} / 5`;
    el.bmProgress.value = correct;

    if (correct === state.barModels.length) {
      state.barCompleted = true;
      if (window.ProgressTracker) {
        window.ProgressTracker.recordSession({
          mode: 'barmodel',
          level: state.mathLevel,
          levelLabel: `Level ${state.mathLevel}`,
          correct: state.barModels.length,
          total: state.barModels.length,
          detail: state.bmMistakes === 0 ? 'Tanpa salah' : `${state.bmMistakes}x perbaikan`
        });
      }
      const adaptiveRec = evaluateAdaptive('barmodel', state.bmMistakes, 0);
      const bmCoins = 25 + (state.bmMistakes === 0 ? 15 : state.bmMistakes <= 1 ? 8 : 0);
      grantSessionReward(bmCoins);
      setBanner(el.bmStatusBanner, '', 'info');
      el.bmActionBar.hidden = true;
      unlockDetective(
        `Bar Model Lv ${state.mathLevel}`,
        'Hebat! 5/5 Bar Model Benar!',
        `Kamu jago membaca diagram ${LEVEL_NAMES[state.mathLevel]}. Misi Detektif terbuka!`,
        adaptiveRec
      );
    } else {
      state.bmMistakes += wrong;
      playSound('wrong');
      const msg = `${correct}/5 benar. Cek kembali ${wrong} kotak diagram yang berwarna merah.`;
      setBanner(el.bmStatusBanner, msg, 'warn');
      announce(msg);
      if (firstWrong) {
        firstWrong.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => firstWrong.focus(), 120);
      }
    }
  }

  // ==================== MODE 3: TUBUHKU 3D (ANATOMI MANUSIA) ====================
  function initPuzzleSession() {
    const anatRoot = document.getElementById('anatomy-root');
    if (window.AnatomyLab && anatRoot) {
      window.AnatomyLab.render(anatRoot, {
        onTap: () => playSound('tap'),
        onComplete: (kind, score) => {
          const label = kind === 'quiz' ? `Kuis Anatomi (${score}/5)` : `Eksplorasi ${score} Organ Tubuh`;
          unlockDetective(
            `Hebat! ${label} Selesai!`,
            'Kamu makin pintar merawat tubuhmu. Sekarang Misi Detektif terbuka!',
            null
          );
          if (window.AvatarStudio) {
            window.AvatarStudio.awardCoins(kind === 'quiz' ? 25 + score * 5 : 30);
          }
          if (window.RewardsEngine) {
            window.RewardsEngine.awardStars(1);
          }
          renderProfileBar();
        }
      });
      return;
    }
    if (!window.PuzzleEngine) return;
    state.puzzleCompleted = false;
    state.selectedCell = null;
    state.puzzleHintsLeft = 2;
    updatePuzzleHintBtn();

    state.puzzleKind = 'kenken';
    state.puzzle = window.PuzzleEngine.generateKenKen(state.puzzleSize);

    el.puzzleSizeBtns.forEach((b) =>
      b.classList.toggle('is-active', Number(b.dataset.puzzleSize) === state.puzzleSize)
    );

    el.puzzleHeading.textContent = `KenKen ${state.puzzleSize}×${state.puzzleSize}`;
    el.puzzleHint.textContent = `Isi angka 1–${state.puzzleSize} tanpa kembar di baris/kolom dan penuhi target di tiap kotak warna.`;

    renderNumpad();
    renderPuzzleBoard();
    updatePuzzleValidation(false);
  }

  function updatePuzzleHintBtn() {
    if (!el.btnPuzzleHint) return;
    el.btnPuzzleHint.disabled = state.puzzleCompleted || state.puzzleHintsLeft <= 0;
    el.btnPuzzleHint.innerHTML = state.puzzleHintsLeft > 0
      ? `<span aria-hidden="true">💡</span> Bantu 1 Kotak (${state.puzzleHintsLeft} tersisa)`
      : '<span aria-hidden="true">✅</span> Bantuan Habis';
  }

  function applyPuzzleHint() {
    if (!state.puzzle || state.puzzleCompleted || state.puzzleHintsLeft <= 0) return;
    const p = state.puzzle;
    const candidates = [];
    for (let r = 0; r < p.size; r++) {
      for (let c = 0; c < p.size; c++) {
        if (!p.given[r][c] && p.values[r][c] !== p.solution[r][c]) {
          candidates.push([r, c]);
        }
      }
    }
    if (candidates.length === 0) return;

    // Prioritize selected editable cell if wrong/empty
    let pick = null;
    if (state.selectedCell) {
      const [sr, sc] = state.selectedCell;
      if (!p.given[sr][sc] && p.values[sr][sc] !== p.solution[sr][sc]) {
        pick = [sr, sc];
      }
    }
    if (!pick) {
      pick = candidates[randInt(0, candidates.length - 1)];
    }

    const [hr, hc] = pick;
    p.values[hr][hc] = p.solution[hr][hc];
    state.puzzleHintsLeft--;
    updatePuzzleHintBtn();

    const cell = el.puzzleBoard.querySelector(`.pz-cell[data-r="${hr}"][data-c="${hc}"]`);
    if (cell) {
      cell.querySelector('.pz-val').textContent = String(p.solution[hr][hc]);
      cell.classList.add('is-hinted');
      selectPuzzleCell(hr, hc, true);
    }
    playSound('clue');
    updatePuzzleValidation(true);
  }

  function renderNumpad() {
    const size = state.puzzleSize;
    el.puzzleNumpad.innerHTML = '';
    el.puzzleNumpad.style.gridTemplateColumns = `repeat(${size === 4 ? 3 : 4}, minmax(0, 1fr))`;

    for (let n = 1; n <= size; n++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'numpad-btn';
      btn.textContent = String(n);
      btn.setAttribute('aria-label', `Isi angka ${n}`);
      btn.addEventListener('click', () => enterPuzzleDigit(n));
      el.puzzleNumpad.appendChild(btn);
    }

    const eraseBtn = document.createElement('button');
    eraseBtn.type = 'button';
    eraseBtn.className = 'numpad-btn is-erase';
    eraseBtn.textContent = '⌫';
    eraseBtn.setAttribute('aria-label', 'Hapus angka');
    eraseBtn.addEventListener('click', () => enterPuzzleDigit(0));
    el.puzzleNumpad.appendChild(eraseBtn);
  }

  function renderPuzzleBoard() {
    const p = state.puzzle;
    const size = p.size;
    el.puzzleBoard.innerHTML = '';
    el.puzzleBoard.classList.toggle('is-size-6', size === 6);
    el.puzzleBoard.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
    el.puzzleBoard.style.gridTemplateRows = `repeat(${size}, minmax(0, 1fr))`;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'pz-cell';
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.setAttribute('role', 'gridcell');

        if (p.given[r][c]) {
          cell.classList.add('is-given');
        }

        // Borders & colors
        if (p.kind === 'sudoku') {
          if (r > 0 && r % p.boxRows === 0) cell.classList.add('b-top');
          if (c > 0 && c % p.boxCols === 0) cell.classList.add('b-left');
          const boxIdx = Math.floor(r / p.boxRows) * (size / p.boxCols) + Math.floor(c / p.boxCols);
          if (boxIdx % 2 === 1) cell.style.backgroundColor = '#F8FAFC';
        } else {
          const cid = p.cageMap[r][c];
          const cage = p.cages[cid];
          cell.style.backgroundColor = cage.color;
          if (r > 0 && p.cageMap[r - 1][c] !== cid) cell.classList.add('b-top');
          if (r < size - 1 && p.cageMap[r + 1][c] !== cid) cell.classList.add('b-bottom');
          if (c > 0 && p.cageMap[r][c - 1] !== cid) cell.classList.add('b-left');
          if (c < size - 1 && p.cageMap[r][c + 1] !== cid) cell.classList.add('b-right');

          if (cage.cells[0][0] === r && cage.cells[0][1] === c) {
            const label = document.createElement('span');
            label.className = 'pz-cage-label';
            label.textContent = cage.label;
            cell.appendChild(label);
          }
        }

        const valSpan = document.createElement('span');
        valSpan.className = 'pz-val';
        valSpan.textContent = p.values[r][c] ? String(p.values[r][c]) : '';
        cell.appendChild(valSpan);

        cell.addEventListener('click', () => selectPuzzleCell(r, c));
        el.puzzleBoard.appendChild(cell);
      }
    }

    // Select first editable cell automatically for instant typing
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!p.given[r][c]) {
          selectPuzzleCell(r, c, true);
          return;
        }
      }
    }
  }

  function selectPuzzleCell(r, c, silent = false) {
    state.selectedCell = [r, c];
    const cells = el.puzzleBoard.querySelectorAll('.pz-cell');
    cells.forEach((cell) => {
      const match = Number(cell.dataset.r) === r && Number(cell.dataset.c) === c;
      cell.classList.toggle('is-selected', match);
    });
    if (!silent) playSound('tap');
  }

  function enterPuzzleDigit(digit) {
    if (!state.puzzle || state.puzzleCompleted || !state.selectedCell) return;
    const [r, c] = state.selectedCell;
    if (state.puzzle.given[r][c]) return;

    state.puzzle.values[r][c] = digit;
    const cell = el.puzzleBoard.querySelector(`.pz-cell[data-r="${r}"][data-c="${c}"]`);
    if (cell) {
      cell.querySelector('.pz-val').textContent = digit ? String(digit) : '';
    }
    playSound('tap');
    updatePuzzleValidation(true);
  }

  function updatePuzzleValidation(announceChange) {
    const p = state.puzzle;
    const res = window.PuzzleEngine.validate(p);

    el.puzzleFilledCount.textContent = `${res.filledCount} / ${res.totalCells}`;

    const cells = el.puzzleBoard.querySelectorAll('.pz-cell');
    cells.forEach((cell) => {
      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);
      const key = `${r},${c}`;
      cell.classList.toggle('is-conflict', res.conflicts.has(key));

      if (p.kind === 'kenken') {
        const cid = p.cageMap[r][c];
        const st = res.cageStatuses[cid];
        cell.classList.toggle('is-cage-ok', st === 'ok');
        cell.classList.toggle('is-cage-error', st === 'error');
      } else {
        cell.classList.remove('is-cage-ok', 'is-cage-error');
      }
    });

    if (res.isSolved && !state.puzzleCompleted) {
      state.puzzleCompleted = true;
      updatePuzzleHintBtn();
      const label = `${p.kind === 'sudoku' ? 'Mini Sudoku' : 'KenKen'} ${p.size}×${p.size}`;
      if (window.ProgressTracker) {
        window.ProgressTracker.recordSession({
          mode: 'puzzle',
          level: p.size,
          levelLabel: label,
          correct: res.totalCells,
          total: res.totalCells
        });
      }
      const kenkenCoins = (p.size === 6 ? 50 : 30) + (state.puzzleHintsLeft === 2 ? 10 : 0);
      grantSessionReward(kenkenCoins);
      setBanner(el.puzzleStatusBanner, `🎉 ${label} selesai sempurna!`, 'success');
      unlockDetective(
        label,
        `Hebat! ${label} Selesai!`,
        'Logikamu super tajam. Misi Detektif Pengetahuan Umum sudah terbuka!'
      );
      return;
    }

    if (res.conflicts.size > 0) {
      const msg = `Ada ${res.conflicts.size} kotak dengan angka kembar (merah). Cek baris/kolom${p.kind === 'sudoku' ? '/kotak' : ''}.`;
      setBanner(el.puzzleStatusBanner, msg, 'warn');
      if (announceChange) announce(msg);
    } else if (res.cageErrors > 0) {
      const msg = `Ada ${res.cageErrors} kotak target KenKen yang hitungannya belum pas.`;
      setBanner(el.puzzleStatusBanner, msg, 'warn');
      if (announceChange) announce(msg);
    } else if (res.filledCount === res.totalCells) {
      setBanner(el.puzzleStatusBanner, 'Hampir selesai! Periksa lagi angkanya.', 'warn');
    } else {
      setBanner(
        el.puzzleStatusBanner,
        `Lanjutkan! Tersisa ${res.totalCells - res.filledCount} kotak kosong.`,
        'info'
      );
    }
  }

  function clearPuzzleUserInputs() {
    if (!state.puzzle || state.puzzleCompleted) return;
    const p = state.puzzle;
    for (let r = 0; r < p.size; r++) {
      for (let c = 0; c < p.size; c++) {
        if (!p.given[r][c]) {
          p.values[r][c] = 0;
          const cell = el.puzzleBoard.querySelector(`.pz-cell[data-r="${r}"][data-c="${c}"]`);
          if (cell) cell.querySelector('.pz-val').textContent = '';
        }
      }
    }
    updatePuzzleValidation(true);
  }

  // ==================== DETECTIVE GAME ====================
  function pickDetectiveSession() {
    const all = state.mysteriesDB;
    const recentIds = loadJSON(STORAGE_KEYS.recentMysteries, []);
    const recentSet = new Set(recentIds);

    let pool = all.filter((m) => !recentSet.has(m.id));
    if (pool.length < ROUNDS_PER_SESSION) {
      pool = all.slice();
    }

    const byCategory = {};
    shuffle(pool).forEach((m) => {
      if (!byCategory[m.category]) byCategory[m.category] = [];
      byCategory[m.category].push(m);
    });

    const chosen = [];
    for (const cat of shuffle(Object.keys(byCategory))) {
      if (chosen.length >= ROUNDS_PER_SESSION) break;
      if (byCategory[cat].length > 0) chosen.push(byCategory[cat].pop());
    }

    if (chosen.length < ROUNDS_PER_SESSION) {
      const chosenIds = new Set(chosen.map((m) => m.id));
      const extras = shuffle(pool.filter((m) => !chosenIds.has(m.id)));
      while (chosen.length < ROUNDS_PER_SESSION && extras.length > 0) {
        chosen.push(extras.pop());
      }
    }

    saveJSON(STORAGE_KEYS.recentMysteries, [...chosen.map((m) => m.id), ...recentIds].slice(0, 20));
    return chosen;
  }

  function startDetectiveGame() {
    if (!state.detectiveUnlocked) return;
    if (state.mysteriesDB.length === 0) {
      state.mysteriesDB = Array.isArray(window.DETECTIVE_MYSTERIES) ? window.DETECTIVE_MYSTERIES : [];
    }
    state.detectiveSession = pickDetectiveSession();
    state.roundIndex = 0;
    state.score = 0;
    state.roundResults = [];
    switchView('detective');
    renderDetectiveRound();
    window.setTimeout(() => el.detectiveHeading.focus(), 100);
  }

  function appendClueItem(text, number) {
    const li = document.createElement('li');
    li.className = 'clue-item';
    li.innerHTML = `<span class="clue-badge" aria-hidden="true">${number}</span><span>${text}</span>`;
    el.detCluesList.appendChild(li);
  }

  function renderDetectiveRound() {
    const mystery = state.detectiveSession[state.roundIndex];
    if (!mystery) return;

    state.cluesShown = 1;
    state.roundAnswered = false;

    el.detRoundDisplay.textContent = `${state.roundIndex + 1} / ${ROUNDS_PER_SESSION}`;
    el.detScoreDisplay.textContent = String(state.score);
    el.detPotentialDisplay.textContent = `${CLUE_POINTS[0]} poin`;
    el.detCategoryBadge.textContent = `${CATEGORY_ICONS[mystery.category] || '🧩'} ${mystery.category}`;
    el.detClueCounter.textContent = 'Petunjuk 1 dari 3';

    el.detCluesList.innerHTML = '';
    appendClueItem(mystery.clues[0], 1);

    el.btnNextClue.disabled = false;
    el.btnNextClue.innerHTML = '<span aria-hidden="true">💡</span> Minta Petunjuk Berikutnya (-25 poin)';

    const shuffledOpts = shuffle(mystery.options);
    el.detOptionsGrid.innerHTML = '';
    shuffledOpts.forEach((optText, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.value = optText;
      btn.innerHTML = `
        <span class="option-letter" aria-hidden="true">${OPTION_LETTERS[i]}</span>
        <span class="option-text">${optText}</span>
        <span class="option-mark" aria-hidden="true"></span>
      `;
      btn.addEventListener('click', () => handleDetectiveAnswer(optText, btn));
      el.detOptionsGrid.appendChild(btn);
    });

    el.detFeedbackBox.hidden = true;
    el.detFeedbackBox.className = 'feedback-box';
    document.title = `Ronde ${state.roundIndex + 1} Misi Detektif | Kumon & Detektif Pintar`;
  }

  function handleNextClue() {
    if (state.roundAnswered || state.cluesShown >= 3) return;
    const mystery = state.detectiveSession[state.roundIndex];
    const nextIdx = state.cluesShown;
    state.cluesShown++;

    appendClueItem(mystery.clues[nextIdx], state.cluesShown);
    el.detClueCounter.textContent = `Petunjuk ${state.cluesShown} dari 3`;
    el.detPotentialDisplay.textContent = `${CLUE_POINTS[state.cluesShown - 1]} poin`;
    playSound('clue');
    announce(`Petunjuk ke-${state.cluesShown}: ${mystery.clues[nextIdx]}`);

    if (state.cluesShown >= 3) {
      el.btnNextClue.disabled = true;
      el.btnNextClue.innerHTML = '<span aria-hidden="true">✅</span> Semua Petunjuk Terbuka';
    }
  }

  function handleDetectiveAnswer(selectedValue, clickedBtn) {
    if (state.roundAnswered) return;
    state.roundAnswered = true;

    const mystery = state.detectiveSession[state.roundIndex];
    const isCorrect = selectedValue === mystery.answer;
    const earned = isCorrect ? CLUE_POINTS[state.cluesShown - 1] : 0;

    state.score += earned;
    state.roundResults.push({
      answer: mystery.answer,
      isCorrect,
      earned
    });

    el.detScoreDisplay.textContent = String(state.score);
    el.btnNextClue.disabled = true;

    Array.from(el.detOptionsGrid.querySelectorAll('.option-btn')).forEach((btn) => {
      btn.disabled = true;
      const mark = btn.querySelector('.option-mark');
      if (btn.dataset.value === mystery.answer) {
        btn.classList.add('is-correct');
        mark.textContent = '✓';
      } else if (btn === clickedBtn && !isCorrect) {
        btn.classList.add('is-wrong');
        mark.textContent = '✗';
      } else {
        btn.classList.add('is-muted');
      }
    });

    el.detFeedbackBox.hidden = false;
    el.detFeedbackBox.className = `feedback-box ${isCorrect ? 'is-correct' : 'is-wrong'}`;
    el.detFeedbackHeader.textContent = isCorrect
      ? `🎉 Benar sekali! +${earned} poin`
      : `Ups, jawabannya: ${mystery.answer}`;
    el.detFactText.textContent = mystery.fact;

    const isLast = state.roundIndex === ROUNDS_PER_SESSION - 1;
    el.btnNextRound.textContent = isLast ? 'Lihat Hasil Misi 🏆' : 'Ronde Berikutnya →';

    playSound(isCorrect ? 'correct' : 'wrong');
    el.detFeedbackBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    window.setTimeout(() => el.btnNextRound.focus(), 140);
  }

  function showSummary() {
    const prevBestScore = loadJSON(STORAGE_KEYS.bestDetScore, 0);
    const bestScore = Math.max(prevBestScore, state.score);
    saveJSON(STORAGE_KEYS.bestDetScore, bestScore);

    const correctCount = state.roundResults.filter((r) => r.isCorrect).length;
    if (window.ProgressTracker) {
      window.ProgressTracker.recordSession({
        mode: 'detective',
        levelLabel: `Dari ${state.unlockSource}`,
        score: state.score,
        correct: correctCount,
        total: ROUNDS_PER_SESSION
      });
    }
    const detCoins = Math.max(10, Math.round(state.score / 10));
    grantSessionReward(detCoins);
    const rank =
      state.score >= 450 ? { trophy: '👑', label: 'Detektif Master' } :
      state.score >= 350 ? { trophy: '🏆', label: 'Detektif Super' } :
      state.score >= 225 ? { trophy: '🌟', label: 'Detektif Cerdas' } :
      { trophy: '🔍', label: 'Detektif Junior' };

    el.summaryTrophy.textContent = rank.trophy;
    el.summaryRank.textContent = rank.label;
    el.summaryScore.textContent = `${state.score} / 500`;
    el.summaryCorrect.textContent = `${correctCount} / ${ROUNDS_PER_SESSION}`;
    el.summaryUnlockSource.textContent = state.unlockSource;
    el.summaryBestScore.textContent = String(bestScore);

    el.summaryRecapList.innerHTML = '';
    state.roundResults.forEach((res, i) => {
      const li = document.createElement('li');
      li.className = `recap-item ${res.isCorrect ? 'is-ok' : 'is-miss'}`;
      li.innerHTML = `
        <span>${res.isCorrect ? '✅' : '❌'} Ronde ${i + 1}: ${res.answer}</span>
        <span class="recap-points">${res.isCorrect ? `+${res.earned}` : '0'} poin</span>
      `;
      el.summaryRecapList.appendChild(li);
    });

    switchView('summary');
    playSound('win');
    launchConfetti();
    window.setTimeout(() => el.summaryHeading.focus(), 100);
  }

  function resetCurrentMode() {
    el.mathUnlockCard.hidden = true;
    state.detectiveUnlocked = false;
    state.detectiveSession = [];
    state.roundResults = [];
    updateNavState();

    if (state.pendingAdaptiveLevel && state.adaptive.enabled) {
      const target = state.pendingAdaptiveLevel;
      state.pendingAdaptiveLevel = null;
      state.mathLevel = clampLevel(target);
      saveJSON(STORAGE_KEYS.selectedLevel, state.mathLevel);
      syncLevelUI();
    }

    if (state.activeMode === 'sprint') {
      initSprintSession(true);
    } else if (state.activeMode === 'barmodel') {
      initBarModelSession();
    } else {
      initPuzzleSession();
    }
  }

  function updateRtlToggleUI() {
    if (!el.rtlTypeToggle || !el.rtlToggleText) return;
    el.rtlTypeToggle.setAttribute('aria-pressed', String(state.typeFromRight));
    el.rtlToggleText.textContent = state.typeFromRight
      ? '← Ketik dari Kanan (Satuan dulu)'
      : '→ Ketik dari Kiri (Biasa)';
  }

  // ==================== EVENT BINDINGS ====================
  el.soundToggle.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    saveJSON(STORAGE_KEYS.soundEnabled, state.soundEnabled);
    updateSoundButton();
    if (state.soundEnabled) playSound('clue');
  });

  el.navMath.addEventListener('click', () => switchView('math'));
  el.navRoom.addEventListener('click', () => {
    switchView('room');
    window.setTimeout(() => el.roomHeading.focus(), 100);
  });
  el.navReport.addEventListener('click', () => {
    switchView('report');
    window.setTimeout(() => el.reportHeading.focus(), 100);
  });

  el.navDetective.addEventListener('click', () => {
    if (!state.detectiveUnlocked) {
      const msg = 'Selesaikan salah satu mode latihan (Kumon Sprint, Bar Model, atau Tubuhku 3D) untuk membuka Misi Detektif! 🔒';
      if (state.activeMode === 'sprint') setBanner(el.mathStatusBanner, msg, 'info');
      else if (state.activeMode === 'barmodel') setBanner(el.bmStatusBanner, msg, 'info');
      else setBanner(el.puzzleStatusBanner, msg, 'info');
      playSound('wrong');
      return;
    }
    if (state.detectiveSession.length === 0) startDetectiveGame();
    else if (state.roundResults.length >= ROUNDS_PER_SESSION) switchView('summary');
    else switchView('detective');
  });

  // Mode Tabs (with arrow key support)
  el.modeTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => setActiveMode(tab.id.replace('tab-', '')));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + el.modeTabs.length) % el.modeTabs.length;
        el.modeTabs[nextIdx].focus();
        setActiveMode(el.modeTabs[nextIdx].id.replace('tab-', ''));
      }
    });
  });

  // Level controls
  el.levelSelect.addEventListener('change', () => setMathLevel(el.levelSelect.value));
  el.levelPills.forEach((pill) => {
    pill.addEventListener('click', () => setMathLevel(pill.dataset.level));
  });
  el.adaptiveToggle.addEventListener('click', () => {
    state.adaptive.enabled = !state.adaptive.enabled;
    saveAdaptiveState();
    renderAdaptiveUI();
    if (state.adaptive.enabled) playSound('clue');
  });
  el.btnApplyAdaptive.addEventListener('click', () => {
    const target = Number(el.btnApplyAdaptive.dataset.targetLevel);
    if (target >= 1 && target <= 3) {
      state.pendingAdaptiveLevel = null;
      el.mathUnlockCard.hidden = true;
      state.detectiveUnlocked = false;
      updateNavState();
      setMathLevel(target, true);
      if (state.activeMode === 'sprint') {
        const first = document.getElementById('q-input-0');
        if (first) first.focus();
      }
    }
  });

  // Unlock card buttons
  el.btnOpenDetective.addEventListener('click', startDetectiveGame);
  el.btnNewAfterWin.addEventListener('click', resetCurrentMode);

  // Sprint bindings
  el.mathForm.addEventListener('submit', (e) => {
    e.preventDefault();
    checkSprintAnswers();
  });
  el.btnResetMath.addEventListener('click', () => {
    el.mathUnlockCard.hidden = true;
    initSprintSession(true);
  });
  if (el.rtlTypeToggle) {
    el.rtlTypeToggle.addEventListener('click', () => {
      state.typeFromRight = !state.typeFromRight;
      saveJSON(STORAGE_KEYS.typeFromRight, state.typeFromRight);
      updateRtlToggleUI();
      playSound('tap');
    });
  }

  // Bar Model bindings
  el.bmForm.addEventListener('submit', (e) => {
    e.preventDefault();
    checkBarModelAnswers();
  });
  el.btnResetBm.addEventListener('click', () => {
    el.mathUnlockCard.hidden = true;
    initBarModelSession();
  });

  // Puzzle (KenKen) bindings
  el.puzzleSizeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.puzzleSize = Number(btn.dataset.puzzleSize);
      el.mathUnlockCard.hidden = true;
      initPuzzleSession();
    });
  });
  if (el.btnCheckPuzzle) {
    el.btnCheckPuzzle.addEventListener('click', () => {
      if (!state.puzzle) return;
      updatePuzzleValidation(true);
      const res = window.PuzzleEngine.validate(state.puzzle);
      if (!res.isSolved) playSound('wrong');
    });
  }
  if (el.btnPuzzleHint) el.btnPuzzleHint.addEventListener('click', applyPuzzleHint);
  if (el.btnNewPuzzle) {
    el.btnNewPuzzle.addEventListener('click', () => {
      el.mathUnlockCard.hidden = true;
      initPuzzleSession();
    });
  }
  if (el.btnClearPuzzle) el.btnClearPuzzle.addEventListener('click', clearPuzzleUserInputs);

  // Keyboard support for Arena Teka-Teki
  document.addEventListener('keydown', (e) => {
    if (el.viewMath.hidden || state.activeMode !== 'puzzle' || !state.puzzle || state.puzzleCompleted) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
    if (!state.selectedCell) return;

    const [r, c] = state.selectedCell;
    const size = state.puzzle.size;

    if (/^[1-9]$/.test(e.key)) {
      const d = Number(e.key);
      if (d >= 1 && d <= size) {
        e.preventDefault();
        enterPuzzleDigit(d);
      }
      return;
    }
    if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      e.preventDefault();
      enterPuzzleDigit(0);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectPuzzleCell((r - 1 + size) % size, c, true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectPuzzleCell((r + 1) % size, c, true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectPuzzleCell(r, (c - 1 + size) % size, true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectPuzzleCell(r, (c + 1) % size, true);
    }
  });

  // Profile & Avatar Studio bindings
  el.profileBtn.addEventListener('click', () => openProfileDialog(false));
  if (el.headerCoins) {
    el.headerCoins.addEventListener('click', () => openProfileDialog(false));
  }
  el.profileCloseBtn.addEventListener('click', closeProfileDialog);
  if (el.profileSaveBtn) {
    el.profileSaveBtn.addEventListener('click', () => {
      closeProfileDialog();
      if (window.RewardsEngine) {
        showBadgeToast(`Avatar tersimpan: ${window.RewardsEngine.getProfile().displayName}!`);
      }
    });
  }

  if (el.btnSpeakDetective) {
    if (!window.RewardsEngine || !window.RewardsEngine.supportsSpeech()) {
      el.btnSpeakDetective.hidden = true;
    } else {
      el.btnSpeakDetective.addEventListener('click', () => {
        const mystery = state.detectiveSession[state.roundIndex];
        if (!mystery) return;
        const text = mystery.clues.slice(0, state.cluesShown).join('. ');
        window.RewardsEngine.speakText(`Petunjuk misteri kategori ${mystery.category}. ${text}`);
      });
    }
  }
  if (el.btnSpeakFact) {
    if (!window.RewardsEngine || !window.RewardsEngine.supportsSpeech()) {
      el.btnSpeakFact.hidden = true;
    } else {
      el.btnSpeakFact.addEventListener('click', () => {
        const mystery = state.detectiveSession[state.roundIndex];
        if (mystery) window.RewardsEngine.speakText(`Tahukah kamu? ${mystery.fact}`);
      });
    }
  }

  // Detective bindings
  el.btnNextClue.addEventListener('click', handleNextClue);
  el.btnNextRound.addEventListener('click', () => {
    if (window.RewardsEngine) window.RewardsEngine.stopSpeaking();
    if (state.roundIndex < ROUNDS_PER_SESSION - 1) {
      state.roundIndex++;
      renderDetectiveRound();
      el.detectiveHeading.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      showSummary();
    }
  });

  // Summary bindings
  el.btnPlayAgain.addEventListener('click', () => {
    switchView('math');
    resetCurrentMode();
  });
  el.btnViewMathSheet.addEventListener('click', () => switchView('math'));
  el.btnOpenReportSummary.addEventListener('click', () => {
    switchView('report');
    window.setTimeout(() => el.reportHeading.focus(), 100);
  });

  // ==================== INIT ====================
  updateSoundButton();
  updateRtlToggleUI();
  refreshHeaderStatus();
  syncLevelUI();
  initSprintSession(false);
  updateNavState();
  loadQuestionsDatabase();

  // First-time visit: ajak anak mengatur penampilan avatar dulu
  if (window.AvatarStudio && !window.AvatarStudio.hasOnboarded()) {
    window.setTimeout(() => openProfileDialog(true), 250);
  }
})();
