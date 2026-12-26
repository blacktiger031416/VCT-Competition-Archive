/* 개최 국가 줌 — 모든 대회가 함께 쓰는 하나의 컴포넌트.
   연출(카메라 비행 · 국가 스캔/발광 · 도시 연결망 · 조준틀)은 VCT-Event-Zoom v6 그대로이고,
   레이더만 핀과 같은 것(VCTPinpoint.radarMarkup)을 쓴다. */
window.EventZoom = (function () {
  'use strict';
  const WORLD_SRC = 'event-zoom-world.js?v=1';
  /* 세계지도(world-geo.svg) 좌표: x = 62 + (경도+180)*4.1, y = 130 + (84-위도)*4.15 */
  const AX = 4.1, AY = 4.15, OX = 62, OY = 130;
  const proj = ([lon, lat]) => [OX + (lon + 180) * AX, OY + (84 - lat) * AY];
  const cap = (v, l, r) => Math.min(r, Math.max(l, v)), mix = (a, b, u) => a + (b - a) * u, smooth = u => u * u * (3 - 2 * u);

  let loading = null, geo = null;
  function loadWorld() {
    if (!loading) loading = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = WORLD_SRC;
      s.onload = () => {
        geo = Object.entries(world).map(([name, d]) => {
          /* 국가를 덩어리(섬) 단위로 나눠 범위를 재 둔다 */
          const parts = d.split(/(?=M)/).filter(Boolean).map(sub => {
            const a = sub.match(/-?[\d.]+/g).map(Number), x = a.filter((_, i) => !(i % 2)), y = a.filter((_, i) => i % 2);
            return { d: sub, box: [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] };
          });
          const box = parts.reduce((b, p) => [Math.min(b[0], p.box[0]), Math.min(b[1], p.box[1]), Math.max(b[2], p.box[2]), Math.max(b[3], p.box[3])], [1e9, 1e9, -1e9, -1e9]);
          return { name, path: new Path2D(d), parts, box };
        });
        ok();
      };
      s.onerror = () => { loading = null; s.remove(); fail(new Error('world data')); };
      document.head.appendChild(s);
    });
    return loading;
  }

  /* world 데이터 좌표(u=180+경도, v=84-위도) 범위 */
  const fromFrame = ([w, s, e, n]) => [180 + w, 84 - n, 180 + e, 84 - s];
  const inside = (b, c) => { const x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2; return x >= c[0] && x <= c[2] && y >= c[1] && y <= c[3]; };

  function create({ section, home, onEnter, paused }) {
    const canvas = document.createElement('canvas'); canvas.className = 'ez-canvas'; canvas.setAttribute('aria-hidden', 'true');
    const ns = 'http://www.w3.org/2000/svg', radarSvg = document.createElementNS(ns, 'svg');
    radarSvg.setAttribute('class', 'vctp-overlay ez-radar'); radarSvg.setAttribute('aria-hidden', 'true');
    const ui = document.createElement('div'); ui.className = 'ez-ui'; ui.hidden = true;
    ui.innerHTML = '<button type="button" class="ez-back">← 전체 지도</button>'
      + '<div class="ez-status" role="status"><span></span><i><b></b></i></div>'
      + '<section class="ez-info"><div class="ez-marks"><img class="ez-flag" alt=""><img class="ez-logo" alt=""></div><small></small><h2></h2><b class="ez-location"></b><span class="ez-coord"></span><button type="button" class="ez-enter">이벤트 보기 ↗</button></section>';
    section.append(canvas, radarSvg, ui);
    const $ = s => ui.querySelector(s), info = $('.ez-info'), status = $('.ez-status'), enter = $('.ez-enter');
    const ctx = canvas.getContext('2d'), bg = document.createElement('canvas'), g = bg.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)');

    let w, h, dpr, small, cam, flight = null, chosen = null, ready = false, dirty = true, stamp = 0, t = 0, lock = 0, scanStart = null, progress = 0, frameId = 0, radarG = null, ticket = 0;

    const screen = ([x, y]) => [x * cam.k + cam.x, y * cam.k + cam.y];
    const point = ll => screen(proj(ll));

    function goal(e) {
      const [a, b] = proj([e.box[0] - 180, 84 - e.box[1]]), [c, d] = proj([e.box[2] - 180, 84 - e.box[3]]);
      const k = Math.min(w * (small ? .88 : .52) / (c - a), h * (small ? .46 : .76) / (d - b), home().k * 18);
      return { k, x: w * (small ? .5 : .68) - (a + c) / 2 * k, y: h * (small ? .32 : .49) - (b + d) / 2 * k };
    }

    function size() {
      w = section.clientWidth; h = section.clientHeight; small = w <= 720; dpr = Math.min(2, devicePixelRatio || 1);
      for (const c of [canvas, bg]) { c.width = w * dpr; c.height = h * dpr; }
      radarSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      dirty = true;
    }

    /* 강조할 도형과 화면 범위를 국가 모양에서 만든다 */
    function prepare(place, spot) {
      const clip = place.clip && fromFrame(place.clip);
      const shape = new Path2D();
      let box = [1e9, 1e9, -1e9, -1e9];
      const grow = b => { box = [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])]; };
      for (const f of geo) {
        if (!place.countries.includes(f.name)) continue;
        const parts = clip ? f.parts.filter(p => inside(p.box, clip)) : f.parts;
        if (!parts.length) continue;
        shape.addPath(new Path2D(parts.map(p => p.d).join('')));
        const area = p => (p.box[2] - p.box[0]) * (p.box[3] - p.box[1]), top = Math.max(...parts.map(area));
        parts.filter(p => area(p) >= top * .04).forEach(p => grow(p.box));
      }
      if (place.frame) box = fromFrame(place.frame);
      else { const u = 180 + spot.pin[0], v = 84 - spot.pin[1]; grow([u, v, u, v]); }
      return { ...spot, place, box, shape };
    }

    /* 긴 대회명은 3줄 안에, 그리고 '전체 지도' 버튼과 겹치지 않게 글자를 줄인다 */
    function fitTitle() {
      if (info.hidden) return;
      const h2 = info.querySelector('h2'), back = $('.ez-back');
      h2.style.fontSize = '';
      let px = parseFloat(getComputedStyle(h2).fontSize);
      const tooBig = () => h2.offsetHeight > px * .96 * 3.5 || h2.scrollWidth > h2.clientWidth + 1
        || info.getBoundingClientRect().top < back.getBoundingClientRect().bottom + 12;
      while (px > 26 && tooBig()) h2.style.fontSize = (px -= 2) + 'px';
    }

    function setPhase(text) { status.hidden = !text; status.firstChild.textContent = text; }

    function unlock() { ready = true; lock = t; scanStart = null; setPhase(''); info.hidden = false; enter.disabled = false; dirty = true; fitTitle(); }

    function finish() {
      cam = flight.end; flight = null; dirty = true; ready = false;
      if (!chosen) return stop();
      if (still.matches) return unlock();
      scanStart = performance.now(); setPhase('REGION SYNCHRONIZING'); info.hidden = false; enter.disabled = true; fitTitle();
    }

    function fly(now) {
      const { start: a, end: b, time, duration, focus } = flight, u = cap((now - time) / duration, 0, 1);
      if (u >= 1) return finish();
      progress = u;
      const q = u * u * u * (u * (6 * u - 15) + 10), k = a.k * Math.pow(b.k / a.k, q), p = focus;
      const target = [b.x + p[0] * b.k, b.y + p[1] * b.k], origin = [a.x + p[0] * a.k, a.y + p[1] * a.k];
      const [x, y] = origin.map((v, i) => mix(v, target[i], q) - k * p[i] + (chosen ? ((i ? h : w) * .5 - target[i]) : 0) * Math.sin(Math.PI * u) ** 2 * .64);
      if (chosen && u > .48) setPhase('APPROACHING LOCATION');
      cam = { x, y, k }; dirty = true;
    }

    /* 확대 중의 세계지도: world-geo.svg 와 같은 색 */
    function base() {
      const k = cam.k;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#090D13'; g.fillRect(0, 0, w, h);
      g.translate(cam.x, cam.y); g.scale(k, k);
      const sea = g.createRadialGradient(800, 405, 0, 800, 405, 950);
      sea.addColorStop(0, '#1B2531'); sea.addColorStop(.65, '#10161E'); sea.addColorStop(1, '#090D13');
      g.fillStyle = sea; g.fillRect(0, 0, 1600, 900);
      const home0 = home().k, gap = k > home0 * 9 ? 1 : k > home0 * 3 ? 5 : 10;
      g.beginPath();
      for (let lon = -180; lon <= 180; lon += gap) { const x = OX + (lon + 180) * AX; g.moveTo(x, OY); g.lineTo(x, 852); }
      for (let lat = 80; lat >= -90; lat -= gap) { const y = OY + (84 - lat) * AY; g.moveTo(OX, y); g.lineTo(1538, y); }
      g.strokeStyle = '#8094AA1c'; g.lineWidth = .7 / k; g.stroke();
      const land = g.createLinearGradient(OX, OY, OX + 250, 852);
      land.addColorStop(0, '#4A596A'); land.addColorStop(.55, '#303D4B'); land.addColorStop(1, '#25313D');
      g.translate(OX, OY); g.scale(AX, AY);
      g.fillStyle = land; g.strokeStyle = '#8694A494'; g.lineWidth = .72 / k / AX;
      /* 화면 밖 국가는 건너뛴다 (world 좌표로 계산) */
      const view = [(-cam.x / k - OX) / AX, (-cam.y / k - OY) / AY, ((w - cam.x) / k - OX) / AX, ((h - cam.y) / k - OY) / AY];
      for (const f of geo) {
        const [l, u, r, b] = f.box;
        if (r < view[0] || l > view[2] || b < view[1] || u > view[3]) continue;
        g.fill(f.path, 'evenodd'); g.stroke(f.path);
      }
      dirty = false;
    }

    const patterns = new Map();
    function dotPattern(c) {
      if (!patterns.has(c)) {
        const tile = document.createElement('canvas'); tile.width = 64; tile.height = 64; const a = tile.getContext('2d');
        for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x += 8) { a.fillStyle = c + ((x + y) % 56 === 0 ? 'a8' : '36'); a.fillRect(x, y, 1.4, 1.4); }
        patterns.set(c, ctx.createPattern(tile, 'repeat'));
      }
      return patterns.get(c);
    }
    function ringAt(x, y, r, col, width) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.strokeStyle = col; ctx.lineWidth = width; ctx.stroke(); }

    function countryNetwork(e, c, u, radius, ox, oy) {
      const [hx, hy] = point(e.pin), nodes = e.place.cities.map(point);
      ctx.save();
      for (let i = 0; i < nodes.length; i++) {
        const [x, y] = nodes[i], dist = Math.hypot(x - hx, y - hy);
        if (dist < 28 || Math.hypot(x - ox, y - oy) > radius) continue;
        const phase = still.matches ? .6 : (t * .31 + i * .143) % 1;
        const mx = (hx + x) / 2 + (y - hy) * .15, my = (hy + y) / 2 - (x - hx) * .15;
        ctx.globalAlpha = cap((u - .12) * 2, 0, 1) * .63;
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(mx, my, x, y);
        ctx.strokeStyle = c; ctx.lineWidth = 1.1; ctx.setLineDash([3, 5]); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = .85 * cap((u - .12) * 2, 0, 1);
        ringAt(x, y, 5.4, c + 'bb', 1.2);
        ctx.fillStyle = '#f2fcff'; ctx.fillRect(x - 1.35, y - 1.35, 2.7, 2.7);
        ringAt(x, y, 7 + 4 * Math.sin(Math.PI * phase), c + '4a', 1);
        for (let j = 4; j >= 0; j--) {
          const q = cap(phase - j * .016, 0, 1), v = 1 - q, px = v * v * x + 2 * v * q * mx + q * q * hx, py = v * v * y + 2 * v * q * my + q * q * hy;
          ctx.globalAlpha = (1 - j / 5) * .92; ctx.fillStyle = j === 0 ? '#f5ffff' : c;
          ctx.beginPath(); ctx.arc(px, py, j === 0 ? 2 : 1.25, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    }

    function highlight(e, u, age, ox, oy) {
      const c = e.color, p = new Path2D();
      p.addPath(e.shape, new DOMMatrix([AX * cam.k, 0, 0, AY * cam.k, OX * cam.k + cam.x, OY * cam.k + cam.y]));
      const radius = Math.hypot(w, h) * .96 * Math.max(.001, u);
      ctx.save();
      ctx.globalAlpha = .22 + .22 * u; ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.stroke(p); ctx.globalAlpha = 1;
      if (u < 1) { ctx.beginPath(); ctx.arc(ox, oy, radius, 0, Math.PI * 2); ctx.clip(); }
      ctx.shadowColor = c; ctx.shadowBlur = 18; ctx.strokeStyle = c; ctx.lineWidth = 1.85; ctx.stroke(p); ctx.shadowBlur = 0;
      const gl = ctx.createRadialGradient(ox, oy, 0, ox, oy, Math.max(w, h) * .58); gl.addColorStop(0, c + '64'); gl.addColorStop(.42, c + '38'); gl.addColorStop(1, c + '1b'); ctx.fillStyle = gl; ctx.fill(p, 'evenodd');
      ctx.save(); ctx.clip(p, 'evenodd');
      ctx.fillStyle = dotPattern(c); ctx.fillRect(0, 0, w, h);
      const line = ready ? ((age * .15) % 1) * (h + 160) - 60 : u * h;
      const scan = ctx.createLinearGradient(0, line - 95, 0, line); scan.addColorStop(0, c + '00'); scan.addColorStop(1, c + '89');
      ctx.fillStyle = scan; ctx.fillRect(0, line - 95, w, 95); ctx.fillStyle = '#ffffffb0'; ctx.fillRect(0, line, w, 1.5); ctx.restore();
      ctx.restore();
      if (!still.matches && !ready && u > .04 && u < .92) { ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, radius, 0, Math.PI * 2); ctx.strokeStyle = c + '88'; ctx.lineWidth = 1.4; ctx.shadowColor = c; ctx.shadowBlur = 10; ctx.stroke(); ctx.restore(); }
    }

    function reticle(x, y, c, r) {
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.globalAlpha = .65;
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(-r, -r + 20); ctx.lineTo(-r, -r); ctx.lineTo(-r + 20, -r); ctx.stroke(); }
      ctx.restore();
    }

    function draw(now) {
      frameId = requestAnimationFrame(draw);
      if (paused() && !flight && scanStart === null && !dirty) { stamp = now; return; }
      if (!still.matches) t += Math.min(.06, (now - stamp) / 1000);
      stamp = now;
      if (flight) fly(now);
      if (!frameId) return;                       /* 전체 지도로 돌아옴 */
      let u = ready ? 1 : 0, age = 0;
      if (scanStart !== null) { age = Math.max(0, (now - scanStart) / 1000); u = smooth(cap(age / 1.02, 0, 1)); if (age >= 1.1) { unlock(); u = 1; } }
      if (ready) age = t - lock;
      if (dirty) base();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(bg, 0, 0); ctx.scale(dpr, dpr);
      if (!chosen) return;
      const c = chosen.color, [x, y] = point(chosen.pin);
      if (u > 0) {
        const [ox, oy] = chosen.place.center ? point(chosen.place.center) : [x, y];
        highlight(chosen, u, age, ox, oy);
        countryNetwork(chosen, c, u, Math.hypot(w, h) * .96 * Math.max(.001, u), ox, oy);
      }
      if (flight) reticle(x, y, c, mix(100, 42, progress));
      radarG.setAttribute('transform', `translate(${x} ${y}) scale(${(small ? .7 : 1.05) * (flight ? .7 : 1)})`);
      if (!ready) status.querySelector('b').style.width = (flight ? Math.floor(progress * 65) : 65 + Math.floor(u * 35)) + '%';
    }

    function stop() {
      cancelAnimationFrame(frameId); frameId = 0;
      chosen = null; flight = null; scanStart = null; ready = false;
      section.classList.remove('ez-on'); radarSvg.innerHTML = ''; ui.hidden = true;
    }

    /* spot: {pin:[경도,위도], color, kicker, title, location, coord, flag, logo} */
    async function open(place, spot) {
      const mine = ++ticket;
      await loadWorld();
      if (mine !== ticket) return;
      size();
      chosen = prepare(place, spot);
      cam = home(); ready = false; scanStart = null; progress = 0; lock = 0;
      radarSvg.innerHTML = '<g>' + VCTPinpoint.radarMarkup(spot.color, 'ez') + '</g>';
      radarG = radarSvg.firstChild;
      ui.hidden = false; info.hidden = true; enter.disabled = true;
      ui.style.setProperty('--c', spot.color);
      for (const [sel, src] of [['.ez-flag', spot.flag], ['.ez-logo', spot.logo]]) {
        const img = info.querySelector(sel); img.hidden = !src; if (src) img.src = src;
      }
      info.querySelector('small').textContent = spot.kicker;
      info.querySelector('h2').textContent = spot.title;
      info.querySelector('.ez-location').textContent = spot.location;
      info.querySelector('.ez-coord').textContent = spot.coord;
      setPhase('ACQUIRING LOCATION');
      section.classList.add('ez-on');
      flight = { start: { ...cam }, end: goal(chosen), time: performance.now(), duration: 1480, focus: proj(chosen.pin) };
      if (!frameId) { stamp = performance.now(); frameId = requestAnimationFrame(draw); }
      if (still.matches) finish();
    }

    function close() {
      ticket++;
      if (!chosen) return;
      const focus = proj(chosen.pin);
      chosen = null; ready = false; scanStart = null; radarSvg.innerHTML = ''; info.hidden = true;
      setPhase('RETURNING TO MAP');
      status.querySelector('b').style.width = '0';
      flight = { start: { ...cam }, end: home(), time: performance.now(), duration: 900, focus };
      if (still.matches) finish();
    }

    $('.ez-back').addEventListener('click', close);
    enter.addEventListener('click', () => { if (ready) onEnter(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && chosen && !paused()) close(); });
    window.addEventListener('resize', () => {
      if (!frameId) return;
      size();
      if (flight) { flight.end = chosen ? goal(chosen) : home(); finish(); }
      else cam = goal(chosen);
      fitTitle();
    });

    return { open, close, reset() { ticket++; stop(); }, preload: () => loadWorld().catch(() => {}), isOpen: () => !!chosen };
  }
  return { create };
})();
