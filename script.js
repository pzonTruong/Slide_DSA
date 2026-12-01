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
  try { initMatrixFilters(); } catch (e) { console.error('initMatrixFilters error:', e); }
  try { initSpeedBenchmarkChart(); } catch (e) { console.error('initSpeedBenchmarkChart error:', e); }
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
  } else if (state.currentSlide === 10 && typeof renderBenchmarkChart === 'function') {
    try { renderBenchmarkChart(); } catch (e) {}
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
      button.textContent = panel.hidden ? 'Hiện mã' : 'Ẩn mã';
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

  // Refresh Speed Benchmark Chart if initialized
  try {
    if (typeof renderBenchmarkChart === 'function') {
      renderBenchmarkChart();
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
        if (tipEl) tipEl.textContent = 'Khuyên dùng Eager Prim: Bộ nhớ O(V) siêu tối ưu, không cần sort O(V²) cạnh như Kruskal.';
      } else if (filter === 'parallel') {
        if (rowParallel) rowParallel.style.backgroundColor = 'rgba(168, 85, 247, 0.08)';
        colBoruvka.forEach(cell => cell.style.backgroundColor = 'rgba(168, 85, 247, 0.06)');
        if (tipEl) tipEl.textContent = 'Khuyên dùng Borůvka: Các cụm độc lập tìm cạnh nhẹ nhất song song, giảm 50% cụm mỗi vòng (≤ ⌈log₂ V⌉ vòng).';
      }
    });
  });
}

/* =====================================================================
   SLIDE 10: ALGORITHM SPEED BENCHMARK CHART (KRUSKAL VS PRIM VS BORUVKA)
   ===================================================================== */
const benchState = {
  mode: 'sparse', // 'sparse' | 'dense'
  isLiveMeasured: false,
  data: {
    sparse: [
      { V: 200, E: 500, kruskal: 0.42, prim: 0.58, boruvka: 0.85 },
      { V: 500, E: 1250, kruskal: 1.18, prim: 1.56, boruvka: 2.34 },
      { V: 1000, E: 2500, kruskal: 2.65, prim: 3.42, boruvka: 5.10 },
      { V: 1500, E: 3750, kruskal: 4.35, prim: 5.68, boruvka: 8.45 },
      { V: 2500, E: 6250, kruskal: 8.10, prim: 10.45, boruvka: 15.80 }
    ],
    dense: [
      { V: 100, E: 2475, kruskal: 1.45, prim: 0.82, boruvka: 1.25 },
      { V: 200, E: 9950, kruskal: 6.90, prim: 2.85, boruvka: 4.60 },
      { V: 350, E: 30537, kruskal: 24.80, prim: 7.40, boruvka: 12.10 },
      { V: 500, E: 62375, kruskal: 54.60, prim: 14.20, boruvka: 23.80 },
      { V: 700, E: 122325, kruskal: 118.40, prim: 26.50, boruvka: 45.20 }
    ]
  }
};

function generateBenchGraph(V, densityMode) {
  const edges = [];
  const adj = Array.from({ length: V }, () => []);
  const addEdge = (u, v, w) => {
    edges.push([u, v, w]);
    adj[u].push(v, w);
    adj[v].push(u, w);
  };

  // Guaranteed connected spanning backbone
  for (let i = 1; i < V; i++) {
    const parent = Math.floor(Math.random() * i);
    const w = 1 + Math.random() * 100;
    addEdge(parent, i, w);
  }

  const targetE = densityMode === 'sparse'
    ? Math.floor(V * 2.5)
    : Math.floor((V * (V - 1)) * 0.25);

  while (edges.length < targetE) {
    const u = Math.floor(Math.random() * V);
    const v = Math.floor(Math.random() * V);
    if (u !== v) {
      addEdge(u, v, 1 + Math.random() * 100);
    }
  }
  return { V, edges, adj };
}

function runBenchKruskal(V, edges) {
  const sorted = edges.slice().sort((a, b) => a[2] - b[2]);
  const parent = new Int32Array(V);
  const rank = new Uint8Array(V);
  for (let i = 0; i < V; i++) parent[i] = i;

  const find = (x) => {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    let curr = x;
    while (curr !== root) {
      const nxt = parent[curr];
      parent[curr] = root;
      curr = nxt;
    }
    return root;
  };

  let total = 0;
  let picked = 0;
  for (let i = 0; i < sorted.length; i++) {
    const e = sorted[i];
    const ru = find(e[0]);
    const rv = find(e[1]);
    if (ru !== rv) {
      if (rank[ru] < rank[rv]) parent[ru] = rv;
      else if (rank[ru] > rank[rv]) parent[rv] = ru;
      else { parent[rv] = ru; rank[ru]++; }
      total += e[2];
      picked++;
      if (picked === V - 1) break;
    }
  }
  return total;
}

function runBenchPrim(V, adj) {
  const visited = new Uint8Array(V);
  // Flat binary min-heap: heapW[], heapNode[]
  const heapW = [];
  const heapN = [];

  const push = (w, node) => {
    let idx = heapW.length;
    heapW.push(w);
    heapN.push(node);
    while (idx > 0) {
      const p = (idx - 1) >> 1;
      if (heapW[p] <= w) break;
      heapW[idx] = heapW[p];
      heapN[idx] = heapN[p];
      idx = p;
    }
    heapW[idx] = w;
    heapN[idx] = node;
  };

  const pop = () => {
    const topW = heapW[0];
    const topN = heapN[0];
    const lastW = heapW.pop();
    const lastN = heapN.pop();
    if (heapW.length > 0) {
      let idx = 0;
      const len = heapW.length;
      while (true) {
        let smallest = idx;
        const l = (idx << 1) + 1;
        const r = l + 1;
        if (l < len && heapW[l] < lastW) smallest = l;
        if (r < len && heapW[r] < (smallest === idx ? lastW : heapW[smallest])) smallest = r;
        if (smallest === idx) break;
        heapW[idx] = heapW[smallest];
        heapN[idx] = heapN[smallest];
        idx = smallest;
      }
      heapW[idx] = lastW;
      heapN[idx] = lastN;
    }
    return [topW, topN];
  };

  push(0, 0);
  let total = 0;
  let count = 0;

  while (heapW.length > 0 && count < V) {
    const [w, u] = pop();
    if (visited[u]) continue;
    visited[u] = 1;
    total += w;
    count++;
    const list = adj[u];
    for (let i = 0; i < list.length; i += 2) {
      const v = list[i];
      if (!visited[v]) {
        push(list[i + 1], v);
      }
    }
  }
  return total;
}

function runBenchBoruvka(V, edges) {
  const parent = new Int32Array(V);
  const rank = new Uint8Array(V);
  for (let i = 0; i < V; i++) parent[i] = i;

  const find = (x) => {
    let root = x;
    while (parent[root] !== root) root = parent[root];
    let curr = x;
    while (curr !== root) {
      const nxt = parent[curr];
      parent[curr] = root;
      curr = nxt;
    }
    return root;
  };

  let components = V;
  let total = 0;
  const cheapestIdx = new Int32Array(V);

  while (components > 1) {
    cheapestIdx.fill(-1);
    for (let i = 0; i < edges.length; i++) {
      const e = edges[i];
      const ru = find(e[0]);
      const rv = find(e[1]);
      if (ru === rv) continue;
      if (cheapestIdx[ru] === -1 || edges[cheapestIdx[ru]][2] > e[2]) cheapestIdx[ru] = i;
      if (cheapestIdx[rv] === -1 || edges[cheapestIdx[rv]][2] > e[2]) cheapestIdx[rv] = i;
    }

    let merged = false;
    for (let v = 0; v < V; v++) {
      const idx = cheapestIdx[v];
      if (idx === -1) continue;
      const e = edges[idx];
      const ru = find(e[0]);
      const rv = find(e[1]);
      if (ru !== rv) {
        if (rank[ru] < rank[rv]) parent[ru] = rv;
        else if (rank[ru] > rank[rv]) parent[rv] = ru;
        else { parent[rv] = ru; rank[ru]++; }
        total += e[2];
        components--;
        merged = true;
      }
    }
    if (!merged) break;
  }
  return total;
}

function executeLiveBenchmark() {
  const btn = document.getElementById('benchLiveRunBtn');
  const statusEl = document.getElementById('benchStatusBadge');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Đang đo...';
  }

  setTimeout(() => {
    const mode = benchState.mode;
    const scales = mode === 'sparse' ? [200, 500, 1000, 1500, 2500] : [100, 200, 350, 500, 700];
    const measured = [];
    let allMatched = true;

    scales.forEach(V => {
      const { edges, adj } = generateBenchGraph(V, mode);
      const reps = V <= 350 ? 4 : 2;

      const t0 = performance.now();
      let wK = 0;
      for (let r = 0; r < reps; r++) wK = runBenchKruskal(V, edges);
      const tK = Math.max(0.05, Number(((performance.now() - t0) / reps).toFixed(2)));

      const t1 = performance.now();
      let wP = 0;
      for (let r = 0; r < reps; r++) wP = runBenchPrim(V, adj);
      const tP = Math.max(0.05, Number(((performance.now() - t1) / reps).toFixed(2)));

      const t2 = performance.now();
      let wB = 0;
      for (let r = 0; r < reps; r++) wB = runBenchBoruvka(V, edges);
      const tB = Math.max(0.05, Number(((performance.now() - t2) / reps).toFixed(2)));

      if (Math.abs(wK - wP) > 1e-3 || Math.abs(wK - wB) > 1e-3) {
        allMatched = false;
      }

      measured.push({ V, E: edges.length, kruskal: tK, prim: tP, boruvka: tB });
    });

    benchState.data[mode] = measured;
    benchState.isLiveMeasured = true;

    if (statusEl) {
      statusEl.textContent = allMatched
        ? '✓ Đã đo Live (JS) · MST Khớp 100%'
        : '✓ Đã đo Live trên trình duyệt';
    }
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Chạy Đo Thực Tế (Live)';
    }

    renderBenchmarkChart();
  }, 30);
}

function renderBenchmarkChart() {
  const svg = document.getElementById('benchChartSvg');
  if (!svg) return;

  const series = benchState.data[benchState.mode] || [];
  if (!series.length) return;

  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const gridColor = isLight ? 'rgba(148, 163, 184, 0.35)' : 'rgba(255, 255, 255, 0.08)';
  const axisColor = isLight ? '#64748b' : '#94a3b8';
  const labelColor = isLight ? '#334155' : '#cbd5e1';

  const W = 680;
  const H = 310;
  const padL = 62;
  const padR = 26;
  const padT = 22;
  const padB = 46;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const maxVal = Math.max(
    1,
    ...series.map(d => Math.max(d.kruskal, d.prim, d.boruvka))
  ) * 1.15;

  svg.innerHTML = '';

  const ns = 'http://www.w3.org/2000/svg';
  const createEl = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    Object.keys(attrs).forEach(k => el.setAttribute(k, String(attrs[k])));
    return el;
  };

  // Horizontal Gridlines & Y Ticks
  const yTicks = 5;
  for (let i = 0; i <= yTicks; i++) {
    const frac = i / yTicks;
    const val = maxVal * frac;
    const y = padT + plotH - frac * plotH;

    svg.appendChild(createEl('line', {
      x1: padL, y1: y, x2: W - padR, y2: y,
      stroke: gridColor,
      'stroke-dasharray': i === 0 ? 'none' : '4 4',
      'stroke-width': i === 0 ? '1.5' : '1'
    }));

    const txt = createEl('text', {
      x: padL - 10, y: y + 4,
      'text-anchor': 'end',
      fill: axisColor,
      'font-family': 'JetBrains Mono',
      'font-size': '11'
    });
    txt.textContent = val >= 10 ? val.toFixed(0) : val.toFixed(1);
    svg.appendChild(txt);
  }

  // Y Axis Unit Label
  const yUnit = createEl('text', {
    x: 16, y: padT + plotH / 2,
    fill: axisColor,
    'font-family': 'JetBrains Mono',
    'font-size': '11',
    transform: `rotate(-90, 16, ${padT + plotH / 2})`,
    'text-anchor': 'middle'
  });
  yUnit.textContent = 'Thời gian (ms)';
  svg.appendChild(yUnit);

  // X Axis Positions & Labels
  const xPos = (idx) => {
    if (series.length === 1) return padL + plotW / 2;
    return padL + (idx / (series.length - 1)) * plotW;
  };
  const yPos = (val) => padT + plotH - (val / maxVal) * plotH;

  series.forEach((d, idx) => {
    const x = xPos(idx);
    svg.appendChild(createEl('line', {
      x1: x, y1: padT, x2: x, y2: padT + plotH,
      stroke: gridColor, 'stroke-dasharray': '3 3', 'stroke-width': '1'
    }));

    const lbl = createEl('text', {
      x, y: padT + plotH + 20,
      'text-anchor': 'middle',
      fill: labelColor,
      'font-family': 'JetBrains Mono',
      'font-size': '11',
      'font-weight': '600'
    });
    lbl.textContent = `V=${d.V}`;
    svg.appendChild(lbl);

    const sub = createEl('text', {
      x, y: padT + plotH + 34,
      'text-anchor': 'middle',
      fill: axisColor,
      'font-family': 'JetBrains Mono',
      'font-size': '9.5'
    });
    sub.textContent = `(E≈${d.E >= 1000 ? (d.E / 1000).toFixed(1) + 'k' : d.E})`;
    svg.appendChild(sub);
  });

  // Draw Polylines for the 3 Algorithms
  const algos = [
    { key: 'boruvka', label: 'Borůvka (Song song)', color: '#f59e0b' },
    { key: 'prim', label: 'Prim (Min-Heap)', color: '#3b82f6' },
    { key: 'kruskal', label: 'Kruskal (DSU)', color: '#10b981' }
  ];

  algos.forEach(a => {
    const pts = series.map((d, i) => `${xPos(i).toFixed(1)},${yPos(d[a.key]).toFixed(1)}`).join(' ');
    svg.appendChild(createEl('polyline', {
      points: pts,
      fill: 'none',
      stroke: a.color,
      'stroke-width': '3.2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }));

    series.forEach((d, i) => {
      const cx = xPos(i);
      const cy = yPos(d[a.key]);
      svg.appendChild(createEl('circle', {
        cx, cy, r: '5.5',
        fill: isLight ? '#ffffff' : '#0f172a',
        stroke: a.color,
        'stroke-width': '2.8'
      }));
    });
  });

  // Hover Vertical Columns for Interactive Tooltip
  const tooltip = document.getElementById('benchTooltip');
  const svgWrap = document.getElementById('benchSvgWrap');
  const guideLine = createEl('line', {
    x1: -100, y1: padT, x2: -100, y2: padT + plotH,
    stroke: isLight ? '#2563eb' : '#38bdf8',
    'stroke-width': '1.5',
    'stroke-dasharray': '4 3',
    opacity: '0'
  });
  svg.appendChild(guideLine);

  const colW = plotW / Math.max(1, series.length);
  series.forEach((d, idx) => {
    const x = xPos(idx);
    const hitRect = createEl('rect', {
      x: Math.max(padL, x - colW / 2),
      y: padT,
      width: colW,
      height: plotH,
      fill: 'transparent',
      style: 'cursor: crosshair;'
    });

    hitRect.addEventListener('mouseenter', () => {
      guideLine.setAttribute('x1', String(x));
      guideLine.setAttribute('x2', String(x));
      guideLine.setAttribute('opacity', '0.85');
      if (tooltip && svgWrap) {
        const bestVal = Math.min(d.kruskal, d.prim, d.boruvka);
        const winner = bestVal === d.kruskal ? 'Kruskal' : (bestVal === d.prim ? 'Prim' : 'Borůvka');
        tooltip.innerHTML = `
          <div style="font-weight:700; margin-bottom:4px; border-bottom:1px solid rgba(148,163,184,0.3); padding-bottom:3px;">
            V = ${d.V} đỉnh · E = ${d.E.toLocaleString()} cạnh
          </div>
          <div style="color:#10b981;">● Kruskal : <strong>${d.kruskal.toFixed(2)} ms</strong></div>
          <div style="color:#3b82f6;">● Prim    : <strong>${d.prim.toFixed(2)} ms</strong></div>
          <div style="color:#f59e0b;">● Borůvka : <strong>${d.boruvka.toFixed(2)} ms</strong></div>
          <div style="margin-top:4px; font-size:0.72rem; opacity:0.9;">Nhanh nhất: <strong>${winner}</strong></div>
        `;
        const rect = svgWrap.getBoundingClientRect();
        const px = (x / W) * (rect.width || W);
        const left = px > (rect.width * 0.62) ? px - 185 : px + 14;
        tooltip.style.left = `${Math.max(8, left)}px`;
        tooltip.style.top = `16px`;
        tooltip.classList.add('show');
      }
    });

    hitRect.addEventListener('mouseleave', () => {
      guideLine.setAttribute('opacity', '0');
      if (tooltip) tooltip.classList.remove('show');
    });

    svg.appendChild(hitRect);
  });

  // Update Right Sidebar Comparison Bars (Peak Scale V)
  const last = series[series.length - 1];
  const peakMax = Math.max(0.01, last.kruskal, last.prim, last.boruvka);
  const barK = document.getElementById('benchBarKruskal');
  const barP = document.getElementById('benchBarPrim');
  const barB = document.getElementById('benchBarBoruvka');
  const valK = document.getElementById('benchValKruskal');
  const valP = document.getElementById('benchValPrim');
  const valB = document.getElementById('benchValBoruvka');
  const peakTitle = document.getElementById('benchPeakTitle');
  const chartTitle = document.getElementById('benchChartTitle');

  if (chartTitle) {
    chartTitle.textContent = benchState.mode === 'sparse'
      ? 'Đồ Thị Thưa (E ≈ 2.5·V): Thời gian thực thi (ms)'
      : 'Đồ Thị Dày (E ≈ 0.25·V²): Thời gian thực thi (ms)';
  }
  if (peakTitle) {
    peakTitle.textContent = `MỐC LỚN NHẤT (V = ${last.V}, E = ${last.E.toLocaleString()})`;
  }
  if (barK) barK.style.width = `${Math.max(8, (last.kruskal / peakMax) * 100)}%`;
  if (barP) barP.style.width = `${Math.max(8, (last.prim / peakMax) * 100)}%`;
  if (barB) barB.style.width = `${Math.max(8, (last.boruvka / peakMax) * 100)}%`;
  if (valK) valK.textContent = `${last.kruskal.toFixed(2)} ms`;
  if (valP) valP.textContent = `${last.prim.toFixed(2)} ms`;
  if (valB) valB.textContent = `${last.boruvka.toFixed(2)} ms`;
}

function initSpeedBenchmarkChart() {
  const sparseBtn = document.getElementById('benchModeSparse');
  const denseBtn = document.getElementById('benchModeDense');
  const liveBtn = document.getElementById('benchLiveRunBtn');

  const switchMode = (mode) => {
    benchState.mode = mode;
    if (sparseBtn) sparseBtn.classList.toggle('active', mode === 'sparse');
    if (denseBtn) denseBtn.classList.toggle('active', mode === 'dense');
    renderBenchmarkChart();
  };

  if (sparseBtn && !sparseBtn.dataset.bound) {
    sparseBtn.dataset.bound = '1';
    sparseBtn.addEventListener('click', () => switchMode('sparse'));
  }
  if (denseBtn && !denseBtn.dataset.bound) {
    denseBtn.dataset.bound = '1';
    denseBtn.addEventListener('click', () => switchMode('dense'));
  }
  if (liveBtn && !liveBtn.dataset.bound) {
    liveBtn.dataset.bound = '1';
    liveBtn.addEventListener('click', executeLiveBenchmark);
  }

  renderBenchmarkChart();
}

if (typeof window !== 'undefined') {
  window.renderBenchmarkChart = renderBenchmarkChart;
  window.executeLiveBenchmark = executeLiveBenchmark;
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
        { line: 17, op: 'Hoàn tất sau 1 pha: 20', cost: 20, mst: [[0, 1, 4], [1, 3, 3], [1, 2, 9], [3, 4, 4]], activeEdge: null, rejectedEdge: null, visited: [0, 1, 2, 3, 4], activeNode: null, w1: 'total_cost = 20', w2: 'Số pha tối đa ≤ ⌈log₂ N⌉', text: 'num_components == 1 ⇒ dừng ngay sau 1 pha, trả về 20!' }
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

