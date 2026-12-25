/* Modul Hadiah, Avatar, Streak, Lencana, Kupon Orangtua & Suara Bacakan (id-ID)
 * Super ringan (0 file gambar/audio eksternal), tersimpan di localStorage.
 */
window.RewardsEngine = (function () {
  'use strict';

  const KEYS = {
    avatar: 'kdp_avatar',
    childName: 'kdp_child_name',
    starsEarned: 'kdp_stars_earned',
    starsSpent: 'kdp_stars_spent',
    seenBadges: 'kdp_seen_badges',
    couponTarget: 'kdp_coupon_target',
    couponText: 'kdp_coupon_text'
  };

  const AVATARS = [
    { id: 'fox', emoji: '🦊', label: 'Rubah Pintar' },
    { id: 'owl', emoji: '🦉', label: 'Burung Hantu' },
    { id: 'panda', emoji: '🐼', label: 'Panda Ceria' },
    { id: 'lion', emoji: '🦁', label: 'Singa Berani' },
    { id: 'rocket', emoji: '🚀', label: 'Astronot' },
    { id: 'cat', emoji: '🐱', label: 'Kucing Detektif' }
  ];

  const BADGES = [
    {
      id: 'first-step',
      emoji: '🌱',
      title: 'Langkah Pertama',
      desc: 'Selesaikan 1 latihan',
      check: (h) => h.length >= 1
    },
    {
      id: 'sprint-fast',
      emoji: '⚡',
      title: 'Kilat Hitung',
      desc: 'Kumon Sprint ≤ 2 menit',
      check: (h) => h.some((e) => e.mode === 'sprint' && e.durationSec != null && e.durationSec <= 120)
    },
    {
      id: 'sprint-perfect',
      emoji: '🎯',
      title: 'Tepat Sasaran',
      desc: 'Sprint tanpa 1× salah',
      check: (h) => h.some((e) => e.mode === 'sprint' && /Tanpa salah|Sempurna/i.test(e.detail || ''))
    },
    {
      id: 'bar-master',
      emoji: '📊',
      title: 'Jago Bar Model',
      desc: 'Selesaikan 5 soal cerita',
      check: (h) => h.some((e) => e.mode === 'barmodel')
    },
    {
      id: 'puzzle-pro',
      emoji: '🧩',
      title: 'Ahli Logika',
      desc: 'Selesaikan KenKen',
      check: (h) => h.some((e) => e.mode === 'puzzle')
    },
    {
      id: 'detective-star',
      emoji: '🔍',
      title: 'Detektif Cerdas',
      desc: 'Skor Detektif ≥ 400',
      check: (h) => h.some((e) => e.mode === 'detective' && (e.score || 0) >= 400)
    },
    {
      id: 'detective-perfect',
      emoji: '👑',
      title: 'Detektif Master',
      desc: 'Skor Detektif 500/500',
      check: (h) => h.some((e) => e.mode === 'detective' && (e.score || 0) >= 500)
    },
    {
      id: 'streak-3',
      emoji: '🔥',
      title: 'Rajin 3 Hari',
      desc: 'Aktif 3 hari beruntun',
      check: (_, streak) => streak >= 3
    }
  ];

  function loadJSON(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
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

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toDayKey(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // ==================== PROFILE (AVATAR & NAME) ====================
  function getProfile() {
    const avatarId = loadJSON(KEYS.avatar, 'fox');
    const avatarObj = AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
    const name = String(loadJSON(KEYS.childName, '') || '').trim();
    return {
      avatarId: avatarObj.id,
      emoji: avatarObj.emoji,
      avatarLabel: avatarObj.label,
      name,
      displayName: name ? `Detektif ${name}` : 'Detektif Cilik'
    };
  }

  function setProfile(avatarId, name) {
    const valid = AVATARS.find((a) => a.id === avatarId) ? avatarId : 'fox';
    saveJSON(KEYS.avatar, valid);
    saveJSON(KEYS.childName, String(name || '').trim().slice(0, 24));
    return getProfile();
  }

  // ==================== STARS & COUPON ====================
  function getStarsInfo() {
    const earned = Number(loadJSON(KEYS.starsEarned, 0)) || 0;
    const spent = Number(loadJSON(KEYS.starsSpent, 0)) || 0;
    const target = Math.max(1, Number(loadJSON(KEYS.couponTarget, 5)) || 5);
    const rewardText = String(loadJSON(KEYS.couponText, '') || '').trim() ||
      'Pilih menu makan malam favorit atau tambah 15 menit waktu bermain!';
    const available = Math.max(0, earned - spent);
    return { earned, spent, available, target, rewardText, ready: available >= target };
  }

  function awardStar(count = 1) {
    const earned = Number(loadJSON(KEYS.starsEarned, 0)) || 0;
    saveJSON(KEYS.starsEarned, earned + count);
    return getStarsInfo();
  }

  function setCouponSettings(target, text) {
    const cleanTarget = Math.min(30, Math.max(1, Math.round(Number(target) || 5)));
    saveJSON(KEYS.couponTarget, cleanTarget);
    saveJSON(KEYS.couponText, String(text || '').trim().slice(0, 120));
    return getStarsInfo();
  }

  function redeemCoupon() {
    const info = getStarsInfo();
    if (!info.ready) return null;
    saveJSON(KEYS.starsSpent, info.spent + info.target);
    return {
      profile: getProfile(),
      rewardText: info.rewardText,
      target: info.target,
      dateLabel: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    };
  }

  // ==================== DAILY STREAK ====================
  function computeStreak(history) {
    const daySet = new Set();
    (history || []).forEach((e) => {
      const d = new Date(e.timestamp);
      if (!Number.isNaN(d.getTime())) daySet.add(toDayKey(d));
    });
    if (daySet.size === 0) return 0;

    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);

    // If today has no session yet, allow streak to continue from yesterday
    if (!daySet.has(toDayKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
      if (!daySet.has(toDayKey(cursor))) return 0;
    }

    while (daySet.has(toDayKey(cursor))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  // ==================== BADGES ====================
  function getBadgesStatus(history) {
    const streak = computeStreak(history);
    return BADGES.map((b) => ({
      id: b.id,
      emoji: b.emoji,
      title: b.title,
      desc: b.desc,
      unlocked: b.check(history || [], streak)
    }));
  }

  function checkNewBadges(history) {
    const seen = new Set(loadJSON(KEYS.seenBadges, []));
    const statuses = getBadgesStatus(history);
    const newlyUnlocked = [];
    statuses.forEach((b) => {
      if (b.unlocked && !seen.has(b.id)) {
        seen.add(b.id);
        newlyUnlocked.push(b);
      }
    });
    if (newlyUnlocked.length > 0) {
      saveJSON(KEYS.seenBadges, Array.from(seen));
    }
    return newlyUnlocked;
  }

  // ==================== WEB SPEECH API (INDONESIAN TTS) ====================
  function supportsSpeech() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  function stopSpeaking() {
    if (supportsSpeech()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  function speakText(text) {
    if (!supportsSpeech() || !text) return false;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = 'id-ID';
      utter.rate = 0.94;
      utter.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices() || [];
      const idVoice = voices.find((v) => /^id/i.test(v.lang));
      if (idVoice) utter.voice = idVoice;

      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      return false;
    }
  }

  // ==================== RENDER PANEL FOR RAPOR & GRAFIK ====================
  function buildRewardsPanelHTML(history) {
    const profile = getProfile();
    const streak = computeStreak(history);
    const stars = getStarsInfo();
    const badges = getBadgesStatus(history);
    const unlockedCount = badges.filter((b) => b.unlocked).length;
    const pct = Math.min(100, Math.round((stars.available / stars.target) * 100));

    const badgesHTML = badges.map((b) => `
      <div class="badge-tile ${b.unlocked ? 'is-unlocked' : 'is-locked'}">
        <span class="badge-emoji" aria-hidden="true">${b.unlocked ? b.emoji : '🔒'}</span>
        <span class="badge-title">${escapeHtml(b.title)}</span>
        <span class="badge-desc">${escapeHtml(b.desc)}</span>
      </div>
    `).join('');

    const avatarHTML = window.AvatarStudio
      ? window.AvatarStudio.renderSVG(null, 54)
      : `<span class="coupon-badge-icon" aria-hidden="true">${escapeHtml(profile.emoji)}</span>`;
    const coinsBalance = window.AvatarStudio ? window.AvatarStudio.getCoinsInfo().balance : 0;

    return `
      <div class="rewards-top-grid">
        <article class="coupon-card ${stars.ready ? 'is-ready' : ''}">
          <div class="coupon-head">
            <div class="coupon-avatar-wrap">${avatarHTML}</div>
            <div>
              <h3 class="chart-title">🎟️ Kupon Hadiah Nyata</h3>
              <p class="chart-sub">${escapeHtml(profile.displayName)} · 🔥 ${streak} hari · 🪙 ${coinsBalance} koin</p>
            </div>
          </div>

          <div class="coupon-reward-box">
            <span class="coupon-reward-label">Hadiah:</span>
            <p class="coupon-reward-text">${escapeHtml(stars.rewardText)}</p>
          </div>

          <div class="coupon-progress-wrap">
            <div class="progress-head">
              <span class="stat-label">Bintang Terkumpul</span>
              <span class="stat-value-sm">⭐ ${stars.available} / ${stars.target}</span>
            </div>
            <div class="coupon-bar">
              <div class="coupon-bar-fill" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="coupon-actions">
            ${stars.ready ? `
              <button type="button" class="btn btn-clue btn-lg" data-rewards-action="claim-coupon">
                🎉 Klaim Hadiah ke Ayah/Ibu!
              </button>
            ` : `
              <p class="coupon-hint">Selesaikan ${stars.target - stars.available} latihan lagi untuk menukar kupon!</p>
            `}
          </div>

          <div id="coupon-claimed-box" class="coupon-claimed" hidden></div>

          <details class="coupon-settings">
            <summary>⚙️ Atur Hadiah Orangtua</summary>
            <div class="coupon-settings-body">
              <div class="sync-grid">
                <div class="sync-field">
                  <label for="coupon-target-input">Target Bintang</label>
                  <input id="coupon-target-input" type="number" min="1" max="30" class="sync-input" value="${stars.target}">
                </div>
                <div class="sync-field">
                  <label for="coupon-text-input">Isi Hadiah Nyata</label>
                  <input id="coupon-text-input" type="text" maxlength="120" class="sync-input" value="${escapeHtml(stars.rewardText)}">
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-rewards-action="save-coupon">Simpan Target Hadiah</button>
              <span id="coupon-save-msg" class="sync-msg" aria-live="polite"></span>
            </div>
          </details>
        </article>

        <article class="stickers-card">
          <div class="chart-card-head">
            <div>
              <h3 class="chart-title">🏅 Lemari Stiker &amp; Lencana</h3>
              <p class="chart-sub">${unlockedCount} dari ${badges.length} lencana terkumpul!</p>
            </div>
          </div>
          <div class="badges-grid">${badgesHTML}</div>
        </article>
      </div>
    `;
  }

  function bindRewardsPanelEvents(container, onRerender) {
    const saveBtn = container.querySelector('[data-rewards-action="save-coupon"]');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        const targetEl = container.querySelector('#coupon-target-input');
        const textEl = container.querySelector('#coupon-text-input');
        setCouponSettings(targetEl.value, textEl.value);
        onRerender();
      });
    }

    const claimBtn = container.querySelector('[data-rewards-action="claim-coupon"]');
    if (claimBtn) {
      claimBtn.addEventListener('click', () => {
        if (!window.confirm('Tunjukkan ke Ayah/Ibu untuk klaim hadiah? Bintang akan direset untuk hadiah berikutnya.')) return;
        const ticket = redeemCoupon();
        if (!ticket) return;
        onRerender();
        const box = container.querySelector('#coupon-claimed-box');
        if (box) {
          box.hidden = false;
          box.innerHTML = `
            <strong>🎟️ KUPON HADIAH RESMI</strong>
            <p>${escapeHtml(ticket.profile.emoji)} ${escapeHtml(ticket.profile.displayName)} berhak mendapat:</p>
            <p class="coupon-ticket-reward">“${escapeHtml(ticket.rewardText)}”</p>
            <small>Diterbitkan: ${escapeHtml(ticket.dateLabel)}</small>
          `;
        }
      });
    }
  }

  return {
    AVATARS,
    BADGES,
    getProfile,
    setProfile,
    getStarsInfo,
    awardStar,
    setCouponSettings,
    redeemCoupon,
    computeStreak,
    getBadgesStatus,
    checkNewBadges,
    supportsSpeech,
    speakText,
    stopSpeaking,
    buildRewardsPanelHTML,
    bindRewardsPanelEvents
  };
})();
