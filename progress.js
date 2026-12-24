/* Modul Rapor & Grafik Perkembangan — Kumon & Detektif Pintar
 * Menyimpan riwayat di localStorage, merender 3 grafik SVG responsif tanpa library luar,
 * mendukung Export CSV, Salin Ringkasan WA, dan sinkron opsional ke Google Sheets.
 */
window.ProgressTracker = (function () {
  'use strict';

  const HISTORY_KEY = 'kdp_history_v1';
  const SHEETS_URL_KEY = 'kdp_sheets_url';
  const CHILD_NAME_KEY = 'kdp_child_name';
  const MAX_HISTORY = 200;

  const APPS_SCRIPT_CODE = `function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Waktu', 'Nama', 'Mode', 'Level/Ukuran', 'Detik', 'Skor', 'Benar', 'Total', 'Catatan']);
  }
  var d = JSON.parse(e.postData.contents);
  sheet.appendRow([
    d.timestamp || new Date().toISOString(),
    d.childName || '',
    d.modeLabel || '',
    d.levelLabel || '',
    d.durationSec != null ? d.durationSec : '',
    d.score != null ? d.score : '',
    d.correct != null ? d.correct : '',
    d.total != null ? d.total : '',
    d.detail || ''
  ]);
  return ContentService.createTextOutput('OK');
}`;

  const MODE_META = {
    sprint: { label: 'Kumon Sprint', icon: '⚡', color: '#F97316' },
    barmodel: { label: 'Bar Model', icon: '📊', color: '#0284C7' },
    puzzle: { label: 'Arena Teka-Teki', icon: '🧩', color: '#8B5CF6' },
    detective: { label: 'Misi Detektif', icon: '🔍', color: '#4F46E5' }
  };

  let sprintFilterLevel = 'all'; // 'all' | '1' | '2' | '3'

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

  function getHistory() {
    const list = loadJSON(HISTORY_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function getChildName() {
    const name = loadJSON(CHILD_NAME_KEY, '');
    return typeof name === 'string' ? name : '';
  }

  function setChildName(name) {
    saveJSON(CHILD_NAME_KEY, String(name || '').trim().slice(0, 40));
  }

  function getSheetsUrl() {
    const url = loadJSON(SHEETS_URL_KEY, '');
    return typeof url === 'string' ? url : '';
  }

  function setSheetsUrl(url) {
    saveJSON(SHEETS_URL_KEY, String(url || '').trim());
  }

  function formatDuration(sec) {
    if (typeof sec !== 'number' || !Number.isFinite(sec)) return '--:--';
    const totalTenths = Math.round(sec * 10);
    const tenths = totalTenths % 10;
    const totalSec = Math.floor(totalTenths / 10);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
  }

  function formatShortDate(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  }

  function formatDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '-';
    const datePart = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    const timePart = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    return `${datePart}, ${timePart}`;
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

  function sendToSheets(entry) {
    const url = getSheetsUrl();
    if (!url || !/^https:\/\/script\.google\.com\//i.test(url)) return;
    try {
      fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(entry)
      }).catch(() => {});
    } catch {
      // Ignore network errors silently so learning flow is never interrupted
    }
  }

  function recordSession(payload) {
    const meta = MODE_META[payload.mode] || { label: payload.mode };
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      childName: getChildName(),
      mode: payload.mode,
      modeLabel: meta.label,
      level: payload.level != null ? Number(payload.level) : null,
      levelLabel: payload.levelLabel || '',
      durationSec: payload.durationSec != null ? Number(Number(payload.durationSec).toFixed(1)) : null,
      score: payload.score != null ? Number(payload.score) : null,
      correct: payload.correct != null ? Number(payload.correct) : null,
      total: payload.total != null ? Number(payload.total) : null,
      detail: payload.detail || ''
    };

    const history = getHistory();
    history.push(entry);
    const trimmed = history.slice(-MAX_HISTORY);
    saveJSON(HISTORY_KEY, trimmed);
    sendToSheets(entry);
    return entry;
  }

  function clearHistory() {
    saveJSON(HISTORY_KEY, []);
  }

  // ==================== SVG CHART BUILDERS ====================
  function buildSprintChartSVG(sprintEntries) {
    if (sprintEntries.length === 0) {
      return `<div class="chart-empty">Belum ada sesi Kumon Sprint pada filter ini. Selesaikan 20 soal cepat dulu ya!</div>`;
    }

    const recent = sprintEntries.slice(-12);
    const W = 520;
    const H = 220;
    const pad = { top: 28, right: 24, bottom: 38, left: 48 };
    const innerW = W - pad.left - pad.right;
    const innerH = H - pad.top - pad.bottom;

    const times = recent.map((e) => e.durationSec || 0);
    const maxVal = Math.max(30, Math.ceil(Math.max(...times) * 1.15 / 10) * 10);
    const minVal = 0;

    const xOf = (i) => recent.length === 1
      ? pad.left + innerW / 2
      : pad.left + (i / (recent.length - 1)) * innerW;
    const yOf = (v) => pad.top + innerH - ((v - minVal) / (maxVal - minVal || 1)) * innerH;

    // Horizontal grid lines (4 ticks)
    let gridLines = '';
    for (let t = 0; t <= 4; t++) {
      const val = Math.round((maxVal / 4) * t);
      const y = yOf(val);
      gridLines += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4"/>
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#64748B">${val}d</text>
      `;
    }

    const points = recent.map((e, i) => `${xOf(i).toFixed(1)},${yOf(e.durationSec).toFixed(1)}`).join(' ');
    const areaPoints = `${xOf(0).toFixed(1)},${(pad.top + innerH).toFixed(1)} ${points} ${xOf(recent.length - 1).toFixed(1)},${(pad.top + innerH).toFixed(1)}`;

    let dots = '';
    let xLabels = '';
    recent.forEach((e, i) => {
      const cx = xOf(i);
      const cy = yOf(e.durationSec);
      const secText = `${Math.round(e.durationSec)}d`;
      dots += `
        <g>
          <circle cx="${cx}" cy="${cy}" r="6" fill="#FFFFFF" stroke="#EA580C" stroke-width="3">
            <title>${escapeHtml(formatDateTime(e.timestamp))} (${escapeHtml(e.levelLabel)}): ${formatDuration(e.durationSec)}</title>
          </circle>
          <text x="${cx}" y="${Math.max(14, cy - 11)}" text-anchor="middle" font-size="11" font-weight="800" fill="#C2410C">${secText}</text>
        </g>
      `;
      if (recent.length <= 8 || i % 2 === 0 || i === recent.length - 1) {
        xLabels += `<text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="11" font-weight="700" fill="#64748B">${escapeHtml(formatShortDate(e.timestamp))}</text>`;
      }
    });

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik tren kecepatan Kumon Sprint dalam detik">
        <defs>
          <linearGradient id="sprintGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FB923C" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="#FB923C" stop-opacity="0.03"/>
          </linearGradient>
        </defs>
        ${gridLines}
        ${recent.length > 1 ? `<polygon points="${areaPoints}" fill="url(#sprintGrad)"/>` : ''}
        ${recent.length > 1 ? `<polyline points="${points}" fill="none" stroke="#F97316" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${dots}
        ${xLabels}
      </svg>
    `;
  }

  function buildDetectiveChartSVG(detEntries) {
    if (detEntries.length === 0) {
      return `<div class="chart-empty">Belum ada sesi Misi Detektif. Selesaikan latihan untuk membuka hadiah Detektif!</div>`;
    }

    const recent = detEntries.slice(-10);
    const W = 520;
    const H = 220;
    const pad = { top: 26, right: 20, bottom: 38, left: 46 };
    const innerW = W - pad.left - pad.right;
    const innerH = H - pad.top - pad.bottom;

    const maxScore = 500;
    const slotW = innerW / Math.max(recent.length, 1);
    const barW = Math.min(38, slotW * 0.62);

    let gridLines = '';
    [0, 125, 250, 375, 500].forEach((val) => {
      const y = pad.top + innerH - (val / maxScore) * innerH;
      gridLines += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4"/>
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#64748B">${val}</text>
      `;
    });

    let bars = '';
    recent.forEach((e, i) => {
      const score = Math.max(0, Math.min(500, e.score || 0));
      const h = (score / maxScore) * innerH;
      const x = pad.left + slotW * i + (slotW - barW) / 2;
      const y = pad.top + innerH - h;
      const fill = score >= 450 ? '#16A34A' : score >= 350 ? '#4F46E5' : score >= 225 ? '#0284C7' : '#F59E0B';
      bars += `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(4, h).toFixed(1)}" rx="7" fill="${fill}">
            <title>${escapeHtml(formatDateTime(e.timestamp))}: ${score}/500 poin (${e.correct}/${e.total} benar)</title>
          </rect>
          <text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(14, y - 6).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="#1E293B">${score}</text>
          <text x="${(x + barW / 2).toFixed(1)}" y="${H - 12}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#64748B">${escapeHtml(formatShortDate(e.timestamp))}</text>
        </g>
      `;
    });

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik skor Misi Detektif dari 0 sampai 500">
        ${gridLines}
        ${bars}
      </svg>
    `;
  }

  function buildWeeklyChartSVG(history) {
    const days = [];
    const counts = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = toDayKey(d);
      const label = d.toLocaleDateString('id-ID', { weekday: 'short' });
      days.push({ key, label });
      counts[key] = 0;
    }

    history.forEach((e) => {
      const d = new Date(e.timestamp);
      if (Number.isNaN(d.getTime())) return;
      const key = toDayKey(d);
      if (counts[key] !== undefined) counts[key]++;
    });

    const W = 520;
    const H = 190;
    const pad = { top: 24, right: 16, bottom: 34, left: 36 };
    const innerW = W - pad.left - pad.right;
    const innerH = H - pad.top - pad.bottom;
    const maxCount = Math.max(4, ...days.map((d) => counts[d.key]));
    const slotW = innerW / 7;
    const barW = Math.min(42, slotW * 0.58);

    let grid = '';
    for (let t = 0; t <= maxCount; t += Math.max(1, Math.ceil(maxCount / 4))) {
      const y = pad.top + innerH - (t / maxCount) * innerH;
      grid += `
        <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="#E2E8F0" stroke-width="1" stroke-dasharray="4 4"/>
        <text x="${pad.left - 8}" y="${y + 4}" text-anchor="end" font-size="11" font-weight="700" fill="#64748B">${t}</text>
      `;
    }

    let bars = '';
    days.forEach((day, i) => {
      const c = counts[day.key];
      const h = (c / maxCount) * innerH;
      const x = pad.left + slotW * i + (slotW - barW) / 2;
      const y = pad.top + innerH - h;
      const isToday = i === 6;
      const fill = c === 0 ? '#E2E8F0' : (isToday ? '#16A34A' : '#38BDF8');
      bars += `
        <g>
          <rect x="${x.toFixed(1)}" y="${(c === 0 ? pad.top + innerH - 4 : y).toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(4, h).toFixed(1)}" rx="7" fill="${fill}">
            <title>${day.label}: ${c} sesi</title>
          </rect>
          ${c > 0 ? `<text x="${(x + barW / 2).toFixed(1)}" y="${Math.max(13, y - 6).toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0F172A">${c}</text>` : ''}
          <text x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" font-weight="${isToday ? '800' : '700'}" fill="${isToday ? '#15803D' : '#64748B'}">${escapeHtml(day.label)}</text>
        </g>
      `;
    });

    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik jumlah sesi latihan 7 hari terakhir">
        ${grid}
        ${bars}
      </svg>
    `;
  }

  // ==================== EXPORT HELPERS ====================
  function buildCSV() {
    const history = getHistory();
    const header = ['Waktu', 'Nama', 'Mode', 'Level/Ukuran', 'Durasi (detik)', 'Skor', 'Benar', 'Total', 'Detail'];
    const rows = history.map((e) => [
      e.timestamp,
      e.childName || '',
      e.modeLabel || '',
      e.levelLabel || '',
      e.durationSec != null ? e.durationSec : '',
      e.score != null ? e.score : '',
      e.correct != null ? e.correct : '',
      e.total != null ? e.total : '',
      e.detail || ''
    ]);
    return [header, ...rows]
      .map((cols) => cols.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
  }

  function downloadCSV() {
    const csv = buildCSV();
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rapor-kumon-detektif-${toDayKey(new Date())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildWhatsAppSummary() {
    const history = getHistory();
    const name = getChildName() || 'Ananda';
    const sprintList = history.filter((e) => e.mode === 'sprint' && e.durationSec != null);
    const detList = history.filter((e) => e.mode === 'detective' && e.score != null);
    const bestSprint = sprintList.length ? Math.min(...sprintList.map((e) => e.durationSec)) : null;
    const avgDet = detList.length
      ? Math.round(detList.reduce((sum, e) => sum + e.score, 0) / detList.length)
      : null;

    const lines = [
      `📊 *Rapor Kumon & Detektif Pintar*`,
      `Nama: ${name}`,
      `Total Sesi Selesai: ${history.length}`,
      `Kumon Sprint: ${sprintList.length} sesi` + (bestSprint != null ? ` (Tercepat: ${formatDuration(bestSprint)})` : ''),
      `Bar Model: ${history.filter((e) => e.mode === 'barmodel').length} sesi`,
      `Arena Teka-Teki: ${history.filter((e) => e.mode === 'puzzle').length} sesi`,
      `Misi Detektif: ${detList.length} sesi` + (avgDet != null ? ` (Rata-rata: ${avgDet}/500)` : ''),
      `Semangat terus belajar! 🌟`
    ];
    return lines.join('\n');
  }

  // ==================== MAIN RENDERER ====================
  function renderReport(container, onGoPractice) {
    if (!container) return;
    const history = getHistory();
    const sprintAll = history.filter((e) => e.mode === 'sprint' && e.durationSec != null);
    const sprintFiltered = sprintFilterLevel === 'all'
      ? sprintAll
      : sprintAll.filter((e) => String(e.level) === sprintFilterLevel);
    const detAll = history.filter((e) => e.mode === 'detective' && e.score != null);

    // Active days in last 7 days
    const last7Keys = new Set();
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      last7Keys.add(toDayKey(d));
    }
    const activeDays = new Set(
      history
        .map((e) => toDayKey(new Date(e.timestamp)))
        .filter((k) => last7Keys.has(k))
    ).size;

    const bestSprintSec = sprintAll.length ? Math.min(...sprintAll.map((e) => e.durationSec)) : null;
    const avgDetScore = detAll.length
      ? Math.round(detAll.reduce((acc, e) => acc + e.score, 0) / detAll.length)
      : null;

    const recentRows = history.slice(-20).reverse().map((e) => {
      const meta = MODE_META[e.mode] || { label: e.modeLabel, icon: '📌' };
      let resultText = '-';
      if (e.mode === 'sprint') resultText = `⏱ ${formatDuration(e.durationSec)}`;
      else if (e.mode === 'detective') resultText = `⭐ ${e.score}/500 (${e.correct}/${e.total})`;
      else if (e.mode === 'barmodel') resultText = `✓ ${e.correct}/${e.total} benar`;
      else if (e.mode === 'puzzle') resultText = `✓ Selesai`;

      return `
        <tr>
          <td>${escapeHtml(formatDateTime(e.timestamp))}</td>
          <td>${meta.icon} ${escapeHtml(meta.label)}</td>
          <td>${escapeHtml(e.levelLabel || '-')}</td>
          <td class="report-res">${escapeHtml(resultText)}</td>
        </tr>
      `;
    }).join('');

    const childName = escapeHtml(getChildName());
    const sheetsUrl = escapeHtml(getSheetsUrl());
    const rewardsHTML = window.RewardsEngine
      ? window.RewardsEngine.buildRewardsPanelHTML(history)
      : '';

    container.innerHTML = `
      ${rewardsHTML}
      <div class="report-kpis">
        <div class="metric-tile metric-score">
          <span class="metric-label">Total Sesi</span>
          <span class="metric-value">${history.length}</span>
        </div>
        <div class="metric-tile metric-correct">
          <span class="metric-label">Hari Aktif (7 Hari)</span>
          <span class="metric-value">${activeDays} / 7</span>
        </div>
        <div class="metric-tile metric-time">
          <span class="metric-label">Tercepat Sprint</span>
          <span class="metric-value">${bestSprintSec != null ? formatDuration(bestSprintSec) : '--:--'}</span>
        </div>
        <div class="metric-tile metric-best">
          <span class="metric-label">Rata-rata Detektif</span>
          <span class="metric-value">${avgDetScore != null ? `${avgDetScore} / 500` : '-'}</span>
        </div>
      </div>

      ${history.length === 0 ? `
        <div class="report-empty-banner">
          <span class="report-empty-emoji" aria-hidden="true">🌱</span>
          <div>
            <h3>Belum Ada Riwayat Latihan</h3>
            <p>Selesaikan 1 mode matematika (Kumon Sprint, Bar Model, atau Arena Teka-Teki) agar grafik perkembanganmu muncul di sini!</p>
          </div>
          <button type="button" class="btn btn-primary" data-report-action="practice">Mulai Latihan</button>
        </div>
      ` : ''}

      <div class="charts-grid">
        <article class="chart-card">
          <div class="chart-card-head">
            <div>
              <h3 class="chart-title">⚡ Kecepatan Kumon Sprint</h3>
              <p class="chart-sub">Makin rendah detiknya, makin cepat!</p>
            </div>
            <div class="chart-filters" role="group" aria-label="Filter level grafik Sprint">
              ${['all', '1', '2', '3'].map((lvl) => `
                <button type="button" class="mini-pill ${sprintFilterLevel === lvl ? 'is-active' : ''}" data-sprint-filter="${lvl}">
                  ${lvl === 'all' ? 'Semua' : `Lv ${lvl}`}
                </button>
              `).join('')}
            </div>
          </div>
          ${buildSprintChartSVG(sprintFiltered)}
        </article>

        <article class="chart-card">
          <div class="chart-card-head">
            <div>
              <h3 class="chart-title">🔍 Skor Misi Detektif</h3>
              <p class="chart-sub">Maksimal 500 poin per misi (5 ronde).</p>
            </div>
          </div>
          ${buildDetectiveChartSVG(detAll)}
        </article>

        <article class="chart-card chart-card-wide">
          <div class="chart-card-head">
            <div>
              <h3 class="chart-title">📅 Konsistensi 7 Hari Terakhir</h3>
              <p class="chart-sub">Jumlah sesi selesai setiap hari (matematika &amp; detektif).</p>
            </div>
          </div>
          ${buildWeeklyChartSVG(history)}
        </article>
      </div>

      <article class="report-table-card">
        <div class="chart-card-head">
          <h3 class="chart-title">📋 Riwayat Sesi Terbaru</h3>
          <div class="report-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-report-action="copy-wa" ${history.length === 0 ? 'disabled' : ''}>
              💬 Salin WA
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-report-action="csv" ${history.length === 0 ? 'disabled' : ''}>
              📥 Download CSV
            </button>
            <button type="button" class="btn btn-danger-soft btn-sm" data-report-action="clear" ${history.length === 0 ? 'disabled' : ''}>
              🗑️ Hapus Riwayat
            </button>
          </div>
        </div>
        <div id="report-toast" class="status-banner is-success" hidden></div>
        ${history.length === 0 ? `
          <p class="chart-sub">Belum ada catatan sesi.</p>
        ` : `
          <div class="table-scroll">
            <table class="report-table">
              <caption class="visually-hidden">20 riwayat latihan terbaru</caption>
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Aktivitas</th>
                  <th scope="col">Level / Ukuran</th>
                  <th scope="col">Hasil</th>
                </tr>
              </thead>
              <tbody>${recentRows}</tbody>
            </table>
          </div>
        `}
      </article>

      <details class="parent-sync-box">
        <summary class="parent-sync-summary">☁️ Pengaturan Orangtua: Sinkron ke Google Sheets (Opsional)</summary>
        <div class="parent-sync-body">
          <p class="chart-sub">Isi nama anak dan URL Web App Google Apps Script agar setiap selesai latihan otomatis tercatat di Google Sheets kamu (bisa dipantau dari HP orangtua).</p>
          <div class="sync-grid">
            <div class="sync-field">
              <label for="report-child-name">Nama Anak</label>
              <input id="report-child-name" type="text" class="sync-input" value="${childName}" placeholder="Misal: Jingga" maxlength="40">
            </div>
            <div class="sync-field">
              <label for="report-sheets-url">URL Web App Google Apps Script</label>
              <input id="report-sheets-url" type="url" class="sync-input" value="${sheetsUrl}" placeholder="https://script.google.com/macros/s/.../exec">
            </div>
          </div>
          <div class="report-actions">
            <button type="button" class="btn btn-primary btn-sm" data-report-action="save-sync">Simpan Pengaturan</button>
            <button type="button" class="btn btn-secondary btn-sm" data-report-action="copy-script">📋 Salin Kode Apps Script</button>
          </div>
          <p id="sync-save-msg" class="sync-msg" aria-live="polite"></p>
        </div>
      </details>
    `;

    const showToast = (msg) => {
      const toast = container.querySelector('#report-toast');
      if (!toast) return;
      toast.hidden = false;
      toast.textContent = msg;
      window.setTimeout(() => { toast.hidden = true; }, 2800);
    };

    if (window.RewardsEngine) {
      window.RewardsEngine.bindRewardsPanelEvents(container, () => {
        renderReport(container, onGoPractice);
        if (typeof window.__refreshHeaderStatus === 'function') {
          window.__refreshHeaderStatus();
        }
      });
    }

    container.querySelectorAll('[data-sprint-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sprintFilterLevel = btn.dataset.sprintFilter;
        renderReport(container, onGoPractice);
      });
    });

    const practiceBtn = container.querySelector('[data-report-action="practice"]');
    if (practiceBtn && typeof onGoPractice === 'function') {
      practiceBtn.addEventListener('click', onGoPractice);
    }

    const csvBtn = container.querySelector('[data-report-action="csv"]');
    if (csvBtn) csvBtn.addEventListener('click', downloadCSV);

    const waBtn = container.querySelector('[data-report-action="copy-wa"]');
    if (waBtn) {
      waBtn.addEventListener('click', async () => {
        const text = buildWhatsAppSummary();
        try {
          await navigator.clipboard.writeText(text);
          showToast('Ringkasan WA tersalin! Tinggal tempel di WhatsApp.');
        } catch {
          window.prompt('Salin ringkasan ini:', text);
        }
      });
    }

    const clearBtn = container.querySelector('[data-report-action="clear"]');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (window.confirm('Yakin hapus semua riwayat grafik latihan di perangkat ini?')) {
          clearHistory();
          renderReport(container, onGoPractice);
        }
      });
    }

    const saveSyncBtn = container.querySelector('[data-report-action="save-sync"]');
    if (saveSyncBtn) {
      saveSyncBtn.addEventListener('click', () => {
        const nameInput = container.querySelector('#report-child-name');
        const urlInput = container.querySelector('#report-sheets-url');
        const msgEl = container.querySelector('#sync-save-msg');
        setChildName(nameInput.value);
        setSheetsUrl(urlInput.value);
        msgEl.textContent = urlInput.value.trim()
          ? 'Tersimpan! Sesi berikutnya akan ikut dikirim ke Google Sheets.'
          : 'Nama anak tersimpan (sinkron Google Sheets tidak aktif).';
      });
    }

    const copyScriptBtn = container.querySelector('[data-report-action="copy-script"]');
    if (copyScriptBtn) {
      copyScriptBtn.addEventListener('click', async () => {
        const msgEl = container.querySelector('#sync-save-msg');
        try {
          await navigator.clipboard.writeText(APPS_SCRIPT_CODE);
          msgEl.textContent = 'Kode Apps Script tersalin! Tempel di Extensions → Apps Script pada Google Sheets kamu.';
        } catch {
          window.prompt('Salin kode Apps Script:', APPS_SCRIPT_CODE);
        }
      });
    }
  }

  return {
    recordSession,
    renderReport,
    getHistory,
    clearHistory
  };
})();
