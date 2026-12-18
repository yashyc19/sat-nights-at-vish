(function () {
  'use strict';

  /* ───────────── Edit the event details here ───────────── */
  var CONFIG = {
    title: 'Sat Nights at Vish — last of 2026',
    start: '2026-12-19T22:00:00',   // the post at Vish's (10 PM) — drives the countdown + calendar
    end: '2026-12-20T02:00:00',     // party ends 2 AM — used for "it's on" + calendar end
    notes: 'The last Saturday night of 2026.',

    pre: {
      name: 'Doolally, Andheri West',
      time: '7 PM',
      start: '2026-12-19T19:00:00',   // calendar event begins here
      mapsUrl: 'https://maps.app.goo.gl/JxaXCss6hjZUBr4g6'
    },

    // Paste your Google Apps Script "Web app" URL here (see README). Leave '' while testing.
    rsvpEndpoint: 'https://script.google.com/macros/s/AKfycbwWrIOMNSaBuc_yWrOyVD6SHxgBrbQKsyVJI6cI8NcjDhzywXBJc0qtBCi56aDgMkcQ/exec'
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = document.documentElement;
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ───────────── Helpers ───────────── */
  function rng(seed) {                       // small seeded RNG so the branches look the same every visit
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function starPts(cx, cy, R, r, n) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / n, rad = i % 2 ? r : R;
      pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ───────────── Theme ───────────── */
  var toggle = $('#themeToggle');
  function applyTheme(t, persist) {
    root.dataset.theme = t;
    toggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    $('#metaTheme').setAttribute('content', t === 'dark' ? '#0e1713' : '#f4f2ef');
    if (persist) { try { localStorage.setItem('theme', t); } catch (e) {} }
  }
  applyTheme(root.dataset.theme, false);
  toggle.addEventListener('click', function () {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
  // Follow the OS setting until the visitor picks one themselves.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    var saved = null; try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) applyTheme(e.matches ? 'dark' : 'light', false);
  });

  /* ───────────── Ornaments (SVG) ───────────── */
  var BOW =
    '<g>' +
    '<path class="bow-dark" d="M50 40 L38 58 L45 55 L50 62Z"/>' +
    '<path class="bow-dark" d="M50 40 L62 58 L55 55 L50 62Z"/>' +
    '<path class="bow" d="M50 40C35 24 20 29 25 40C30 49 46 45 50 40Z"/>' +
    '<path class="bow" d="M50 40C65 24 80 29 75 40C70 49 54 45 50 40Z"/>' +
    '<circle class="bow-dark" cx="50" cy="40" r="5"/></g>';
  var CAP =
    '<circle cx="50" cy="26" r="5" fill="none" stroke="url(#gGold)" stroke-width="2.4"/>' +
    '<rect x="42" y="31" width="16" height="12" rx="2.5" fill="url(#gGold)"/>';
  var BALL =
    '<circle cx="50" cy="84" r="40" fill="url(#gBall)"/>';
  var SHINE =
    '<ellipse cx="35" cy="62" rx="8" ry="14" fill="#fff" opacity=".3" transform="rotate(30 35 62)"/>';
  var GOLD = 'fill="none" stroke="url(#gGold)" stroke-linecap="round" stroke-linejoin="round"';

  var ORNAMENTS = {
    swirl: function () {
      return CAP + BALL +
        '<g clip-path="url(#cBall)" ' + GOLD + ' stroke-width="2.4">' +
        '<path d="M20 74c8-14 24-8 17 4s-17 5-10 14 22 4 25-8"/>' +
        '<path d="M54 98c12 5 24-5 21-17s-17-11-16-2 14 6 13-1"/>' +
        '<path d="M30 112c11 8 30 6 40-8"/>' +
        '<path d="M58 58c9-5 19 0 21 9"/>' +
        '<circle cx="44" cy="100" r="3"/><circle cx="70" cy="66" r="2.4"/></g>' +
        SHINE + BOW;
    },
    star: function () {
      return CAP + BALL +
        '<polygon points="' + starPts(50, 86, 24, 10, 5) + '" ' + GOLD + ' stroke-width="2.8"/>' +
        '<g ' + GOLD + ' stroke-width="2"><circle cx="50" cy="86" r="31" stroke-dasharray="2 5"/></g>' +
        SHINE + BOW;
    },
    diamond: function () {
      return CAP + BALL +
        '<g clip-path="url(#cBall)"><rect x="8" y="40" width="84" height="88" fill="url(#pLattice)"/></g>' +
        SHINE + BOW;
    },
    band: function () {
      return CAP + BALL +
        '<g clip-path="url(#cBall)" ' + GOLD + ' stroke-width="3">' +
        '<ellipse cx="50" cy="84" rx="40" ry="11"/><ellipse cx="50" cy="84" rx="16" ry="40"/>' +
        '<path d="M14 66Q50 80 86 66M14 102Q50 88 86 102" stroke-width="2"/></g>' +
        SHINE + BOW;
    },
    cone: function () {
      return CAP.replace('y="31"', 'y="33"').replace('height="12"', 'height="11"') +
        '<path d="M50 44C26 62 28 104 50 128C72 104 74 62 50 44Z" fill="url(#gCone)"/>' +
        '<g clip-path="url(#cCone)"><rect x="20" y="40" width="60" height="92" fill="url(#pScale)"/></g>' +
        '<ellipse cx="42" cy="76" rx="4" ry="12" fill="#fff" opacity=".3" transform="rotate(14 42 76)"/>';
    },
    bell: function () {
      return CAP.replace('y="31"', 'y="33"').replace('height="12"', 'height="11"') +
        '<path d="M50 44C30 44 28 74 22 100L78 100C72 74 70 44 50 44Z" fill="url(#gBall)"/>' +
        '<path d="M22 100L78 100" stroke="url(#gGold)" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="50" cy="108" r="6" fill="url(#gGold)"/>' +
        '<path d="M38 56c-3 12-5 22-9 36" stroke="#fff" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/>';
    }
  };
  var ORN_KEYS = ['swirl', 'star', 'diamond', 'band', 'cone', 'bell', 'swirl', 'star', 'diamond'];

  function ornSVG(type) {
    return '<svg class="orn-svg" viewBox="0 14 100 118" focusable="false">' + ORNAMENTS[type]() + '</svg>';
  }

  /* Swing with a decaying wobble. */
  var lastKick = new WeakMap();
  function kick(el, strength) {
    var now = performance.now();
    if (now - (lastKick.get(el) || 0) < 600) return;
    lastKick.set(el, now);
    var a = (9 + Math.random() * 9) * (strength || 1) * (Math.random() < .5 ? -1 : 1);
    var f = function (k) { return { transform: 'rotate(' + (a * k).toFixed(2) + 'deg)' }; };
    el.animate([f(0), f(1), f(-.7), f(.46), f(-.26), f(.1), f(0)],
      { duration: 2400, easing: 'ease-in-out' });
  }

  var ornEl = $('#ornaments');
  var lastW = 0;
  function buildOrnaments() {
    var W = ornEl.clientWidth || innerWidth;
    var phone = W < 560;
    var count = Math.max(5, Math.min(16, Math.round(W / (phone ? 72 : 118))));
    var maxBottom = phone ? 205 : 245;
    var r = rng(2026);
    ornEl.innerHTML = '';
    for (var i = 0; i < count; i++) {
      var type = ORN_KEYS[Math.floor(r() * ORN_KEYS.length)];
      var w = (phone ? 44 : 56) + r() * (phone ? 20 : 30);
      var h = w * 1.18;
      var len = 22 + r() * (maxBottom - h - 22);
      var slot = W / count;
      var x = slot * (i + .5) + (r() - .5) * slot * .35;

      var hang = document.createElement('div');
      hang.className = 'hang';
      hang.style.cssText = 'left:' + (x - w / 2).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + (len + h).toFixed(1) + 'px;--in:' + (i * 0.07 + .1).toFixed(2) + 's';
      hang.innerHTML =
        '<div class="sway" style="--dur:' + (4 + r() * 3).toFixed(2) + 's;--delay:-' + (r() * 5).toFixed(2) + 's;--amp:' + (1.2 + r() * 2.4).toFixed(2) + 'deg">' +
        '<span class="string" style="height:' + len.toFixed(1) + 'px"></span>' + ornSVG(type) + '</div>';

      (function (hangEl, svg) {
        var sway = hangEl.firstChild;
        if (reduceMotion) sway.style.animation = 'none';
        svg.addEventListener('pointerenter', function () { kick(hangEl, .65); });
        svg.addEventListener('pointerdown', function (e) {
          kick(hangEl, 1.2);
          sparkle(e.clientX, e.clientY, 'gold');
        });
      })(hang, hang.querySelector('.orn-svg'));
      ornEl.appendChild(hang);
    }
    lastW = W;
  }

  /* Resting corner baubles */
  document.querySelectorAll('.corner-ball').forEach(function (el) {
    el.innerHTML = ornSVG(el.dataset.orn);
    el.addEventListener('pointerdown', function (e) { sparkle(e.clientX, e.clientY, 'gold'); });
  });

  /* ───────────── Pine branches + fairy lights ───────────── */
  function buildBranch(seed) {
    var r = rng(seed);
    var needles = ['', '', ''], stems = '', lights = '';
    var defs = [[10, 300], [27, 276], [44, 246], [61, 208], [78, 160], [92, 108]];
    defs.forEach(function (d) {
      var a = d[0] * Math.PI / 180, len = d[1];
      var x = -12, y = -12, step = 3.6, n = Math.floor(len / step), pts = [];
      stems += 'M' + x + ' ' + y;
      for (var i = 0; i < n; i++) {
        a += (r() - .5) * .028;
        x += Math.cos(a) * step; y += Math.sin(a) * step;
        stems += 'L' + x.toFixed(1) + ' ' + y.toFixed(1);
        pts.push([x, y, a]);
        var taper = 1 - (i / n) * .68;
        for (var s = -1; s <= 1; s += 2) {
          var na = a + s * (.72 + r() * .45);
          var L = (17 + r() * 15) * taper;
          needles[Math.floor(r() * 3)] +=
            'M' + x.toFixed(1) + ' ' + y.toFixed(1) +
            'l' + (Math.cos(na) * L).toFixed(1) + ' ' + (Math.sin(na) * L).toFixed(1);
        }
      }
      // a few tip needles
      var tip = pts[pts.length - 1];
      for (var t = -2; t <= 2; t++) {
        var ta = tip[2] + t * .22;
        needles[t & 1 ? 0 : 1] += 'M' + tip[0].toFixed(1) + ' ' + tip[1].toFixed(1) + 'l' + (Math.cos(ta) * 18).toFixed(1) + ' ' + (Math.sin(ta) * 18).toFixed(1);
      }
      for (var k = 0; k < 3; k++) {
        var p = pts[Math.floor(n * (.25 + r() * .7))];
        var off = (r() < .5 ? -1 : 1) * (9 + r() * 12);
        lights += '<circle cx="' + (p[0] + Math.cos(p[2] + Math.PI / 2) * off).toFixed(1) +
                  '" cy="' + (p[1] + Math.sin(p[2] + Math.PI / 2) * off).toFixed(1) +
                  '" r="3.1" style="--d:-' + (r() * 3).toFixed(2) + 's"/>';
      }
    });
    return '<svg viewBox="0 0 300 300" focusable="false">' +
      '<path class="stems" d="' + stems + '"/>' +
      '<g class="needles"><path class="n3" d="' + needles[2] + '"/><path class="n1" d="' + needles[0] + '"/><path class="n2" d="' + needles[1] + '"/></g>' +
      '<g class="lights">' + lights + '</g></svg>';
  }
  ['tl', 'tr', 'bl', 'br'].forEach(function (pos, i) {
    $('.branch.' + pos).innerHTML = buildBranch(11 + i * 7);
  });

  /* Gentle parallax from pointer position */
  if (!reduceMotion && matchMedia('(hover: hover)').matches) {
    var pending = false, mx = 0, my = 0;
    addEventListener('pointermove', function (e) {
      mx = e.clientX / innerWidth * 2 - 1;
      my = e.clientY / innerHeight * 2 - 1;
      windX = Math.max(-3, Math.min(3, windX + e.movementX * .02));
      if (!pending) {
        pending = true;
        requestAnimationFrame(function () {
          root.style.setProperty('--px', mx.toFixed(3));
          root.style.setProperty('--py', my.toFixed(3));
          pending = false;
        });
      }
    }, { passive: true });
  }

  /* ───────────── Snow + sparkles (one canvas) ───────────── */
  var cv = $('#fx'), ctx = cv.getContext('2d');
  var flakes = [], sparks = [], windX = 0, dpr = 1, W = 0, H = 0, running = false;

  function sizeCanvas() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = reduceMotion ? 0 : Math.max(36, Math.min(130, Math.round(W * H / 11000)));
    while (flakes.length < want) flakes.push(newFlake(true));
    flakes.length = want;
  }
  function newFlake(anywhere) {
    var z = Math.random();
    return {
      x: Math.random() * W, y: anywhere ? Math.random() * H : -10,
      r: .9 + z * 2.6, vy: .35 + z * 1.15, ph: Math.random() * 6.28, sw: .3 + Math.random() * .7, z: z
    };
  }

  var SPARK_COLORS = {
    gold: ['#f7e196', '#e0b040', '#fff6d0', '#d9a734'],
    red:  ['#e2453d', '#ff8a80', '#f7e196'],
    snow: ['#ffffff', '#e8f1f8', '#cfe0ee']
  };
  function sparkle(x, y, kind, n) {
    var cols = SPARK_COLORS[kind || 'gold'];
    n = n || 16;
    for (var i = 0; i < n; i++) {
      var a = Math.random() * 6.283, sp = 1.5 + Math.random() * 4;
      sparks.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
        life: 1, decay: .014 + Math.random() * .02,
        s: 2 + Math.random() * 4, c: cols[Math.floor(Math.random() * cols.length)],
        star: Math.random() < .55, rot: Math.random() * 6.28
      });
    }
    start();
  }
  function drawStar4(x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0);
    ctx.quadraticCurveTo(0, 0, 0, s); ctx.quadraticCurveTo(0, 0, -s, 0);
    ctx.quadraticCurveTo(0, 0, 0, -s); ctx.fill();
    ctx.restore();
  }

  var t0 = 0;
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    var dark = root.dataset.theme === 'dark';
    var dt = Math.min(2, (t - t0) / 16.7 || 1); t0 = t;
    windX *= .96;

    ctx.lineWidth = .8;
    ctx.fillStyle = dark ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.96)';
    ctx.strokeStyle = 'rgba(110,135,160,.5)';
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.ph += .012 * dt;
      f.x += (Math.sin(f.ph) * f.sw + windX * (.4 + f.z)) * dt;
      f.y += f.vy * dt;
      if (f.y > H + 10) { flakes[i] = newFlake(false); continue; }
      if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
      if (!dark) ctx.stroke();
    }

    for (var j = sparks.length - 1; j >= 0; j--) {
      var p = sparks[j];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .12 * dt; p.vx *= .985; p.rot += .08;
      p.life -= p.decay * dt;
      if (p.life <= 0) { sparks.splice(j, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.c;
      if (p.star) drawStar4(p.x, p.y, p.s * 1.7, p.rot);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * .5, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    if (flakes.length || sparks.length) requestAnimationFrame(frame); else running = false;
  }
  function start() {
    if (running) return;
    running = true; t0 = performance.now();
    requestAnimationFrame(frame);
  }

  /* ───────────── Star + hat interactions ───────────── */
  function centerOf(el) {
    var b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2];
  }
  var wishes = ['✨ make a wish', '🎄 wish granted: a very good Saturday', '⭐ you’re on the nice list', '✨ wish received'];
  var wi = 0;
  $('#star').addEventListener('click', function () {
    var c = centerOf(this);
    this.animate([{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(180deg) scale(1.25)' }, { transform: 'rotate(360deg) scale(1)' }],
      { duration: 900, easing: 'cubic-bezier(.3,1.3,.5,1)' });
    sparkle(c[0], c[1], 'gold', 34);
    sparkle(c[0], c[1], 'red', 10);
    toast(wishes[wi++ % wishes.length]);
  });
  $('#hat').addEventListener('click', function () {
    var c = centerOf(this);
    this.animate([
      { transform: 'rotate(-8deg)' }, { transform: 'rotate(-26deg) translateY(-8px)' },
      { transform: 'rotate(6deg)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(-8deg)' }
    ], { duration: 800, easing: 'ease-in-out' });
    sparkle(c[0], c[1], 'snow', 22);
  });

  /* ───────────── Countdown ───────────── */
  var startAt = new Date(CONFIG.start);
  var endAt = new Date(CONFIG.end);
  var cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
  var wrap = $('#countdown'), grid = $('#cdGrid'), msg = $('#cdMsg');
  var prev = {};
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function setNum(key, val) {
    if (prev[key] === val) return;
    prev[key] = val;
    cd[key].textContent = val;
    if (!reduceMotion && key !== 'd') {
      cd[key].animate([{ transform: 'translateY(-35%)', opacity: .2 }, { transform: 'none', opacity: 1 }],
        { duration: 280, easing: 'ease-out' });
    }
  }
  function tick() {
    var now = Date.now(), diff = startAt - now;
    if (diff > 0) {
      var s = Math.floor(diff / 1000);
      setNum('d', pad(Math.floor(s / 86400)));
      setNum('h', pad(Math.floor(s % 86400 / 3600)));
      setNum('m', pad(Math.floor(s % 3600 / 60)));
      setNum('s', pad(s % 60));
    } else if (now < endAt) {
      wrap.dataset.state = 'live'; grid.hidden = true; msg.hidden = false;
      msg.textContent = '🎄 It’s on — it’s Sat night at Vish';
    } else {
      wrap.dataset.state = 'over'; grid.hidden = true; msg.hidden = false;
      msg.textContent = 'Thanks for the last Sat night of 2026 ✨';
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ───────────── The plan: pre time + map link ───────────── */
  $('#mapLink').href = CONFIG.pre.mapsUrl;
  if (CONFIG.pre.time) $('#preTime').textContent = ' · ' + CONFIG.pre.time;

  /* JSONP: Google's /exec endpoint sends no CORS headers, so fetch() is blocked from github.io.
     A <script> tag is allowed cross-site, and Apps Script answers it with callback({...}). */
  function jsonp(url, params, timeoutMs, done) {
    var cb = '__rsvp_' + Date.now().toString(36) + Math.floor(Math.random() * 1e6);
    var qs = Object.keys(params).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    var el = document.createElement('script');
    var finished = false, timer;
    function finish(err, res) {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      delete window[cb];
      if (el.parentNode) el.parentNode.removeChild(el);
      done(err, res);
    }
    window[cb] = function (res) { finish(null, res); };
    el.onerror = function () { finish('network'); };
    timer = setTimeout(function () { finish('timeout'); }, timeoutMs);
    el.src = url + (url.indexOf('?') < 0 ? '?' : '&') + qs + '&callback=' + cb;
    document.head.appendChild(el);
  }

  /* ───────────── RSVP ───────────── */
  var form = $('#rsvpForm'), nameEl = $('#rsvpForm').elements['name'], done = $('#rsvpDone'), errEl = $('#rsvpErr'), submitBtn = $('#rsvpSubmit');
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('rsvp') || 'null'); } catch (e) {}

  var STATUS_COPY = {
    'pre+post': function (n) { return 'You’re in, ' + n + ' 🎄'; },
    'post':     function (n) { return 'See you at Vish’s, ' + n + ' ✨'; },
    'maybe':    function (n) { return 'Noted, ' + n + ' — hope you can make it'; },
    'no':       function (n) { return 'We’ll miss you, ' + n + ' 💌'; }
  };

  function showAddress(addr) {
    $('#postMeta').textContent = addr || 'Address is shared once you RSVP';
  }
  function showDone(r) {
    form.hidden = true; done.hidden = false;
    $('#doneTitle').textContent = STATUS_COPY[r.status](r.name);
    var lines = [];
    if (r.status === 'pre+post') lines.push('Doolally first' + (CONFIG.pre.time ? ' at ' + CONFIG.pre.time : '') + ', then Vish’s at 10 PM.');
    else if (r.status === 'post') lines.push('Vish’s place, 10 PM.');
    else if (r.status === 'maybe') lines.push('You can update this any time.');
    else lines.push('Changed your mind? You can update this any time.');
    if (r.address && r.status !== 'no') lines.push('\n📍 ' + r.address);
    $('#doneBody').textContent = lines.join('\n');
    if (r.address && r.status !== 'no') showAddress(r.address);
  }
  function showForm(prefill) {
    done.hidden = true; form.hidden = false; errEl.hidden = true;
    if (prefill) {
      nameEl.value = prefill.name || '';
      form.guests.value = String(prefill.guests || 0);
      form.note.value = prefill.note || '';
      var radio = form.querySelector('input[name="status"][value="' + prefill.status + '"]');
      if (radio) radio.checked = true;
    }
    syncGuests();
  }
  function syncGuests() {
    $('#guestsField').hidden = form.status.value === 'no';
  }
  form.addEventListener('change', syncGuests);
  $('#rsvpEdit').addEventListener('click', function () { showForm(saved); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errEl.hidden = true;
    nameEl.classList.remove('invalid');
    var name = nameEl.value.trim();
    if (!name) {
      nameEl.classList.add('invalid'); nameEl.focus();
      errEl.textContent = 'Please add your name.'; errEl.hidden = false;
      return;
    }
    if (!CONFIG.rsvpEndpoint) {
      errEl.textContent = 'RSVP isn’t connected yet — set rsvpEndpoint in script.js (see README).';
      errEl.hidden = false;
      return;
    }
    var payload = {
      name: name,
      status: form.status.value,
      guests: form.status.value === 'no' ? 0 : parseInt(form.guests.value, 10) || 0,
      note: form.note.value.trim(),
      website: form.website.value            // honeypot
    };
    submitBtn.disabled = true; submitBtn.textContent = 'Sending…';
    jsonp(CONFIG.rsvpEndpoint, payload, 20000, function (err, res) {
      submitBtn.disabled = false; submitBtn.textContent = 'Send RSVP';
      if (err || !res || !res.ok) {
        errEl.textContent = err === 'timeout'
          ? 'That took too long — check your connection and try again.'
          : (res && res.error) || 'Couldn’t send that. Please try again in a moment.';
        errEl.hidden = false;
        return;
      }
      saved = { name: name, status: payload.status, guests: payload.guests, note: payload.note, address: res.address || '' };
      try { localStorage.setItem('rsvp', JSON.stringify(saved)); } catch (e) {}
      showDone(saved);
      if (payload.status !== 'no') {
        var c = centerOf($('#rsvp'));
        sparkle(c[0], c[1] - 40, 'gold', 40);
        sparkle(c[0], c[1] - 40, 'red', 14);
      }
    });
  });

  if (saved && saved.name && STATUS_COPY[saved.status]) showDone(saved); else syncGuests();

  /* ───────────── Calendar + share ───────────── */
  function icsDate(d) {
    return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  }
  $('#btnCal').addEventListener('click', function () {
    var esc = function (s) { return String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); };
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sat Nights at Vish//Invite//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:sat-nights-at-vish-2026-12-19@invite',
      'DTSTAMP:' + stamp,
      'DTSTART:' + icsDate(new Date(CONFIG.pre.start)),
      'DTEND:' + icsDate(endAt),
      'SUMMARY:' + esc(CONFIG.title),
      'DESCRIPTION:' + esc(
        CONFIG.notes + '\nPre: ' + CONFIG.pre.name + (CONFIG.pre.time ? ' at ' + CONFIG.pre.time : '') +
        ' ' + CONFIG.pre.mapsUrl + '\nPost: Vish’s place, 10 PM'),
      'LOCATION:' + esc(saved && saved.address ? saved.address : 'Vish’s place')
    ];
    lines.push('BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Sat Nights at Vish tonight', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR');
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sat-nights-at-vish.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast('📅 Added — see you there');
  });

  $('#btnShare').addEventListener('click', function () {
    var data = { title: CONFIG.title, text: 'You’re invited: Sat Nights at Vish, Dec 19 at 10 PM', url: location.href };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(
        function () { toast('🔗 Link copied'); },
        function () { toast('Copy the address bar link to share'); });
    } else {
      toast('Copy the address bar link to share');
    }
  });

  /* ───────────── Boot ───────────── */
  buildOrnaments();
  sizeCanvas();
  if (!reduceMotion) start();

  var rt;
  addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      sizeCanvas();
      if (Math.abs(ornEl.clientWidth - lastW) > 40) buildOrnaments();
      if (!running && flakes.length) start();
    }, 150);
  });
})();
