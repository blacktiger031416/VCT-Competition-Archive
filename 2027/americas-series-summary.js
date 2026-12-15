/**
 * americas-series-summary.js — Americas Series Summary (NA & Brazil)
 * 재사용 가능 모듈: initAmericasSummary(rootEl) 호출로 활성화
 *
 * 외부 의존: 각 경기 상세 페이지의 전역 변수
 *   maps, scoreState, currentBo,
 *   MATCH_TEAM_A, MATCH_TEAM_B,
 *   TEAM_A_CODE, TEAM_B_CODE,
 *   TEAM_A_LOGO, TEAM_B_LOGO, TEAM_A_COLOR, TEAM_B_COLOR,
 *   agentImages (const — window property 아님)
 */
(function () {
  'use strict';

  /* ── 1. CSS 주입 ─────────────────────────────────────────── */
  if (!document.getElementById('amss-style')) {
    var _css = document.createElement('style');
    _css.id = 'amss-style';
    _css.textContent = ".amss{--a:#508cff;--b:#e7aa58;position:relative;isolation:isolate;overflow:hidden;container-type:inline-size;box-sizing:border-box;background:radial-gradient(ellipse at 3% 5%,#51240c 0,transparent 37%),radial-gradient(ellipse at 98% 100%,#431426 0,transparent 40%),linear-gradient(110deg,#1c0e07,#1a100b 54%,#2a101b);border:1px solid #a25927;color:#fff7ee;font-family:system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums}.amss *{box-sizing:border-box}.amss[hidden]{display:none!important}.amss-art{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}.amss-header{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,.65fr) minmax(0,1fr);align-items:center;min-height:140px;padding:14px 2.5cqw 16px;border-bottom:1px solid #ab643766}.amss-team{display:flex;align-items:center;gap:1.1cqw;min-width:0;--team:var(--a)}.amss-team-b{flex-direction:row-reverse;text-align:right;--team:var(--b)}.amss-logo{position:relative;display:grid;place-items:center;width:clamp(74px,8.5cqw,126px);aspect-ratio:1;flex:none}.amss-logo svg{position:absolute;inset:0;width:100%;height:100%}.amss-logo img{width:57%;height:57%;object-fit:contain;z-index:1}.amss-logo strong{font-size:clamp(25px,3cqw,44px);font-weight:950;font-style:italic;letter-spacing:-.07em;color:var(--team);z-index:1}.amss-radar{transform-origin:60px 60px;animation:amss-spin 10s linear infinite}.amss-pulse{transform-origin:60px 60px;animation:amss-pulse 4s ease-out infinite}.amss-teamname{font-weight:900;font-size:clamp(17px,2.5cqw,36px);line-height:1.05;letter-spacing:-.04em;overflow-wrap:anywhere;max-width:100%}.amss-teamname small{display:block;margin-bottom:6px;color:var(--team);font-size:10px;font-weight:800;letter-spacing:.19em}.amss-center{text-align:center;display:grid;justify-items:center;gap:3px}.amss-title{display:flex;align-items:center;gap:7px;font-size:clamp(10px,1.25cqw,17px);font-weight:850;letter-spacing:.16em;white-space:nowrap}.amss-title svg{width:22px;height:22px;color:#ffa74c}.amss-score{display:flex;align-items:center;gap:20px;line-height:1;font-size:clamp(35px,5.2cqw,74px);font-weight:950;letter-spacing:-.06em;font-style:italic}.amss-score i{font-style:normal;font-size:.55em;color:#94766a}.amss-score b[data-win=\"true\"]{color:#ffa74c}.amss-meta{font-size:10px;letter-spacing:.16em;color:#c7ab96;font-weight:700}.amss-tables{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;padding:15px 2.5cqw 6px}.amss-side{min-width:0;--team:var(--a)}.amss-side[data-side=\"1\"]{--team:var(--b)}.amss-cols,.amss-player{display:grid;grid-template-columns:minmax(0,1fr) 76px 116px 48px;gap:9px;align-items:center}.amss-side[data-side=\"1\"] .amss-cols,.amss-side[data-side=\"1\"] .amss-player{grid-template-columns:48px 116px 76px minmax(0,1fr)}.amss-cols{padding:0 12px 8px;font-size:10px;font-weight:750;color:#c6aa96;letter-spacing:.1em;text-align:center;white-space:nowrap}.amss-cols span:first-child{text-align:left}.amss-side[data-side=\"1\"] .amss-cols span:first-child{text-align:center}.amss-side[data-side=\"1\"] .amss-cols span:last-child{text-align:right}.amss-player{position:relative;min-height:58px;margin-bottom:4px;padding:8px 12px;background:linear-gradient(90deg,color-mix(in srgb,var(--team) 12%,#23140c),#1c110cee 65%);border:1px solid #8c4f2b88;border-left:3px solid color-mix(in srgb,var(--team) 75%,#59341c);font-size:clamp(12px,1.23cqw,18px);font-weight:800;text-align:center}.amss-side[data-side=\"1\"] .amss-player{background:linear-gradient(270deg,color-mix(in srgb,var(--team) 12%,#23140c),#1c110cee 65%);border-left:1px solid #8c4f2b88;border-right:3px solid color-mix(in srgb,var(--team) 75%,#59341c)}.amss-player[data-mvp=\"true\"]{border-color:#ffae60;box-shadow:inset 0 0 20px #ff9d4213}.amss-person{text-align:left;min-width:0}.amss-side[data-side=\"1\"] .amss-person{text-align:right}.amss-name{font-size:clamp(14px,1.55cqw,22px);font-weight:900;line-height:1.15;overflow-wrap:anywhere}.amss-agents{display:flex;gap:3px;flex-wrap:wrap;margin-top:4px}.amss-side[data-side=\"1\"] .amss-agents{justify-content:flex-end}.amss-agent{font-size:9px;font-weight:650;color:#dcc0ab;background:#59321c99;padding:2px;border-radius:3px;white-space:nowrap;text-transform:capitalize;display:inline-flex;align-items:center;gap:0}.amss-agent img{height:26px;width:26px;object-fit:contain}.amss-side[data-side=\"1\"] .amss-agent img{transform:scaleX(-1)}.amss-mvp{font-size:9px;font-weight:900;letter-spacing:.1em;color:#ffb86c;margin-inline:4px}.amss-acs{font-size:clamp(16px,1.65cqw,23px);color:#ffad58;font-weight:900}.amss-kda{white-space:nowrap;letter-spacing:-.045em}.amss-kda i{color:#8d7366;font-style:normal;font-weight:500;padding:0 2px}.amss-diff{font-weight:800;color:#a99b91}.amss-diff.pos{color:#67e9bb}.amss-diff.neg{color:#f48b9a}.amss-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:37px;padding:6px 2.5cqw 11px;font-size:10px;letter-spacing:.13em;color:#c6ab95;font-weight:700}.amss-foot i{display:inline-block;width:6px;height:6px;background:#ff9d42;margin-right:7px;vertical-align:1px}.amss-replay{border:1px solid #7c492b;color:#ffb36a;background:#29180e;font-size:18px;line-height:1;padding:2px 8px;border-radius:3px;cursor:pointer}.amss-signals path{stroke-dasharray:12 490;animation:amss-signal 5s linear infinite}.amss-signals path:nth-child(even){animation-delay:-2.3s}.amss-enter .amss-player{animation:amss-enter .55s cubic-bezier(.2,.75,.2,1) both;animation-delay:calc(var(--i)*70ms + 100ms)}.amss-enter .amss-score{animation:amss-enter .55s ease-out both}.amss-off *{animation:none!important}@keyframes amss-spin{to{transform:rotate(360deg)}}@keyframes amss-pulse{0%{transform:scale(.76);opacity:.55}85%,100%{transform:scale(1.08);opacity:0}}@keyframes amss-signal{from{stroke-dashoffset:502}to{stroke-dashoffset:0}}@keyframes amss-enter{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}@container(max-width:980px){.amss-cols,.amss-player{grid-template-columns:minmax(0,1fr) 55px 88px 33px;gap:5px;padding-inline:7px}.amss-side[data-side=\"1\"] .amss-cols,.amss-side[data-side=\"1\"] .amss-player{grid-template-columns:33px 88px 55px minmax(0,1fr)}.amss-tables{gap:10px}.amss-header{min-height:115px}.amss-player{min-height:56px}}@container(max-width:700px){.amss-header{grid-template-columns:1fr 1fr;gap:8px;padding:12px}.amss-center{grid-column:1/-1;grid-row:1}.amss-logo{width:67px}.amss-teamname{font-size:17px}.amss-tables{grid-template-columns:1fr;padding:10px 12px;gap:15px}.amss-side[data-side=\"1\"] .amss-cols,.amss-side[data-side=\"1\"] .amss-player{grid-template-columns:minmax(0,1fr) 55px 88px 33px}.amss-side[data-side=\"1\"] .amss-person,.amss-side[data-side=\"1\"] .amss-cols span:first-child{text-align:left}.amss-side[data-side=\"1\"] .amss-cols span:last-child{text-align:center}.amss-side[data-side=\"1\"] .amss-agents{justify-content:flex-start}.amss-foot{font-size:9px;letter-spacing:.04em;padding-inline:12px}.amss-art{opacity:.7}}@media(prefers-reduced-motion:reduce){.amss *{animation:none!important}}.amss-title img[data-official-americas]{width:38px;height:38px;object-fit:contain;flex:none}.amss-league-fallback{font-size:9px;color:#ffb36a;letter-spacing:.08em;border-right:1px solid #ad6236;padding-right:8px}.amss-agent.amss-agent-image{padding:0;background:transparent}.amss-agent.amss-agent-image img{width:clamp(24px,2.65cqw,42px);height:clamp(24px,2.65cqw,42px);object-fit:contain}.amss [hidden]{display:none!important}";
    document.head.appendChild(_css);
  }

  /* ── 2. 컴포넌트 HTML 템플릿 ──────────────────────────────── */
  var COMPONENT_HTML = '<svg class="amss-art" viewBox="0 0 1400 490" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="amss-sea"><stop stop-color="#ff7929" stop-opacity=".12"/><stop offset=".29" stop-color="#ffb64f"/><stop offset=".55" stop-color="#c55b27" stop-opacity=".2"/><stop offset="1" stop-color="#b03b72"/></linearGradient><linearGradient id="amss-fade"><stop stop-color="white"/><stop offset=".42" stop-color="black"/><stop offset=".58" stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="amss-edge"><rect width="1400" height="490" fill="url(#amss-fade)"/></mask><pattern id="amss-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#f7a05a" opacity=".24"/></pattern></defs><path d="M0 0H430V120H0ZM1100 360H1400V490H1100Z" fill="url(#amss-dots)"/><g mask="url(#amss-edge)" fill="none" stroke="url(#amss-sea)" stroke-width=".9" data-waves></g><g fill="none" stroke="#b66b32" stroke-width=".85" opacity=".62"><path d="M0 32H92L111 14H282L303 35H390 M1010 35H1097L1118 14H1289L1308 32H1400 M0 462H114L136 440H300L319 459H420 M980 459H1081L1100 440H1264L1286 462H1400"/><path d="M0 75H25L45 95H150M1250 95H1355L1375 75H1400M0 421H54L74 400H152M1248 400H1326L1346 421H1400" opacity=".5"/><path d="M697 142V205L704 212V365L697 372V420" stroke-dasharray="2 6"/></g><g fill="none" stroke="#ffbd79" stroke-width="2.2" class="amss-signals"><path d="M0 32H92L111 14H282L303 35H390"/><path d="M1010 35H1097L1118 14H1289L1308 32H1400"/><path d="M0 462H114L136 440H300L319 459H420"/><path d="M980 459H1081L1100 440H1264L1286 462H1400"/></g></svg><header class="amss-header"><div class="amss-team amss-team-a" data-team="0"></div><div class="amss-center"><div class="amss-title"><span class="amss-league-fallback" aria-label="VCT Americas">AMERICAS</span><span>SERIES SUMMARY</span></div><div class="amss-score"><b data-score="0"></b><i>:</i><b data-score="1"></b></div><span class="amss-meta" data-meta></span></div><div class="amss-team amss-team-b" data-team="1"></div></header><div class="amss-tables" data-tables></div><footer class="amss-foot"><span><i></i> ALL MAPS COMBINED</span><span data-foot></span><button type="button" class="amss-replay" aria-label="Replay animation" title="Replay animation">↻</button></footer>';

  /* ── 3. calculateSeriesSummary ───────────────────────────── */
  function calculateSeriesSummary(data) {
    if (!data || !Array.isArray(data.maps) || !Array.isArray(data.players) || data.teams?.length !== 2) return null;
    var maps = data.maps.filter(function(m) { return m.played !== false; });
    var ids = new Set(maps.map(function(m) { return m.id; }));
    var teams = data.teams.map(function(t) { return Object.assign({}, t, { wins: 0, players: [] }); });
    if (!maps.length || ids.size !== maps.length || !Number.isInteger(data.bestOf)) return null;
    var groups = new Map();
    for (var _m of maps) {
      var team = teams.find(function(t) { return t.id === _m.winner; });
      if (!team) return null;
      team.wins++;
    }
    if (Math.max(...teams.map(function(t) { return t.wins; })) < Math.floor(data.bestOf / 2) + 1 || teams[0].wins === teams[1].wins) return null;
    for (var _p of data.players) {
      if (!ids.has(_p.map)) continue;
      var t = teams.find(function(t) { return t.id === _p.team; });
      if (!t || _p.id == null || !_p.name || ![_p.acs, _p.k, _p.d, _p.a].every(function(v) { return Number.isFinite(v) && v >= 0; })) return null;
      var key = JSON.stringify([_p.team, _p.id]);
      var g = groups.get(key);
      if (!g) {
        g = { id: _p.id, name: _p.name, team: _p.team, maps: new Set(), agents: new Map(), sum: 0, k: 0, d: 0, a: 0, peak: 0 };
        groups.set(key, g);
      }
      if (g.maps.has(_p.map)) return null;
      g.maps.add(_p.map);
      g.sum += _p.acs;
      g.peak = Math.max(g.peak, _p.acs);
      g.k += _p.k;
      g.d += _p.d;
      g.a += _p.a;
      if (_p.agent) g.agents.set(_p.agent, (g.agents.get(_p.agent) || 0) + 1);
    }
    for (var _t of teams) {
      for (var _map of maps) {
        if (data.players.filter(function(p) { return p.team === _t.id && p.map === _map.id; }).length !== 5) return null;
      }
      _t.players = [...groups.values()].filter(function(g) { return g.team === _t.id; }).map(function(g) {
        return Object.assign({}, g, {
          avg: g.sum / g.maps.size,
          diff: g.k - g.d,
          agents: [...g.agents].sort(function(a, b) { return b[1] - a[1]; }).map(function(x) { return x[0]; })
        });
      }).sort(function(a, b) {
        return b.avg - a.avg || b.peak - a.peak || b.k - a.k || a.d - b.d || a.name.localeCompare(b.name);
      });
    }
    var winner = teams.reduce(function(a, b) { return a.wins > b.wins ? a : b; });
    return { teams: teams, maps: maps.length, winner: winner.id, mvp: winner.players[0]?.id };
  }

  /* ── 4. mountSeriesSummary ───────────────────────────────── */
  function mountSeriesSummary(root, data, options) {
    options = options || {};
    var result = calculateSeriesSummary(data);
    root.hidden = !result;
    if (!result) { if (root._amssCleanup) root._amssCleanup(); return null; }
    var $ = function(s) { return root.querySelector(s); };
    var el = function(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    var radar = '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#c77530"><circle cx="60" cy="60" r="56" opacity=".4"/><circle cx="60" cy="60" r="49" stroke-dasharray="1 3" opacity=".8"/><circle cx="60" cy="60" r="42" opacity=".34"/><circle class="amss-pulse" cx="60" cy="60" r="48" stroke="#ff983d"/><g class="amss-radar" stroke="#ffb36a" stroke-width="1.7"><circle cx="60" cy="60" r="55" stroke-dasharray="55 290"/><path d="M60 5V14M60 106V115M5 60H14M106 60H115"/></g><path d="M5 24V12H17M103 12H115V24M115 96V108H103M17 108H5V96" stroke="#ef934d" opacity=".65"/></g></svg>';
    root.style.setProperty('--a', result.teams[0].color || '#508cff');
    root.style.setProperty('--b', result.teams[1].color || '#e7aa58');
    /* Americas 공식 로고 교체 */
    var titleEl = $('.amss-title');
    var fallbackMark = titleEl.querySelector('.amss-league-fallback');
    titleEl.querySelector('[data-official-americas]')?.remove();
    if (fallbackMark) fallbackMark.hidden = false;
    if (options.americasLogo) {
      var logoImg = el('img');
      logoImg.dataset.officialAmericas = 'true';
      logoImg.alt = 'VCT Americas';
      logoImg.onload = function() { if (fallbackMark) fallbackMark.style.display = 'none'; };
      logoImg.onerror = function() { logoImg.remove(); if (fallbackMark) fallbackMark.style.display = ''; };
      logoImg.src = options.americasLogo;
      titleEl.prepend(logoImg);
    } else if (fallbackMark) {
      fallbackMark.style.display = '';
    }
    var tables = $('[data-tables]');
    tables.replaceChildren();
    var small = function() { return root.clientWidth <= 700; };
    result.teams.forEach(function(t, i) {
      var team = $('[data-team="' + i + '"]');
      team.replaceChildren();
      var logo = el('div', 'amss-logo');
      logo.innerHTML = radar;
      var fallback = el('strong', '', t.tag);
      logo.append(fallback);
      if (t.logo) {
        var img = el('img');
        img.alt = t.name;
        img.onload = function() { fallback.hidden = true; };
        img.onerror = function() { img.remove(); fallback.hidden = false; };
        img.src = t.logo;
        logo.append(img);
      }
      var title = el('div', 'amss-teamname');
      title.append(el('small', '', t.tag), el('div', '', t.name));
      team.append(logo, title);
      var score = $('[data-score="' + i + '"]');
      score.textContent = t.wins;
      score.dataset.win = String(t.id === result.winner);
      var side = el('div', 'amss-side');
      side.dataset.side = i;
      side.setAttribute('aria-label', t.name + ' players');
      var head = el('div', 'amss-cols');
      var labels = ['PLAYER', 'AVG ACS', 'K / D / A', '+/−'];
      var mirror = i === 1 && !small();
      (mirror ? [...labels].reverse() : labels).forEach(function(s) { head.append(el('span', '', s)); });
      side.append(head);
      t.players.forEach(function(p, j) {
        var row = el('div', 'amss-player');
        row.style.setProperty('--i', j);
        row.dataset.mvp = String(t.id === result.winner && p.id === result.mvp);
        var person = el('div', 'amss-person');
        var name = el('div', 'amss-name', p.name);
        if (row.dataset.mvp === 'true') {
          var mvpBadge = el('span', 'amss-mvp', 'MVP');
          if (i === 1) name.prepend(mvpBadge); else name.append(mvpBadge);
        }
        var agents = el('div', 'amss-agents');
        p.agents.forEach(function(a) {
          var chip = el('span', 'amss-agent');
          var url = options.agentImage && options.agentImage(a);
          if (url) {
            var aImg = el('img');
            aImg.alt = a;
            aImg.title = a;
            aImg.src = url;
            aImg.onload = function() {
              chip.classList.add('amss-agent-image');
              chip.replaceChildren(aImg);
            };
            aImg.onerror = function() { aImg.remove(); };
            chip.prepend(aImg);
          }
          agents.append(chip);
        });
        person.append(name, agents);
        var acs = el('span', 'amss-acs', String(Math.round(p.avg)));
        var kda = el('span', 'amss-kda');
        kda.append(document.createTextNode(p.k), el('i', '', '/'), document.createTextNode(p.d), el('i', '', '/'), document.createTextNode(p.a));
        var diff = el('span', 'amss-diff ' + (p.diff > 0 ? 'pos' : p.diff < 0 ? 'neg' : ''), (p.diff > 0 ? '+' : '') + p.diff);
        var cells = [person, acs, kda, diff];
        row.append(...(mirror ? cells.reverse() : cells));
        side.append(row);
      });
      tables.append(side);
    });
    $('[data-meta]').textContent = result.maps + ' MAPS · BO' + data.bestOf;
    $('[data-foot]').textContent = 'AVG ACS / TOTAL KDA';
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var motion = options.motion !== false && !reduced;
    root.classList.toggle('amss-off', !motion);
    var replay = function() { root.classList.remove('amss-enter'); void root.offsetWidth; root.classList.add('amss-enter'); };
    $('.amss-replay').onclick = replay;
    replay();
    if (root._amssCleanup) root._amssCleanup();
    var group = $('[data-waves]');
    group.replaceChildren();
    var ns = 'http://www.w3.org/2000/svg';
    var paths = [];
    for (var wside = 0; wside < 2; wside++) {
      for (var j = 0; j < 29; j++) {
        var wavePath = document.createElementNS(ns, 'path');
        wavePath.setAttribute('opacity', String(0.25 + 0.5 * Math.sin(Math.PI * (j + 1) / 30)));
        group.append(wavePath);
        paths.push({ p: wavePath, side: wside, j: j });
      }
    }
    var draw = function(t) {
      for (var _item of paths) {
        var _p = _item.p, _side = _item.side, _j = _item.j;
        var d = '';
        for (var x = -30; x <= 1440; x += 20) {
          var f = x / 1400, q = _j - 14;
          var env = Math.pow(Math.abs(f - 0.5) * 2, 1.15);
          var y = (_side ? 470 : 24) + (_side ? -1 : 1) * (15 * Math.sin(f * 10 + t * 0.65) + q * (1.1 + 1.4 * Math.sin(f * 7 + t * 0.22))) * env;
          d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(1);
        }
        _p.setAttribute('d', d);
      }
    };
    draw(0);
    var raf = 0, last = 0, visible = true;
    var startTime = performance.now();
    function tick(now) {
      if (!root.isConnected) { cleanup(); return; }
      if (now - last > 45) { draw((now - startTime) / 1000); last = now; }
      raf = requestAnimationFrame(tick);
    }
    function sync() {
      if (motion && visible && !document.hidden) { if (!raf) raf = requestAnimationFrame(tick); }
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    var obs = new IntersectionObserver(function(e) { visible = e[0].isIntersecting; sync(); });
    obs.observe(root);
    document.addEventListener('visibilitychange', sync);
    var oldSmall = small();
    var resize = new ResizeObserver(function() {
      if (small() !== oldSmall) { oldSmall = small(); mountSeriesSummary(root, data, options); }
    });
    resize.observe(root);
    function cleanup() {
      cancelAnimationFrame(raf); raf = 0;
      obs.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', sync);
    }
    root._amssCleanup = cleanup;
    sync();
    return result;
  }

  /* ── 5. 데이터 어댑터 ────────────────────────────────────── */
  function buildSummaryInput() {
    if (!window.maps || !window.scoreState || !window.MATCH_TEAM_A || !window.MATCH_TEAM_B) return null;

    var bo = window.currentBo;
    if (!Number.isInteger(bo)) bo = parseInt(bo) || 3;

    var ssMaps = [];
    var ssPlayers = [];

    for (var i = 0; i < window.maps.length; i++) {
      var m = window.maps[i];
      var sid = 'm' + (i + 1);
      var ss = window.scoreState[sid];
      var aScore = ss ? parseInt(ss.l) : NaN;
      var bScore = ss ? parseInt(ss.r) : NaN;
      if ((isNaN(aScore) || isNaN(bScore)) && m.rtState && m.rtState.stats) {
        aScore = parseInt(m.rtState.stats.aScore);
        bScore = parseInt(m.rtState.stats.bScore);
      }
      if (isNaN(aScore) || isNaN(bScore) || aScore + bScore === 0) continue;

      var mapWinner = aScore > bScore ? window.MATCH_TEAM_A : (bScore > aScore ? window.MATCH_TEAM_B : null);
      if (!mapWinner) continue;

      var nameEl = document.getElementById('m' + (i + 1) + '-sb-map-name');
      var mapName = (nameEl && nameEl.textContent && nameEl.textContent.trim() !== '-' && nameEl.textContent.trim() !== '')
        ? nameEl.textContent.trim() : ('Map ' + (i + 1));

      var mapId = 'm' + (i + 1);
      ssMaps.push({ id: mapId, name: mapName, winner: mapWinner, played: true });

      m.players.forEach(function(p) {
        ssPlayers.push({
          map: mapId,
          id: p.name || '',
          name: p.name || '',
          team: p.side === 'a' ? window.MATCH_TEAM_A : window.MATCH_TEAM_B,
          agent: p.agent || '',
          acs: parseFloat(p.acs),
          k: parseFloat(p.k),
          d: parseFloat(p.d),
          a: parseFloat(p.a),
        });
      });
    }

    if (!ssMaps.length) return null;

    return {
      bestOf: bo,
      teams: [
        {
          id: window.MATCH_TEAM_A,
          name: window.MATCH_TEAM_A,
          tag: window.TEAM_A_CODE || window.MATCH_TEAM_A.substring(0, 4).toUpperCase(),
          color: window.TEAM_A_COLOR || '#1a6bff',
          logo: window.TEAM_A_LOGO || '',
        },
        {
          id: window.MATCH_TEAM_B,
          name: window.MATCH_TEAM_B,
          tag: window.TEAM_B_CODE || window.MATCH_TEAM_B.substring(0, 4).toUpperCase(),
          color: window.TEAM_B_COLOR || '#ff4444',
          logo: window.TEAM_B_LOGO || '',
        },
      ],
      maps: ssMaps,
      players: ssPlayers,
    };
  }

  /* ── 6. 갱신 로직 ────────────────────────────────────────── */
  var _root = null;
  var _timerId = 0;

  function _getAgentImage(agentName) {
    try {
      // eslint-disable-next-line no-undef
      var _map = (typeof agentImages !== 'undefined') ? agentImages : null;
      return _map && _map[agentName];
    } catch (e) { return null; }
  }

  function _doRefresh() {
    _timerId = 0;
    if (!_root) return;
    var data = buildSummaryInput();
    mountSeriesSummary(_root, data, {
      agentImage: _getAgentImage,
      americasLogo: '../assets/vct-americas.png',
      motion: true,
    });
  }

  function _schedule() {
    if (_timerId) clearTimeout(_timerId);
    _timerId = setTimeout(_doRefresh, 80);
  }

  /* ── 7. 공개 API ─────────────────────────────────────────── */
  window.initAmericasSummary = function(rootEl) {
    if (!rootEl) return;
    _root = rootEl;

    if (!rootEl.querySelector('[data-tables]')) {
      rootEl.innerHTML = COMPONENT_HTML;
    }

    if (typeof window.renderMap === 'function' && !window.renderMap._amssPatched) {
      var orig = window.renderMap;
      window.renderMap = function() {
        orig.apply(this, arguments);
        _schedule();
      };
      window.renderMap._amssPatched = true;
      /* americas-match-mvp.js가 먼저 패칭했을 경우 플래그 보존 */
      if (orig._amvpPatched) window.renderMap._amvpPatched = true;
    }

    ['score-a', 'score-b'].forEach(function(id) {
      var elSc = document.getElementById(id);
      if (elSc) {
        elSc.addEventListener('change', _schedule);
        elSc.addEventListener('input', _schedule);
      }
    });

    _schedule();
  };

  window.refreshAmericasSummary = _schedule;

})();
