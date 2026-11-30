/* Classic Snake Games: LCD Snake. (c) 2026 One Lantern Media, LLC. All rights reserved.
   Mounts into every element with id="csg-game" (or class "csg-game"). Add class "csg-wait" so arrow keys steer only after the player clicks, taps or tabs into the game. No dependencies, no tracking, no cookies.
   Best scores and the Daily streak are kept in the player's own browser (localStorage); nothing is sent anywhere.
   v3 (29 Nov 2026): Daily uses the UTC date (same board worldwide), countdown, local streak, better share line, links on game over, #daily deep link. */
(function () {
  'use strict';
  var me = document.currentScript, BASE = me ? me.src.replace(/[^/]*(\?.*)?$/, '') : '';
  var SITE = 'https://classicsnakegames.com';
  var CSS = '.csg{--lcd:#C7F0D8;--ink:#1F2E22;--ink2:#3F5443;--case2:#1C4430;--deep:#0B1D12;--leaf:#7BE39A;--apple:#C8282F;--on:#E6F5EA;font:16px/1.5 "Atkinson Hyperlegible",system-ui,sans-serif;color:var(--on);max-width:440px;margin:0 auto}' +
    '.csg *{box-sizing:border-box}.csg-phone{background:var(--deep);padding:14px 14px 18px;border-radius:18px 18px 40px 18px}' +
    '.csg-modes{display:flex;gap:6px;margin-bottom:10px}.csg-modes button{flex:1;min-height:44px;font:600 16px "Pixelify Sans",system-ui;background:var(--case2);color:var(--on);border:2px solid transparent;cursor:pointer;border-radius:0}' +
    '.csg-modes button[aria-pressed="true"]{background:var(--lcd);color:var(--ink);border-color:var(--leaf)}' +
    '.csg-screen{background:var(--lcd);color:var(--ink);position:relative}.csg-bar{display:flex;justify-content:space-between;font:600 17px/1 "Pixelify Sans",system-ui;padding:9px 10px;border-bottom:3px solid var(--ink)}' +
    '.csg canvas{display:block;width:100%;height:auto;touch-action:none;image-rendering:pixelated}' +
    '.csg-over{position:absolute;inset:38px 0 0 0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:rgba(199,240,216,.94);padding:16px;gap:10px}' +
    '.csg-over[hidden]{display:none}.csg-over h2{font:600 30px/1.1 "Pixelify Sans",system-ui;margin:0;color:var(--ink)}.csg-over p{margin:0;color:var(--ink2);max-width:30ch}.csg-over img{width:84px;height:auto}' +
    '.csg-btn{min-height:48px;padding:10px 20px;font:700 17px "Atkinson Hyperlegible",system-ui;cursor:pointer;border:0;background:var(--apple);color:#fff;box-shadow:0 -3px 0 0 var(--apple),0 3px 0 0 var(--apple),-3px 0 0 0 var(--apple),3px 0 0 0 var(--apple);margin:3px}' +
    '.csg-btn.ink{background:var(--ink);box-shadow:0 -3px 0 0 var(--ink),0 3px 0 0 var(--ink),-3px 0 0 0 var(--ink),3px 0 0 0 var(--ink)}' +
    '.csg-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.csg-links[hidden]{display:none}.csg-links a{color:var(--ink);font-weight:700;font-size:15px;padding:8px 6px;min-height:44px;display:inline-flex;align-items:center}.csg-cd{font-size:14px;color:var(--ink2)}.csg-cd:empty{display:none}.csg-over.cmp{gap:4px;padding:8px 10px}.csg-over.cmp img{display:none}.csg-over.cmp h2{font-size:24px}.csg-over.cmp p{font-size:15px;line-height:1.35}.csg-over.cmp .csg-btn{min-height:44px;padding:6px 14px;font-size:16px}.csg-over.cmp .csg-links a{min-height:40px;padding:4px 6px}' +
    '.csg-pad{display:grid;grid-template-columns:repeat(3,64px);grid-template-rows:repeat(2,56px);gap:8px;justify-content:center;margin-top:14px}' +
    '.csg-pad button{background:var(--case2);color:var(--leaf);border:0;font:600 24px "Pixelify Sans",system-ui;cursor:pointer;border-radius:8px}' +
    '.csg-pad .u{grid-column:2}.csg-pad .l{grid-column:1;grid-row:2}.csg-pad .d{grid-column:2;grid-row:2}.csg-pad .r{grid-column:3;grid-row:2}' +
    '.csg-help{font-size:14px;color:#BFE3CB;text-align:center;margin:12px 0 0}.csg :focus-visible{outline:3px solid var(--leaf);outline-offset:3px}' +
    '.csg-sr{position:absolute;left:-9999px}@media (hover:hover) and (pointer:fine){.csg-pad{display:none}}';

  function addHead() {
    if (!document.getElementById('csg-css')) { var s = document.createElement('style'); s.id = 'csg-css'; s.textContent = CSS; document.head.appendChild(s); }
    if (!document.querySelector('link[href*="Pixelify"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Pixelify+Sans:wght@500;600;700&display=swap';
      document.head.appendChild(l);
    }
  }
  var HTML = '<div class="csg-phone"><div class="csg-modes" role="group" aria-label="Game mode">' +
    '<button type="button" data-m="classic" aria-pressed="true">Classic</button><button type="button" data-m="wrap" aria-pressed="false">Wrap</button><button type="button" data-m="daily" aria-pressed="false">Daily</button></div>' +
    '<div class="csg-screen"><div class="csg-bar"><span class="csg-score">SCORE 0000</span><span class="csg-hi">HI 0000</span></div>' +
    '<canvas width="340" height="340" aria-label="Snake game board"></canvas>' +
    '<div class="csg-over"><img alt="" src="' + BASE + 'mascot.png"><h2 class="csg-ot">Ready?</h2><p class="csg-op">Classic: the walls are solid. Press Start, Space, or swipe to begin.</p>' +
    '<p class="csg-cd"></p><div class="csg-row"><button class="csg-btn csg-start" type="button">Start</button><button class="csg-btn ink csg-share" type="button" hidden>Copy my result</button></div>' +
    '<div class="csg-row csg-links" hidden><a href="' + SITE + '/page/games">Find your next Snake</a><a href="' + SITE + '/page/articles/snake-game-history">Snake history</a></div></div></div>' +
    '<div class="csg-pad" aria-label="Direction buttons"><button class="u" type="button" aria-label="Up">&#9650;</button><button class="l" type="button" aria-label="Left">&#9664;</button><button class="d" type="button" aria-label="Down">&#9660;</button><button class="r" type="button" aria-label="Right">&#9654;</button></div>' +
    '<p class="csg-help">Arrow keys or WASD. Space pauses. Wrap: leave one edge, come back on the other. Daily: one new board a day, the same for everyone. Your streak stays in this browser only; clearing it resets the streak.</p></div><p class="csg-sr" aria-live="polite"></p>';

  function mount(root) {
    if (root.__csg) return; root.__csg = 1; root.classList.add('csg'); root.innerHTML = HTML;
    var q = function (s) { return root.querySelector(s); };
    var N = 17, C = 20, cv = q('canvas'), x = cv.getContext('2d'); cv.width = cv.height = N * C;
    var col = { lcd: '#C7F0D8', ink: '#1F2E22', grid: 'rgba(31,46,34,.07)', apple: '#C8282F', wall: '#3F5443' };
    var mode = 'classic', snake, dir, qd, apple, walls, score, timer, step, state = 'ready', seq, idx;
    function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
    function pad(n) { return String(n).padStart(4, '0'); }
    function ymd(d) { return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); }
    function now() { return window.__csgNow ? new Date(window.__csgNow) : new Date(); } // __csgNow: test hook for a mocked clock
    function today() { return ymd(now()); } // UTC date: the same Daily board everywhere at the same moment
    function localDay() { var d = now(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
    function dayNo() { var a = Date.UTC(2026, 11, 1), d = now(), b = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); return Math.floor((b - a) / 864e5) + 1; }
    function dayName() { var n = dayNo(); return n >= 1 ? 'Daily Snake #' + n : 'Daily Snake (preview)'; }
    function untilNext() { var d = now(), m = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - d.getTime(), h = Math.floor(m / 36e5), mi = Math.floor(m % 36e5 / 6e4); return 'New board in ' + (h ? h + 'h ' : '') + mi + 'm'; }
    function yesterday() { var d = now(); return ymd(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - 1))); }
    function carry() { var o = 'csg-hi-daily-' + localDay(), n = 'csg-hi-daily-' + today(); if (o !== n) { var a = +store(o) || 0, b = +store(n) || 0; if (a > b) store(n, a); } } // v2 kept Daily bests under the local date: carry today's over once
    function streak(sc) { var t = today(), last = +store('csg-daily-last') || 0, st = +store('csg-daily-streak') || 0; if (last !== t) { st = last === yesterday() ? st + 1 : 1; store('csg-daily-last', t); store('csg-daily-streak', st); } if (st > (+store('csg-daily-beststreak') || 0)) store('csg-daily-beststreak', st); if (sc > (+store('csg-daily-best') || 0)) store('csg-daily-best', sc); return st; }
    function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function hiKey() { return 'csg-hi-' + mode + (mode === 'daily' ? '-' + today() : ''); }
    function key(p) { return p[0] + ',' + p[1]; }
    function free(p) { if (walls[key(p)]) return false; for (var i = 0; i < snake.length; i++) if (snake[i][0] === p[0] && snake[i][1] === p[1]) return false; return true; }
    function makeWalls() {
      walls = {}; if (mode !== 'daily') return; var r = rng(today());
      for (var k = 0; k < 5; k++) {
        var len = 2 + Math.floor(r() * 3), hz = r() < .5, sx = 1 + Math.floor(r() * (N - 2)), sy = 1 + Math.floor(r() * (N - 2));
        for (var i = 0; i < len; i++) {
          var a = [hz ? sx + i : sx, hz ? sy : sy + i], b = [N - 1 - a[0], a[1]];
          [a, b].forEach(function (p) { if (p[0] >= 0 && p[0] < N && p[1] >= 0 && p[1] < N && Math.abs(p[1] - 8) > 1) walls[key(p)] = 1; });
        }
      }
      seq = []; for (var j = 0; j < 600; j++) seq.push([Math.floor(r() * N), Math.floor(r() * N)]);
    }
    function placeApple() {
      if (mode === 'daily') { for (; idx < seq.length; idx++) { if (free(seq[idx])) { apple = seq[idx++]; return; } } }
      var t = 0; do { apple = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; } while (!free(apple) && ++t < 500);
    }
    function reset() { snake = [[6, 8], [5, 8], [4, 8], [3, 8]]; dir = [1, 0]; qd = []; score = 0; step = 150; idx = 0; makeWalls(); placeApple(); q('.csg-score').textContent = 'SCORE ' + pad(0); q('.csg-hi').textContent = 'HI ' + pad(+store(hiKey()) || 0); draw(); }
    function draw() {
      x.fillStyle = col.lcd; x.fillRect(0, 0, cv.width, cv.height);
      x.fillStyle = col.grid; for (var i = 1; i < N; i++) { x.fillRect(i * C, 0, 1, cv.height); x.fillRect(0, i * C, cv.width, 1); }
      for (var w in walls) { var p = w.split(','); x.fillStyle = col.wall; x.fillRect(p[0] * C + 1, p[1] * C + 1, C - 2, C - 2); x.fillStyle = col.lcd; x.fillRect(p[0] * C + 6, p[1] * C + 6, C - 12, C - 12); }
      x.fillStyle = col.apple; x.fillRect(apple[0] * C + 4, apple[1] * C + 4, C - 8, C - 8); x.fillRect(apple[0] * C + 9, apple[1] * C + 1, 3, 4);
      x.fillStyle = col.ink; snake.forEach(function (s) { x.fillRect(s[0] * C + 1, s[1] * C + 1, C - 2, C - 2); });
      var h = snake[0]; x.fillStyle = col.lcd; x.fillRect(h[0] * C + C / 2 - 2 + dir[0] * 4 - dir[1] * 4, h[1] * C + C / 2 - 2 + dir[1] * 4 - dir[0] * 4, 4, 4);
    }
    function tick() {
      if (qd.length) { var nd = qd.shift(); if (nd[0] !== -dir[0] || nd[1] !== -dir[1]) dir = nd; }
      var h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
      if (mode === 'wrap') { h[0] = (h[0] + N) % N; h[1] = (h[1] + N) % N; }
      var eat = h[0] === apple[0] && h[1] === apple[1], tail = snake[snake.length - 1];
      if (!eat) snake.pop();
      if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || !free(h)) { if (!eat) snake.push(tail); return end(); }
      snake.unshift(h);
      if (eat) { score++; q('.csg-score').textContent = 'SCORE ' + pad(score); step = Math.max(70, step - 3); placeApple(); }
      draw(); timer = setTimeout(tick, step);
    }
    function start() { if (state === 'run') return; if (state !== 'paused') reset(); state = 'run'; q('.csg-over').hidden = true; clearTimeout(timer); timer = setTimeout(tick, step); }
    function pause() { if (state === 'run') { state = 'paused'; clearTimeout(timer); show('Paused', 'Press Space or Start to keep going.', false); } else if (state === 'paused') start(); }
    function end() {
      state = 'over'; clearTimeout(timer); draw();
      var hi = +store(hiKey()) || 0, best = score > hi; if (best) store(hiKey(), score);
      q('.csg-hi').textContent = 'HI ' + pad(Math.max(hi, score));
      var msg = score + (score === 1 ? ' apple' : ' apples') + (best && score > 0 ? '. A new best!' : '. Your best is ' + hi + '.');
      if (mode === 'daily') { var st = streak(score); msg = score + (score === 1 ? ' apple' : ' apples') + (best && score > 0 ? '. A new best today!' : '. Your best today is ' + hi + '.') + ' Streak: ' + st + (st === 1 ? ' day' : ' days') + ' (best ' + (+store('csg-daily-beststreak') || st) + ').'; root.__st = st; }
      show(mode === 'daily' ? dayName() : 'Game over', msg, mode === 'daily'); q('.csg-sr').textContent = 'Game over. ' + msg;
    }
    function show(t, p, share) { q('.csg-ot').textContent = t; q('.csg-op').textContent = p; q('.csg-share').hidden = !share; q('.csg-share').textContent = 'Copy my result'; q('.csg-start').textContent = state === 'paused' ? 'Keep going' : (state === 'over' ? 'Play again' : 'Start'); q('.csg-cd').textContent = mode === 'daily' ? untilNext() : ''; q('.csg-links').hidden = !(mode === 'daily' && state === 'over'); q('.csg-over').classList.toggle('cmp', mode === 'daily' && state === 'over'); q('.csg-over').hidden = false; q('.csg-start').focus({ preventScroll: true }); }
    function turn(d) { if (state !== 'run') { if (state === 'ready' || state === 'over') start(); return; } if (qd.length < 2) qd.push(d); }
    var K = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0] };
    // keys steer only while most of the game is on screen (or after the player touched it), so arrow keys still scroll the rest of the page
    var active = false, seen = false, wait = root.classList.contains('csg-wait'); // csg-wait: keys only after the player clicks, taps or tabs into the game (homepage hero)
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].intersectionRatio >= 0.6; }, { threshold: [0, 0.6, 1] }).observe(cv); else seen = true;
    root.addEventListener('pointerdown', function () { active = true; });
    root.addEventListener('focusin', function () { active = true; });
    document.addEventListener('keydown', function (e) {
      if (!active && (!seen || wait)) return;
      var t = e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA') return;
      if (t === 'BUTTON' && (e.key === 'Enter' || e.key === ' ') && state !== 'run') return;
      if (K[e.key]) { e.preventDefault(); turn(K[e.key]); } else if (e.key === ' ') { e.preventDefault(); state === 'run' || state === 'paused' ? pause() : start(); }
    });
    var t0 = null;
    cv.addEventListener('touchstart', function (e) { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
    cv.addEventListener('touchend', function (e) {
      if (!t0) return; var dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) { if (state !== 'run') start(); return; }
      turn(Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]);
    });
    var PD = { u: [0, -1], l: [-1, 0], d: [0, 1], r: [1, 0] };
    root.querySelectorAll('.csg-pad button').forEach(function (b) { b.addEventListener('click', function () { turn(PD[b.className]); }); });
    q('.csg-start').addEventListener('click', start);
    q('.csg-share').addEventListener('click', function () {
      var st = root.__st || 0, txt = dayName() + ': ' + score + (score === 1 ? ' apple' : ' apples') + (st > 1 ? ', ' + st + '-day streak' : '') + '\n' + '🟩'.repeat(Math.max(1, Math.min(10, Math.ceil(score / 3)))) + '🍎\n' + SITE + '/page/play';
      var b = q('.csg-share');
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { b.textContent = 'Copied'; }, function () {});
    });
    var TIPS = { classic: 'Classic: the walls are solid. Press Start, Space, or swipe to begin.', wrap: 'Wrap: leave one edge and come back on the other. Only your tail can stop you.' };
    root.querySelectorAll('.csg-modes button').forEach(function (b) {
      b.addEventListener('click', function () {
        clearTimeout(timer); mode = b.dataset.m; // switching mid-game ends the run (phones have no Space key to pause first)
        root.querySelectorAll('.csg-modes button').forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
        state = 'ready'; reset();
        show(b.textContent, TIPS[mode] || (dayName() + ': today’s board and apples are the same for everyone. Share your score.'), false);
      });
    });
    carry(); reset();
    if (!wait && location.hash === '#daily') { var db = root.querySelector('[data-m="daily"]'); if (db) db.click(); } // /page/play#daily opens Daily
  }
  function init() { addHead(); document.querySelectorAll('#csg-game,.csg-game').forEach(mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  // GL navigates without full page loads: mount again after each in-app visit
  document.addEventListener('inertia:finish', init);
  // the browser Back button does not fire inertia:finish: also mount on inertia:navigate, popstate, and whenever an unmounted game appears (mount() skips mounted ones)
  var T; function soon() { clearTimeout(T); T = setTimeout(init, 120); }
  document.addEventListener('inertia:navigate', soon); window.addEventListener('popstate', function () { setTimeout(init, 400); });
  if ('MutationObserver' in window) new MutationObserver(function () { var g = document.querySelector('#csg-game,.csg-game'); if (g && !g.__csg) soon(); }).observe(document.documentElement, { childList: true, subtree: true });
})();
