/* Generator & Renderer Interaktif Bar Model (Singapore Math)
 * Mendukung 3 jenis diagram: Part-Whole, Comparison, dan Equal Groups.
 */
window.BarModelEngine = (function () {
  'use strict';

  const NAMES = [
    ['Raka', 'Sinta'],
    ['Bima', 'Dina'],
    ['Alya', 'Tama'],
    ['Nadia', 'Fajar'],
    ['Lina', 'Edo'],
    ['Kiki', 'Bagas']
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function formatNum(n) {
    return n.toLocaleString('id-ID');
  }

  function levelRange(level) {
    if (level === 1) return { minA: 12, maxA: 48, minB: 10, maxB: 42, minDiff: 8, maxDiff: 28, unit: '' };
    if (level === 2) return { minA: 120, maxA: 450, minB: 110, maxB: 380, minDiff: 45, maxDiff: 220, unit: '' };
    return { minA: 1150, maxA: 3400, minB: 1050, maxB: 2800, minDiff: 320, maxDiff: 1250, unit: '' };
  }

  function makePartWholeFindTotal(level, index) {
    const r = levelRange(level);
    const [n1, n2] = pick(NAMES);
    const a = randInt(r.minA, r.maxA);
    const b = randInt(r.minB, r.maxB);
    const total = a + b;
    const item = pick(['stiker bintang', 'kelereng', 'kartu koleksi', 'biji bunga', 'manik-manik']);
    return {
      index,
      type: 'part-whole',
      missing: 'total',
      story: `${n1} punya ${formatNum(a)} ${item}. ${n2} punya ${formatNum(b)} ${item}. Berapa jumlah ${item} mereka seluruhnya?`,
      hint: 'Isi kotak total di atas!',
      partALabel: n1,
      partBLabel: n2,
      partA: a,
      partB: b,
      total,
      answer: total
    };
  }

  function makePartWholeFindPart(level, index) {
    const r = levelRange(level);
    const [n1] = pick(NAMES);
    const a = randInt(r.minA, r.maxA);
    const b = randInt(r.minB, r.maxB);
    const total = a + b;
    const storyPool = [
      {
        story: `Di kotak ${n1} ada ${formatNum(total)} pensil warna. Sebanyak ${formatNum(a)} pensil sudah dipakai. Berapa pensil yang tersisa?`,
        labelA: 'Dipakai',
        labelB: 'Tersisa'
      },
      {
        story: `Ibu membuat ${formatNum(total)} kue. Sebanyak ${formatNum(a)} kue adalah rasa cokelat dan sisanya rasa pandan. Berapa kue rasa pandan?`,
        labelA: 'Cokelat',
        labelB: 'Pandan'
      },
      {
        story: `Perpustakaan memiliki ${formatNum(total)} buku. Sebanyak ${formatNum(a)} buku sedang dipinjam. Berapa buku yang masih di rak?`,
        labelA: 'Dipinjam',
        labelB: 'Di Rak'
      }
    ];
    const picked = pick(storyPool);
    return {
      index,
      type: 'part-whole',
      missing: 'partB',
      story: picked.story,
      hint: 'Isi bagian kotak yang kosong!',
      partALabel: picked.labelA,
      partBLabel: picked.labelB,
      partA: a,
      partB: b,
      total,
      answer: b
    };
  }

  function makeComparisonFindMore(level, index) {
    const r = levelRange(level);
    const [n1, n2] = pick(NAMES);
    const small = randInt(r.minB, r.maxB);
    const diff = randInt(r.minDiff, r.maxDiff);
    const big = small + diff;
    const item = pick(['poin game', 'koin emas', 'kertas origami', 'balok mainan']);
    return {
      index,
      type: 'comparison',
      missing: 'big',
      story: `${n1} mengumpulkan ${formatNum(small)} ${item}. ${n2} mengumpulkan ${formatNum(diff)} lebih banyak daripada ${n1}. Berapa ${item} milik ${n2}?`,
      hint: `Cari panjang seluruh batang ${n2}!`,
      smallLabel: n1,
      bigLabel: n2,
      small,
      diff,
      big,
      answer: big
    };
  }

  function makeComparisonFindDiff(level, index) {
    const r = levelRange(level);
    const [n1, n2] = pick(NAMES);
    const small = randInt(r.minB, r.maxB);
    const diff = randInt(r.minDiff, r.maxDiff);
    const big = small + diff;
    const item = pick(['buah jeruk', 'buah apel', 'buku cerita', 'kartu huruf']);
    return {
      index,
      type: 'comparison',
      missing: 'diff',
      story: `${n1} memiliki ${formatNum(big)} ${item}, sedangkan ${n2} memiliki ${formatNum(small)} ${item}. Berapa selisih ${item} mereka?`,
      hint: 'Isi kotak selisih di sisi kanan!',
      smallLabel: n2,
      bigLabel: n1,
      small,
      diff,
      big,
      answer: diff
    };
  }

  function makeComparisonFindSmall(level, index) {
    const r = levelRange(level);
    const [n1, n2] = pick(NAMES);
    const small = randInt(r.minB, r.maxB);
    const diff = randInt(r.minDiff, r.maxDiff);
    const big = small + diff;
    const item = pick(['butir permen', 'bunga kertas', 'buah mangga', 'pita warna']);
    return {
      index,
      type: 'comparison',
      missing: 'small',
      story: `${n1} punya ${formatNum(big)} ${item}. Jumlah ${item} milik ${n2} lebih sedikit ${formatNum(diff)} dari milik ${n1}. Berapa ${item} milik ${n2}?`,
      hint: `Isi kotak batang milik ${n2}!`,
      smallLabel: n2,
      bigLabel: n1,
      small,
      diff,
      big,
      answer: small
    };
  }

  function makeEqualGroups(level, index) {
    const [n1] = pick(NAMES);
    const groups = level === 1 ? randInt(3, 5) : level === 2 ? randInt(4, 6) : randInt(3, 6);
    const perGroup = level === 1 ? randInt(3, 6) : level === 2 ? randInt(4, 9) : randInt(6, 9);
    const total = groups * perGroup;
    const item = pick([
      { container: 'kotak', item: 'kue' },
      { container: 'kantong', item: 'kelereng' },
      { container: 'keranjang', item: 'jeruk' },
      { container: 'pak', item: 'pensil' }
    ]);
    return {
      index,
      type: 'equal-groups',
      missing: 'total',
      story: `${n1} membeli ${groups} ${item.container} ${item.item}. Setiap ${item.container} berisi ${perGroup} ${item.item}. Berapa seluruh ${item.item} milik ${n1}?`,
      hint: 'Hitung total dari semua kotak sama besar!',
      groups,
      perGroup,
      total,
      answer: total
    };
  }

  function generateSet(level) {
    if (level === 3) {
      return [
        makePartWholeFindTotal(3, 0),
        makePartWholeFindPart(3, 1),
        makeEqualGroups(3, 2),
        makeComparisonFindDiff(3, 3),
        makeEqualGroups(3, 4)
      ];
    }
    if (level === 2) {
      return [
        makePartWholeFindTotal(2, 0),
        makePartWholeFindPart(2, 1),
        makeComparisonFindMore(2, 2),
        makeComparisonFindDiff(2, 3),
        makeComparisonFindSmall(2, 4)
      ];
    }
    return [
      makePartWholeFindTotal(1, 0),
      makePartWholeFindPart(1, 1),
      makeComparisonFindMore(1, 2),
      makeComparisonFindDiff(1, 3),
      makeEqualGroups(1, 4)
    ];
  }

  function createBracketSVG(className) {
    return `
      <svg class="bm-bracket ${className || ''}" viewBox="0 0 200 18" preserveAspectRatio="none" aria-hidden="true">
        <path d="M2 16 Q2 7 12 7 L92 7 Q100 7 100 2 Q100 7 108 7 L188 7 Q198 7 198 16"
              fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
  }

  function createDiagramHTML(p) {
    const inputId = `bm-input-${p.index}`;

    if (p.type === 'part-whole') {
      const sum = p.partA + p.partB;
      const pctA = Math.min(72, Math.max(28, Math.round((p.partA / sum) * 100)));
      const pctB = 100 - pctA;

      const totalHTML = p.missing === 'total'
        ? `<label class="visually-hidden" for="${inputId}">Jawaban total soal ${p.index + 1}</label>
           <input id="${inputId}" class="bm-input" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="?" data-bm-index="${p.index}">`
        : `<span class="bm-total-val">${formatNum(p.total)}</span>`;

      const partBHTML = p.missing === 'partB'
        ? `<label class="visually-hidden" for="${inputId}">Jawaban bagian kosong soal ${p.index + 1}</label>
           <input id="${inputId}" class="bm-input" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="?" data-bm-index="${p.index}">`
        : `<span class="bm-seg-val">${formatNum(p.partB)}</span>`;

      return `
        <div class="bm-diagram bm-part-whole" role="group" aria-label="Diagram Bar Model bagian dan keseluruhan">
          <div class="bm-total-row">
            <span class="bm-tag">Total</span>
            <div class="bm-total-slot ${p.missing === 'total' ? 'is-missing' : ''}">${totalHTML}</div>
          </div>
          ${createBracketSVG('bm-bracket-top')}
          <div class="bm-bar-track">
            <div class="bm-seg bm-seg-a" style="width:${pctA}%">
              <span class="bm-seg-name">${p.partALabel}</span>
              <span class="bm-seg-val">${formatNum(p.partA)}</span>
            </div>
            <div class="bm-seg bm-seg-b ${p.missing === 'partB' ? 'is-missing' : ''}" style="width:${pctB}%">
              <span class="bm-seg-name">${p.partBLabel}</span>
              ${partBHTML}
            </div>
          </div>
        </div>
      `;
    }

    if (p.type === 'comparison') {
      const ratio = p.small / p.big;
      const smallPct = Math.min(72, Math.max(38, Math.round(ratio * 100)));
      const diffPct = 100 - smallPct;

      const smallContent = p.missing === 'small'
        ? `<label class="visually-hidden" for="${inputId}">Jawaban batang ${p.smallLabel} soal ${p.index + 1}</label>
           <input id="${inputId}" class="bm-input" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="?" data-bm-index="${p.index}">`
        : `<span class="bm-seg-val">${formatNum(p.small)}</span>`;

      const diffContent = p.missing === 'diff'
        ? `<label class="visually-hidden" for="${inputId}">Jawaban selisih soal ${p.index + 1}</label>
           <input id="${inputId}" class="bm-input" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="?" data-bm-index="${p.index}">`
        : `<span class="bm-diff-val">+${formatNum(p.diff)}</span>`;

      const bigBarContent = p.missing === 'big'
        ? `<div class="bm-seg bm-seg-big is-missing" style="width:100%">
             <label class="visually-hidden" for="${inputId}">Jawaban total ${p.bigLabel} soal ${p.index + 1}</label>
             <input id="${inputId}" class="bm-input" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="?" data-bm-index="${p.index}">
           </div>`
        : `<div class="bm-seg bm-seg-big" style="width:100%">
             <span class="bm-seg-val">${formatNum(p.big)}</span>
           </div>`;

      const showTopBracket = p.missing !== 'big';

      return `
        <div class="bm-diagram bm-comparison" role="group" aria-label="Diagram Bar Model perbandingan">
          <div class="bm-cmp-row">
            <span class="bm-row-label">${p.bigLabel}</span>
            <div class="bm-cmp-track">
              ${bigBarContent}
            </div>
          </div>

          <div class="bm-cmp-row">
            <span class="bm-row-label">${p.smallLabel}</span>
            <div class="bm-cmp-track bm-cmp-split">
              <div class="bm-seg bm-seg-a ${p.missing === 'small' ? 'is-missing' : ''}" style="width:${smallPct}%">
                ${smallContent}
              </div>
              <div class="bm-diff-box ${p.missing === 'diff' ? 'is-missing' : ''}" style="width:${diffPct}%">
                <span class="bm-diff-label">Selisih</span>
                ${diffContent}
              </div>
            </div>
          </div>

          ${showTopBracket ? '' : `<p class="bm-subnote">Batang ${p.bigLabel} = batang ${p.smallLabel} + selisih</p>`}
        </div>
      `;
    }

    // Equal groups (perkalian dasar)
    const boxHTML = Array.from({ length: p.groups }, (_, i) => `
      <div class="bm-eq-box">
        <span class="bm-eq-num">${p.perGroup}</span>
        <span class="bm-eq-idx" aria-hidden="true">#${i + 1}</span>
      </div>
    `).join('');

    return `
      <div class="bm-diagram bm-equal-groups" role="group" aria-label="Diagram Bar Model kelompok sama besar">
        <div class="bm-total-row">
          <span class="bm-tag">Total (${p.groups} × ${p.perGroup})</span>
          <div class="bm-total-slot is-missing">
            <label class="visually-hidden" for="${inputId}">Jawaban total soal ${p.index + 1}</label>
            <input id="${inputId}" class="bm-input" type="text" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="?" data-bm-index="${p.index}">
          </div>
        </div>
        ${createBracketSVG('bm-bracket-top')}
        <div class="bm-eq-grid" style="grid-template-columns: repeat(${p.groups}, minmax(0, 1fr));">
          ${boxHTML}
        </div>
      </div>
    `;
  }

  return {
    generateSet,
    createDiagramHTML
  };
})();
