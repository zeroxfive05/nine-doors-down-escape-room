// NINE DOORS DOWN — render. Brass vault + teal floodwater + amber lamps.
// The screenshot is the product: giant door, rising water, huge HUD numbers.

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function doorSVG() {
  const ch = chamber(), open = S.mode === 'won' || S.chamberLocks >= 3;
  const wheelRot = S.locksOpen * 40;
  let beam = '';
  if (S.chamber === 7) {
    const m = S.puz.mirrors, ok = S.puz.locked;
    beam = `<line x1="60" y1="90" x2="200" y2="150" stroke="#ffd76a" stroke-width="5" opacity=".9"/>
      <line x1="200" y1="150" x2="330" y2="${ok[1] ? 150 : 210}" stroke="#ffd76a" stroke-width="5" opacity="${ok[0] ? .95 : .35}"/>
      <line x1="330" y1="${ok[1] ? 150 : 210}" x2="470" y2="${ok[1] ? 90 : 260}" stroke="#ffd76a" stroke-width="5" opacity="${ok[1] ? .95 : .3}"/>
      ${m.map((a, i) => `<g transform="translate(${200 + i * 130},${150 + (i === 1 && !ok[1] ? 60 : 0)}) rotate(${a})"><rect x="-34" y="-6" width="68" height="12" rx="6" fill="${ok[i] ? '#7dffb0' : '#cfe8ff'}" stroke="#8a6a2f" stroke-width="3"/></g>
      <text x="${200 + i * 130}" y="${205 + (i === 1 && !ok[1] ? 60 : 0)}" class="svg-lab">${a}°${ok[i] ? ' ✓' : ''}</text>`).join('')}
      <circle cx="60" cy="90" r="16" fill="#ffd76a"/><text x="60" y="66" class="svg-lab">LAMP</text>
      <circle cx="470" cy="90" r="15" fill="${ok.every(Boolean) ? '#7dffb0' : '#123'}" stroke="#ffd76a" stroke-width="4"/><text x="470" y="66" class="svg-lab">SENSOR</text>`;
  }
  return `<svg viewBox="0 0 540 430" class="door-svg" role="img" aria-label="Chamber door">
    <defs>
      <radialGradient id="lamp" cx="50%" cy="18%" r="75%"><stop offset="0%" stop-color="#ffe9b0" stop-opacity=".55"/><stop offset="60%" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient>
      <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c476"/><stop offset=".5" stop-color="#9a742f"/><stop offset="1" stop-color="#d9ae55"/></linearGradient>
      <linearGradient id="steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4a52"/><stop offset="1" stop-color="#12262c"/></linearGradient>
    </defs>
    <rect width="540" height="430" fill="url(#steel)"/>
    ${[40, 120, 200, 280, 360].map(y => `<line x1="0" y1="${y}" x2="540" y2="${y}" stroke="#0a181d" stroke-width="3" opacity=".6"/>`).join('')}
    <rect width="540" height="430" fill="url(#lamp)"/>
    <path d="M30 430 V60 h34 v370 M476 430 V60 h34 v370" fill="#17333b" stroke="#c9973f" stroke-width="3"/>
    ${[90, 170, 250, 330].map(y => `<circle cx="47" cy="${y}" r="7" fill="url(#brass)"/><circle cx="493" cy="${y}" r="7" fill="url(#brass)"/>`).join('')}
    <circle cx="47" cy="60" r="13" fill="#ffb84c"/><circle cx="493" cy="60" r="13" fill="#ffb84c"/>
    <g transform="translate(270,215)">
      <circle r="152" fill="#0d2027" stroke="url(#brass)" stroke-width="14"/>
      <circle r="128" fill="${open ? '#bfe8ff' : '#1b3942'}" stroke="#6e5322" stroke-width="5"/>
      ${open ? '<path d="M-128 128 L0 -128 L128 128 Z" fill="#eaf7ff" opacity=".85"/><text y="-30" class="svg-big">☀️</text><text y="42" class="svg-door">DAYLIGHT</text>'
             : `<text y="-58" class="svg-icon">${ch.icon}</text>
                <g transform="rotate(${wheelRot})"><circle r="62" fill="none" stroke="url(#brass)" stroke-width="13"/>
                ${[0, 60, 120].map(a => `<line x1="${-62 * Math.cos(a * Math.PI / 180)}" y1="${-62 * Math.sin(a * Math.PI / 180)}" x2="${62 * Math.cos(a * Math.PI / 180)}" y2="${62 * Math.sin(a * Math.PI / 180)}" stroke="url(#brass)" stroke-width="11"/>`).join('')}</g>
                <circle r="17" fill="url(#brass)"/>
                <text y="104" class="svg-door">DOOR ${ch.n} · ${'🔓'.repeat(S.chamberLocks)}${'🔒'.repeat(3 - S.chamberLocks)}</text>`}
    </g>
    ${beam}
    <text x="270" y="34" class="svg-title">${ch.n}. ${ch.name}</text>
  </svg>`;
}
function minimap() {
  return `<div class="minimap" aria-label="Nine doors progress">${CHAMBERS.map(c => {
    const cls = c.n < S.chamber || S.won ? 'done' : c.n === S.chamber ? 'now' : 'todo';
    return `<div class="mm ${cls}"><span>${c.n}</span><small>${c.n < S.chamber || S.won ? 'OPEN' : c.n === S.chamber ? 'YOU' : '🔒'}</small></div>`;
  }).join('<div class="mm-link"></div>')}</div>`;
}
function puzzleHTML() {
  const P = S.puz, ch = S.chamber;
  if (ch === 1) return `<div class="puz-label">BRASS KEYPAD — click tumblers (or select + type digits)</div>
    <div class="tumblers">${P.tumblers.map((d, i) => `<button class="tumbler ${P.locked[i] ? 'locked' : ''} ${P.sel === i ? 'sel' : ''}" data-act="tumbler" data-val="${i}">${d}<small>${P.locked[i] ? '🔓 LOCKED' : 'TUMBLER ' + (i + 1)}</small></button>`).join('')}</div>
    <div class="digits">${[0,1,2,3,4,5,6,7,8,9].map(d => `<button class="digit" data-act="digit" data-val="${d}">${d}</button>`).join('')}</div>`;
  if (ch === 2) return `<div class="puz-label">SIGNAL PADS — sequence ${P.pos}/6 ${P.seq.map((s, i) => `<span class="${i < P.pos ? 'seq-done' : ''}">${i < P.pos ? s : '·'}</span>`).join(' ')}</div>
    <div class="pads">${SYMBOLS.map(s => `<button class="pad ${P.flash === s ? 'flash' : ''}" data-act="symbol" data-val="${s}">${s}</button>`).join('')}</div>`;
  if (ch === 3) {
    const spots = [['key','🗝️','CRATE — take Brass Key'],['oil','🛢️','HINGE — oil it'],['crank','⚙️','WHEEL — fit crank & turn']];
    return `<div class="puz-label">SEARCH & USE — manual order: KEY → OIL → CRANK</div>
    <div class="hotspots">${spots.map(([id, icon, label], i) => `<button class="hotspot ${P.taken.includes(id) ? 'done' : ''} ${P.stage === i ? 'next' : ''}" data-act="hotspot" data-val="${id}"><span>${icon}</span>${label}<small>${P.taken.includes(id) ? '✓ DONE' : P.stage === i ? '◀ NEXT' : 'waiting'}</small></button>`).join('')}</div>`;
  }
  if (ch === 4) return `<div class="puz-label">CIPHER DIALS — carved N H B, shift back 3</div>
    <div class="tumblers">${P.dials.map((d, i) => `<button class="tumbler letter ${P.locked[i] ? 'locked' : ''} ${P.sel === i ? 'sel' : ''}" data-act="dial" data-val="${i}">${LETTERS[d]}<small>${P.locked[i] ? '🔓 LOCKED' : 'DIAL ' + (i + 1) + ' · click +'}</small></button>`).join('')}</div>
    <div class="puz-note">A→Z wheel: each click steps one letter forward. N→…→K is 23 steps, or think: −3.</div>`;
  if (ch === 5) return `<div class="puz-label">VALVES — open LOWEST → HIGHEST pressure (${P.pos}/4)</div>
    <div class="valves">${P.valves.map(v => `<button class="valve ${P.open.includes(v.id) ? 'open' : ''}" data-act="valve" data-val="${v.id}"><span class="wheel">☸️</span>VALVE ${v.id}<b>${v.psi} psi</b><small>${P.open.includes(v.id) ? '✓ OPEN' : 'closed'}</small></button>`).join('')}</div>`;
  if (ch === 6) return `<div class="puz-label">BALLAST SCALE — pan ${P.sum} kg / 27 kg</div>
    <div class="scale"><div class="pan ${P.sum === 27 ? 'balanced' : ''}">${P.pan.length ? P.pan.map(w => `<span>${w}kg</span>`).join('') : '<em>empty pan</em>'}</div>
    <div class="beam-bar"><div style="width:${Math.min(100, P.sum / 27 * 100)}%"></div></div></div>
    <div class="weights">${P.weights.map(w => `<button class="weight ${P.pan.includes(w) ? 'on' : ''}" data-act="weight" data-val="${w}">${w}<small>kg</small></button>`).join('')}</div>`;
  if (ch === 7) return `<div class="puz-label">MIRRORS — click to rotate 45° · target 45° · 90° · 45°</div>
    <div class="tumblers">${P.mirrors.map((a, i) => `<button class="tumbler mirror ${P.locked[i] ? 'locked' : ''}" data-act="mirror" data-val="${i}"><span class="mirror-bar" style="transform:rotate(${a}deg)"></span>${a}°<small>${P.locked[i] ? '🔓 BEAM SET' : 'MIRROR ' + (i + 1)}</small></button>`).join('')}</div>
    <div class="puz-note">Watch the beam in the shaft: lamp → mirror 1 → 2 → 3 → sensor eye.</div>`;
  if (ch === 8) return `<div class="puz-label">LETTER TILES — spell the captain’s word (${P.pos}/6)</div>
    <div class="word-slots">${P.word.split('').map((c, i) => `<span class="${i < P.pos ? 'filled' : ''}">${i < P.pos ? c : '?'}</span>`).join('')}</div>
    <div class="tiles">${P.tiles.map((c, i) => `<button class="tile ${P.used.includes(i) ? 'used' : ''}" data-act="tile" data-val="${i}">${c}</button>`).join('')}</div>`;
  // final
  const names = ['SEAL I · first archive digit', 'SEAL II · first signal symbol', 'SEAL III · cipher password'];
  return `<div class="puz-label">THREE SEALS — set each dial, then ENGAGE</div>
    <div class="seals">${P.seals.map((v, i) => `<div class="seal ${P.locked[i] ? 'locked' : ''} ${P.sel === i ? 'sel' : ''}">
      <small>${names[i]}</small><button class="seal-dial" data-act="seal-dial" data-val="${i}">${P.opts[i][v]}</button>
      <button class="engage" data-act="seal-engage" data-val="${i}">${P.locked[i] ? '🔓 ENGAGED' : 'ENGAGE'}</button></div>`).join('')}</div>`;
}
function overlayHTML() {
  if (S.mode === 'cover') return `<div class="overlay cover">
    <div class="cover-kicker">🌊 THE VAULT IS FLOODING · 12:00 ON THE CLOCK</div>
    <h1>NINE DOORS<br>DOWN</h1>
    <p class="cover-sub">Escape a drowned brass vault through <b>9 chambers</b> and <b>27 locks</b>.<br>
    Every lock you open <b class="gold">rewinds the Flood Clock</b> and drops the water.<br>
    Every wrong answer makes it surge.</p>
    <div class="cover-stats"><span>🚪 9 CHAMBERS</span><span>🔐 27 LOCKS</span><span>🧰 18 TOOLS</span><span>🔡 6 CIPHER DIALS</span><span>🌊 4 FLOODGATES</span><span>🏆 12 ACHIEVEMENTS</span></div>
    <button class="big-btn" data-act="start">▶ &nbsp;ENTER THE VAULT</button>
    <p class="cover-keys">Mouse / touch / keyboard — digits, arrows, Enter · H hint · J journal · P pause · M mute</p></div>`;
  if (S.mode === 'upgrade') return `<div class="overlay"><h2>🚪 DOOR ${S.chamber} OPEN — CHOOSE 1 UPGRADE</h2>
    <p class="ov-sub">Locks ${S.locksOpen}/27 · Flood Clock ${fmtTime(S.timeLeft)} · Water ${waterPct()}% · Score ${S.score.toLocaleString()}</p>
    <div class="upgrade-row">${S.upgradeChoices.map((u, i) => `<button class="upgrade" data-act="upgrade" data-val="${i}"><span>${u.icon}</span><b>${u.name}</b><small>${u.desc}</small></button>`).join('')}</div></div>`;
  if (S.mode === 'paused') return `<div class="overlay"><h2>⏸ PAUSED</h2><p class="ov-sub">The water waits. For now.</p>
    <button class="big-btn" data-act="pause">▶ RESUME</button><button class="ghost-btn" data-act="restart">↻ RESTART RUN</button></div>`;
  if (S.mode === 'won') return `<div class="overlay victory"><div class="cover-kicker">☀️ DAYLIGHT · DRY AIR · ESCAPE</div>
    <h1 class="win-title">YOU ESCAPED!</h1>
    <div class="win-stats">
      <div><b>${S.score.toLocaleString()}</b><small>SCORE</small></div>
      <div><b>${fmtTime(S.timeLeft)}</b><small>AIR TO SPARE</small></div>
      <div><b>27/27</b><small>LOCKS OPEN</small></div>
      <div><b>${S.achievements.length}/12</b><small>ACHIEVEMENTS</small></div>
      <div><b>${S.inventory.length}/18</b><small>TOOLS CARRIED</small></div>
      <div><b>${S.mistakes}</b><small>WATER SURGES</small></div>
    </div>
    <p class="ov-sub">Upgrades taken: ${S.upgrades.join(' · ') || 'none'} · Hints used: ${S.hintsUsed}</p>
    <button class="big-btn" data-act="restart">↻ &nbsp;DIVE AGAIN</button></div>`;
  if (S.mode === 'lost') return `<div class="overlay"><h1 class="lose-title">🌊 DROWNED</h1>
    <p class="ov-sub">The vault filled at Chamber ${S.chamber}/9 with ${S.locksOpen}/27 locks open.<br>Score ${S.score.toLocaleString()} · ${S.mistakes} surges · ${S.hintsUsed} hints</p>
    <button class="big-btn" data-act="restart">↻ &nbsp;TRY AGAIN</button></div>`;
  if (S.mode === 'progress') return `<div class="overlay progress-ov"><h2>🗺️ VAULT PROGRESS — ${S.locksOpen}/27 LOCKS</h2>
    ${minimap()}
    <div class="prog-cols">
      <div><h3>🏆 ACHIEVEMENTS ${S.achievements.length}/12</h3><div class="ach-grid">${ACHIEVEMENTS.map(a => `<span class="${S.achievements.includes(a[0]) ? 'got' : 'miss'}" title="${esc(a[3])}">${a[1]} ${a[2]}</span>`).join('')}</div></div>
      <div><h3>⬆️ UPGRADES TAKEN</h3>${S.upgrades.map(u => `<div class="prog-line">✓ ${u}</div>`).join('') || '<div class="prog-line">none yet</div>'}
      <h3>🌊 FLOODGATES ${S.floodgatesPassed}/4</h3><div class="prog-line">${'🌊'.repeat(S.floodgatesPassed)}${'·'.repeat(4 - S.floodgatesPassed)} sealed</div>
      <h3>🧰 TOOLS ${S.inventory.length}/18</h3><div class="prog-line">${S.inventory.join(' · ')}</div></div>
    </div></div>`;
  return '';
}
function render() {
  const ch = chamber(), water = waterPct();
  const danger = S.timeLeft <= 90 && S.mode === 'playing';
  $('app').innerHTML = `
  <header class="hud">
    <div class="brand">🚪 NINE DOORS DOWN</div>
    <div class="hud-box flood ${danger ? 'danger' : ''}"><small>🌊 FLOOD CLOCK</small><b id="hud-time">${fmtTime(S.timeLeft)}</b></div>
    <div class="hud-box"><small>WATER LEVEL</small><b id="hud-water">${water}%</b><div class="water-bar"><div id="water-fill" style="width:${water}%"></div></div></div>
    <div class="hud-box"><small>CHAMBER</small><b>${S.chamber}/9</b></div>
    <div class="hud-box"><small>🔐 LOCKS</small><b>${S.locksOpen}/27</b></div>
    <div class="hud-box"><small>⭐ SCORE</small><b>${S.score.toLocaleString()}</b></div>
    <div class="hud-btns">
      <button data-act="hint" title="Hint (H) — 30s${S.freeHints ? ', ' + S.freeHints + ' free' : ''}">💡${S.freeHints ? '×' + S.freeHints : ''}</button>
      <button data-act="journal" title="Journal (J)">📓</button>
      <button data-act="pause" title="Pause (P)">${S.mode === 'paused' ? '▶' : '⏸'}</button>
      <button data-act="mute" title="Mute (M)">${S.muted ? '🔇' : '🔊'}</button>
      <button data-act="restart" title="Restart">↻</button>
    </div>
  </header>
  <main>
    <section class="scene">
      ${doorSVG()}
      <div class="water" id="water-layer" style="height:${Math.max(6, water * 0.72)}%"><div class="wave"></div><span class="water-lab">🌊 WATER ${water}% — ${danger ? 'HURRY!' : 'rising…'}</span></div>
      ${S.lastEvent ? `<div class="event-banner">${esc(S.lastEvent)}</div>` : ''}
    </section>
    <aside class="panel">
      <div class="ch-head"><span class="ch-icon">${ch.icon}</span><div><h2>CHAMBER ${ch.n}/9</h2><h3>${ch.name}</h3></div>
      <div class="ch-locks">${'🔓'.repeat(S.chamberLocks)}${'🔒'.repeat(3 - S.chamberLocks)}<small>${S.chamberLocks}/3 locks</small></div></div>
      <p class="story">${esc(ch.story)}</p>
      <div class="clue">📜 ${esc(ch.clue)}</div>
      ${S.hintText ? `<div class="hint-box">💡 ${esc(S.hintText)}</div>` : ''}
      ${puzzleHTML()}
      <div class="message">${esc(S.message)}</div>
      <div class="rewind-note">⏪ Each lock rewinds the Flood Clock +${S.rewindBonus}s · wrong answer −${S.wrongPenalty}s surge</div>
    </aside>
  </main>
  <footer>
    <div class="inventory"><span class="inv-lab">🧰 TOOLS ${S.inventory.length}/18</span>
      ${TOOLS.map(([icon, name]) => `<span class="tool ${S.inventory.includes(name) ? 'have' : ''}" title="${name}">${icon}</span>`).join('')}
      <span class="inv-names">${S.inventory.slice(-3).join(' · ')}</span></div>
    ${minimap()}
  </footer>
  ${S.showJournal ? `<div class="journal"><h3>📓 VAULT JOURNAL <button data-act="journal">✕</button></h3>${S.journal.map(j => `<p>• ${esc(j)}</p>`).join('')}
    <p>• Seals so far: first archive digit <b>4</b> · first signal <b>▲</b> · cipher word <b>KEY</b> (once earned).</p></div>` : ''}
  ${overlayHTML()}`;
}
function boot() {
  onRender(render);
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    act(b.dataset.act, b.dataset.val);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') e.preventDefault();
    key(e.key);
  });
  let last = performance.now(), acc = 0;
  setInterval(() => {
    const now = performance.now(), dt = Math.min(0.5, (now - last) / 1000); last = now;
    if (S.mode !== 'playing' || SHOT) return;
    tick(dt); acc += dt;
    const t = $('hud-time'), w = $('hud-water'), f = $('water-fill'), layer = $('water-layer');
    if (t) t.textContent = fmtTime(S.timeLeft);
    const water = waterPct();
    if (w) w.textContent = water + '%';
    if (f) f.style.width = water + '%';
    if (layer) layer.style.height = Math.max(6, water * 0.72) + '%';
    // Never full-render on tick: replacing the DOM between mouse press and
    // release swallows real clicks (caught by the input canary).
  }, 200);
  render();
}
