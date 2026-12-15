/**
 * pacific-series-summary.js — Pacific Series Summary (Japan & Korea only)
 * 재사용 가능 모듈: initPacificSummary(rootEl) 호출로 활성화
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
  if (!document.getElementById('pss-style')) {
    var _css = document.createElement('style');
    _css.id = 'pss-style';
    _css.textContent = ".pss{--a:#f36f83;--b:#59e9ec;position:relative;isolation:isolate;overflow:hidden;container-type:inline-size;box-sizing:border-box;background:radial-gradient(ellipse at 3% 5%,#07394a 0,transparent 37%),radial-gradient(ellipse at 98% 100%,#19254b 0,transparent 40%),linear-gradient(110deg,#031622,#041826 54%,#0b1c37);border:1px solid #176b80;color:#f5f8ff;font-family:system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums}.pss *{box-sizing:border-box}.pss[hidden]{display:none!important}.pss-art{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}.pss-header{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(190px,.65fr) minmax(0,1fr);align-items:center;min-height:140px;padding:14px 2.5cqw 16px;border-bottom:1px solid #24738a66}.pss-team{display:flex;align-items:center;gap:1.1cqw;min-width:0;--team:var(--a)}.pss-team-b{flex-direction:row-reverse;text-align:right;--team:var(--b)}.pss-logo{position:relative;display:grid;place-items:center;width:clamp(74px,8.5cqw,126px);aspect-ratio:1;flex:none}.pss-logo svg{position:absolute;inset:0;width:100%;height:100%}.pss-logo img{width:57%;height:57%;object-fit:contain;z-index:1}.pss-logo strong{font-size:clamp(25px,3cqw,44px);font-weight:950;font-style:italic;letter-spacing:-.07em;color:var(--team);z-index:1}.pss-radar{transform-origin:60px 60px;animation:pss-spin 10s linear infinite}.pss-pulse{transform-origin:60px 60px;animation:pss-pulse 4s ease-out infinite}.pss-teamname{font-weight:900;font-size:clamp(17px,2.5cqw,36px);line-height:1.05;letter-spacing:-.04em;overflow-wrap:anywhere;max-width:100%}.pss-teamname small{display:block;margin-bottom:6px;color:var(--team);font-size:10px;font-weight:800;letter-spacing:.19em}.pss-center{text-align:center;display:grid;justify-items:center;gap:3px}.pss-title{display:flex;align-items:center;gap:7px;font-size:clamp(10px,1.25cqw,17px);font-weight:850;letter-spacing:.16em;white-space:nowrap}.pss-title svg{width:22px;height:22px;color:#44f5e9}.pss-score{display:flex;align-items:center;gap:20px;line-height:1;font-size:clamp(35px,5.2cqw,74px);font-weight:950;letter-spacing:-.06em;font-style:italic}.pss-score i{font-style:normal;font-size:.55em;color:#658591}.pss-score b[data-win=\"true\"]{color:#44f5e9}.pss-meta{font-size:10px;letter-spacing:.16em;color:#98b7c7;font-weight:700}.pss-tables{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;padding:15px 2.5cqw 6px}.pss-side{min-width:0;--team:var(--a)}.pss-side[data-side=\"1\"]{--team:var(--b)}.pss-cols,.pss-player{display:grid;grid-template-columns:minmax(0,1fr) 76px 116px 48px;gap:9px;align-items:center}.pss-side[data-side=\"1\"] .pss-cols,.pss-side[data-side=\"1\"] .pss-player{grid-template-columns:48px 116px 76px minmax(0,1fr)}.pss-cols{padding:0 12px 8px;font-size:10px;font-weight:750;color:#91b1c4;letter-spacing:.1em;text-align:center;white-space:nowrap}.pss-cols span:first-child{text-align:left}.pss-side[data-side=\"1\"] .pss-cols span:first-child{text-align:center}.pss-side[data-side=\"1\"] .pss-cols span:last-child{text-align:right}.pss-player{position:relative;min-height:58px;margin-bottom:4px;padding:8px 12px;background:linear-gradient(90deg,color-mix(in srgb,var(--team) 12%,#061722),#071725ef 65%);border:1px solid #29607288;border-left:3px solid color-mix(in srgb,var(--team) 75%,#123445);font-size:clamp(12px,1.23cqw,18px);font-weight:800;text-align:center}.pss-side[data-side=\"1\"] .pss-player{background:linear-gradient(270deg,color-mix(in srgb,var(--team) 12%,#061722),#071725ef 65%);border-left:1px solid #29607288;border-right:3px solid color-mix(in srgb,var(--team) 75%,#123445)}.pss-player[data-mvp=\"true\"]{border-color:#43d8dc;box-shadow:inset 0 0 20px #36f7ec13}.pss-person{text-align:left;min-width:0}.pss-side[data-side=\"1\"] .pss-person{text-align:right}.pss-name{font-size:clamp(14px,1.55cqw,22px);font-weight:900;line-height:1.15;overflow-wrap:anywhere}.pss-agents{display:flex;gap:3px;flex-wrap:wrap;margin-top:4px}.pss-side[data-side=\"1\"] .pss-agents{justify-content:flex-end}.pss-agent{font-size:9px;font-weight:650;color:#a9c4d2;background:#16334499;padding:2px;border-radius:3px;white-space:nowrap;text-transform:capitalize;display:inline-flex;align-items:center;gap:0}.pss-agent img{height:26px;width:26px;object-fit:contain}.pss-side[data-side=\"1\"] .pss-agent img{transform:scaleX(-1)}.pss-mvp{font-size:9px;font-weight:900;letter-spacing:.1em;color:#4ef7ee;margin-inline:4px}.pss-acs{font-size:clamp(16px,1.65cqw,23px);color:#76eee9;font-weight:900}.pss-kda{white-space:nowrap;letter-spacing:-.045em}.pss-kda i{color:#64818e;font-style:normal;font-weight:500;padding:0 2px}.pss-diff{font-weight:800;color:#95adbb}.pss-diff.pos{color:#67e9bb}.pss-diff.neg{color:#f48b9a}.pss-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:37px;padding:6px 2.5cqw 11px;font-size:10px;letter-spacing:.13em;color:#95b6c8;font-weight:700}.pss-foot i{display:inline-block;width:6px;height:6px;background:#36dfec;margin-right:7px;vertical-align:1px}.pss-replay{border:1px solid #285467;color:#76dfe8;background:#092331;font-size:18px;line-height:1;padding:2px 8px;border-radius:3px;cursor:pointer}.pss-signals path{stroke-dasharray:12 490;animation:pss-signal 5s linear infinite}.pss-signals path:nth-child(even){animation-delay:-2.3s}.pss-enter .pss-player{animation:pss-enter .55s cubic-bezier(.2,.75,.2,1) both;animation-delay:calc(var(--i)*70ms + 100ms)}.pss-enter .pss-score{animation:pss-enter .55s ease-out both}.pss-off *{animation:none!important}@keyframes pss-spin{to{transform:rotate(360deg)}}@keyframes pss-pulse{0%{transform:scale(.76);opacity:.55}85%,100%{transform:scale(1.08);opacity:0}}@keyframes pss-signal{from{stroke-dashoffset:502}to{stroke-dashoffset:0}}@keyframes pss-enter{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}@container(max-width:980px){.pss-cols,.pss-player{grid-template-columns:minmax(0,1fr) 55px 88px 33px;gap:5px;padding-inline:7px}.pss-side[data-side=\"1\"] .pss-cols,.pss-side[data-side=\"1\"] .pss-player{grid-template-columns:33px 88px 55px minmax(0,1fr)}.pss-tables{gap:10px}.pss-header{min-height:115px}.pss-player{min-height:56px}}@container(max-width:700px){.pss-header{grid-template-columns:1fr 1fr;gap:8px;padding:12px}.pss-center{grid-column:1/-1;grid-row:1}.pss-logo{width:67px}.pss-teamname{font-size:17px}.pss-tables{grid-template-columns:1fr;padding:10px 12px;gap:15px}.pss-side[data-side=\"1\"] .pss-cols,.pss-side[data-side=\"1\"] .pss-player{grid-template-columns:minmax(0,1fr) 55px 88px 33px}.pss-side[data-side=\"1\"] .pss-person,.pss-side[data-side=\"1\"] .pss-cols span:first-child{text-align:left}.pss-side[data-side=\"1\"] .pss-cols span:last-child{text-align:center}.pss-side[data-side=\"1\"] .pss-agents{justify-content:flex-start}.pss-foot{font-size:9px;letter-spacing:.04em;padding-inline:12px}.pss-art{opacity:.7}}@media(prefers-reduced-motion:reduce){.pss *{animation:none!important}}.pss-title img[data-official-pacific]{width:38px;height:38px;object-fit:contain;flex:none}";
    document.head.appendChild(_css);
  }

  /* ── 2. 컴포넌트 HTML 템플릿 ──────────────────────────────── */
  var COMPONENT_HTML = '<svg class="pss-art" viewBox="0 0 1400 490" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pss-sea"><stop stop-color="#04bed9" stop-opacity=".12"/><stop offset=".29" stop-color="#39fff0"/><stop offset=".55" stop-color="#188bd2" stop-opacity=".2"/><stop offset="1" stop-color="#8d72ff"/></linearGradient><linearGradient id="pss-fade"><stop stop-color="white"/><stop offset=".42" stop-color="black"/><stop offset=".58" stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="pss-edge"><rect width="1400" height="490" fill="url(#pss-fade)"/></mask><pattern id="pss-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="#46d5e8" opacity=".24"/></pattern></defs><path d="M0 0H430V120H0ZM1100 360H1400V490H1100Z" fill="url(#pss-dots)"/><g mask="url(#pss-edge)" fill="none" stroke="url(#pss-sea)" stroke-width=".9" data-waves></g><g fill="none" stroke="#2686a1" stroke-width=".85" opacity=".62"><path d="M0 32H92L111 14H282L303 35H390 M1010 35H1097L1118 14H1289L1308 32H1400 M0 462H114L136 440H300L319 459H420 M980 459H1081L1100 440H1264L1286 462H1400"/><path d="M0 75H25L45 95H150M1250 95H1355L1375 75H1400M0 421H54L74 400H152M1248 400H1326L1346 421H1400" opacity=".5"/><path d="M697 142V205L704 212V365L697 372V420" stroke-dasharray="2 6"/></g><g fill="none" stroke="#55efff" stroke-width="2.2" class="pss-signals"><path d="M0 32H92L111 14H282L303 35H390"/><path d="M1010 35H1097L1118 14H1289L1308 32H1400"/><path d="M0 462H114L136 440H300L319 459H420"/><path d="M980 459H1081L1100 440H1264L1286 462H1400"/></g></svg><header class="pss-header"><div class="pss-team pss-team-a" data-team="0"></div><div class="pss-center"><div class="pss-title"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M33 14C29 5 15 3 8 13 3 20 6 31 16 34 8 30 7 21 12 16 17 11 24 15 24 20 24 24 20 27 16 25 19 30 27 28 31 22 34 18 34 16 33 14ZM19 3C32 1 39 13 36 23 34 32 25 38 16 36 31 35 36 17 25 10 21 7 16 8 13 9Z" fill="currentColor"/></svg><span>SERIES SUMMARY</span></div><div class="pss-score"><b data-score="0"></b><i>:</i><b data-score="1"></b></div><span class="pss-meta" data-meta></span></div><div class="pss-team pss-team-b" data-team="1"></div></header><div class="pss-tables" data-tables></div><footer class="pss-foot"><span><i></i> ALL MAPS COMBINED</span><span data-foot></span><button type="button" class="pss-replay" aria-label="Replay animation" title="Replay animation">↻</button></footer>';

  /* ── 3. calculateSeriesSummary (레퍼런스 그대로) ─────────── */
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

  /* ── 4. mountSeriesSummary (레퍼런스 그대로) ─────────────── */
  function mountSeriesSummary(root, data, options) {
    options = options || {};
    var result = calculateSeriesSummary(data);
    root.hidden = !result;
    if (!result) { if (root._pssCleanup) root._pssCleanup(); return null; }
    var $ = function(s) { return root.querySelector(s); };
    var el = function(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    var radar = '<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#238ab5"><circle cx="60" cy="60" r="56" opacity=".4"/><circle cx="60" cy="60" r="49" stroke-dasharray="1 3" opacity=".8"/><circle cx="60" cy="60" r="42" opacity=".34"/><circle class="pss-pulse" cx="60" cy="60" r="48" stroke="#36d8ff"/><g class="pss-radar" stroke="#40dfff" stroke-width="1.7"><circle cx="60" cy="60" r="55" stroke-dasharray="55 290"/><path d="M60 5V14M60 106V115M5 60H14M106 60H115"/></g><path d="M5 24V12H17M103 12H115V24M115 96V108H103M17 108H5V96" stroke="#42d8ed" opacity=".65"/></g></svg>';
    root.style.setProperty('--a', result.teams[0].color || '#f36f83');
    root.style.setProperty('--b', result.teams[1].color || '#59e9ec');
    /* Pacific 공식 로고 교체 */
    var titleEl = $('.pss-title');
    var fallbackSvg = titleEl.querySelector('svg');
    titleEl.querySelector('[data-official-pacific]')?.remove();
    if (fallbackSvg) fallbackSvg.hidden = false;
    if (options.pacificLogo) {
      var mark = el('img');
      mark.dataset.officialPacific = 'true';
      mark.alt = 'VCT Pacific';
      mark.onload = function() { if (fallbackSvg) fallbackSvg.style.display = 'none'; };
      mark.onerror = function() { mark.remove(); if (fallbackSvg) fallbackSvg.style.display = ''; };
      mark.src = options.pacificLogo;
      titleEl.prepend(mark);
    } else if (fallbackSvg) {
      fallbackSvg.style.display = '';
    }
    var tables = $('[data-tables]');
    tables.replaceChildren();
    var small = function() { return root.clientWidth <= 700; };
    result.teams.forEach(function(t, i) {
      var team = $('[data-team="' + i + '"]');
      team.replaceChildren();
      var logo = el('div', 'pss-logo');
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
      var title = el('div', 'pss-teamname');
      title.append(el('small', '', t.tag), el('div', '', t.name));
      team.append(logo, title);
      var score = $('[data-score="' + i + '"]');
      score.textContent = t.wins;
      score.dataset.win = String(t.id === result.winner);
      var side = el('div', 'pss-side');
      side.dataset.side = i;
      side.setAttribute('aria-label', t.name + ' players');
      var head = el('div', 'pss-cols');
      var labels = ['PLAYER', 'AVG ACS', 'K / D / A', '+/−'];
      var mirror = i === 1 && !small();
      (mirror ? [...labels].reverse() : labels).forEach(function(s) { head.append(el('span', '', s)); });
      side.append(head);
      t.players.forEach(function(p, j) {
        var row = el('div', 'pss-player');
        row.style.setProperty('--i', j);
        row.dataset.mvp = String(t.id === result.winner && p.id === result.mvp);
        var person = el('div', 'pss-person');
        var name = el('div', 'pss-name', p.name);
        if (row.dataset.mvp === 'true') {
          var mvpBadge = el('span', 'pss-mvp', 'MVP');
          if (i === 1) name.prepend(mvpBadge); else name.append(mvpBadge);
        }
        var agents = el('div', 'pss-agents');
        p.agents.forEach(function(a) {
          var chip = el('span', 'pss-agent');
          var url = options.agentImage && options.agentImage(a);
          if (url) {
            var aImg = el('img');
            aImg.alt = a;
            aImg.title = a;
            aImg.src = url;
            aImg.onerror = function() { aImg.remove(); };
            chip.prepend(aImg);
          }
          agents.append(chip);
        });
        person.append(name, agents);
        var acs = el('span', 'pss-acs', String(Math.round(p.avg)));
        var kda = el('span', 'pss-kda');
        kda.append(document.createTextNode(p.k), el('i', '', '/'), document.createTextNode(p.d), el('i', '', '/'), document.createTextNode(p.a));
        var diff = el('span', 'pss-diff ' + (p.diff > 0 ? 'pos' : p.diff < 0 ? 'neg' : ''), (p.diff > 0 ? '+' : '') + p.diff);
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
    root.classList.toggle('pss-off', !motion);
    var replay = function() { root.classList.remove('pss-enter'); void root.offsetWidth; root.classList.add('pss-enter'); };
    $('.pss-replay').onclick = replay;
    replay();
    if (root._pssCleanup) root._pssCleanup();
    var group = $('[data-waves]');
    group.replaceChildren();
    var ns = 'http://www.w3.org/2000/svg';
    var paths = [];
    for (var side = 0; side < 2; side++) {
      for (var j = 0; j < 29; j++) {
        var wavePath = document.createElementNS(ns, 'path');
        wavePath.setAttribute('opacity', String(0.25 + 0.5 * Math.sin(Math.PI * (j + 1) / 30)));
        group.append(wavePath);
        paths.push({ p: wavePath, side: side, j: j });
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
    root._pssCleanup = cleanup;
    sync();
    return result;
  }

  /* ── 5. 데이터 어댑터 (기존 페이지 전역 변수 → SS 입력) ──── */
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
      /* rtState 폴백 */
      if ((isNaN(aScore) || isNaN(bScore)) && m.rtState && m.rtState.stats) {
        aScore = parseInt(m.rtState.stats.aScore);
        bScore = parseInt(m.rtState.stats.bScore);
      }
      if (isNaN(aScore) || isNaN(bScore) || aScore + bScore === 0) continue;

      var mapWinner = aScore > bScore ? window.MATCH_TEAM_A : (bScore > aScore ? window.MATCH_TEAM_B : null);
      if (!mapWinner) continue; /* 동점 맵 제외 */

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
      // const agentImages는 window property가 아니므로 직접 참조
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
      pacificLogo: '../assets/vct-pacific.webp',
      motion: true,
    });
  }

  function _schedule() {
    if (_timerId) clearTimeout(_timerId);
    _timerId = setTimeout(_doRefresh, 80);
  }

  /* ── 7. 공개 API ─────────────────────────────────────────── */

  /**
   * initPacificSummary(rootEl)
   * - rootEl: .pss 섹션 엘리먼트
   * - storageReady 완료 후 호출
   */
  window.initPacificSummary = function(rootEl) {
    if (!rootEl) return;
    _root = rootEl;

    /* 컴포넌트 HTML 삽입 (비어있을 때만) */
    if (!rootEl.querySelector('[data-tables]')) {
      rootEl.innerHTML = COMPONENT_HTML;
    }

    /* renderMap 패칭 → 데이터 변경 시 자동 갱신 */
    if (typeof window.renderMap === 'function' && !window.renderMap._pssPatched) {
      var orig = window.renderMap;
      window.renderMap = function() {
        orig.apply(this, arguments);
        _schedule();
      };
      window.renderMap._pssPatched = true;
      /* pacific-match-mvp.js가 먼저 패칭했을 경우 _pmvpPatched를 보존 */
      if (orig._pmvpPatched) window.renderMap._pmvpPatched = true;
    }

    /* 시리즈 스코어 변경 감지 */
    ['score-a', 'score-b'].forEach(function(id) {
      var elSc = document.getElementById(id);
      if (elSc) {
        elSc.addEventListener('change', _schedule);
        elSc.addEventListener('input', _schedule);
      }
    });

    _schedule();
  };

  /** refreshPacificSummary() - 외부 강제 갱신 */
  window.refreshPacificSummary = _schedule;

})();
