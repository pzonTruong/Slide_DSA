/* =====================================================================
   SHIPPING_DSA | MINIMALIST PRESENTATION ENGINE
   Controls: Navigation, Timer & Graph Visualizer
   ===================================================================== */

// Presentation State
const state = {
  currentSlide: 1,
  totalSlides: 14,
  timerSeconds: 0,
  timerInterval: null,
  timerRunning: false
};

// DOM Elements
const slides = document.querySelectorAll('.slide');
const currentSlideNumEl = document.getElementById('currentSlideNum');
const totalSlideNumEl = document.getElementById('totalSlideNum');
const progressFill = document.getElementById('progressFill');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const timerDisplay = document.getElementById('timerDisplay');
const toggleTimerBtn = document.getElementById('toggleTimerBtn');
const resetTimerBtn = document.getElementById('resetTimerBtn');
const timerWidget = document.getElementById('timerWidget');

// Initialize Presentation
function initPresentation() {
  if (state._initialized) return;
  state._initialized = true;

  try {
    state.totalSlides = slides.length;
    if (totalSlideNumEl) {
      totalSlideNumEl.textContent = String(state.totalSlides).padStart(2, '0');
    }
    updateSlideView();
  } catch (e) {
    console.error('updateSlideView error:', e);
  }

  try { startTimer(); } catch (e) { console.error('startTimer error:', e); }
  try { setupEventListeners(); } catch (e) { console.error('setupEventListeners error:', e); }
  try { initThemeToggle(); } catch (e) { console.error('initThemeToggle error:', e); }
  try { initSimulator(); } catch (e) { console.error('initSimulator error:', e); }
  try { initCodeTabs(); } catch (e) { console.error('initCodeTabs error:', e); }
  try { initPrimHeapCodeTabs(); } catch (e) { console.error('initPrimHeapCodeTabs error:', e); }
  try { initMatrixFilters(); } catch (e) { console.error('initMatrixFilters error:', e); }
  try { initStaticBenchmarkTabs(); } catch (e) { console.error('initStaticBenchmarkTabs error:', e); }
  try { initLeetCodeTabs(); } catch (e) { console.error('initLeetCodeTabs error:', e); }
  try { initLeetCodeComparisonFilters(); } catch (e) { console.error('initLeetCodeComparisonFilters error:', e); }
}

// Update Slide Display
function updateSlideView() {
  slides.forEach((slide, idx) => {
    slide.classList.remove('active', 'prev', 'next');
    const slideNum = idx + 1;
    if (slideNum === state.currentSlide) {
      slide.classList.add('active');
    } else if (slideNum < state.currentSlide) {
      slide.classList.add('prev');
    } else {
      slide.classList.add('next');
    }
  });

  // Update counters & progress bar
  if (currentSlideNumEl) {
    currentSlideNumEl.textContent = String(state.currentSlide).padStart(2, '0');
  }
  if (progressFill) {
    const progressPercent = (state.currentSlide / state.totalSlides) * 100;
    progressFill.style.width = `${progressPercent}%`;
  }

  // Exit Theater Mode & pause autoplay cleanly if navigating away from Slide 9
  if (state.currentSlide !== 9) {
    if (typeof setVisualizerTheaterMode === 'function') {
      try { setVisualizerTheaterMode(false); } catch (e) {}
    }
    if (typeof pauseAutoPlayVisualizer === 'function') {
      try { pauseAutoPlayVisualizer(); } catch (e) {}
    }
  }
  if (state.currentSlide !== 11 && typeof window.stopLeetCodeAutoPlay === 'function') {
    window.stopLeetCodeAutoPlay();
  }

  // Refresh interactive slide canvases upon entering
  if (state.currentSlide === 9 && typeof renderCurrentStep === 'function') {
    try { renderCurrentStep(); } catch (e) {}
  }
}

function nextSlide() {
  if (state.currentSlide < state.totalSlides) {
    state.currentSlide++;
    updateSlideView();
  }
}
window.nextSlide = nextSlide;

function prevSlide() {
  if (state.currentSlide > 1) {
    state.currentSlide--;
    updateSlideView();
  }
}
window.prevSlide = prevSlide;

function goToSlide(num) {
  if (num >= 1 && num <= state.totalSlides) {
    state.currentSlide = num;
    updateSlideView();
  }
}
window.goToSlide = goToSlide;

// Timer Functions
function startTimer() {
  if (!state.timerInterval) {
    state.timerRunning = true;
    if (toggleTimerBtn) toggleTimerBtn.textContent = '⏸';
    state.timerInterval = setInterval(() => {
      state.timerSeconds++;
      renderTimer();
    }, 1000);
  }
}

function pauseTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
    state.timerRunning = false;
    if (toggleTimerBtn) toggleTimerBtn.textContent = '▶';
  }
}

function resetTimer() {
  pauseTimer();
  state.timerSeconds = 0;
  renderTimer();
  if (timerWidget) timerWidget.classList.remove('warning', 'danger');
}

function toggleTimer() {
  if (state.timerRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}
window.startTimer = startTimer;
window.pauseTimer = pauseTimer;
window.resetTimer = resetTimer;
window.toggleTimer = toggleTimer;

function renderTimer() {
  if (!timerDisplay) return;
  const mins = Math.floor(state.timerSeconds / 60);
  const secs = state.timerSeconds % 60;
  timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  // Time warnings (10 mins warning, 13 mins danger)
  if (timerWidget) {
    if (mins >= 13) {
      timerWidget.classList.add('danger');
      timerWidget.classList.remove('warning');
    } else if (mins >= 10) {
      timerWidget.classList.add('warning');
      timerWidget.classList.remove('danger');
    } else {
      timerWidget.classList.remove('warning', 'danger');
    }
  }
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(err => {
      console.log('Fullscreen error:', err);
    });
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }
}
window.toggleFullscreen = toggleFullscreen;

// Event Listeners (Keyboard & Controls)
function setupEventListeners() {
  const bindOnce = (el, fn) => {
    if (el && !el.dataset.bound) {
      el.dataset.bound = '1';
      el.addEventListener('click', fn);
    }
  };

  bindOnce(prevBtn, prevSlide);
  bindOnce(nextBtn, nextSlide);
  bindOnce(fullscreenBtn, toggleFullscreen);
  bindOnce(toggleTimerBtn, toggleTimer);
  bindOnce(resetTimerBtn, resetTimer);

  document.querySelectorAll('[data-code-toggle]').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    bindOnce(button, () => {
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
      button.textContent = panel.hidden
        ? (button.dataset.showLabel || 'Hiện mã')
        : (button.dataset.hideLabel || 'Ẩn mã');
      if (!panel.hidden) {
        if (state.currentSlide === 9) window.renderCurrentStep?.();
        if (state.currentSlide === 11) window.renderLeetCodeStep?.();
      }
    });
  });

  const progressTrack = document.getElementById('progressTrack');
  if (progressTrack && !progressTrack.dataset.bound) {
    progressTrack.dataset.bound = '1';
    progressTrack.addEventListener('click', (e) => {
      const rect = progressTrack.getBoundingClientRect();
      const clickPos = (e.clientX - rect.left) / rect.width;
      const targetSlide = Math.min(state.totalSlides, Math.max(1, Math.ceil(clickPos * state.totalSlides)));
      goToSlide(targetSlide);
    });
  }

  // Keyboard Navigation
  if (!window._presKeyBound) {
    window._presKeyBound = true;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (typeof setVisualizerTheaterMode === 'function') {
          setVisualizerTheaterMode(false);
        }
        return;
      }

      if (e.target.matches?.('input[type="range"], .step-narrative')) return;
      if (e.key === ' ' && e.target.closest?.('#slide-9 button, #slide-11 button, .algo-state-details summary')) return;

      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault();
          nextSlide();
          break;
        case ' ':
          e.preventDefault();
          if (state.currentSlide === 9 && typeof toggleAutoPlayVisualizer === 'function') {
            toggleAutoPlayVisualizer();
          } else {
            nextSlide();
          }
          break;
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          prevSlide();
          break;
        case 'Home':
          e.preventDefault();
          goToSlide(1);
          break;
        case 'End':
          e.preventDefault();
          goToSlide(state.totalSlides);
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 't':
        case 'T':
          e.preventDefault();
          if (typeof toggleThemeMode === 'function') toggleThemeMode();
          break;
      }
    });
  }
}

/* =====================================================================
   THEME TOGGLE (LIGHT / DARK MODE)
   ===================================================================== */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('slide_dsa_theme', theme);
  } catch (e) {}

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.textContent = theme === 'light' ? '[ TỐI ]' : '[ SÁNG ]';
    themeToggleBtn.title = theme === 'light' ? 'Chuyển sang Giao diện Tối (Phím T)' : 'Chuyển sang Giao diện Sáng (Phím T)';
  }

  // Refresh visualizer canvas colors if active
  try {
    if (typeof renderCurrentStep === 'function') {
      renderCurrentStep();
    }
  } catch (e) {}

  // Refresh LeetCode 1584 Visualizer SVG if initialized
  try {
    if (typeof window.renderLeetCodeStep === 'function') {
      window.renderLeetCodeStep();
    }
  } catch (e) {}
}

function toggleThemeMode() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(current === 'light' ? 'dark' : 'light');
}
window.toggleThemeMode = toggleThemeMode;

function initThemeToggle() {
  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem('slide_dsa_theme') || 'light';
  } catch (e) {}

  applyTheme(savedTheme);

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  if (themeToggleBtn && !themeToggleBtn.dataset.bound) {
    themeToggleBtn.dataset.bound = '1';
    themeToggleBtn.addEventListener('click', toggleThemeMode);
  }
}

/* =====================================================================
   INTERACTIVE ALGORITHM VISUALIZER & CODE RUNNER (CODEPEET STYLE)
   ===================================================================== */

function initSimulator() {
  if (typeof initAlgorithmVisualizer === 'function') {
    initAlgorithmVisualizer();
  }
}



/* =====================================================================
   CODE TABS ON SLIDE 06 (KRUSKAL LOOP VS DSU CLASS)
   ===================================================================== */
function initCodeTabs() {
  const tabKruskal = document.getElementById('tabKruskalLoop');
  const tabDsu = document.getElementById('tabDsuCode');
  const snippet = document.getElementById('kruskalCodeSnippet');
  if (!tabKruskal || !tabDsu || !snippet) return;

  const codeKruskal = `<span class="code-comment"># Sắp xếp toàn bộ cạnh theo trọng số: O(E log E)</span>
edges.sort(key=<span class="code-keyword">lambda</span> e: e[<span class="code-string">'weight'</span>])
dsu = DSU(num_nodes)
mst_edges = []

<span class="code-keyword">for</span> edge <span class="code-keyword">in</span> edges:
    <span class="code-keyword">if</span> dsu.union(edge[<span class="code-string">'u'</span>], edge[<span class="code-string">'v'</span>]):
        mst_edges.append(edge)
        total_weight += edge[<span class="code-string">'weight'</span>]
        <span class="code-keyword">if</span> len(mst_edges) == num_nodes - 1:
            <span class="code-keyword">break</span> <span class="code-comment"># Dừng sớm khi đủ V - 1 cạnh</span>`;

  const codeDsu = `<span class="code-keyword">class</span> <span class="code-func">DSU</span>:
    <span class="code-keyword">def</span> <span class="code-func">__init__</span>(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n

    <span class="code-keyword">def</span> <span class="code-func">find</span>(self, i): <span class="code-comment"># Path Compression: O(alpha(V))</span>
        <span class="code-keyword">if</span> self.parent[i] == i:
            <span class="code-keyword">return</span> i
        self.parent[i] = self.find(self.parent[i])
        <span class="code-keyword">return</span> self.parent[i]

    <span class="code-keyword">def</span> <span class="code-func">union</span>(self, i, j): <span class="code-comment"># Union by Rank: O(alpha(V))</span>
        root_i, root_j = self.find(i), self.find(j)
        <span class="code-keyword">if</span> root_i == root_j:
            <span class="code-keyword">return</span> False <span class="code-comment"># Phát hiện chu trình khép kín!</span>
        <span class="code-keyword">if</span> self.rank[root_i] < self.rank[root_j]:
            self.parent[root_i] = root_j
        <span class="code-keyword">elif</span> self.rank[root_i] > self.rank[root_j]:
            self.parent[root_j] = root_i
        <span class="code-keyword">else</span>:
            self.parent[root_j] = root_i
            self.rank[root_i] += 1
        <span class="code-keyword">return</span> True`;

  tabKruskal.addEventListener('click', () => {
    tabKruskal.classList.add('active');
    tabDsu.classList.remove('active');
    snippet.innerHTML = codeKruskal;
  });

  tabDsu.addEventListener('click', () => {
    tabDsu.classList.add('active');
    tabKruskal.classList.remove('active');
    snippet.innerHTML = codeDsu;
  });
}

/* =====================================================================
   CODE TABS ON SLIDE 06 (LAZY MINHEAP VS EAGER INDEXEDMINHEAP)
   ===================================================================== */
function initPrimHeapCodeTabs() {
  const tabLazyLoop = document.getElementById('tabLazyPrimLoop');
  const tabMinHeap = document.getElementById('tabMinHeapClass');
  const lazySnippet = document.getElementById('lazyPrimCodeSnippet');

  if (tabLazyLoop && tabMinHeap && lazySnippet) {
    const codeLazyLoop = `<span class="code-keyword">for</span> weight, to_node <span class="code-keyword">in</span> adj[u]:
    <span class="code-keyword">if</span> to_node <span class="code-keyword">not in</span> visited:
        pq.push((weight, to_node, u)) <span class="code-comment"># Lưu O(E) cạnh</span>`;

    const codeMinHeap = `<span class="code-keyword">class</span> <span class="code-func">MinHeap</span>:  <span class="code-comment"># algorithms/min_heap.py</span>
    <span class="code-keyword">def</span> <span class="code-func">__init__</span>(self): self.heap = []  <span class="code-comment"># Chỉ lưu mảng heap</span>
    <span class="code-keyword">def</span> <span class="code-func">push</span>(self, val):
        self.heap.append(val); self._sift_up(len(self.heap) - 1)
    <span class="code-keyword">def</span> <span class="code-func">_sift_up</span>(self, i):  <span class="code-comment"># O(log E)</span>
        p = (i - 1) // 2
        <span class="code-keyword">while</span> i &gt; 0 <span class="code-keyword">and</span> self.heap[i] &lt; self.heap[p]:
            self.heap[i], self.heap[p] = self.heap[p], self.heap[i]
            i, p = p, (p - 1) // 2`;

    tabLazyLoop.addEventListener('click', () => {
      tabLazyLoop.classList.add('active');
      tabMinHeap.classList.remove('active');
      lazySnippet.innerHTML = codeLazyLoop;
    });

    tabMinHeap.addEventListener('click', () => {
      tabMinHeap.classList.add('active');
      tabLazyLoop.classList.remove('active');
      lazySnippet.innerHTML = codeMinHeap;
    });
  }

  const tabEagerLoop = document.getElementById('tabEagerPrimLoop');
  const tabIndexedHeap = document.getElementById('tabIndexedHeapClass');
  const eagerSnippet = document.getElementById('eagerPrimCodeSnippet');

  if (tabEagerLoop && tabIndexedHeap && eagerSnippet) {
    const codeEagerLoop = `<span class="code-keyword">if</span> weight &lt; dist_to[v]:
    dist_to[v] = weight
    <span class="code-keyword">if</span> pq.contains(v): pq.decrease_key(v, weight)
    <span class="code-keyword">else</span>: pq.insert(v, weight)  <span class="code-comment"># PQ tối đa O(V) đỉnh</span>`;

    const codeIndexedHeap = `<span class="code-keyword">class</span> <span class="code-func">IndexedMinHeap</span>:  <span class="code-comment"># algorithms/indexed_min_heap.py</span>
    <span class="code-keyword">def</span> <span class="code-func">__init__</span>(self): self.heap, self.pos = [], {}  <span class="code-comment"># {node: idx}</span>
    <span class="code-keyword">def</span> <span class="code-func">_swap</span>(self, i, j):  <span class="code-comment"># Đồng bộ 2 chiều pos</span>
        self.heap[i], self.heap[j] = self.heap[j], self.heap[i]
        self.pos[self.heap[i][1]], self.pos[self.heap[j][1]] = i, j
    <span class="code-keyword">def</span> <span class="code-func">decrease_key</span>(self, node, new_w):  <span class="code-comment"># O(log V)</span>
        idx = self.pos[node]
        <span class="code-keyword">if</span> new_w &lt; self.heap[idx][0]:
            self.heap[idx] = (new_w, node); self._sift_up(idx)`;

    tabEagerLoop.addEventListener('click', () => {
      tabEagerLoop.classList.add('active');
      tabIndexedHeap.classList.remove('active');
      eagerSnippet.innerHTML = codeEagerLoop;
    });

    tabIndexedHeap.addEventListener('click', () => {
      tabIndexedHeap.classList.add('active');
      tabEagerLoop.classList.remove('active');
      eagerSnippet.innerHTML = codeIndexedHeap;
    });
  }
}

/* =====================================================================
   INTERACTIVE MATRIX FILTERS ON SLIDE 08
   ===================================================================== */
function initMatrixFilters() {
  const filterBtns = document.querySelectorAll('.matrix-filter-bar .filter-pill');
  const tipEl = document.getElementById('matrixFilterTip');
  const table = document.getElementById('comparisonTable');
  if (!filterBtns.length || !table) return;

  const rowSparse = document.getElementById('rowSparse');
  const rowDense = document.getElementById('rowDense');
  const rowParallel = document.getElementById('rowParallel');
  const colKruskal = table.querySelectorAll('.col-kruskal');
  const colPrim = table.querySelectorAll('.col-prim');
  const colBoruvka = table.querySelectorAll('.col-boruvka');

  function clearHighlights() {
    [rowSparse, rowDense, rowParallel].forEach(r => {
      if (r) r.style.backgroundColor = '';
    });
    table.querySelectorAll('td, th').forEach(cell => {
      cell.style.backgroundColor = '';
      cell.style.color = '';
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      clearHighlights();

      const filter = btn.dataset.filter;
      if (filter === 'all') {
        if (tipEl) tipEl.textContent = 'Bấm bộ lọc để highlight khuyến nghị tối ưu nhất.';
      } else if (filter === 'sparse') {
        if (rowSparse) rowSparse.style.backgroundColor = 'rgba(52, 211, 153, 0.08)';
        colKruskal.forEach(cell => cell.style.backgroundColor = 'rgba(52, 211, 153, 0.06)');
        if (tipEl) tipEl.textContent = 'Khuyên dùng Kruskal: Sắp xếp ít cạnh O(E log E) ≈ O(V log V) và DSU gộp cực nhanh O(α(V)).';
      } else if (filter === 'dense') {
        if (rowDense) rowDense.style.backgroundColor = 'rgba(59, 130, 246, 0.08)';
        colPrim.forEach(cell => cell.style.backgroundColor = 'rgba(59, 130, 246, 0.06)');
        if (tipEl) tipEl.textContent = 'Khuyên dùng Eager Prim: Hàng đợi ưu tiên O(V) (tổng O(V + E) kèm danh sách kề), không cần sort O(V²) cạnh như Kruskal.';
      } else if (filter === 'parallel') {
        if (rowParallel) rowParallel.style.backgroundColor = 'rgba(168, 85, 247, 0.08)';
        colBoruvka.forEach(cell => cell.style.backgroundColor = 'rgba(168, 85, 247, 0.06)');
        if (tipEl) tipEl.textContent = 'Khuyên dùng Borůvka: Các cụm độc lập tìm cạnh nhẹ nhất song song, giảm ≥50% cụm mỗi vòng (≤ ⌊log₂ V⌋ vòng, V ≥ 2).';
      }
    });
  });
}

/* =====================================================================
   SLIDE 10: STATIC OFFLINE BENCHMARK IMAGE SWITCHER (CPYTHON 3.14.4)
   ===================================================================== */
function initStaticBenchmarkTabs() {
  const sparseBtn = document.getElementById('benchStaticSparse');
  const denseBtn = document.getElementById('benchStaticDense');
  const imgEl = document.getElementById('benchStaticImg');
  const insightSparse = document.getElementById('benchInsightSparse');
  const insightDense = document.getElementById('benchInsightDense');
  if (!sparseBtn || !denseBtn || !imgEl) return;

  const MODES = {
    sparse: {
      src: 'outputs/bench_sparse.svg',
      alt: 'Biểu đồ thời gian thực thi MST trên Đồ thị Thưa E = 2.5·V (CPython 3.14.4, Median & IQR, n = 15)'
    },
    dense: {
      src: 'outputs/bench_dense.svg',
      alt: 'Biểu đồ thời gian thực thi MST trên Đồ thị Dày mật độ 50% E ≈ 0.25·V² (CPython 3.14.4, Median & IQR, n = 15)'
    }
  };

  const selectMode = (mode) => {
    const cfg = MODES[mode] || MODES.sparse;
    const isSparse = mode === 'sparse';

    imgEl.src = cfg.src;
    imgEl.alt = cfg.alt;

    sparseBtn.classList.toggle('active', isSparse);
    sparseBtn.setAttribute('aria-pressed', String(isSparse));
    denseBtn.classList.toggle('active', !isSparse);
    denseBtn.setAttribute('aria-pressed', String(!isSparse));

    if (insightSparse) insightSparse.classList.toggle('active-insight', isSparse);
    if (insightDense) insightDense.classList.toggle('active-insight', !isSparse);
  };

  if (!sparseBtn.dataset.bound) {
    sparseBtn.dataset.bound = '1';
    sparseBtn.addEventListener('click', () => selectMode('sparse'));
  }
  if (!denseBtn.dataset.bound) {
    denseBtn.dataset.bound = '1';
    denseBtn.addEventListener('click', () => selectMode('dense'));
  }
}

/* =====================================================================
   LEETCODE 1584 INTERACTIVE VISUALIZER & LINE-BY-LINE CODE RUNNER (SLIDE 11)
   ===================================================================== */
function initLeetCodeTabs() {
  const tabsWrap = document.getElementById('lcCodeTabs');
  const snippet = document.getElementById('lcCodeSnippet');
  const activeBadge = document.getElementById('lcActiveBadge');
  const lineBadge = document.getElementById('lcLineBadge');
  const copyBtn = document.getElementById('lcCopyBtn');
  const svg = document.getElementById('lcVizSvg');
  const varStateEl = document.getElementById('lcVarState');
  const varCostEl = document.getElementById('lcVarCost');
  const narrativeEl = document.getElementById('lcNarrativeText');
  const watchStateEl = document.getElementById('lcWatchState');
  const watchExtraEl = document.getElementById('lcWatchExtra');
  const prevBtn = document.getElementById('lcPrevBtn');
  const playBtn = document.getElementById('lcPlayBtn');
  const nextBtn = document.getElementById('lcNextBtn');
  const resetBtn = document.getElementById('lcResetBtn');
  const stepBadge = document.getElementById('lcStepBadge');

  if (!tabsWrap || !snippet) return;

  // 5 sample points: [[0,0], [2,2], [3,10], [5,2], [7,0]] -> MST = 20
  const LC_POINTS = [
    { id: 0, x: 0, y: 0, sx: 48, sy: 162 },
    { id: 1, x: 2, y: 2, sx: 122, sy: 132 },
    { id: 2, x: 3, y: 10, sx: 159, sy: 26 },
    { id: 3, x: 5, y: 2, sx: 233, sy: 132 },
    { id: 4, x: 7, y: 0, sx: 307, sy: 162 }
  ];

  const ALL_CANDIDATE_EDGES = [
    [0, 1, 4], [0, 2, 13], [0, 3, 7], [0, 4, 7],
    [1, 2, 9], [1, 3, 3], [1, 4, 7],
    [2, 3, 10], [2, 4, 14], [3, 4, 4]
  ];

  const LC_ALGOS = {
    prim_no_heap: {
      badge: '★ O(N²) · O(N)',
      isBest: true,
      lines: [
        `<span class="code-keyword">class</span> <span class="code-func">Solution</span>:`,
        `    <span class="code-keyword">def</span> <span class="code-func">minCostConnectPoints</span>(self, points: List[List[int]]) -&gt; int:`,
        `        n = len(points)`,
        `        in_mst = [False] * n`,
        `        min_dist = [float(<span class="code-string">'inf'</span>)] * n`,
        `        min_dist[0], total_cost = 0, 0`,
        `        <span class="code-keyword">for</span> _ <span class="code-keyword">in</span> range(n):`,
        `            u, curr_min = -1, float(<span class="code-string">'inf'</span>)`,
        `            <span class="code-keyword">for</span> i <span class="code-keyword">in</span> range(n):`,
        `                <span class="code-keyword">if</span> <span class="code-keyword">not</span> in_mst[i] <span class="code-keyword">and</span> min_dist[i] &lt; curr_min:`,
        `                    curr_min, u = min_dist[i], i`,
        `            in_mst[u] = True`,
        `            total_cost += curr_min`,
        `            x1, y1 = points[u]`,
        `            <span class="code-keyword">for</span> v <span class="code-keyword">in</span> range(n):`,
        `                <span class="code-keyword">if</span> <span class="code-keyword">not</span> in_mst[v]:`,
        `                    dist = abs(x1 - points[v][0]) + abs(y1 - points[v][1])`,
        `                    <span class="code-keyword">if</span> dist &lt; min_dist[v]:`,
        `                        min_dist[v] = dist`,
        `        <span class="code-keyword">return</span> total_cost`
      ],
      steps: [
        { line: 6, op: 'Khởi tạo mảng 1D', cost: 0, mst: [], activeEdge: null, rejectedEdge: null, visited: [], activeNode: 0, w1: 'min_dist = [0, ∞, ∞, ∞, ∞]', w2: 'in_mst = [F, F, F, F, F]', text: 'Khởi tạo min_dist[0] = 0 và các đỉnh khác = ∞ (bộ nhớ chỉ tốn O(N)).' },
        { line: 12, op: 'Chọn u=0 (min=0)', cost: 0, mst: [], activeEdge: null, rejectedEdge: null, visited: [0], activeNode: 0, w1: 'min_dist = [0, ∞, ∞, ∞, ∞]', w2: 'in_mst = [T, F, F, F, F]', text: 'Vòng 1: Quét min_dist chọn đỉnh gốc P0(0,0) đưa vào cây MST.' },
        { line: 19, op: 'Cập nhật từ P0', cost: 0, mst: [], activeEdge: [0, 1, 4], rejectedEdge: null, visited: [0], activeNode: 0, w1: 'min_dist = [0, 4, 13, 7, 7]', w2: 'in_mst = [T, F, F, F, F]', text: 'Tính trực tiếp khoảng cách Manhattan từ P0 tới P1(4), P2(13), P3(7), P4(7).' },
        { line: 13, op: 'Nạp P1 (cạnh 0-1, +4)', cost: 4, mst: [[0, 1, 4]], activeEdge: [0, 1, 4], rejectedEdge: null, visited: [0, 1], activeNode: 1, w1: 'min_dist = [0, 4, 13, 7, 7]', w2: 'in_mst = [T, T, F, F, F]', text: 'Vòng 2: Chọn P1 có min_dist=4 nhỏ nhất ⇒ nối cạnh (0,1), total_cost = 4.' },
        { line: 19, op: 'Cập nhật từ P1', cost: 4, mst: [[0, 1, 4]], activeEdge: [1, 3, 3], rejectedEdge: null, visited: [0, 1], activeNode: 1, w1: 'min_dist = [0, 4, 9, 3, 7]', w2: 'in_mst = [T, T, F, F, F]', text: 'Từ P1 cập nhật: P2 giảm 13→9, P3 giảm 7→3 (nhờ cạnh (1,3)=3 cực ngắn!).' },
        { line: 13, op: 'Nạp P3 (cạnh 1-3, +3)', cost: 7, mst: [[0, 1, 4], [1, 3, 3]], activeEdge: [1, 3, 3], rejectedEdge: null, visited: [0, 1, 3], activeNode: 3, w1: 'min_dist = [0, 4, 9, 3, 7]', w2: 'in_mst = [T, T, F, T, F]', text: 'Vòng 3: Chọn P3 có min_dist=3 nhỏ nhất ⇒ nối cạnh (1,3), total_cost = 7.' },
        { line: 19, op: 'Cập nhật từ P3', cost: 7, mst: [[0, 1, 4], [1, 3, 3]], activeEdge: [3, 4, 4], rejectedEdge: null, visited: [0, 1, 3], activeNode: 3, w1: 'min_dist = [0, 4, 9, 3, 4]', w2: 'in_mst = [T, T, F, T, F]', text: 'Từ P3 cập nhật: P4 giảm 7→4 qua cạnh (3,4)=4; P2 giữ nguyên 9 (vì 10 > 9).' },
        { line: 13, op: 'Nạp P4 (cạnh 3-4, +4)', cost: 11, mst: [[0, 1, 4], [1, 3, 3], [3, 4, 4]], activeEdge: [3, 4, 4], rejectedEdge: null, visited: [0, 1, 3, 4], activeNode: 4, w1: 'min_dist = [0, 4, 9, 3, 4]', w2: 'in_mst = [T, T, F, T, T]', text: 'Vòng 4: Chọn P4 có min_dist=4 nhỏ nhất ⇒ nối cạnh (3,4), total_cost = 11.' },
        { line: 13, op: 'Nạp P2 (cạnh 1-2, +9)', cost: 20, mst: [[0, 1, 4], [1, 3, 3], [3, 4, 4], [1, 2, 9]], activeEdge: [1, 2, 9], rejectedEdge: null, visited: [0, 1, 3, 4, 2], activeNode: 2, w1: 'min_dist = [0, 4, 9, 3, 4]', w2: 'in_mst = [T, T, T, T, T]', text: 'Vòng 5: Chọn đỉnh cuối P2 với min_dist=9 ⇒ nối (1,2), total_cost = 20.' },
        { line: 20, op: 'Hoàn tất: Trả về 20', cost: 20, mst: [[0, 1, 4], [1, 3, 3], [3, 4, 4], [1, 2, 9]], activeEdge: null, rejectedEdge: null, visited: [0, 1, 2, 3, 4], activeNode: null, w1: 'total_cost = 20', w2: 'O(N²) Time · O(N) Mem', text: 'Hoàn thành! Không dùng Heap, không tạo mảng cạnh ⇒ tối ưu nhất (20).' }
      ]
    },
    prim_heap: {
      badge: 'O(N² log N) · O(N²)',
      isBest: false,
      lines: [
        `<span class="code-keyword">import</span> heapq`,
        `<span class="code-keyword">class</span> <span class="code-func">Solution</span>:`,
        `    <span class="code-keyword">def</span> <span class="code-func">minCostConnectPoints</span>(self, points: List[List[int]]) -&gt; int:`,
        `        n = len(points)`,
        `        visited = [False] * n`,
        `        min_heap = [(0, 0)]`,
        `        total_cost = nodes_connected = 0`,
        `        <span class="code-keyword">while</span> min_heap <span class="code-keyword">and</span> nodes_connected &lt; n:`,
        `            cost, u = heapq.heappop(min_heap)`,
        `            <span class="code-keyword">if</span> visited[u]:`,
        `                <span class="code-keyword">continue</span>`,
        `            visited[u] = True`,
        `            total_cost += cost`,
        `            nodes_connected += 1`,
        `            <span class="code-keyword">for</span> v <span class="code-keyword">in</span> range(n):`,
        `                <span class="code-keyword">if</span> <span class="code-keyword">not</span> visited[v]:`,
        `                    dist = abs(points[u][0]-points[v][0]) + abs(points[u][1]-points[v][1])`,
        `                    heapq.heappush(min_heap, (dist, v))`,
        `        <span class="code-keyword">return</span> total_cost`
      ],
      steps: [
        { line: 6, op: 'Khởi tạo Min-Heap', cost: 0, mst: [], activeEdge: null, rejectedEdge: null, visited: [], activeNode: 0, w1: 'min_heap = [(0, 0)]', w2: 'nodes_connected = 0/5', text: 'Khởi tạo min_heap với đỉnh xuất phát (0, P0) và visited = [F]*5.' },
        { line: 12, op: 'Pop (0, P0) → Thăm', cost: 0, mst: [], activeEdge: null, rejectedEdge: null, visited: [0], activeNode: 0, w1: 'min_heap = []', w2: 'nodes_connected = 1/5', text: 'heappop lấy (0, P0), đánh dấu visited[0] = True.' },
        { line: 18, op: 'Push 4 cạnh từ P0', cost: 0, mst: [], activeEdge: [0, 1, 4], rejectedEdge: null, visited: [0], activeNode: 0, w1: 'heap = [(4,1),(7,3),(7,4),(13,2)]', w2: 'nodes_connected = 1/5', text: 'Tính Manhattan on-the-fly và push 4 cặp (dist, v) vào Min-Heap.' },
        { line: 13, op: 'Pop (4, P1) → Nạp', cost: 4, mst: [[0, 1, 4]], activeEdge: [0, 1, 4], rejectedEdge: null, visited: [0, 1], activeNode: 1, w1: 'heap = [(3,3),(7,3),(7,4),(9,2)...]', w2: 'nodes_connected = 2/5', text: 'heappop lấy (4, P1), nối (0,1), rồi push thêm (3,3), (7,4), (9,2) vào Heap.' },
        { line: 13, op: 'Pop (3, P3) → Nạp', cost: 7, mst: [[0, 1, 4], [1, 3, 3]], activeEdge: [1, 3, 3], rejectedEdge: null, visited: [0, 1, 3], activeNode: 3, w1: 'heap = [(4,4),(7,3),(7,4),(9,2)...]', w2: 'nodes_connected = 3/5', text: 'heappop lấy (3, P3), nối (1,3), rồi push (4,4) và (10,2) vào Heap.' },
        { line: 13, op: 'Pop (4, P4) → Nạp', cost: 11, mst: [[0, 1, 4], [1, 3, 3], [3, 4, 4]], activeEdge: [3, 4, 4], rejectedEdge: null, visited: [0, 1, 3, 4], activeNode: 4, w1: 'heap = [(7,3),(7,4),(9,2),(10,2),(14,2)]', w2: 'nodes_connected = 4/5', text: 'heappop lấy (4, P4), nối (3,4), rồi push (14,2). Heap tích tụ bản sao cũ!' },
        { line: 11, op: 'Bỏ qua (7,P3), (7,P4)', cost: 11, mst: [[0, 1, 4], [1, 3, 3], [3, 4, 4]], activeEdge: null, rejectedEdge: [0, 3, 7], visited: [0, 1, 3, 4], activeNode: null, w1: 'visited[3]=T, visited[4]=T → skip', w2: 'nodes_connected = 4/5', text: 'Pop phải (7, P3) và (7, P4) đã thăm từ trước ⇒ continue bỏ qua.' },
        { line: 13, op: 'Pop (9, P2) → Đủ 5', cost: 20, mst: [[0, 1, 4], [1, 3, 3], [3, 4, 4], [1, 2, 9]], activeEdge: [1, 2, 9], rejectedEdge: null, visited: [0, 1, 3, 4, 2], activeNode: 2, w1: 'total_cost = 20', w2: 'nodes_connected = 5/5', text: 'Pop (9, P2), nối (1,2), total_cost = 20, đủ 5 đỉnh ⇒ dừng vòng lặp!' },
        { line: 19, op: 'Hoàn tất: Trả về 20', cost: 20, mst: [[0, 1, 4], [1, 3, 3], [3, 4, 4], [1, 2, 9]], activeEdge: null, rejectedEdge: null, visited: [0, 1, 2, 3, 4], activeNode: null, w1: 'total_cost = 20', w2: 'O(N² log N) · Heap có phần tử dư', text: 'Trả về 20. Nhanh hơn Kruskal nhưng vẫn tốn chi phí log N cho Heap.' }
      ]
    },
    kruskal: {
      badge: 'O(N² log N) · O(N²)',
      isBest: false,
      lines: [
        `<span class="code-keyword">class</span> <span class="code-func">DSU</span>:`,
        `    <span class="code-keyword">def</span> <span class="code-func">__init__</span>(self, n): self.parent = list(range(n))`,
        `    <span class="code-keyword">def</span> <span class="code-func">find</span>(self, u): ... <span class="code-comment"># Path Compression</span>`,
        `    <span class="code-keyword">def</span> <span class="code-func">union</span>(self, u, v): ... <span class="code-comment"># False nếu cùng gốc</span>`,
        `<span class="code-keyword">class</span> <span class="code-func">Solution</span>:`,
        `    <span class="code-keyword">def</span> <span class="code-func">minCostConnectPoints</span>(self, points: List[List[int]]) -&gt; int:`,
        `        n = len(points)`,
        `        edges = []`,
        `        <span class="code-keyword">for</span> i <span class="code-keyword">in</span> range(n):`,
        `            <span class="code-keyword">for</span> j <span class="code-keyword">in</span> range(i + 1, n):`,
        `                edges.append((abs(points[i][0]-points[j][0])+abs(points[i][1]-points[j][1]), i, j))`,
        `        edges.sort()`,
        `        dsu = DSU(n)`,
        `        total_cost = edges_used = 0`,
        `        <span class="code-keyword">for</span> cost, u, v <span class="code-keyword">in</span> edges:`,
        `            <span class="code-keyword">if</span> dsu.union(u, v):`,
        `                total_cost += cost`,
        `                edges_used += 1`,
        `                <span class="code-keyword">if</span> edges_used == n - 1: <span class="code-keyword">break</span>`,
        `        <span class="code-keyword">return</span> total_cost`
      ],
      steps: [
        { line: 11, op: 'Sinh N(N-1)/2 = 10 cạnh', cost: 0, mst: [], activeEdge: null, rejectedEdge: null, visited: [], activeNode: null, w1: 'len(edges) = 10 cạnh', w2: 'parent = [0, 1, 2, 3, 4]', text: 'Sinh toàn bộ 10 cặp cạnh Manhattan giữa 5 điểm trước khi chọn.' },
        { line: 12, op: 'edges.sort() tăng dần', cost: 0, mst: [], activeEdge: null, rejectedEdge: null, visited: [], activeNode: null, w1: 'sorted: (3,1-3), (4,0-1), (4,3-4), (7...)...', w2: 'edges_used = 0/4', text: 'Sắp xếp 10 cạnh tăng dần: 3, 4, 4, 7, 7, 7, 9, 10, 13, 14.' },
        { line: 17, op: 'Chọn (1,3) w=3', cost: 3, mst: [[1, 3, 3]], activeEdge: [1, 3, 3], rejectedEdge: null, visited: [1, 3], activeNode: 1, w1: 'dsu.union(1, 3) → True', w2: 'edges_used = 1/4', text: 'Cạnh nhỏ nhất (1,3) w=3 khác cụm ⇒ gộp {1,3}, total_cost = 3.' },
        { line: 17, op: 'Chọn (0,1) w=4', cost: 7, mst: [[1, 3, 3], [0, 1, 4]], activeEdge: [0, 1, 4], rejectedEdge: null, visited: [0, 1, 3], activeNode: 0, w1: 'dsu.union(0, 1) → True', w2: 'edges_used = 2/4', text: 'Xét (0,1) w=4 khác cụm ⇒ gộp {0,1,3}, total_cost = 7.' },
        { line: 17, op: 'Chọn (3,4) w=4', cost: 11, mst: [[1, 3, 3], [0, 1, 4], [3, 4, 4]], activeEdge: [3, 4, 4], rejectedEdge: null, visited: [0, 1, 3, 4], activeNode: 4, w1: 'dsu.union(3, 4) → True', w2: 'edges_used = 3/4', text: 'Xét (3,4) w=4 khác cụm ⇒ gộp {0,1,3,4}, total_cost = 11.' },
        { line: 16, op: 'Loại 3 cạnh w=7 (Chu trình)', cost: 11, mst: [[1, 3, 3], [0, 1, 4], [3, 4, 4]], activeEdge: null, rejectedEdge: [0, 4, 7], visited: [0, 1, 3, 4], activeNode: null, w1: 'union(0,3), (0,4), (1,4) → False', w2: 'edges_used = 3/4', text: 'Các cạnh (0,3), (0,4), (1,4) w=7 đều cùng cụm {0,1,3,4} ⇒ loại chống chu trình!' },
        { line: 19, op: 'Chọn (1,2) w=9 → Break', cost: 20, mst: [[1, 3, 3], [0, 1, 4], [3, 4, 4], [1, 2, 9]], activeEdge: [1, 2, 9], rejectedEdge: null, visited: [0, 1, 2, 3, 4], activeNode: 2, w1: 'dsu.union(1, 2) → True (4/4)', w2: 'edges_used == n - 1 → break', text: 'Xét (1,2) w=9 ⇒ nối vào MST (total_cost = 20). Đủ 4 cạnh ⇒ break dừng sớm!' },
        { line: 20, op: 'Hoàn tất: Trả về 20', cost: 20, mst: [[1, 3, 3], [0, 1, 4], [3, 4, 4], [1, 2, 9]], activeEdge: null, rejectedEdge: null, visited: [0, 1, 2, 3, 4], activeNode: null, w1: 'total_cost = 20', w2: 'O(N² log N) · Sort N²/2 cạnh', text: 'Trả về 20. Cần O(N²) bộ nhớ để lưu & sort toàn bộ cạnh.' }
      ]
    },
    boruvka: {
      badge: 'O(N² log N) · O(N²)',
      isBest: false,
      lines: [
        `<span class="code-keyword">class</span> <span class="code-func">Solution</span>:`,
        `    <span class="code-keyword">def</span> <span class="code-func">minCostConnectPoints</span>(self, points: List[List[int]]) -&gt; int:`,
        `        n = len(points)`,
        `        edges = [(abs(x1-x2)+abs(y1-y2), i, j) ...]`,
        `        dsu, num_components, total_cost = DSU(n), n, 0`,
        `        <span class="code-keyword">while</span> num_components &gt; 1:`,
        `            cheapest = [-1] * n`,
        `            <span class="code-keyword">for</span> idx, (cost, u, v) <span class="code-keyword">in</span> enumerate(edges):`,
        `                ru, rv = dsu.find(u), dsu.find(v)`,
        `                <span class="code-keyword">if</span> ru != rv:`,
        `                    <span class="code-comment"># Cập nhật cạnh rẻ nhất cho cụm ru, rv</span>`,
        `                    update_cheapest(cheapest, ru, rv, idx)`,
        `            <span class="code-keyword">for</span> idx <span class="code-keyword">in</span> cheapest:`,
        `                <span class="code-keyword">if</span> idx != -1 <span class="code-keyword">and</span> dsu.union(edges[idx][1], edges[idx][2]):`,
        `                    total_cost += edges[idx][0]`,
        `                    num_components -= 1`,
        `        <span class="code-keyword">return</span> total_cost`
      ],
      steps: [
        { line: 5, op: 'Khởi tạo 5 cụm rời rạc', cost: 0, mst: [], activeEdge: null, rejectedEdge: null, visited: [], activeNode: null, w1: 'num_components = 5', w2: 'cụm: {0}, {1}, {2}, {3}, {4}', text: 'Mỗi điểm là 1 thành phần liên thông độc lập (num_components = 5).' },
        { line: 12, op: 'Pha 1: Tìm cạnh rẻ nhất', cost: 0, mst: [], activeEdge: [1, 3, 3], rejectedEdge: null, visited: [], activeNode: null, w1: 'cheapest = [0-1(4), 1-3(3), 1-2(9), 1-3(3), 3-4(4)]', w2: 'Song song cho 5 cụm', text: 'Quét edges: mỗi cụm tự tìm cạnh rẻ nhất nối ra ngoài: (0-1), (1-3), (1-2), (3-4).' },
        { line: 15, op: 'Gộp đồng thời 4 cạnh', cost: 20, mst: [[0, 1, 4], [1, 3, 3], [1, 2, 9], [3, 4, 4]], activeEdge: null, rejectedEdge: null, visited: [0, 1, 2, 3, 4], activeNode: null, w1: 'total_cost = 4 + 3 + 9 + 4 = 20', w2: 'num_components: 5 → 1', text: 'Gộp toàn bộ các cạnh trong cheapest: {0,1,2,3,4} hợp thành 1 cây MST duy nhất!' },
        { line: 17, op: 'Hoàn tất sau 1 pha: 20', cost: 20, mst: [[0, 1, 4], [1, 3, 3], [1, 2, 9], [3, 4, 4]], activeEdge: null, rejectedEdge: null, visited: [0, 1, 2, 3, 4], activeNode: null, w1: 'total_cost = 20', w2: 'Số pha tối đa ≤ ⌊log₂ N⌋', text: 'num_components == 1 ⇒ dừng ngay sau 1 pha, trả về 20!' }
      ]
    }
  };

  let curAlgo = 'prim_no_heap';
  let curStep = 0;
  let playTimer = null;

  function stopLcAutoPlay() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    if (playBtn) {
      playBtn.textContent = '▶ Tự động';
      playBtn.classList.remove('playing');
    }
  }

  function renderCodeLines(algoKey) {
    const algo = LC_ALGOS[algoKey];
    if (!algo || !snippet) return;
    snippet.innerHTML = algo.lines.map((lineHtml, idx) => {
      const num = idx + 1;
      const numStr = String(num).padStart(2, '0');
      return `<div class="lc-code-line" data-line="${num}"><span class="lc-line-num">${numStr}</span>${lineHtml}</div>`;
    }).join('');
    snippet.scrollTop = 0;
  }

  function renderLcSvg(step) {
    if (!svg) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const gridColor = isLight ? 'rgba(148,163,184,0.28)' : 'rgba(148,163,184,0.16)';
    const axisLabelColor = isLight ? '#475569' : '#94a3b8';
    const baseEdgeColor = isLight ? 'rgba(100,116,139,0.22)' : 'rgba(148,163,184,0.16)';
    const nodeTextColor = isLight ? '#0f172a' : '#e2e8f0';
    const nodeUnvisitedFill = isLight ? '#cbd5e1' : '#334155';
    const nodeUnvisitedStroke = isLight ? '#475569' : '#94a3b8';

    const sameEdge = (e1, e2) => {
      if (!e1 || !e2) return false;
      return (e1[0] === e2[0] && e1[1] === e2[1]) || (e1[0] === e2[1] && e1[1] === e2[0]);
    };

    let out = '';
    // Coordinate axes
    out += `<line x1="34" y1="162" x2="338" y2="162" stroke="${gridColor}" stroke-width="1.2" />`;
    out += `<line x1="48" y1="14" x2="48" y2="176" stroke="${gridColor}" stroke-width="1.2" />`;
    out += `<text x="332" y="178" fill="${axisLabelColor}" font-size="10" font-family="JetBrains Mono">x</text>`;
    out += `<text x="34" y="21" fill="${axisLabelColor}" font-size="10" font-family="JetBrains Mono">y</text>`;

    // Background candidates are only relevant while the tree is still growing.
    const candidateEdges = step.mst.length < LC_POINTS.length - 1 ? ALL_CANDIDATE_EDGES : [];
    candidateEdges.forEach(([u, v]) => {
      const p1 = LC_POINTS[u], p2 = LC_POINTS[v];
      const inMst = step.mst.some(m => sameEdge(m, [u, v]));
      const isActive = sameEdge(step.activeEdge, [u, v]);
      const isRej = sameEdge(step.rejectedEdge, [u, v]);
      if (!inMst && !isActive && !isRej) {
        out += `<line x1="${p1.sx}" y1="${p1.sy}" x2="${p2.sx}" y2="${p2.sy}" stroke="${baseEdgeColor}" stroke-width="1" stroke-dasharray="3,3" />`;
      }
    });

    // Rejected edge
    if (step.rejectedEdge) {
      const [u, v, w] = step.rejectedEdge;
      const p1 = LC_POINTS[u], p2 = LC_POINTS[v];
      const mx = (p1.sx + p2.sx) / 2, my = (p1.sy + p2.sy) / 2;
      out += `<line x1="${p1.sx}" y1="${p1.sy}" x2="${p2.sx}" y2="${p2.sy}" stroke="#ef4444" stroke-width="2" stroke-dasharray="4,3" />`;
      out += `<rect x="${mx - 14}" y="${my - 8}" width="28" height="14" rx="3" fill="rgba(239,68,68,0.18)" stroke="#ef4444" stroke-width="0.8" />`;
      out += `<text x="${mx}" y="${my + 3.5}" fill="${isLight ? '#b91c1c' : '#fca5a5'}" font-size="10" font-family="JetBrains Mono" font-weight="bold" text-anchor="middle">✕ ${w}</text>`;
    }

    // MST edges
    step.mst.forEach(([u, v, w]) => {
      const p1 = LC_POINTS[u], p2 = LC_POINTS[v];
      const mx = (p1.sx + p2.sx) / 2, my = (p1.sy + p2.sy) / 2;
      out += `<line x1="${p1.sx}" y1="${p1.sy}" x2="${p2.sx}" y2="${p2.sy}" stroke="${isLight ? '#059669' : '#34d399'}" stroke-width="3.4" />`;
      out += `<rect x="${mx - 10}" y="${my - 8}" width="20" height="14" rx="3" fill="${isLight ? '#ecfdf5' : '#064e3b'}" stroke="#10b981" stroke-width="0.9" />`;
      out += `<text x="${mx}" y="${my + 3.5}" fill="${isLight ? '#047857' : '#34d399'}" font-size="11" font-family="JetBrains Mono" font-weight="bold" text-anchor="middle">${w}</text>`;
    });

    // Active edge (with Manhattan L-path preview)
    if (step.activeEdge && !step.mst.some(edge => sameEdge(edge, step.activeEdge))) {
      const [u, v, w] = step.activeEdge;
      const p1 = LC_POINTS[u], p2 = LC_POINTS[v];
      const mx = (p1.sx + p2.sx) / 2, my = (p1.sy + p2.sy) / 2;
      out += `<polyline points="${p1.sx},${p1.sy} ${p2.sx},${p1.sy} ${p2.sx},${p2.sy}" fill="none" stroke="rgba(56,189,248,0.45)" stroke-width="1.3" stroke-dasharray="3,2" />`;
      out += `<line x1="${p1.sx}" y1="${p1.sy}" x2="${p2.sx}" y2="${p2.sy}" stroke="#38bdf8" stroke-width="2.6" />`;
      out += `<rect x="${mx - 11}" y="${my - 8}" width="22" height="14" rx="3" fill="${isLight ? '#e0f2fe' : '#0c4a6e'}" stroke="#38bdf8" stroke-width="1" />`;
      out += `<text x="${mx}" y="${my + 3.5}" fill="${isLight ? '#0369a1' : '#7dd3fc'}" font-size="11" font-family="JetBrains Mono" font-weight="bold" text-anchor="middle">${w}</text>`;
    }

    // Points P0..P4
    LC_POINTS.forEach(pt => {
      const isVisited = step.visited.includes(pt.id);
      const isActive = step.activeNode === pt.id;
      const fill = isActive ? '#f59e0b' : (isVisited ? '#10b981' : nodeUnvisitedFill);
      const stroke = isActive ? '#fbbf24' : (isVisited ? '#34d399' : nodeUnvisitedStroke);

      if (isActive) {
        out += `<circle cx="${pt.sx}" cy="${pt.sy}" r="13" fill="rgba(245,158,11,0.22)" />`;
      }
      out += `<circle cx="${pt.sx}" cy="${pt.sy}" r="9" fill="${fill}" stroke="${stroke}" stroke-width="1.8" />`;
      const idColor = isLight || isVisited || isActive ? '#0f172a' : '#f8fafc';
      out += `<text x="${pt.sx}" y="${pt.sy + 3.5}" fill="${idColor}" font-size="10" font-family="JetBrains Mono" font-weight="bold" text-anchor="middle">${pt.id}</text>`;
      const ly = pt.id === 2 ? pt.sy + 4 : (pt.id === 0 || pt.id === 4 ? pt.sy + 18 : pt.sy - 12);
      const lx = pt.id === 2 ? pt.sx + 14 : pt.sx;
      const anchor = pt.id === 2 ? 'start' : 'middle';
      out += `<text x="${lx}" y="${ly}" fill="${nodeTextColor}" font-size="10" font-family="JetBrains Mono" text-anchor="${anchor}">(${pt.x},${pt.y})</text>`;
    });

    svg.innerHTML = out;
  }

  function renderLcStep() {
    const algo = LC_ALGOS[curAlgo];
    if (!algo) return;
    if (curStep < 0) curStep = 0;
    if (curStep >= algo.steps.length) curStep = algo.steps.length - 1;
    const step = algo.steps[curStep];

    // Highlight active line & scroll internally inside snippet
    snippet.querySelectorAll('.lc-code-line').forEach(el => el.classList.remove('active-line'));
    const activeLineEl = snippet.querySelector(`.lc-code-line[data-line="${step.line}"]`);
    if (activeLineEl) {
      activeLineEl.classList.add('active-line');
      const top = activeLineEl.offsetTop;
      const h = activeLineEl.offsetHeight || 22;
      if (top < snippet.scrollTop + 10) {
        snippet.scrollTop = Math.max(0, top - 10);
      } else if (top + h > snippet.scrollTop + snippet.clientHeight - 10) {
        snippet.scrollTop = top + h - snippet.clientHeight + 10;
      }
    }

    if (lineBadge) lineBadge.textContent = `Dòng ${String(step.line).padStart(2, '0')}`;
    if (varStateEl) varStateEl.textContent = step.op;
    if (varCostEl) varCostEl.textContent = String(step.cost);
    if (narrativeEl && narrativeEl.textContent !== step.text) {
      narrativeEl.textContent = step.text;
      narrativeEl.scrollTop = 0;
    }
    if (watchStateEl) watchStateEl.textContent = step.w1;
    if (watchExtraEl) watchExtraEl.textContent = step.w2;
    if (stepBadge) stepBadge.textContent = `Bước ${String(curStep + 1).padStart(2, '0')} / ${String(algo.steps.length).padStart(2, '0')}`;
    if (prevBtn) prevBtn.disabled = curStep === 0;
    if (nextBtn) nextBtn.disabled = curStep === algo.steps.length - 1;

    renderLcSvg(step);
  }

  function switchLcAlgo(algoKey) {
    stopLcAutoPlay();
    curAlgo = algoKey;
    curStep = 0;
    const algo = LC_ALGOS[algoKey];
    if (!algo) return;
    if (activeBadge) {
      activeBadge.textContent = algo.badge;
      activeBadge.className = algo.isBest ? 'lc-tag-best' : 'tag-clean';
    }
    renderCodeLines(algoKey);
    renderLcStep();
  }

  if (!tabsWrap.dataset.bound) {
    tabsWrap.dataset.bound = '1';
    const btns = tabsWrap.querySelectorAll('[data-lc-algo]');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(tab => {
          tab.classList.toggle('active', tab === btn);
          tab.setAttribute('aria-pressed', String(tab === btn));
        });
        switchLcAlgo(btn.dataset.lcAlgo);
      });
    });
  }

  if (prevBtn && !prevBtn.dataset.bound) {
    prevBtn.dataset.bound = '1';
    prevBtn.addEventListener('click', () => {
      stopLcAutoPlay();
      if (curStep > 0) { curStep--; renderLcStep(); }
    });
  }

  if (nextBtn && !nextBtn.dataset.bound) {
    nextBtn.dataset.bound = '1';
    nextBtn.addEventListener('click', () => {
      stopLcAutoPlay();
      const total = LC_ALGOS[curAlgo].steps.length;
      if (curStep < total - 1) { curStep++; renderLcStep(); }
    });
  }

  if (resetBtn && !resetBtn.dataset.bound) {
    resetBtn.dataset.bound = '1';
    resetBtn.addEventListener('click', () => {
      stopLcAutoPlay();
      curStep = 0;
      renderLcStep();
    });
  }

  if (playBtn && !playBtn.dataset.bound) {
    playBtn.dataset.bound = '1';
    playBtn.addEventListener('click', () => {
      if (playTimer) {
        stopLcAutoPlay();
        return;
      }
      const total = LC_ALGOS[curAlgo].steps.length;
      if (curStep >= total - 1) {
        curStep = 0;
        renderLcStep();
      }
      playBtn.textContent = '⏸ Tạm dừng';
      playBtn.classList.add('playing');
      playTimer = setInterval(() => {
        const len = LC_ALGOS[curAlgo].steps.length;
        if (curStep < len - 1) {
          curStep++;
          renderLcStep();
        } else {
          stopLcAutoPlay();
        }
      }, 1100);
    });
  }

  if (copyBtn && !copyBtn.dataset.bound) {
    copyBtn.dataset.bound = '1';
    copyBtn.addEventListener('click', () => {
      const lines = Array.from(snippet.querySelectorAll('.lc-code-line')).map(lineEl => {
        const clone = lineEl.cloneNode(true);
        const numSpan = clone.querySelector('.lc-line-num');
        if (numSpan) numSpan.remove();
        return clone.textContent;
      });
      const text = lines.join('\n');
      if (!text || !navigator.clipboard) return;
      navigator.clipboard.writeText(text).then(() => {
        const orig = copyBtn.textContent;
        copyBtn.textContent = '✓ Đã chép';
        setTimeout(() => { copyBtn.textContent = orig; }, 1400);
      }).catch(() => {});
    });
  }

  if (typeof window !== 'undefined') {
    window.renderLeetCodeStep = renderLcStep;
    window.stopLeetCodeAutoPlay = stopLcAutoPlay;
  }

  // Initial render
  switchLcAlgo(curAlgo);
}

function initLeetCodeComparisonFilters() {
  const filterBtns = document.querySelectorAll('#lcFilterGroup .filter-pill');
  const tipEl = document.getElementById('lcMatrixTip');
  const rowK = document.getElementById('lcRowKruskal');
  const rowPH = document.getElementById('lcRowPrimHeap');
  const rowPA = document.getElementById('lcRowPrimArray');
  const rowB = document.getElementById('lcRowBoruvka');
  if (!filterBtns.length) return;

  const resetRows = () => {
    [rowK, rowPH, rowPA, rowB].forEach(r => {
      if (r) r.classList.remove('row-highlight', 'row-highlight-blue', 'row-highlight-amber');
    });
  };

  filterBtns.forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      resetRows();

      const mode = btn.dataset.lcFilter;
      if (mode === 'all') {
        if (rowPA) rowPA.classList.add('row-highlight');
        if (tipEl) tipEl.textContent = 'Chọn tiêu chí để làm nổi bật biến thể phù hợp nhất.';
      } else if (mode === 'optimal') {
        if (rowPA) rowPA.classList.add('row-highlight');
        if (tipEl) tipEl.textContent = 'Prim (Array / No Heap) đạt O(N²) Time & O(N) Space — tối ưu tuyệt đối cho LeetCode 1584.';
      } else if (mode === 'onthefly') {
        if (rowPH) rowPH.classList.add('row-highlight-blue');
        if (rowPA) rowPA.classList.add('row-highlight');
        if (tipEl) tipEl.textContent = 'Hai biến thể Prim tính Manhattan on-the-fly, tránh tạo mảng E ≈ N²/2 cạnh ngay từ đầu.';
      } else if (mode === 'parallel') {
        if (rowB) rowB.classList.add('row-highlight-amber');
        if (tipEl) tipEl.textContent = 'Borůvka cho phép từng thành phần liên thông tìm cạnh rẻ nhất độc lập hoàn toàn trên nhiều luồng.';
      }
    });
  });
}

// Start everything cleanly regardless of readyState
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPresentation);
  } else {
    initPresentation();
  }
}

