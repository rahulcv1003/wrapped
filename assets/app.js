/* The Wrapped: moments for everyone, then a name, then moments made for that person.
   Every task is a ball. The picture on each screen is the same balls, sorted in another way: see EVERYONE, QUESTIONS and PERSONAL.
   Words come from content/copy.js, numbers from stats.js, and colours and sizes from tokens.css. */
(function () {
  'use strict';

  var COPY = window.WRAPPED_COPY, SAY = COPY.settings;
  if (!window.WRAPPED_DATA) { document.getElementById('cards').textContent = SAY.noData; return; }

  var S = window.WrappedStats.compute(window.WRAPPED_DATA, window.WRAPPED_DECISIONS, window.WRAPPED_CAST);
  var DAY = 864e5;
  var FEW = 6;             /* up to this many shared tasks, a person sees every one as its own row */
  var SHY = 10;            /* below this many shared tasks, no screen says the number */
  var LABEL = 0.25;        /* desktop: share of the width that row labels take, left of the picture */
  var people = {};
  S.people.forEach(function (p) { people[p.id] = p; });

  /* ================= Small helpers ================= */
  function $(id) { return document.getElementById(id); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function button(text, act, cls) { var b = el('button', text, cls); b.type = 'button'; b.onclick = act; return b; }
  function count(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function tasks(n) { return count(n, SAY.task, SAY.tasks); }
  function wide() { return innerWidth >= 900; }
  function token(name) { return getComputedStyle(document.body).getPropertyValue(name).trim(); }
  function px(name) { return parseFloat(token(name)); }
  function rem(n) { return n * parseFloat(getComputedStyle(document.documentElement).fontSize); }
  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); }
  function mix(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
  function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }
  function most(list) { return Math.max.apply(null, list); }
  function has(t, id) { return t.people.indexOf(id) >= 0; }

  /* Put the numbers into a sentence. A misspelt {placeholder} is reported, never shown. */
  function fill(text, values) {
    return (text || '').replace(/\{(\w+)\}/g, function (all, key) {
      if (values[key] != null) return values[key];
      console.warn('copy.js: unknown placeholder ' + all + ' in "' + text + '"');
      return '';
    }).replace(/\s+([.,?])/g, '$1').trim();
  }
  function nameOf(p) { return p.name; }
  function join(list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' ' + SAY.and + ' ' + list[list.length - 1]; }
  function names(t, except) {
    var n = t.people.filter(function (id) { return id !== except; }).map(function (id) { return people[id].name; });
    if (n.length > 4) n = n.slice(0, 3).concat(count(n.length - 3, SAY.other, SAY.others));
    return join(n);
  }
  function monthRange(p) {
    return SAY.months[p.firstMonth] + (p.lastMonth > p.firstMonth ? ' ' + SAY.to + ' ' + SAY.months[p.lastMonth] : '') + ' 2026';
  }
  function weekName(w) {
    /* The plans start on a Tuesday, so a week is named after its Tuesday. */
    var d = new Date(window.WrappedStats.YEAR_START + (w * 7 + 1) * DAY);
    return d.getUTCDate() + ' ' + SAY.months[d.getUTCMonth()];
  }
  function monthOf(x) { return SAY.months[window.WrappedStats.monthOf(x.first.date)]; }

  /* The same shuffle every time for the same person and question. */
  function shuffle(list, seed) {
    var h = 2166136261, a = list.slice();
    seed.split('').forEach(function (c) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); });
    for (var i = a.length - 1; i > 0; i--) {
      h = Math.imul(h ^ (h >>> 15), 2246822507) + i;
      var j = (h >>> 0) % (i + 1), keep = a[i];
      a[i] = a[j]; a[j] = keep;
    }
    return a;
  }

  function none() { return false; }

  /* ================= The picture =================
     Every task is a ball. Its size is the number of people who were on it, its colour is the developer.
     A layout takes the empty box on its screen and returns { key: { task, x, y, r, lit, colour } }.
     A key is "taskId", or "taskId@developerId" when a task is drawn once per developer. */
  var palette = {};                       /* developer id -> name of a colour in tokens.css */
  S.topDevs.forEach(function (d, i) { palette[d.id] = '--ball-' + (i % 5 + 1); });
  /* The colour of a person's own screens. Freyr people have none: their balls keep the developers' colours. */
  function colourFor(p) { return palette[p.id] || (p.role === 'dev' ? '--ball-own' : null); }
  function colourOf(t) {
    var known = t.people.filter(function (id) { return palette[id]; })[0];
    return known ? palette[known] : '--ball-other';
  }

  /* How wide a ball is, next to the others. */
  function sizeOf(t) { return t.crowd; }

  /* Drop balls into a w by h box and let them settle. sizes: relative radii. Always the same for the same input. */
  var settled = {};
  function drop(sizes, w, h, biggest) {
    var key = [sizes.join(), Math.round(w), Math.round(h), biggest].join('|');
    if (settled[key]) return settled[key];
    var area = sum(sizes.map(function (r) { return r * r * Math.PI; })), top = most(sizes), spots;
    var k = Math.min(Math.sqrt(w * h * 0.74 / area), biggest / top, w * 0.48 / top);
    for (var tries = 0; tries < 20; tries++, k *= 0.95) {
      spots = settle(sizes.map(function (r) { return r * k; }), w);
      if (most(spots.map(function (s) { return s.y + s.r; })) <= h && !squashed(spots)) break;
    }
    return (settled[key] = spots);
  }
  function squashed(spots) {
    return spots.length < 40 && spots.some(function (a, i) {
      return spots.slice(i + 1).some(function (b) { return Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * 0.985; });
    });
  }
  /* y counts up from the floor. */
  function settle(radii, w) {
    var big = most(radii), cell = big * 2, x = 0, y = big, row = 0, i, step;
    var balls = radii.map(function (r, n) {
      if (x + r * 2 > w) { x = 0; y += row * 2; row = 0; }
      var b = { n: n, r: r, x: Math.min(w - r, x + r + ((n * 37) % 11) / 11 * r * 0.4), y: y };
      x += r * 2.1; row = Math.max(row, r);
      return b;
    });
    for (step = 0; step < 300; step++) {
      var pull = Math.max(0.6, big * 0.16) * Math.max(0, 1 - step / 225), grid; /* the pull fades, so nothing ends up squashed */
      balls.forEach(function (b) { b.y -= pull; });
      for (var pass = 0; pass < (step < 225 ? 3 : 6); pass++) {
        grid = {};
        balls.forEach(function (b) {
          var gx = Math.floor(b.x / cell), gy = Math.floor(b.y / cell), at = gx + ',' + gy;
          for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
            var near = grid[(gx + dx) + ',' + (gy + dy)];
            for (i = 0; near && i < near.length; i++) {
              var o = near[i], ax = b.x - o.x, ay = b.y - o.y, d = Math.sqrt(ax * ax + ay * ay) || 0.01, over = b.r + o.r - d;
              if (over > 0) {
                var share = o.r * o.r / (b.r * b.r + o.r * o.r), ux = ax / d, uy = ay / d;
                b.x += ux * over * share; b.y += uy * over * share;
                o.x -= ux * over * (1 - share); o.y -= uy * over * (1 - share);
              }
            }
          }
          (grid[at] = grid[at] || []).push(b);
        });
        balls.forEach(function (b) { b.x = Math.max(b.r, Math.min(w - b.r, b.x)); b.y = Math.max(b.r, b.y); });
      }
    }
    return balls;
  }

  /* A heap on the floor of the box. items: [{ task, size, lit, colour, label }] */
  function heap(items, limit) {
    return function (box) {
      if (box.h < 60) return {};
      var mixed = shuffle(items, 'heap'), out = {}, spare;
      var spots = drop(mixed.map(function (it) { return it.size || sizeOf(it.task); }), box.w, box.h, limit || Math.min(box.w, box.h) * 0.42);
      spare = Math.max(0, box.w - most(spots.map(function (b) { return b.x + b.r; }))) / 2; /* a few balls don't fill the floor: centre them */
      spots.forEach(function (b, i) {
        var it = mixed[i];
        out[it.task.id] = { task: it.task, x: box.x + spare + b.x, y: box.y + box.h - b.y, r: b.r, lit: it.lit === false ? 0 : 1, colour: it.colour, label: it.label };
      });
      return out;
    };
  }
  /* Every task. who: whose colour the lit ones take, where a task had several developers. */
  function everything(lit, who) {
    return heap(S.tasks.map(function (t) { var on = lit ? lit(t) : true; return { task: t, lit: on, colour: on && who ? colourFor(who) : null }; }));
  }
  /* Only what this person was on. who: as above. */
  function oursOnly(p, lit, who) {
    return heap(p.together.map(function (x) {
      var on = lit ? lit(x) : true;
      return { task: x.task, lit: on, colour: (on && who && palette[who.id]) || colourFor(p) };
    }));
  }

  /* Same-size balls resting on each other, like oranges in a crate: every second line sits in the gaps of the one before. */
  var NEST = 0.88;
  function nested(i, across) {
    var pair = across * 2 - 1, k = i % pair, second = across > 1 && k >= across;
    if (across === 1) return { x: 0.5, line: i };
    return { x: second ? k - across + 1 : k + 0.5, line: Math.floor(i / pair) * 2 + (second ? 1 : 0) };
  }
  function linesOf(n, across) { return n ? nested(n - 1, across).line + 1 : 0; }

  /* Stacked by month. groups: twelve lists of tasks. The tallest one is lit; with all, everything is. */
  function monthStacks(groups, colour, all) {
    return function (box) {
      var top = most(groups.map(function (g) { return g.length; })), slot = box.w / 12, high = box.h - rem(1.9), across = 1, size = 0, out = {};
      for (var a = 1; a < 9; a++) {
        var s = Math.min(slot * 0.86 / a, high / (1 + (linesOf(top, a) - 1) * (a > 1 ? NEST : 1)));
        if (s > size) { size = s; across = a; }
      }
      size = Math.min(size, 44);
      groups.forEach(function (g, m) {
        var left = box.x + m * slot, label = section().querySelectorAll('.month-counts span')[m], step = size * (across > 1 ? NEST : 1);
        g.forEach(function (t, i) {
          var at = nested(i, across);
          out[t.id] = { task: t, x: left + at.x * size, y: box.y + box.h - size / 2 - at.line * step, r: size * 0.46, lit: all || g.length === top ? 1 : 0, colour: colour };
        });
        label.style.left = (m * slot) + 'px';
        label.style.top = (box.h - size - (linesOf(g.length, across) - 1) * step - 4) + 'px';
      });
      return out;
    };
  }

  /* Balls that carry a word or a name instead of a task. items: [{ label, count, colour }] */
  function bubbles(items) {
    var top = Math.sqrt(most(items.map(function (it) { return it.count; })));
    return heap(items.map(function (it, i) {
      return { task: { id: '~' + it.label, people: [], start: i }, size: Math.max(Math.sqrt(it.count), top * 0.6), colour: it.colour, label: it.label };
    }));
  }

  /* One ball in front of each <li> of a .grid. items: [{ task, colour }] */
  function gridBalls(items) {
    return function () {
      var out = {}, li = section().querySelectorAll('.grid > li'), r = (parseFloat(getComputedStyle(li[0]).paddingLeft) - 12) / 2;
      items.forEach(function (it, i) {
        var at = li[i].getBoundingClientRect();
        out[it.task.id] = { task: it.task, x: at.left + r, y: at.top + r + 2, r: r, lit: 1, colour: it.colour };
      });
      return out;
    };
  }

  /* Letters and digits made of balls, five wide and seven high. */
  var DOTS = {
    0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111',
    3: '11110 00001 00001 01110 00001 00001 11110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
    6: '01110 10000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110',
    9: '01110 10001 10001 01111 00001 00001 01110',
    A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111',
    D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
    G: '01111 10000 10000 10011 10001 10001 01110', H: '10001 10001 10001 11111 10001 10001 10001', I: '111 010 010 010 010 010 111',
    J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
    M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
    P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
    S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
    V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 01010 00100 00100 00100 01010 10001',
    Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111', ' ': '00 00 00 00 00 00 00'
  };
  /* text: shown on one line on a wide screen, and on a phone it breaks at each |. rest: let the unused balls lie on the floor. */
  function spell(text, rest) {
    return function (box) {
      if (box.h < 40) return {};
      var lines = wide() ? [text.replace('|', '')] : text.split('|'), spots = [], cols = 0;
      lines.forEach(function (line, n) {
        var x = 0;
        line.trim().toUpperCase().split('').forEach(function (ch) {
          var rows = (DOTS[ch] || DOTS[' ']).split(' ');
          rows.forEach(function (row, y) { row.split('').forEach(function (on, k) { if (on === '1') spots.push([x + k, y + n * 8.5]); }); });
          x += rows[0].length + 1;
        });
        cols = Math.max(cols, x - 1);
      });
      var deep = 7 + (lines.length - 1) * 8.5, cell = Math.min(box.w / cols, box.h * (rest ? 0.62 : 1) / deep, 46), out = {}, used = {};
      var top = box.y + (rest ? 0 : (box.h - deep * cell) / 2);
      var fine = spots.length * 4 <= S.tasks.length ? 2 : 1, order = shuffle(S.tasks, text);
      spots.forEach(function (at, i) {
        for (var k = 0; k < fine * fine; k++) {
          var t = order[i * fine * fine + k];
          if (!t) return;
          used[t.id] = true;
          out[t.id] = { task: t, x: box.x + (at[0] + (k % fine + 0.5) / fine) * cell, y: top + (at[1] + (Math.floor(k / fine) + 0.5) / fine) * cell, r: cell / fine * 0.46, lit: 1 };
        }
      });
      var left = order.filter(function (t) { return !used[t.id]; }), high = box.h - deep * cell - 28;
      if (rest && left.length && high > 40) Object.assign(out, heap(left.map(function (t) { return { task: t }; }), 26)({ x: box.x, y: box.y + box.h - high, w: box.w, h: high }));
      return out;
    };
  }

  /* One line of same-size balls per row label. groups: [{ tasks, id, colour }]; lit(task) says which are lit. */
  function rowsOfBalls(groups, lit) {
    return function (box) {
      var li = section().querySelectorAll('.labels > li'), big = wide(), out = {};
      var left = big ? box.w * LABEL : 0, w = box.w - left, line = li[0].firstChild.offsetHeight, size = 44;
      function tall(g) { return size + (linesOf(g.tasks.length, Math.floor(w / size)) - 1) * size * NEST; }
      function bands() { return groups.map(function (g) { return big ? Math.max(tall(g), line) : tall(g) + line; }); }
      while (size > 5 && sum(bands()) + (groups.length - 1) * (big ? 9 : 8) > box.h) size -= 0.25;
      var b = bands(), air = Math.min(big ? 26 : 20, (box.h - sum(b)) / (groups.length - 1 || 1)), y = box.y, across = Math.floor(w / size);
      groups.forEach(function (g, i) {
        var drop = big ? Math.max(0, (line - size) / 2) : line, nudge = big ? Math.max(0, (size - line) / 2) : 0;
        li[i].style.top = (y - box.y + nudge) + 'px';
        g.tasks.forEach(function (t, k) {
          var at = nested(k, across);
          out[t.id + (g.id ? '@' + g.id : '')] = { task: t, x: box.x + left + at.x * size, y: y + drop + size / 2 + at.line * size * NEST,
            r: size * 0.45, lit: !lit || lit(t) ? 1 : 0, colour: g.colour };
        });
        y += b[i] + air;
      });
      return out;
    };
  }

  /* Titled balls side by side, standing on one line, with the words underneath. For wide screens. */
  function ballsAcross(items, box) {
    var li = section().querySelectorAll('.rows > li'), slot = box.w / items.length, out = {};
    var words = most(Array.prototype.map.call(li, function (l) { return l.firstChild.offsetHeight; })) + 24;
    var scale = Math.min(slot * 0.88, box.h - words) / 2 / most(items.map(function (it) { return it.size; }));
    var floor = Math.min(box.h - words, scale * 2 * most(items.map(function (it) { return it.size; })) + (box.h - words) * 0.12);
    items.forEach(function (it, i) {
      var r = scale * it.size;
      li[i].style.left = i * slot + 'px';
      li[i].style.width = slot * 0.88 + 'px';
      li[i].style.top = floor + 20 + 'px';
      out[it.task.id] = { task: it.task, x: box.x + i * slot + r, y: box.y + floor - r, r: r, lit: 1, colour: it.colour };
    });
    return out;
  }

  /* Titled rows, each with its ball in front. items: [{ task, size, colour }], in the order of the <li>s in .rows */
  function ballRows(items) {
    return function (box) {
      if (section().querySelector('.rows.is-across') && wide()) return ballsAcross(items, box);
      var li = section().querySelectorAll('.rows > li'), big = section().querySelector('.rows.is-big'), row = Math.min(box.h / items.length, big ? 260 : wide() ? 96 : 84), out = {};
      var col = parseFloat(getComputedStyle(li[0]).paddingLeft) - 12, scale = Math.min(col, row - 6) / 2 / most(items.map(function (it) { return it.size; }));
      items.forEach(function (it, i) {
        li[i].style.left = li[i].style.width = '';
        li[i].style.top = i * row + 'px';
        li[i].style.height = row + 'px';
        out[it.task.id] = { task: it.task, x: box.x + col / 2, y: box.y + (i + 0.5) * row, r: scale * it.size, lit: 1, colour: it.colour };
      });
      return out;
    };
  }

  var canvas = $('picture'), ctx = canvas.getContext('2d');
  var balls = {};          /* key -> { task, colour, from, to, now } */
  var focus = null;        /* the task being read, if any */
  var clock = 0, moving = false, colours = {}, clip;
  var FIELDS = ['x', 'y', 'r', 'lit'];
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function readTokens() {
    ['--ball-1', '--ball-2', '--ball-3', '--ball-4', '--ball-5', '--ball-other', '--ball-own', '--ball-team', '--unlit', '--text'].forEach(function (n) { colours[n] = rgb(token(n)); });
  }

  function resize() {
    var d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }

  /* Send every ball to its new place. New ones fall in from above; ones that aren't needed fall out below. */
  function arrange(targets, instant) {
    var last = {}, next = {};
    Object.keys(balls).forEach(function (k) { var b = balls[k]; if (!b.leaving) last[b.task.id] = last[b.task.id] || b.now; });
    Object.keys(targets).forEach(function (k) {
      var to = targets[k], old = balls[k] && !balls[k].leaving ? balls[k].now : last[to.task.id];
      var from = Object.assign({}, old || { x: to.x, y: -to.r * 2 - (innerHeight - to.y) * 0.6, r: to.r, lit: to.lit });
      next[k] = { task: to.task, colour: to.colour || colourOf(to.task), label: to.label, from: from, to: to, now: Object.assign({}, from) };
    });
    Object.keys(balls).forEach(function (k) {
      var b = balls[k];
      if (next[k] || b.now.y - b.now.r > innerHeight) return;
      next[k] = { task: b.task, colour: b.colour, label: b.label, from: Object.assign({}, b.now), to: Object.assign({}, b.now, { y: innerHeight + b.now.r * 2 + 40 }), now: b.now, leaving: true };
    });
    balls = next;
    clock = performance.now();
    if (instant || reduced.matches) { clock -= 1e5; frame(performance.now()); return; }
    if (!moving) { moving = true; requestAnimationFrame(frame); }
  }

  /* Falls like a ball: speeds up, lands, one small bounce. Sideways moves just ease. */
  function landing(k) {
    if (k < 0.62) return Math.pow(k / 0.62, 2);
    var b = (k - 0.62) / 0.38;
    return 1 - 0.07 * 4 * b * (1 - b);
  }
  function frame(t) {
    var busy = false, time = px('--time-move'), spread = px('--time-spread');
    Object.keys(balls).forEach(function (k) {
      var b = balls[k], wait = (b.to.x / innerWidth * 0.6 + (b.task.start * 13 % 17) / 17 * 0.4) * spread;
      var k01 = Math.max(0, Math.min(1, (t - clock - wait) / time)), ease = 1 - Math.pow(1 - k01, 3);
      if (k01 < 1) busy = true;
      FIELDS.forEach(function (f) { b.now[f] = b.from[f] + (b.to[f] - b.from[f]) * (f === 'y' && b.to.y > b.from.y ? landing(k01) : ease); });
      if (b.leaving && k01 === 1) delete balls[k];
    });
    draw();
    moving = busy;
    if (busy) requestAnimationFrame(frame);
  }

  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, state.scrolled ? clip.top : 0, innerWidth, innerHeight); ctx.clip();
    /* Lit balls last, so that nothing covers them. */
    Object.keys(balls).sort(function (a, b) { return balls[a].to.lit - balls[b].to.lit; }).forEach(function (k) {
      var b = balls[k], p = b.now;
      ctx.fillStyle = mix(colours['--unlit'], colours[b.colour], p.lit);
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.r - Math.min(1, p.r * 0.08)), 0, 7); ctx.fill();
      if (b.label) write(ctx, b.label, p);
      if (b.task === focus) { ctx.lineWidth = 3; ctx.strokeStyle = mix(colours['--text'], colours['--text'], 1); ctx.stroke(); }
    });
    ctx.restore();
  }

  /* A word as large as it fits inside its ball. */
  function write(on, word, p) {
    on.font = '640 100px "Anek Latin"';
    var size = Math.min(p.r * 0.62, p.r * 1.72 / on.measureText(word).width * 100);
    on.font = '640 ' + size + 'px "Anek Latin"';
    on.fillStyle = token('--ball-text'); on.textAlign = 'center'; on.textBaseline = 'middle';
    on.fillText(word, p.x, p.y + size * 0.06);
  }

  /* The task nearest to a finger or pointer, within reach px. */
  function taskAt(x, y, reach) {
    var best = null;
    Object.keys(balls).forEach(function (k) {
      var b = balls[k], d = Math.max(0, Math.hypot(b.to.x - x, b.to.y - y) - b.to.r);
      if (!b.leaving && d < reach) { reach = d; best = b.task; }
    });
    return best;
  }

  /* ================= Questions =================
     Each maker returns null when the work we shared can't make a fair question, or
     { values, options: [{ label, right, detail }], layout } where layout is the picture that gives the answer. */
  function numberOptions(n, seed, unit) {
    var near = shuffle([0.5, 0.75, 1.3, 1.6], seed).slice(0, 3), used = {}, list = [n];
    used[n] = true;
    near.forEach(function (k, i) {
      var v = Math.max(1, Math.round(n * k));
      while (used[v]) v += i + 1;
      used[v] = true; list.push(v);
    });
    return list.sort(function (a, b) { return a - b; }).map(function (v) { return { label: unit(v), right: v === n }; });
  }

  var QUESTIONS = {
    count: function (p) {
      /* Developers have just seen their number in the ranking. */
      return p.role !== 'dev' && p.tasks.length >= SHY && {
        values: { tasks: p.tasks.length, monthRange: monthRange(p) },
        options: numberOptions(p.tasks.length, p.id + 'count', tasks),
        layout: everything(function (t) { return has(t, p.id); }, p)
      };
    },
    first: function (p) {
      var later = p.together.filter(function (x) { return x.first.date > p.first.first.date; });
      if (p.tasks.length < SHY || later.length < 2 || p.together[1].first.date === p.first.first.date) return null;
      return {
        values: { firstMonth: monthOf(p.first) },
        options: shuffle([p.first].concat(shuffle(later, p.id + 'later').slice(0, 3)), p.id + 'first').map(function (x) {
          return { label: x.task.title, right: x === p.first, detail: monthOf(x) };
        }),
        layout: oursOnly(p, function (x) { return x === p.first; })
      };
    },
    partner: function (p) {
      var list = (p.role === 'dev' ? S.team : S.devs).map(function (q) {
        return { who: q, n: p.tasks.filter(function (t) { return has(t, q.id); }).length };
      }).filter(function (q) { return q.n; }).sort(function (a, b) { return b.n - a.n; });
      if (p.tasks.length < SHY || list.length < 3 || list[0].n < 3 || list[0].n === list[1].n) return null;
      return {
        values: { partner: list[0].who.name, partnerTasks: list[0].n },
        options: shuffle(list.slice(0, 4), p.id + 'partner').map(function (q) { return { label: q.who.name, right: q === list[0] }; }),
        layout: oursOnly(p, function (x) { return has(x.task, list[0].who.id); }, p.role === 'dev' ? null : list[0].who)
      };
    },
    month: function (p) {
      var list = p.byMonth.map(function (g, m) { return { m: m, n: g.length }; }).sort(function (a, b) { return b.n - a.n; });
      if (p.tasks.length < SHY || list[0].n < 3 || list[0].n === list[1].n) return null;
      return {
        values: { busyMonth: SAY.months[list[0].m], monthTasks: list[0].n },
        options: list.slice(0, 4).sort(function (a, b) { return a.m - b.m; }).map(function (x) { return { label: SAY.months[x.m], right: x === list[0] }; }),
        layout: monthStacks(p.byMonth, colourFor(p)), monthly: p.byMonth
      };
    },
    theme: function (p) {
      var list = themesOf(p);
      if (p.tasks.length < SHY || list.length < 4 || list[0].n < 4 || list[0].n === list[1].n) return null;
      return {
        values: { theme: list[0].name, themeTasks: list[0].n },
        options: shuffle(list.slice(0, 4), p.id + 'theme').map(function (g) { return { label: g.name, right: g === list[0] }; }),
        layout: oursOnly(p, function (x) { return x.task.theme === list[0].name; })
      };
    },
    /* For people with only a few shared tasks: one of theirs, among three that weren't. */
    only: function (p) {
      if (p.tasks.length >= SHY) return null;
      var ours = p.together.slice().sort(function (a, b) { return (a.task.standing ? 1 : 0) - (b.task.standing ? 1 : 0) || b.task.crowd - a.task.crowd; })[0];
      var others = S.tasks.filter(function (t) { return !has(t, p.id); });
      return {
        values: { month: monthOf(ours) },
        options: shuffle([ours.task].concat(shuffle(others, p.id).slice(0, 3)), p.id + 'only').map(function (t) {
          return { label: t.title, right: t === ours.task };
        }),
        layout: everything(function (t) { return t.theme === ours.task.theme; })
      };
    },
    topDev: function () {
      var top = S.devs[0];
      if (S.devs[1].tasks.length === top.tasks.length) return null;
      return {
        values: { topDev: top.name, topDevTasks: top.tasks.length },
        options: shuffle(S.devs.slice(0, 4), 'topDev').map(function (d) { return { label: d.name, right: d === top }; }),
        layout: everything(function (t) { return has(t, top.id); }, top)
      };
    },
    duo: function () {
      var all = [];
      S.people.forEach(function (a, i) {
        S.people.slice(i + 1).forEach(function (b) { all.push({ a: a, b: b, n: a.tasks.filter(function (t) { return has(t, b.id); }).length }); });
      });
      all.sort(function (x, y) { return y.n - x.n; });
      var top = all[0];
      if (top.n === all[1].n) return null;
      function pair(x) { return [x.a.name, x.b.name].sort().join(' ' + SAY.and + ' '); }
      return {
        values: { duo: pair(top), duoTasks: top.n },
        options: shuffle(all.slice(0, 4), 'duo').map(function (x) { return { label: pair(x), right: x === top }; }),
        layout: everything(function (t) { return has(t, top.a.id) && has(t, top.b.id); })
      };
    },
    genre: function () {
      var top = S.themes[0];
      if (S.themes[1].tasks.length === top.tasks.length) return null;
      return {
        values: { genre: top.name },
        options: shuffle(S.themes.slice(0, 4), 'genre').map(function (g) { return { label: g.name, right: g === top }; }),
        layout: everything(function (t) { return t.theme === top.name; })
      };
    },
    /* A question typed out in full in copy.js, about one task. */
    fixed: function (p, c) {
      var t = S.tasks.filter(function (o) { return o.id === c.task; })[0];
      if (!t) { console.warn('copy.js: unknown task id ' + c.task); return null; }
      return {
        values: {},
        options: c.options.map(function (label) { return { label: label, right: label === c.right }; }),
        layout: everything(function (o) { return o === t; })
      };
    },
    peak: function () {
      var list = S.months.map(function (g, m) { return { m: m, n: g.length }; }).sort(function (a, b) { return b.n - a.n; });
      if (list[0].n === list[1].n) return null;
      return {
        values: { peakMonth: SAY.months[list[0].m], peakTasks: list[0].n },
        options: list.slice(0, 4).sort(function (a, b) { return a.m - b.m; }).map(function (x) { return { label: SAY.months[x.m], right: x === list[0] }; }),
        layout: monthStacks(S.months), monthly: S.months
      };
    }
  };

  /* The areas we shared, biggest first. */
  function themesOf(p) {
    return S.themes.map(function (g) {
      var ours = g.tasks.filter(function (t) { return has(t, p.id); });
      return { name: g.name, n: ours.length, share: ours.length / g.tasks.length, tasks: ours };
    }).filter(function (g) { return g.n; }).sort(function (a, b) { return b.n - a.n; });
  }
  /* Their place in the band: the area where they were on an unusually large part of the work, not just the biggest one. */
  function roleOf(p) {
    var g = themesOf(p).filter(function (g) { return g.n / p.tasks.length >= 0.12; }).sort(function (a, b) { return b.share - a.share; })[0];
    return Object.assign({ theme: g.name }, COPY.band[g.name]);
  }
  /* The person from the other team who was there most often, if one stands out. */
  function mateOf(p) {
    var list = S.people.filter(function (q) { return q.role !== p.role; }).map(function (q) {
      return { name: q.name, n: p.tasks.filter(function (t) { return has(t, q.id); }).length };
    }).sort(function (a, b) { return b.n - a.n; });
    return list[0].n && list[0].n !== list[1].n ? list[0].name : null;
  }

  /* ================= Screens =================
     A screen is { id, ground, build(section), layout(box), readable }.
     To add one: add its words to copy.js and an entry here with the same id. */
  function quizScreen(c, p) {
    var q = QUESTIONS[c.task ? 'fixed' : c.id](p, c);
    if (!q) return null;
    var values = Object.assign({ name: p && p.name }, q.values);
    return {
      id: c.id, quiz: q, axis: !!q.monthly,
      build: function (s) {
        var ol = el('ol', null, 'options'), said = el('p', null, 'verdict');
        setWords(s, fill(c.askDev ? (p.role === 'dev' ? c.askDev : c.askFreyr) : c.ask, values));
        said.setAttribute('aria-live', 'polite');
        q.options.forEach(function (o, i) {
          var li = el('li'), b = button(null, function () { answer(c.id, i); });
          b.append(el('span', o.label));
          li.append(b); ol.append(li);
        });
        if (q.options.some(function (o) { return o.label.length > 18; })) ol.classList.add('is-long');
        s.querySelector('.words').after(ol, said);
        if (q.monthly) s.querySelector('.plot').append(monthCounts(q.monthly));
      },
      layout: function (box) { return answers[c.id] == null ? (p ? oursOnly(p, none) : everything(none))(box) : q.layout(box); },
      /* Marks the options and says the answer. Also used when someone comes back to a question. */
      reveal: function (s) {
        var picked = answers[c.id];
        s.classList.add('is-answered');
        s.querySelectorAll('.options button').forEach(function (b, i) {
          var o = q.options[i];
          b.disabled = true;
          b.classList.toggle('is-right', o.right);
          b.classList.toggle('is-picked', i === picked);
          var side = [i === picked && !o.right ? SAY.yourPick : '', o.detail || ''].filter(Boolean).join(', ');
          if (side) b.append(el('span', side, 'side'));
        });
        var said = s.querySelector('.verdict');
        said.append(el('b', q.options[picked].right ? COPY.verdict.right : COPY.verdict.wrong), el('span', fill(q.say || c.answer, values)));
      }
    };
  }

  var PERSONAL = {
    /* Their name, as large as it fits, and everything the two of us did. */
    hello: function (c, p) {
      return {
        id: c.id, name: true,
        build: function (s) { setWords(s, p.name, p === S.devs[0] ? c.topDev : c.body, 'name'); },
        layout: p.tasks.length < SHY ? everything() : oursOnly(p)
      };
    },
    /* Skipped for people who had the month question, which shows the same picture. */
    year: function (c, p) {
      return p.tasks.length >= SHY && !QUESTIONS.month(p) && {
        id: c.id, axis: true,
        build: function (s) { setWords(s, c.headline, c.body); s.querySelector('.plot').append(monthCounts(p.byMonth)); },
        layout: monthStacks(p.byMonth, colourFor(p), true)
      };
    },
    busiest: function (c, p) {
      var n = most(p.openByWeek), w = p.openByWeek.indexOf(n);
      return p.tasks.length >= SHY && n > 7 && {
        id: c.id, readable: true,
        build: function (s) { setWords(s, fill(c.headline, { busyTasks: n }), fill(c.body, { busyWeek: weekName(w) })); },
        layout: oursOnly(p, function (x) { return x.weeks.indexOf(w) >= 0; })
      };
    },
    /* Everyone else who was on our tasks. */
    circle: function (c, p) {
      var list = S.people.map(function (q) {
        return { label: q.name, count: q === p ? 0 : p.tasks.filter(function (t) { return has(t, q.id); }).length, colour: palette[q.id] || (q.role === 'dev' ? '--ball-own' : '--ball-team') };
      }).filter(function (q) { return q.count; });
      return list.length > 0 && {
        id: c.id,
        build: function (s) { setWords(s, c.headline, fill(c.body, { others: join(list.map(function (q) { return q.label; })) }), null); },
        layout: bubbles(list)
      };
    },
    genres: function (c, p) {
      var shown = themesOf(p).filter(function (g) { return g.n > 3; }).slice(0, 5);
      return p.tasks.length >= SHY && shown.length > 2 && {
        id: c.id, readable: true,
        build: function (s) {
          setWords(s, c.headline, c.body);
          setLabels(s, shown.map(function (g) { return { name: g.name, count: g.n }; }), 'labels-themes');
        },
        layout: rowsOfBalls(shown.map(function (g) { return { tasks: g.tasks, colour: colourFor(p) }; }))
      };
    },
    ends: function (c, p) {
      var pair = [p.together[0], p.together[p.together.length - 1]];
      return p.tasks.length > FEW && {
        id: c.id,
        build: function (s) {
          setWords(s, c.headline, c.body);
          setRows(s, pair.map(function (x, i) { return { label: x.task.title, text: fill(i ? c.last : c.first, { month: monthOf(x) }) }; }), 'is-big');
        },
        layout: ballRows(pair.map(function (x) { return { task: x.task, size: 1, colour: colourFor(p) }; }))
      };
    },
    /* For people with only a few shared tasks: every one of them by name. */
    few: function (c, p) {
      return p.tasks.length > 1 && p.tasks.length <= FEW && {
        id: c.id,
        build: function (s) {
          setWords(s, c.headline, c.body);
          setRows(s, p.together.map(function (x) { return { label: x.task.title, text: monthOf(x) }; }));
        },
        layout: ballRows(p.together.map(function (x) { return { task: x.task, size: 1, colour: colourFor(p) }; }))
      };
    },
    band: function (c, p) {
      var role = roleOf(p);
      return {
        id: c.id, name: true,
        build: function (s) {
          setWords(s, fill(c.headline, { role: role.role }), role.why, 'name');
          s.querySelector('.words').prepend(el('p', c.above, 'lead'));
        },
        layout: p.tasks.length < SHY ? everything(function (t) { return t.theme === role.theme; }) : oursOnly(p, function (x) { return x.task.theme === role.theme; })
      };
    },
    list: function (c, p) {
      return p.tasks.length > FEW && {
        id: c.id,
        build: function (s) { setWords(s, c.headline, c.body); s.append(listOf(p)); },
        layout: function () { return {}; } /* the list draws its own balls, because it scrolls */
      };
    },
    /* A picture of their year to keep. */
    card: function (c, p) {
      return {
        id: c.id,
        build: function (s) {
          var pic = el('canvas', null, 'keepsake');
          setWords(s, c.headline, c.body);
          pic.width = 1080; pic.height = 1350;
          pic.setAttribute('role', 'img');
          pic.setAttribute('aria-label', drawCard(pic, p, c));
          s.querySelector('.plot').append(pic);
          s.append(button(c.save, function () {
            pic.toBlob(function (blob) {
              var a = el('a');
              a.href = URL.createObjectURL(blob);
              a.download = fill(c.file, { name: p.name }) + '.png';
              document.body.append(a); a.click(); a.remove();
              setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
            });
          }, 'pill'));
        },
        layout: function () { return {}; }
      };
    }
  };

  /* Draws the picture and returns the same thing as a sentence. */
  function drawCard(pic, p, c) {
    var on = pic.getContext('2d'), n = p.tasks.length, role = roleOf(p), M = 84, W = 1080, facts = [];
    function ink(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
    function put(words, size, x, y, colour) { on.font = '640 ' + size + 'px "Anek Latin"'; on.fillStyle = ink(colour); on.fillText(words, x, y); return on.measureText(words).width; }
    on.fillStyle = ink('--own'); on.fillRect(0, 0, W, 1350);
    on.textBaseline = 'alphabetic';
    put(c.title, 40, M, 126, '--own-ink-2');
    var size = 230;
    on.font = '640 100px "Anek Latin"';
    size = Math.min(size, (W - 2 * M) / on.measureText(p.name).width * 100);
    put(p.name, size, M - size * 0.03, 150 + size * 0.86, '--ink');
    var genre = themesOf(p), month = p.byMonth.map(function (g) { return g.length; }), top = most(month), mate = mateOf(p);
    facts.push([c.band, role.role]);
    if (n >= SHY) facts.push([c.together, tasks(n)]);
    if (n >= SHY && genre[0].n !== genre[1].n) facts.push([c.genre, genre[0].name]);
    if (n >= SHY && month.indexOf(top) === month.lastIndexOf(top)) facts.push([c.month, SAY.months[month.indexOf(top)]]);
    if (n >= SHY && mate) facts.push([c.mate, mate]);
    if (n < SHY) facts.push([c.since, monthRange(p)]);
    var line = 84, foot = 1350 - 70 - (facts.length - 1) * line, box = { x: M, y: 190 + size, w: W - 2 * M };
    box.h = foot - 84 - box.y;
    var spots = (n < SHY ? everything() : oursOnly(p))(box); /* a short list borrows the whole year */
    Object.keys(spots).forEach(function (k) {
      var b = spots[k];
      on.fillStyle = ink(b.colour || colourOf(b.task));
      on.beginPath(); on.arc(b.x, b.y, b.r * 0.97, 0, 7); on.fill();
    });
    facts.forEach(function (f, i) {
      put(f[0], 36, M, foot + i * line, '--own-ink-2');
      on.font = '640 48px "Anek Latin"';
      put(f[1], Math.min(48, 560 / on.measureText(f[1]).width * 48), M + 330, foot + i * line, '--ink');
    });
    return p.name + '. ' + facts.map(function (f) { return f[0] + ': ' + f[1]; }).join('. ');
  }

  var EVERYONE = {
    cover: function (c) {
      return { id: c.id, build: function (s) { setWords(s, c.headline, c.body); s.append(el('p', c.note, 'legend')); }, layout: spell(c.dots, true) };
    },
    legend: function (c) {
      return { id: c.id, build: function (s) { setWords(s, c.headline, c.body); }, layout: everything() };
    },
    cast: function (c) {
      return {
        id: c.id,
        build: function (s) { setWords(s, c.headline, c.body); setSpoken(s, S.people.map(nameOf)); },
        layout: bubbles(S.people.map(function (p) { return { label: p.name, count: p.tasks.length, colour: palette[p.id] || (p.role === 'dev' ? '--ball-own' : '--ball-team') }; }))
      };
    },
    /* One thing from each month, picked by hand in copy.js. */
    hits: function (c) {
      var list = c.picks.map(function (h) {
        var t = S.tasks.filter(function (o) { return o.id === h.task; })[0];
        if (!t) console.warn('copy.js: unknown task id ' + h.task);
        return t && { task: t, say: h.say };
      }).filter(Boolean).sort(function (a, b) { return a.task.month - b.task.month; });
      return {
        id: c.id,
        build: function (s) { setWords(s, c.headline, c.body); setGrid(s, list.map(function (h) { return { label: h.say, text: SAY.months[h.task.month] }; })); },
        layout: gridBalls(list.map(function (h) { return { task: h.task }; }))
      };
    },
    /* The words our task titles used most. */
    words: function (c) {
      var seen = {}, skip = c.skip.split(' ');
      S.tasks.forEach(function (t) {
        var once = {};
        (t.title.match(/[A-Za-z]{2,}/g) || []).forEach(function (w) {
          var key = w.toLowerCase().replace(/(ies)$/, 'y').replace(/xes$/, 'x').replace(/([^s])s$/, '$1');
          if (skip.indexOf(key) >= 0 || once[key]) return;
          once[key] = true; seen[key] = (seen[key] || 0) + 1;
        });
      });
      var list = Object.keys(seen).sort(function (a, b) { return seen[b] - seen[a]; }).slice(0, 16);
      return {
        id: c.id,
        build: function (s) { setWords(s, c.headline, c.body); setSpoken(s, list); },
        layout: bubbles(list.map(function (w, i) { return { label: w.length < 4 && /^(po|tc|bom|ltv|dpr|nbfc|qb|won)$/.test(w) ? w.toUpperCase() : w, count: seen[w], colour: '--ball-' + (i % 5 + 1) }; }))
      };
    },
    guests: function (c) {
      return {
        id: c.id,
        build: function (s) { setWords(s, c.headline, c.body); setSpoken(s, c.names); },
        layout: bubbles(c.names.map(function (w, i) { return { label: w, count: 1, colour: '--ball-' + (i % 5 + 1) }; }))
      };
    },
    /* The top five with their numbers. Anyone after that is credited by name, without one. */
    devs: function (c) {
      var after = S.devs.slice(S.topDevs.length);
      return {
        id: c.id, readable: true, rest: after.length ? fill(c.featuring, { others: join(after.map(function (d) { return d.name + (c.credit[d.id] ? ' ' + c.credit[d.id] : ''); })) }) : '',
        build: function (s) {
          setWords(s, c.headline, c.body);
          setLabels(s, S.topDevs.map(function (d) { return { name: d.name, count: d.tasks.length }; }), 'labels-ranking');
        },
        layout: rowsOfBalls(S.topDevs.map(function (d) { return { id: d.id, tasks: d.tasks, colour: palette[d.id] }; }))
      };
    },
    /* The developer with the most new tasks in each month. */
    leaders: function (c) {
      var list = S.months.map(function (g, m) {
        var n = S.devs.map(function (d) { return g.filter(function (t) { return has(t, d.id); }).length; }), top = most(n);
        return { m: m, devs: S.devs.filter(function (d, i) { return top && n[i] === top; }) };
      }).filter(function (x) { return x.devs.length; });
      return {
        id: c.id,
        build: function (s) {
          setWords(s, c.headline, c.body);
          setGrid(s, list.map(function (x) { return { label: join(x.devs.map(nameOf)), text: SAY.months[x.m] }; }));
        },
        layout: gridBalls(list.map(function (x) { return { task: { id: '~m' + x.m, people: [], start: x.m }, colour: palette[x.devs[0].id] }; }))
      };
    },
    themes: function (c) {
      return {
        id: c.id, readable: true,
        build: function (s) {
          setWords(s, c.headline, c.body);
          setLabels(s, S.themes.slice(0, 5).map(function (g) { return { name: g.name, count: g.tasks.length }; }), 'labels-themes');
        },
        layout: rowsOfBalls(S.themes.slice(0, 5))
      };
    },
    /* Everyone on the home team, with the area that was most theirs. */
    team: function (c) {
      return S.team.length > 0 && {
        id: c.id,
        build: function (s) {
          setWords(s, c.headline, c.body);
          setGrid(s, S.team.map(function (p) { return { label: p.name, text: roleOf(p).theme }; }), 'is-names');
        },
        layout: gridBalls(S.team.map(function (p, i) { return { task: { id: '~t' + p.id, people: [], start: i }, colour: '--ball-team' }; }))
      };
    }
  };

  function nameScreen() {
    var c = COPY.name;
    return {
      id: 'name',
      build: function (s) {
        var input = el('input'), form = el('div', null, 'who'), none = el('p', c.noMatch, 'no-match'), all = [];
        setWords(s, c.headline, c.body);
        input.type = 'text'; input.autocomplete = 'off'; input.spellcheck = false;
        input.setAttribute('aria-label', c.label); input.placeholder = c.label;
        form.append(input);
        [[c.devs, S.devs], [c.freyr, S.team]].forEach(function (g) {
          var box = el('div', null, 'group'), ul = el('ul');
          g[1].slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (p) {
            var li = el('li'); li.append(button(p.name, function () { start(p.id); })); ul.append(li);
            all.push({ p: p, li: li, box: box });
          });
          box.append(el('h3', g[0]), ul); form.append(box);
        });
        none.hidden = true;
        none.setAttribute('role', 'status');
        form.append(none, button(c.guest, function () { start('guest'); }, 'guest'));
        function matches() {
          var q = input.value.trim().toLowerCase();
          return all.filter(function (a) { return a.p.fullName.toLowerCase().split(' ').some(function (w) { return w.indexOf(q) === 0; }) || a.p.fullName.toLowerCase().indexOf(q) === 0 || a.p.name.toLowerCase().indexOf(q) === 0; });
        }
        input.oninput = function () {
          var hit = matches();
          all.forEach(function (a) { a.li.hidden = hit.indexOf(a) < 0; });
          form.querySelectorAll('.group').forEach(function (g) { g.hidden = !hit.some(function (a) { return a.box === g; }); });
          none.hidden = hit.length > 0;
          layOut(true);
        };
        input.onkeydown = function (e) {
          var hit = matches(), exact = hit.filter(function (a) { return a.p.name.toLowerCase() === input.value.trim().toLowerCase(); });
          if (e.key === 'Enter' && input.value.trim() && (hit.length === 1 || exact.length)) start((exact[0] || hit[0]).p.id);
        };
        s.querySelector('.words').after(form);
      },
      layout: everything()
    };
  }

  function closingScreen(p) {
    var c = COPY.closing;
    return {
      id: 'closing', ground: 'own',
      build: function (s) {
        var ul = el('ul', null, 'links'), all;
        setWords(s, c.headline, c.body + (p ? ' ' + fill(c.you, { name: p.name }) : ''));
        c.links.forEach(function (l, i) {
          var li = el('li');
          li.append(link(l.label, l.url));
          li.firstChild.style.background = 'var(--ball-' + (i % 5 + 1) + ')';
          ul.append(li);
        });
        all = link(c.all.label, c.all.url, 'pill');
        var box = el('div', null, 'touch');
        box.append(el('p', c.above), ul, all);
        s.append(box);
      },
      layout: spell(c.dots)
    };
  }
  function link(label, url, cls) {
    var a = el('a', label, cls);
    a.href = url; a.rel = 'noopener';
    if (/^https:/.test(url)) a.target = '_blank';
    return a;
  }

  /* Everything one person will see, in order. Before a name is given, it stops at the name. */
  function flowFor(who) {
    var list = [], p = people[who];
    function add(copy, makers) {
      copy.forEach(function (c) {
        if (!c.on) return;
        var isQuiz = c.quiz || makers === QUESTIONS;
        if (!(isQuiz ? c.task || QUESTIONS[c.id] : makers[c.id])) return console.warn('copy.js: there is no screen called "' + c.id + '"');
        var made = isQuiz ? quizScreen(c, makers === EVERYONE ? null : p) : makers[c.id](c, p);
        if (made) { made.ground = makers === EVERYONE ? 'shared' : 'own'; list.push(made); }
      });
    }
    add(COPY.everyone, EVERYONE);
    list.push(nameScreen());
    if (p) { add([COPY.hello], PERSONAL); add(COPY.quiz, QUESTIONS); add(COPY.personal, PERSONAL); }
    if (who && COPY.closing.on) list.push(closingScreen(p));
    return list;
  }

  /* ================= Building a screen ================= */
  /* Every screen is: words, then a .plot that the picture fills, then sometimes a .reader line. */
  function makeSection(f) {
    var s = el('section', null, 'card card-' + f.id + (f.quiz ? ' card-quiz' : ''));
    s.dataset.card = f.id; s.dataset.ground = f.ground || 'shared';
    s.append(el('div', null, 'words'), el('div', null, 'plot'));
    if (f.readable || f.rest) { s.append(el('p', null, 'reader')); s.lastChild.setAttribute('aria-live', 'polite'); }
    if (f.axis) s.children[1].append(axis());
    s.addEventListener('scroll', function () { if (state.card === f.id) layOut(true); });
    $('cards').append(s);
    f.build(s);
  }
  function setWords(s, headline, body, cls) {
    var w = s.querySelector('.words'), h = el('h2', headline, cls);
    h.tabIndex = -1;
    w.append(h);
    if (body) w.append(el('p', body, 'lead'));
  }
  function axis() {
    var a = el('div', null, 'axis');
    SAY.months.forEach(function (m, i) { var s = el('span', m.slice(0, 3)); s.style.left = i / 12 * 100 + '%'; a.append(s); });
    return a;
  }
  function monthCounts(groups) {
    var box = el('div', null, 'month-counts');
    var top = most(groups.map(function (g) { return g.length; }));
    groups.forEach(function (g) { box.append(el('span', g.length === top ? g.length : '')); }); /* only the record gets a number */
    return box;
  }
  /* rows: [{ label, text }], each with room for a ball in front */
  function setGrid(s, rows, cls) {
    var ul = el('ul', null, 'grid ' + (cls || ''));
    rows.forEach(function (r) { var li = el('li'); li.append(el('span', r.text), el('b', r.label)); ul.append(li); });
    s.querySelector('.plot').append(ul);
  }
  /* The words inside the balls, for people who listen to the page. */
  function setSpoken(s, words) { s.querySelector('.plot').append(el('p', words.join(', '), 'spoken')); }
  /* rows: [{ label, text }] as titles that ballRows() places beside their balls */
  function setRows(s, rows, cls) {
    var ul = el('ul', null, 'rows ' + (cls || ''));
    rows.forEach(function (r) {
      var li = el('li'), line = el('p');
      line.append(el('b', r.label), ' ', el('span', r.text));
      li.append(line); ul.append(li);
    });
    s.querySelector('.plot').append(ul);
  }
  /* rows: [{ name, count }] beside or above the bands of a picture */
  function setLabels(s, rows, cls) {
    var ol = el('ol', null, 'labels ' + cls);
    rows.forEach(function (r) {
      var li = el('li'), line = el('p');
      line.append(el('b', r.name), el('span', r.count, 'count'));
      li.append(line); ol.append(li);
    });
    s.querySelector('.plot').append(ol);
  }
  /* A person's tasks as plain text, each with its ball. */
  function listOf(p) {
    var ul = el('ul', null, 'list'), top = most(p.tasks.map(sizeOf));
    p.together.forEach(function (x) {
      var li = el('li'), dot = el('i', null, 'dot');
      dot.style.setProperty('--size', sizeOf(x.task) / top);
      dot.style.background = 'var(' + (colourFor(p) || colourOf(x.task)) + ')';
      li.append(dot, el('span', x.task.title), el('span', monthOf(x), 'side'));
      ul.append(li);
    });
    return ul;
  }

  /* A name takes the largest size that fits its line. */
  function fitName() {
    var h = section().querySelector('h2'), size = rem(px('--size-name-max')), room;
    h.style.fontSize = size + 'px';
    room = wide() ? innerWidth * 0.56 : h.parentNode.clientWidth;
    if (h.scrollWidth > room) h.style.fontSize = Math.floor(size * room / h.scrollWidth) + 'px';
  }

  /* ================= The reader line ================= */
  function describe(node, t) {
    var p = people[state.who], mine = p && has(t, p.id) && section().dataset.ground === 'own', who = names(t, mine ? p.id : null);
    node.textContent = '';
    node.append(el('b', t.title), el('span', who ? (mine ? ', ' + SAY.alsoWith : ' ' + SAY.withWord) + ' ' + who : ''));
  }
  function rest() {
    var node = section().querySelector('.reader');
    if (node && (screen().readable || screen().rest)) { node.textContent = ''; node.append(el('span', screen().rest || '')); }
  }
  function read(t) {
    if (t === focus) return;
    focus = t;
    if (t) describe(section().querySelector('.reader'), t); else rest();
    if (!moving) draw();
  }

  /* ================= Moving between screens ================= */
  var state = { who: null, card: null, scrolled: false };  /* who: a person's id, 'guest', or null before a name is given */
  var flow = [], answers = {};            /* answers: question id -> the option picked */
  var own = {};                           /* ids of the questions that belong to one person */
  COPY.quiz.forEach(function (c) { own[c.id] = true; });

  function screen() { return flow.filter(function (f) { return f.id === state.card; })[0]; }
  function section() { return document.querySelector('[data-card="' + state.card + '"]'); }
  function open() { return screen().quiz && answers[state.card] == null; } /* a question still waiting for an answer */

  function layOut(instant) {
    var s = section(), needs = 0;
    /* Titled rows and labels need this much room; on a very small screen the card scrolls instead of squeezing them. */
    s.querySelectorAll('.rows > li > p').forEach(function (p) { needs += p.offsetHeight + 8; });
    if (!wide()) s.querySelectorAll('.labels b').forEach(function (b) { needs += b.offsetHeight + 16; });
    s.querySelectorAll('.grid').forEach(function (g) { g.style.height = 'auto'; needs = g.offsetHeight; g.style.height = ''; });
    s.querySelector('.plot').style.minHeight = needs ? needs + 'px' : '';
    var plot = s.querySelector('.plot').getBoundingClientRect();
    clip = s.getBoundingClientRect();
    state.scrolled = s.scrollTop > 0;
    arrange(screen().layout({ x: plot.left, y: plot.top, w: plot.width, h: plot.height }), instant);
    s.classList.toggle('is-scrolly', s.scrollHeight > s.clientHeight + 1);
  }

  function setFlow(who) {
    state.who = who;
    flow = flowFor(who);
    Object.keys(answers).forEach(function (id) { if (own[id]) delete answers[id]; }); /* a new person gets their own questions afresh */
    $('cards').textContent = '';
    flow.forEach(function (f) { makeSection(f); if (answers[f.id] != null) f.reveal(document.querySelector('[data-card="' + f.id + '"]')); });
    $('progress').textContent = '';
    flow.forEach(function (f) {
      var b = button(null, function () { go(f.id); });
      b.setAttribute('aria-label', headingOf(f.id));
      $('progress').append(b);
    });
  }
  function headingOf(id) { return document.querySelector('[data-card="' + id + '"] h2').textContent; }

  function start(who) {
    setFlow(who);
    go(flow[flow.findIndex(function (f) { return f.id === 'name'; }) + 1].id);
  }
  function go(id) {
    var hash = '#' + (state.who || 'start') + '/' + id;
    if (location.hash === hash) show(); else location.hash = hash;
  }

  function show() {
    var parts = location.hash.slice(1).split('/'), who = people[parts[0]] || parts[0] === 'guest' ? parts[0] : null, first = state.card === null;
    if (!flow.length || state.who !== who) setFlow(who);
    state.card = flow.some(function (f) { return f.id === parts[1]; }) ? parts[1] : flow[0].id;
    var s = section(), f = screen();
    focus = null;
    document.querySelectorAll('.card').forEach(function (c) { c.classList.toggle('is-on', c === s); });
    document.body.dataset.ground = s.dataset.ground;
    document.querySelector('meta[name="theme-color"]').content = token('--ground');
    readTokens();
    if (f.show) f.show(s);
    rest();
    if (f.name) fitName();
    bar();
    layOut();
    if (!first) s.querySelector('h2').focus({ preventScroll: true });
  }

  function bar() {
    var at = flow.indexOf(screen()), naming = state.card === 'name', end = state.who && at === flow.length - 1;
    var told = flow.findIndex(function (f) { return f.ground === 'own' && !f.quiz && f.id !== 'hello'; });
    var part = section().dataset.ground;
    Array.prototype.forEach.call($('progress').children, function (b, i) {
      b.hidden = (flow[i].ground || 'shared') !== part; /* the shared part and their own part each have their own row of dots */
      b.classList.toggle('is-done', i <= at);
      if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    $('back').hidden = at === 0;
    $('change').hidden = naming || end || !state.who;
    $('list').hidden = !people[state.who] || people[state.who].tasks.length < 3 || told < 0 || at < told || state.card === 'list'; /* the list would give the answers away */
    $('next').hidden = naming;
    $('next').textContent = end ? SAY.restart : at === 0 ? SAY.start : open() ? SAY.skip : SAY.next;
    $('next').classList.toggle('is-quiet', !!(open() || end));
  }

  function answer(id, i) {
    if (answers[id] != null) return;
    answers[id] = i;
    screen().reveal(section());
    bar();
    layOut();
    $('next').focus({ preventScroll: true });
  }

  function step(n) {
    if (n > 0 && !state.who && state.card === flow[0].id) music.start();
    var at = flow.indexOf(screen()) + n;
    if (at >= 0 && at < flow.length && !(n > 0 && state.card === 'name')) go(flow[at].id);
  }

  /* ================= The side sheet: a person's tasks as plain text ================= */
  function openList() {
    var p = people[state.who];
    $('sheet-title').textContent = SAY.ourTasks;
    $('sheet-rows').replaceWith(Object.assign(listOf(p), { id: 'sheet-rows' }));
    $('sheet').showModal();
    $('sheet').scrollTop = 0;
  }

  /* ================= Music =================
     Starts with the first Play. To change the tune, replace assets/music.mp3. */
  var music = (function () {
    var tune = $('tune'), wanted = true, ramp;
    tune.volume = 0;
    function show() {
      $('music').classList.toggle('is-on', !tune.paused);
      $('music').setAttribute('aria-label', tune.paused ? SAY.musicOff : SAY.musicOn);
      $('music').title = tune.paused ? SAY.musicOff : SAY.musicOn;
    }
    function fade(to, done) {
      clearInterval(ramp);
      ramp = setInterval(function () {
        var v = tune.volume + (to > tune.volume ? 0.02 : -0.06), there = to > tune.volume ? v >= to : v <= to;
        tune.volume = there ? to : v;
        /* Phones that don't let a page set the volume would never get there. */
        if (there || tune.volume !== (there ? to : v) && Math.abs(tune.volume - v) > 0.01) { clearInterval(ramp); if (done) done(); }
      }, 40);
    }
    function play() { tune.play().then(function () { fade(SAY.musicVolume); }, function () { /* no sound allowed: carry on in silence */ }); }
    tune.onplay = tune.onpause = show;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (!tune.paused) { tune.pause(); tune.waiting = true; } }
      else if (tune.waiting) { tune.waiting = false; play(); }
    });
    return {
      show: show,
      start: function () { if (wanted && tune.paused) play(); },
      toggle: function () { wanted = tune.paused; if (wanted) play(); else fade(0, function () { tune.pause(); }); }
    };
  })();

  /* ================= Input ================= */
  function bindInput() {
    $('back').textContent = SAY.back;
    $('music').onclick = music.toggle;
    $('change').textContent = SAY.changeName;
    $('list').textContent = SAY.ourTasks;
    $('sheet-close').textContent = SAY.close;
    $('back').onclick = function () { step(-1); };
    $('next').onclick = function () { if (state.who && flow.indexOf(screen()) === flow.length - 1) restart(); else step(1); };
    $('change').onclick = function () { go('name'); };
    $('list').onclick = openList;
    $('sheet-close').onclick = function () { $('sheet').close(); };
    $('sheet').onclick = function (e) { if (e.target === $('sheet')) $('sheet').close(); };
    function restart() { answers = {}; flow = []; location.hash = ''; }

    addEventListener('keydown', function (e) {
      if ($('sheet').open || e.altKey || e.ctrlKey || e.metaKey || e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'Escape') read(null);
      else if (open() && screen().quiz.options[e.key - 1]) answer(state.card, e.key - 1);
    });

    /* On the picture, a finger or pointer reads tasks. Anywhere else a tap moves on
       (left third: back), and a sideways swipe does the same. A question waits for its answer. */
    var down = null, cards = $('cards');
    function onPicture(e) {
      if (!screen().readable) return false;
      var r = section().querySelector('.plot').getBoundingClientRect();
      return e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top && e.clientY <= r.bottom + 8;
    }
    cards.addEventListener('pointerdown', function (e) {
      down = { x: e.clientX, y: e.clientY, reading: onPicture(e) };
      if (down.reading && e.pointerType !== 'mouse') read(taskAt(e.clientX, e.clientY, 80));
    });
    cards.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { if (screen().readable) read(onPicture(e) ? taskAt(e.clientX, e.clientY, 10) : null); }
      else if (down && down.reading) read(taskAt(e.clientX, e.clientY, 80) || focus);
    });
    cards.addEventListener('pointercancel', function () { down = null; });
    cards.addEventListener('pointerup', function (e) {
      var d = down; down = null;
      if (!d || d.reading || state.card === 'name' || e.target.closest('button, a, .list')) return;
      var dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5 && e.pointerType !== 'mouse') return step(dx < 0 ? 1 : -1);
      if (!open() && Math.hypot(dx, dy) < 10 && !String(getSelection())) step(e.clientX < innerWidth / 3 ? -1 : 1);
    });

    addEventListener('hashchange', show);
    addEventListener('resize', function () {
      resize();
      if (!state.card) return;
      readTokens();
      if (screen().name) fitName();
      layOut(true);
    });
  }

  document.title = SAY.pageTitle;
  bindInput();
  music.show();
  resize();
  document.fonts.ready.then(show);
})();
