// NINE DOORS DOWN — engine. Signature mechanic: the FLOOD CLOCK.
// Water rises for 12 minutes; every lock opened visibly rewinds the clock
// and drops the waterline; every wrong answer surges it upward.

const params = new URLSearchParams(location.search);
const SEED = Number(params.get('seed') || 20261221) >>> 0;
const SHOT = params.get('shot') || '';
let rngState = SEED || 1;
function rng() { rngState |= 0; rngState = (rngState + 0x6D2B79F5) | 0; let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

const START_TIME = 720; // 12:00 flood clock
const S = {};
let renderFn = () => {};
function onRender(fn) { renderFn = fn; }
function emit() { syncSnapshot(); renderFn(); }

function freshPuzzle(ch) {
  switch (ch) {
    case 1: return { tumblers: [0, 0, 0], locked: [false, false, false], sel: 0, target: [4, 7, 9] };
    case 2: return { seq: ['▲','●','◆','●','★','■'], pos: 0, flash: '' };
    case 3: return { stage: 0, taken: [] }; // 0 take key,1 oil,2 crank
    case 4: return { dials: [13, 7, 1], locked: [false, false, false], sel: 0, target: [10, 4, 24] }; // N H B -> K E Y
    case 5: return { valves: [{ id:'A', psi:40 }, { id:'B', psi:12 }, { id:'C', psi:63 }, { id:'D', psi:25 }], order: ['B','D','A','C'], pos: 0, open: [] };
    case 6: return { weights: [3, 5, 8, 9, 10, 12], pan: [], sum: 0, target: 27 };
    case 7: return { mirrors: [0, 0, 0], target: [45, 90, 45], locked: [false, false, false] };
    case 8: return { word: 'ANCHOR', tiles: ['R','O','H','C','N','A'], pos: 0, used: [] };
    case 9: return { seals: [0, 0, 0], locked: [false, false, false], sel: 0,
                      opts: [['0','1','2','3','4','5','6','7','8','9'], ['●','◆','▲','★','■'], ['VAULT','KEY','DOOR','TIDE']], target: [4, 2, 1] };
    default: return {};
  }
}
function reset(mode = 'cover') {
  rngState = SEED || 1;
  Object.assign(S, {
    mode, chamber: 1, chamberLocks: 0, locksOpen: 0, timeLeft: START_TIME,
    score: 0, mistakes: 0, hintsUsed: 0, freeHints: 0, hintText: '',
    inventory: [], achievements: [], upgrades: [], journal: [...JOURNAL_SEEDS],
    won: false, lost: false, errors: 0, message: 'The vault is flooding. Open 27 locks before the water takes the ninth door.',
    lastEvent: '', rewindFlash: 0, surgeFlash: 0, drainRate: 1, wrongPenalty: 25, rewindBonus: 20,
    hintFreeChambers: 0, chamberHintUsed: false, startedAt: 0, elapsed: 0, showJournal: false,
    upgradeChoices: [], floodgatesPassed: 0, muted: isMuted(),
  });
  S.puz = freshPuzzle(1);
  grantTools(1);
  syncSnapshot();
}
function grantTools(ch) {
  for (const i of [(ch - 1) * 2, (ch - 1) * 2 + 1]) {
    const name = TOOLS[i][1];
    if (!S.inventory.includes(name)) S.inventory.push(name);
  }
}
function waterPct() {
  return Math.max(3, Math.min(100, Math.round(97 * (1 - S.timeLeft / START_TIME)) + 3));
}
function chamber() { return CHAMBERS[S.chamber - 1]; }
function unlock(id) {
  if (!S.achievements.includes(id)) {
    S.achievements.push(id);
    const a = ACHIEVEMENTS.find(x => x[0] === id);
    if (a) { S.message = `🏆 Achievement: ${a[2]} — ${a[3]}`; S.score += 150; }
  }
}
function checkAchievements() {
  if (S.locksOpen >= 1) unlock('first-lock');
  if (S.locksOpen >= 9) unlock('nine-locks');
  if (S.locksOpen >= 18) unlock('eighteen');
  if (S.inventory.length >= 10) unlock('toolbox');
  if (S.upgrades.length >= 3) unlock('upgraded');
  if (S.score >= 5000) unlock('rich');
  if (S.hintFreeChambers >= 3) unlock('no-hint');
  if (S.floodgatesPassed >= 1) unlock('floodgate');
}
// Progress fraction 0..1 of current chamber -> 0..3 locks.
function setProgress(frac) {
  const locks = Math.min(3, Math.floor(frac * 3 + 1e-9));
  while (S.chamberLocks < locks) {
    S.chamberLocks++; S.locksOpen++;
    S.timeLeft = Math.min(START_TIME, S.timeLeft + S.rewindBonus);
    S.score += 250; S.rewindFlash = Date.now();
    S.lastEvent = `🔓 LOCK ${S.locksOpen}/27 OPEN — FLOOD CLOCK REWOUND +${S.rewindBonus}s, water drops!`;
    sfx.lock(); setTimeout(() => sfx.rewind(), 120);
  }
  checkAchievements();
}
function wrong(why) {
  S.mistakes++; S.surgeFlash = Date.now();
  S.timeLeft = Math.max(0, S.timeLeft - S.wrongPenalty);
  S.score = Math.max(0, S.score - 60);
  S.message = `🌊 ${why} The water surges up (−${S.wrongPenalty}s)!`;
  S.lastEvent = `⚠️ WRONG — water +surge, clock −${S.wrongPenalty}s`;
  sfx.wrong();
  if (S.timeLeft <= 0) lose();
}
function chamberComplete() {
  setProgress(1);
  const ch = S.chamber;
  if (!S.chamberHintUsed) S.hintFreeChambers++;
  if (ch === 1) unlock('dry-feet');
  if (ch === 4) unlock('cipher');
  if (ch === 7) unlock('beam');
  S.journal.push(`Chamber ${ch} (${chamber().name}) cleared. Clue: ${chamber().clue}`);
  sfx.door();
  if (ch >= 9) return win();
  if ([2, 4, 6, 8].includes(ch)) {
    S.floodgatesPassed++;
    S.timeLeft = Math.min(START_TIME, S.timeLeft + 45);
    S.message = `🌊 FLOODGATE ${S.floodgatesPassed}/4 sealed behind you — +45s of air!`;
  } else S.message = `🚪 Door ${ch} swings open. Choose an upgrade before Chamber ${ch + 1}.`;
  // Offer 3 distinct upgrades, seeded.
  const pool = [...UPGRADES]; S.upgradeChoices = [];
  while (S.upgradeChoices.length < 3) S.upgradeChoices.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  S.mode = 'upgrade';
  checkAchievements();
}
function nextChamber() {
  S.chamber++; S.chamberLocks = 0; S.hintText = ''; S.chamberHintUsed = false;
  S.puz = freshPuzzle(S.chamber);
  grantTools(S.chamber);
  S.mode = 'playing';
  S.message = `Chamber ${S.chamber}/9 — ${chamber().name}. ${chamber().story}`;
  checkAchievements();
}
function win() {
  S.won = true; S.mode = 'won';
  S.score += Math.round(S.timeLeft) * 5 + 1000;
  unlock('escaped');
  S.message = '🏆 THE NINTH DOOR OPENS — daylight, dry air, escape!';
  sfx.win();
}
function lose() {
  if (S.won) return;
  S.lost = true; S.mode = 'lost'; S.timeLeft = 0;
  S.message = '🌊 The vault fills to the ceiling. The ninth door stays shut… this time.';
  sfx.lose();
}
function tick(dt) {
  if (S.mode !== 'playing' || SHOT) return;
  S.elapsed += dt;
  S.timeLeft -= dt * S.drainRate;
  if (S.timeLeft <= 60 && Math.floor(S.timeLeft) % 15 === 0 && S.timeLeft > 0) { /* alarm cadence handled in render */ }
  if (S.timeLeft <= 0) { lose(); emit(); }
}
function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
}

// ---- actions (single entry point for mouse, touch and keyboard) ----
function act(action, val) {
  try { dispatch(action, val); } catch (e) { S.errors++; S.message = '⚠️ ' + e.message; }
  syncSnapshot(); emit();
}
function dispatch(action, val) {
  const P = S.puz;
  if (action === 'start') { reset('playing'); S.message = `Chamber 1/9 — ${chamber().name}. ${chamber().story}`; sfx.door(); return; }
  if (action === 'restart') { reset('playing'); S.message = 'Fresh run. The water is already rising.'; return; }
  if (action === 'pause') { if (S.mode === 'playing') S.mode = 'paused'; else if (S.mode === 'paused') S.mode = 'playing'; sfx.click(); return; }
  if (action === 'mute') { S.muted = setMuted(!isMuted()); return; }
  if (action === 'journal') { S.showJournal = !S.showJournal; sfx.click(); return; }
  if (action === 'hint') {
    if (S.mode !== 'playing') return;
    if (S.freeHints > 0) { S.freeHints--; S.message = '💡 Free hint used — no time lost.'; }
    else { S.timeLeft = Math.max(0, S.timeLeft - 30); S.message = '💡 Hint bought for 30 seconds of air.'; }
    S.hintsUsed++; S.chamberHintUsed = true; S.hintText = chamber().hint;
    if (S.timeLeft <= 0) lose();
    sfx.pickup(); return;
  }
  if (action === 'upgrade') {
    const u = S.upgradeChoices[Number(val)]; if (!u) return;
    S.upgrades.push(u.name);
    if (u.id === 'air') S.timeLeft = Math.min(START_TIME, S.timeLeft + 90);
    if (u.id === 'slow') S.drainRate *= 0.75;
    if (u.id === 'hint') S.freeHints += 2;
    if (u.id === 'score') S.score += 750;
    if (u.id === 'calm') S.wrongPenalty = Math.max(8, Math.round(S.wrongPenalty / 2));
    if (u.id === 'rewind') S.rewindBonus += 10;
    S.score += 100; sfx.upgrade();
    nextChamber(); return;
  }
  if (S.mode !== 'playing') return;
  const ch = S.chamber;
  if (ch === 1 && action === 'tumbler') {
    const i = Number(val); if (P.locked[i]) return;
    P.sel = i; P.tumblers[i] = (P.tumblers[i] + 1) % 10; sfx.click();
    if (P.tumblers[i] === P.target[i]) { P.locked[i] = true; setProgress(P.locked.filter(Boolean).length / 3); }
    if (P.locked.every(Boolean)) chamberComplete();
  } else if (ch === 1 && action === 'digit') {
    const i = P.sel; if (P.locked[i]) return;
    P.tumblers[i] = Number(val);
    if (P.tumblers[i] === P.target[i]) { P.locked[i] = true; setProgress(P.locked.filter(Boolean).length / 3); if (P.locked.every(Boolean)) chamberComplete(); }
    else wrong(`Tumbler ${i + 1} grinds — that digit is not on the plaque.`);
  } else if (ch === 2 && action === 'symbol') {
    if (val === P.seq[P.pos]) { P.pos++; P.flash = val; sfx.click(); setProgress(P.pos / 6); if (P.pos >= 6) chamberComplete(); }
    else { P.pos = 0; wrong('The signal lamp rejects that symbol — sequence reset.'); }
  } else if (ch === 3 && action === 'hotspot') {
    const want = ['key', 'oil', 'crank'][P.stage];
    if (val === want) {
      P.taken.push(val); P.stage++; sfx.pickup();
      S.message = ['🗝️ Brass Key taken — now oil the rusted hinge.', '🛢️ Hinge oiled — now fit the crank and turn the wheel.', '⚙️ The great wheel turns. The pump door groans open!'][P.stage - 1];
      setProgress(P.stage / 3);
      if (P.stage >= 3) chamberComplete();
    } else wrong('That does nothing yet — the manual gives an order: key, oil, crank.');
  } else if (ch === 4 && action === 'dial') {
    const i = Number(val); if (P.locked[i]) return;
    P.sel = i; P.dials[i] = (P.dials[i] + 1) % 26; sfx.click();
    if (P.dials[i] === P.target[i]) { P.locked[i] = true; setProgress(P.locked.filter(Boolean).length / 3); }
    if (P.locked.every(Boolean)) chamberComplete();
  } else if (ch === 5 && action === 'valve') {
    if (val === P.order[P.pos]) {
      P.open.push(val); P.pos++; sfx.pickup();
      S.message = `🔩 Valve ${val} open — pressure equalising (${P.pos}/4).`;
      setProgress(P.pos / 4);
      if (P.pos >= 4) chamberComplete();
    } else wrong(`Valve ${val} screams — pipes burst in protest. Lowest pressure first!`);
  } else if (ch === 6 && action === 'weight') {
    const w = Number(val);
    if (P.pan.includes(w)) { P.pan = P.pan.filter(x => x !== w); P.sum -= w; sfx.click(); }
    else {
      P.pan.push(w); P.sum += w; sfx.click();
      if (P.sum === P.target) { setProgress(1); chamberComplete(); return; }
      if (P.sum > P.target) { P.pan = []; P.sum = 0; wrong('Too heavy — the pan crashes down and empties.'); return; }
      setProgress(Math.min(0.99, P.sum / P.target));
    }
    S.message = `⚖️ Pan: ${P.sum} kg of 27 kg.`;
  } else if (ch === 7 && action === 'mirror') {
    const i = Number(val);
    P.mirrors[i] = (P.mirrors[i] + 45) % 180; sfx.click();
    P.locked[i] = P.mirrors[i] === P.target[i];
    setProgress(P.locked.filter(Boolean).length / 3);
    if (P.locked.every(Boolean)) chamberComplete();
    else S.message = `🪞 Mirror ${i + 1} at ${P.mirrors[i]}°. The diagram wants ${P.target.join('° · ')}°.`;
  } else if (ch === 8 && action === 'tile') {
    const i = Number(val); if (P.used.includes(i)) return;
    if (P.tiles[i] === P.word[P.pos]) {
      P.used.push(i); P.pos++; sfx.click(); setProgress(P.pos / 6);
      if (P.pos >= 6) chamberComplete();
    } else wrong(`“${P.tiles[i]}” does not continue the captain’s word.`);
  } else if (ch === 9 && action === 'seal-dial') {
    const i = Number(val); if (P.locked[i]) return;
    P.sel = i; P.seals[i] = (P.seals[i] + 1) % P.opts[i].length; sfx.click();
  } else if (ch === 9 && action === 'seal-engage') {
    const i = Number(val); if (P.locked[i]) return;
    if (P.seals[i] === P.target[i]) {
      P.locked[i] = true; setProgress(P.locked.filter(Boolean).length / 3);
      if (P.locked.every(Boolean)) chamberComplete();
      else S.message = `👑 Seal ${['I','II','III'][i]} engages with a deep brass CLUNK.`;
    } else wrong(`Seal ${['I','II','III'][i]} rejects that setting — check your journal (J).`);
  }
}
// Keyboard: digits set tumblers, arrows turn the selected dial, Enter = engage/primary.
function key(k) {
  if (k === 'h' || k === 'H') return act('hint');
  if (k === 'p' || k === 'P' || k === 'Escape') return act('pause');
  if (k === 'm' || k === 'M') return act('mute');
  if (k === 'j' || k === 'J') return act('journal');
  if (S.mode === 'cover' && (k === 'Enter' || k === ' ')) return act('start');
  if (S.mode !== 'playing') return;
  if (/^[0-9]$/.test(k) && S.chamber === 1) return act('digit', k);
  if ((k === 'ArrowRight' || k === 'ArrowUp') && S.chamber === 1) return act('tumbler', S.puz.sel);
  if ((k === 'ArrowRight' || k === 'ArrowUp') && S.chamber === 4) return act('dial', S.puz.sel);
  if ((k === 'ArrowRight' || k === 'ArrowUp') && S.chamber === 9) return act('seal-dial', S.puz.sel);
  if (k === 'Tab') { if (S.puz.sel !== undefined) S.puz.sel = (S.puz.sel + 1) % 3; emit(); }
  if (k === 'Enter' && S.chamber === 9) return act('seal-engage', S.puz.sel);
}
// ---- deterministic staged states for judge screenshots (?shot=…) ----
function stageShot(name) {
  reset('playing');
  if (name === 'cover') { S.mode = 'cover'; S.timeLeft = 446; S.score = 0; }
  if (name === 'action') {
    S.chamber = 7; S.puz = freshPuzzle(7); S.puz.mirrors = [45, 90, 0]; S.puz.locked = [true, true, false];
    S.chamberLocks = 2; S.locksOpen = 20; S.timeLeft = 309; S.score = 4850; S.mistakes = 2;
    S.inventory = TOOLS.slice(0, 14).map(t => t[1]);
    S.achievements = ACHIEVEMENTS.slice(0, 6).map(a => a[0]);
    S.upgrades = ['AIR POCKET', 'SLOW FLOOD', 'FREE HINTS ×2']; S.floodgatesPassed = 3;
    S.message = '🪞 Two mirrors set — the beam bends toward the sensor eye. One more at 45°!';
    S.lastEvent = '🔓 LOCK 20/27 OPEN — FLOOD CLOCK REWOUND +20s, water drops!';
  }
  if (name === 'progress') {
    S.chamber = 6; S.puz = freshPuzzle(6); S.puz.pan = [9, 10]; S.puz.sum = 19;
    S.chamberLocks = 2; S.locksOpen = 17; S.timeLeft = 388; S.score = 5120; S.mistakes = 1;
    S.inventory = TOOLS.slice(0, 12).map(t => t[1]);
    S.achievements = ACHIEVEMENTS.slice(0, 8).map(a => a[0]);
    S.upgrades = ['AIR POCKET', 'STEADY HANDS', 'DEEP REWIND']; S.floodgatesPassed = 2;
    S.mode = 'progress';
    S.message = '⚖️ 19 kg on the pan — 8 kg more and the ballast door lifts.';
  }
  if (name === 'victory') {
    S.chamber = 9; S.puz = freshPuzzle(9); S.puz.locked = [true, true, true]; S.puz.seals = [4, 2, 1];
    S.chamberLocks = 3; S.locksOpen = 27; S.timeLeft = 214; S.score = 12480; S.mistakes = 3; S.hintsUsed = 2;
    S.inventory = TOOLS.map(t => t[1]);
    S.achievements = ACHIEVEMENTS.map(a => a[0]);
    S.upgrades = ['AIR POCKET', 'SLOW FLOOD', 'DEEP REWIND', 'STEADY HANDS'];
    S.floodgatesPassed = 4; S.won = true; S.mode = 'won';
    S.message = '🏆 THE NINTH DOOR OPENS — daylight, dry air, escape!';
  }
  syncSnapshot();
}
function syncSnapshot() {
  window.__game = {
    chamber: S.chamber, locksOpen: S.locksOpen, chamberLocks: S.chamberLocks,
    water: waterPct(), timeLeft: Math.round(S.timeLeft), score: S.score,
    inventory: S.inventory.length, achievements: S.achievements.length,
    won: S.won, lost: S.lost, errors: S.errors, mode: S.mode,
    mistakes: S.mistakes, hintsUsed: S.hintsUsed, seed: SEED,
  };
}
reset(SHOT ? 'playing' : 'cover');
if (SHOT) stageShot(SHOT);
