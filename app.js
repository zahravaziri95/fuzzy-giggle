// Main app script for Archikids mini webapp
// Features:
// - Landmark viewer with overlay toggle
// - Canvas blueprint editor (vertical/horizontal/diagonal/curved)
// - Save/Load project (localStorage), export/import JSON
// - Simple quiz and certificate logic
// - PWA service worker registration
(() => {
  // ----------------------
  // Utilities & Voice
  // ----------------------
  let voiceEnabled = true;
  const speakText = (text) => {
    if (!voiceEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.95;
    u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  };

  // Toggle voice button
  document.addEventListener('click', (e) => {
    if (e.target.closest('#toggle-voice')) {
      voiceEnabled = !voiceEnabled;
      document.getElementById('audio-icon').innerText = voiceEnabled ? '🔊' : '🔇';
      if (!voiceEnabled && window.speechSynthesis) window.speechSynthesis.cancel();
    }
  });

  // Intro button
  document.getElementById('btn-intro-audio').addEventListener('click', () => {
    speakText('Welcome young architect! Every amazing building in the world started as a simple line. Let us discover the superpowers of vertical, horizontal, diagonal, and curved lines!');
  });

  // Delegate pronounce buttons
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.btn-speak');
    if (!b) return;
    const say = b.dataset.say || b.innerText || '';
    speakText(say);
  });

  // ----------------------
  // Landmarks data + UI
  // ----------------------
  const landmarks = [
    {
      title: "Eiffel Tower",
      loc: "Paris, France • Designed by Gustave Eiffel",
      desc: "The Eiffel Tower reaches 330 meters tall! It uses vertical lines for height and hundreds of diagonal truss lines to fight strong winds!",
      sentence: "The architect used diagonal lines to create strong triangles against the wind.",
      svgBase: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <path d="M 60 220 L 85 80 L 100 20 L 115 80 L 140 220 Z" fill="#334155"/>
        <rect x="70" y="140" width="60" height="10" fill="#475569"/>
        <rect x="80" y="80" width="40" height="8" fill="#475569"/>
        <path d="M 75 220 Q 100 180 125 220" fill="none" stroke="#0F172A" stroke-width="4"/>
      </svg>`,
      svgLines: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <path d="M 60 220 L 85 80 L 100 20 L 115 80 L 140 220 Z" fill="#1E293B"/>
        <line x1="100" y1="20" x2="100" y2="220" stroke="#38BDF8" stroke-width="3" stroke-dasharray="4,4"/>
        <line x1="60" y1="220" x2="140" y2="140" stroke="#F59E0B" stroke-width="3"/>
        <line x1="140" y1="220" x2="60" y2="140" stroke="#F59E0B" stroke-width="3"/>
        <line x1="72" y1="140" x2="128" y2="80" stroke="#F59E0B" stroke-width="3"/>
        <line x1="128" y1="140" x2="72" y2="80" stroke="#F59E0B" stroke-width="3"/>
      </svg>`
    },
    {
      title: "Fallingwater",
      loc: "Pennsylvania, USA • Designed by Frank Lloyd Wright",
      desc: "Fallingwater stretches out over a natural waterfall! Frank Lloyd Wright used bold horizontal cantilever lines so the house floats over the river.",
      sentence: "The horizontal lines make the house feel calm and connected to nature.",
      svgBase: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <path d="M 0 180 Q 100 200 200 170 L 200 240 L 0 240 Z" fill="#0284C7"/>
        <rect x="20" y="100" width="160" height="20" fill="#CBD5E1"/>
        <rect x="40" y="130" width="130" height="18" fill="#94A3B8"/>
        <rect x="60" y="70" width="80" height="25" fill="#E2E8F0"/>
      </svg>`,
      svgLines: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <path d="M 0 180 Q 100 200 200 170 L 200 240 L 0 240 Z" fill="#0F172A"/>
        <line x1="10" y1="100" x2="190" y2="100" stroke="#10B981" stroke-width="4"/>
        <line x1="30" y1="130" x2="180" y2="130" stroke="#10B981" stroke-width="4"/>
        <line x1="50" y1="70" x2="150" y2="70" stroke="#10B981" stroke-width="4"/>
      </svg>`
    },
    {
      title: "Sydney Opera House",
      loc: "Sydney, Australia • Designed by Jørn Utzon",
      desc: "Sitting in Sydney Harbour, the Opera House roofs look like soaring white sails! The Denmark architect used curved shell lines inspired by palm leaves.",
      sentence: "Curved lines create a soft, wave-like shape inspired by ocean sails.",
      svgBase: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <path d="M 0 200 L 200 200 L 200 240 L 0 240 Z" fill="#0284C7"/>
        <path d="M 20 200 Q 60 80 100 200 Z" fill="#E2E8F0"/>
        <path d="M 70 200 Q 110 100 150 200 Z" fill="#CBD5E1"/>
        <path d="M 120 200 Q 150 120 180 200 Z" fill="#94A3B8"/>
      </svg>`,
      svgLines: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <path d="M 0 200 L 200 200 L 200 240 L 0 240 Z" fill="#0F172A"/>
        <path d="M 20 200 Q 60 80 100 200" fill="none" stroke="#EC4899" stroke-width="4"/>
        <path d="M 70 200 Q 110 100 150 200" fill="none" stroke="#EC4899" stroke-width="4"/>
        <path d="M 120 200 Q 150 120 180 200" fill="none" stroke="#EC4899" stroke-width="4"/>
      </svg>`
    },
    {
      title: "Great Pyramid of Giza",
      loc: "Giza, Egypt • Built over 4,500 years ago",
      desc: "The Pyramids have stood for thousands of years! By connecting 4 diagonal triangular faces to a square base, weight is perfectly balanced.",
      sentence: "Diagonal lines form a rock-solid triangle that resists earth movements.",
      svgBase: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <polygon points="10,200 100,60 190,200" fill="#D97706"/>
        <polygon points="100,60 190,200 150,210" fill="#B45309"/>
      </svg>`,
      svgLines: `<svg viewBox="0 0 200 240" width="100%" height="100%">
        <polygon points="10,200 100,60 190,200" fill="#1E293B"/>
        <line x1="10" y1="200" x2="100" y2="60" stroke="#F59E0B" stroke-width="4"/>
        <line x1="190" y1="200" x2="100" y2="60" stroke="#F59E0B" stroke-width="4"/>
        <line x1="10" y1="200" x2="190" y2="200" stroke="#38BDF8" stroke-width="3"/>
      </svg>`
    }
  ];

  let currentLandmarkIdx = 0;
  let overlay = false;

  const landmarkBox = document.getElementById('landmark-svg-box');
  const titleEL = document.getElementById('landmark-title');
  const locEL = document.getElementById('landmark-loc');
  const descEL = document.getElementById('landmark-desc');
  const sentEL = document.getElementById('landmark-sentence');

  function renderLandmark() {
    const item = landmarks[currentLandmarkIdx];
    titleEL.innerText = item.title;
    locEL.innerText = item.loc;
    descEL.innerText = item.desc;
    sentEL.innerHTML = `"${item.sentence}"`;
    landmarkBox.innerHTML = overlay ? item.svgLines : item.svgBase;
  }

  document.querySelectorAll('.landmark-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.landmark-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentLandmarkIdx = parseInt(btn.dataset.idx || btn.getAttribute('data-idx') || 0, 10);
      overlay = false;
      renderLandmark();
    });
  });

  document.getElementById('toggle-overlay').addEventListener('click', () => {
    overlay = !overlay;
    renderLandmark();
  });

  document.getElementById('read-landmark').addEventListener('click', () => {
    const item = landmarks[currentLandmarkIdx];
    speakText(`${item.title}. ${item.desc}`);
  });

  // ----------------------
  // Canvas code & project persistence
  // ----------------------
  const canvas = document.getElementById('blueprintCanvas');
  const ctx = canvas.getContext('2d');
  const gridSize = 30;
  let drawingMode = 'vertical';
  let strokeColor = '#38BDF8';
  let showGrid = true;
  let lines = []; // saved lines
  let isDrawing = false, sx = 0, sy = 0;

  function updateStatus() {
    document.getElementById('canvas-status').innerText = `Tool: ${drawingMode.toUpperCase()} • Grid: ${showGrid ? 'ON' : 'OFF'}`;
  }

  function redraw() {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    if (showGrid) {
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1;
      for (let x=0;x<canvas.width;x+=gridSize) {
        ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,canvas.height); ctx.stroke();
      }
      for (let y=0;y<canvas.height;y+=gridSize) {
        ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(canvas.width,y); ctx.stroke();
      }
    }
    lines.forEach(l => {
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (l.type === 'curved') {
        const mx = (l.x1 + l.x2)/2;
        const my = Math.min(l.y1,l.y2) - 40;
        ctx.moveTo(l.x1, l.y1);
        ctx.quadraticCurveTo(mx,my,l.x2,l.y2);
      } else {
        ctx.moveTo(l.x1,l.y1);
        ctx.lineTo(l.x2,l.y2);
      }
      ctx.stroke();
    });
  }

  function snap(v) { return Math.round(v / gridSize) * gridSize; }

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    sx = e.clientX - r.left;
    sy = e.clientY - r.top;
    if (showGrid) { sx = snap(sx); sy = snap(sy); }
    isDrawing = true;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!isDrawing) return;
    const r = canvas.getBoundingClientRect();
    let cx = e.clientX - r.left;
    let cy = e.clientY - r.top;
    if (showGrid) { cx = snap(cx); cy = snap(cy); }
    if (drawingMode === 'vertical') cx = sx;
    if (drawingMode === 'horizontal') cy = sy;
    redraw();
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 4;
    ctx.setLineDash([6,6]);
    ctx.beginPath();
    if (drawingMode === 'curved') {
      const mx = (sx + cx)/2;
      const my = Math.min(sy,cy) - 40;
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(mx,my,cx,cy);
    } else {
      ctx.moveTo(sx, sy);
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!isDrawing) return;
    isDrawing = false;
    const r = canvas.getBoundingClientRect();
    let ex = e.clientX - r.left;
    let ey = e.clientY - r.top;
    if (showGrid) { ex = snap(ex); ey = snap(ey); }
    if (drawingMode === 'vertical') ex = sx;
    if (drawingMode === 'horizontal') ey = sy;
    if (Math.hypot(ex - sx, ey - sy) > 8) {
      lines.push({x1:sx,y1:sy,x2:ex,y2:ey,type:drawingMode,color:strokeColor});
    }
    redraw();
  });

  // Toolbar interactions
  document.querySelectorAll('.tool-options .btn-tool').forEach(btn=>{
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tool-options .btn-tool').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      drawingMode = btn.dataset.tool;
      updateStatus();
    });
  });

  document.querySelectorAll('.color-dot').forEach(dot=>{
    dot.addEventListener('click', () => {
      document.querySelectorAll('.color-dot').forEach(d=>d.classList.remove('active'));
      dot.classList.add('active');
      strokeColor = dot.dataset.color;
    });
  });

  document.getElementById('btn-toggle-grid').addEventListener('click', () => {
    showGrid = !showGrid; updateStatus(); redraw();
  });

  document.getElementById('clear-canvas').addEventListener('click', ()=>{ lines=[]; redraw(); });
  document.getElementById('undo-line').addEventListener('click', ()=>{ lines.pop(); redraw(); });
  document.getElementById('download-png').addEventListener('click', ()=> {
    const link = document.createElement('a'); link.download = 'my_architectural_blueprint.png';
    link.href = canvas.toDataURL(); link.click();
  });

  document.getElementById('btn-run-test').addEventListener('click', () => {
    if (lines.length < 2) {
      speakText("Draw at least two or three lines first to build a structure!");
      alert("⚠️ Draw a few columns, beams, or diagonal braces before testing gravity!");
      return;
    }
    const hasDiag = lines.some(l => l.type === 'diagonal');
    const hasVert = lines.some(l => l.type === 'vertical');
    const hasHoriz = lines.some(l => l.type === 'horizontal');
    const hasCurved = lines.some(l => l.type === 'curved');
    if (hasVert && (hasDiag || hasCurved)) {
      speakText("Structural Test Passed! Your combination of vertical support and diagonal or curved bracing makes a rock solid structure!");
      alert("✅ STRUCTURAL ANALYSIS: EXCELLENT!\n\nYour structure passed the gravity & wind load test!");
    } else if (hasVert && hasHoriz) {
      speakText("Warning! Your structure has columns and beams, but adding diagonal trusses will prevent sideways sway!");
      alert("⚠️ STRUCTURAL ANALYSIS: STABLE BUT SWAYS!\n\nAdd DIAGONAL lines to lock it into triangles!");
    } else {
      speakText("Keep engineering! Connect vertical columns to horizontal floor beams!");
      alert("🏗️ STRUCTURAL ANALYSIS: NEEDS MORE SUPPORT!\n\nTry combining Vertical columns + Horizontal floor beams!");
    }
  });

  // ----------------------
  // Projects: save/load/delete/export/import
  // ----------------------
  const PROJECT_KEY = 'archikids_projects_v1';

  function loadProjectsMap() {
    const json = localStorage.getItem(PROJECT_KEY) || '{}';
    try { return JSON.parse(json); } catch { return {}; }
  }
  function saveProjectsMap(map) { localStorage.setItem(PROJECT_KEY, JSON.stringify(map)); }

  function refreshProjectList() {
    const sel = document.getElementById('project-list');
    const map = loadProjectsMap();
    sel.innerHTML = '';
    const empty = document.createElement('option'); empty.value=''; empty.text = '-- Saved Projects --'; sel.appendChild(empty);
    Object.keys(map).forEach(k => {
      const o = document.createElement('option'); o.value = k; o.text = k; sel.appendChild(o);
    });
  }

  document.getElementById('save-project').addEventListener('click', () => {
    const name = (document.getElementById('project-name').value || '').trim();
    if (!name) { alert('Please enter a project name to save.'); return; }
    const map = loadProjectsMap();
    map[name] = { lines, drawingMode, strokeColor, showGrid, savedAt: new Date().toISOString() };
    saveProjectsMap(map);
    refreshProjectList();
    speakText('Project saved locally!');
  });

  document.getElementById('load-project').addEventListener('click', () => {
    const name = document.getElementById('project-list').value;
    if (!name) { alert('Choose a project to load.'); return; }
    const map = loadProjectsMap();
    const p = map[name];
    if (!p) { alert('Project not found.'); return; }
    lines = p.lines || [];
    drawingMode = p.drawingMode || 'vertical';
    strokeColor = p.strokeColor || '#38BDF8';
    showGrid = !!p.showGrid;
    // update UI states
    document.querySelectorAll('.tool-options .btn-tool').forEach(b=>b.classList.remove('active'));
    const tb = document.querySelector(`.tool-options .btn-tool[data-tool="${drawingMode}"]`);
    if (tb) tb.classList.add('active');
    document.querySelectorAll('.color-dot').forEach(d=>d.classList.remove('active'));
    const cd = document.querySelector(`.color-dot[data-color="${strokeColor}"]`);
    if (cd) cd.classList.add('active');
    updateStatus(); redraw(); speakText('Project loaded.');
  });

  document.getElementById('delete-project').addEventListener('click', () => {
    const name = document.getElementById('project-list').value;
    if (!name) { alert('Choose a project to delete.'); return; }
    if (!confirm(`Delete project "${name}"? This cannot be undone.`)) return;
    const map = loadProjectsMap();
    delete map[name];
    saveProjectsMap(map);
    refreshProjectList();
    speakText('Project deleted.');
  });

  document.getElementById('export-project').addEventListener('click', () => {
    const name = (document.getElementById('project-name').value || '').trim() || ('project_' + new Date().toISOString());
    const payload = { meta: { name, exportedAt: new Date().toISOString() }, data: { lines, drawingMode, strokeColor, showGrid } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${name}.archikids.json`;
    link.click();
  });

  document.getElementById('import-file').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const rdr = new FileReader();
    rdr.onload = () => {
      try {
        const obj = JSON.parse(rdr.result);
        if (obj && obj.data) {
          lines = obj.data.lines || [];
          drawingMode = obj.data.drawingMode || 'vertical';
          strokeColor = obj.data.strokeColor || '#38BDF8';
          showGrid = !!obj.data.showGrid;
          refreshProjectList();
          redraw();
          speakText('Project imported.');
        } else {
          alert('Invalid project file.');
        }
      } catch (err) { alert('Could not parse file.'); }
    };
    rdr.readAsText(f);
    e.target.value = '';
  });

  // Initialize project list
  refreshProjectList();

  // ----------------------
  // Challenges logic (simple)
  // ----------------------
  function checkChallenge(num, selectEl, feedbackEl) {
    const val = selectEl.value;
    if (!val) { feedbackEl.innerText = ''; feedbackEl.className = 'feedback-msg'; return; }
    if (val === 'correct') {
      feedbackEl.innerText = "🎉 Perfect Choice! You solved the client's problem!";
      feedbackEl.className = "feedback-msg correct";
      speakText("Great job! That is the correct architectural line solution!");
    } else {
      feedbackEl.innerText = "❌ Try again! Think about which line fights this force best.";
      feedbackEl.className = "feedback-msg wrong";
      speakText("Not quite. Think about which line stops sway or spreads weight best.");
    }
  }
  [['c1-select','c1-fb'],['c2-select','c2-fb'],['c3-select','c3-fb']].forEach(([sel,fb])=>{
    const s = document.getElementById(sel), f = document.getElementById(fb);
    s.addEventListener('change', ()=> checkChallenge(0, s, f));
  });

  // ----------------------
  // Quiz logic
  // ----------------------
  const qAnswered = {1:false,2:false,3:false};
  document.querySelectorAll('.quiz-options .option-btn').forEach(btn=>{
    btn.addEventListener('click', () => {
      const q = parseInt(btn.dataset.q,10);
      const isCorrect = btn.dataset.correct === 'true';
      btn.parentElement.querySelectorAll('.option-btn').forEach(b=>b.disabled=true);
      if (isCorrect) {
        btn.classList.add('correct'); qAnswered[q]=true; speakText('Correct answer!');
      } else {
        btn.classList.add('wrong'); speakText('Oops, try remembering the line superpowers!');
      }
      if (qAnswered[1] && qAnswered[2] && qAnswered[3]) {
        document.getElementById('cert-card').style.display = 'block';
        speakText("Congratulations! You passed the Knowledge Check and earned your Junior Architect Certificate!");
      }
    });
  });

  document.getElementById('print-cert').addEventListener('click', ()=> window.print());

  // ----------------------
  // PWA: register service worker
  // ----------------------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js').catch(err => {
        console.warn('SW registration failed:', err);
      });
    });
  }

  // ----------------------
  // Init app
  // ----------------------
  (function init() {
    renderLandmark();
    updateStatus();
    redraw();
  })();

})();