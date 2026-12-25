/* 이벤트 상세 경기: 페이지 데이터(maps, scoreState)를 Match MVP / Series Summary 에 연결.
   시리즈가 끝나고, 모든 맵의 10명에게 이름·요원·ACS·K/D/A 가 있을 때만 표시됨. */
(function () {
  var MVP_HTML = "<section class=\"evmvp\" data-event-mvp hidden aria-label=\"Match MVP\">\n  <div class=\"evmvp-back\" aria-hidden=\"true\">\n    <svg viewBox=\"0 0 2074 338\" preserveAspectRatio=\"none\">\n      <defs>\n        <linearGradient id=\"evmvp-ocean\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop stop-color=\"#6c6c6c\" stop-opacity=\".22\"/><stop offset=\".28\" stop-color=\"#d3d3d3\"/><stop offset=\".62\" stop-color=\"#999999\" stop-opacity=\".65\"/><stop offset=\"1\" stop-color=\"#8d8d8d\" stop-opacity=\".85\"/></linearGradient>\n        <linearGradient id=\"evmvp-top\" x1=\"0\" y1=\"1\" x2=\"1\" y2=\"0\"><stop stop-color=\"#8b8b8b\" stop-opacity=\"0\"/><stop offset=\".31\" stop-color=\"#bfbfbf\" stop-opacity=\".7\"/><stop offset=\".53\" stop-color=\"#f9fafb\"/><stop offset=\"1\" stop-color=\"#a6a6a6\" stop-opacity=\"0\"/></linearGradient>\n        <linearGradient id=\"evmvp-fade-top\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" x2=\"1500\" y1=\"0\" y2=\"0\"><stop stop-color=\"white\" stop-opacity=\".08\"/><stop offset=\".22\" stop-color=\"white\"/><stop offset=\".75\" stop-color=\"white\"/><stop offset=\"1\" stop-color=\"black\"/></linearGradient>\n        <linearGradient id=\"evmvp-fade-left\" gradientUnits=\"userSpaceOnUse\" x1=\"0\" x2=\"1170\" y1=\"0\" y2=\"0\"><stop stop-color=\"white\"/><stop offset=\".69\" stop-color=\"white\"/><stop offset=\"1\" stop-color=\"black\"/></linearGradient>\n        <linearGradient id=\"evmvp-fade-right\" gradientUnits=\"userSpaceOnUse\" x1=\"1180\" x2=\"2074\" y1=\"0\" y2=\"0\"><stop stop-color=\"black\"/><stop offset=\".35\" stop-color=\"white\"/><stop offset=\"1\" stop-color=\"white\"/></linearGradient>\n        <mask id=\"evmvp-mask-top\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"2074\" height=\"338\"><rect width=\"2074\" height=\"338\" fill=\"url(#evmvp-fade-top)\"/></mask>\n        <mask id=\"evmvp-mask-left\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"2074\" height=\"338\"><rect width=\"2074\" height=\"338\" fill=\"url(#evmvp-fade-left)\"/></mask>\n        <mask id=\"evmvp-mask-right\" maskUnits=\"userSpaceOnUse\" x=\"0\" y=\"0\" width=\"2074\" height=\"338\"><rect width=\"2074\" height=\"338\" fill=\"url(#evmvp-fade-right)\"/></mask>\n        <pattern id=\"evmvp-dots\" width=\"13\" height=\"13\" patternUnits=\"userSpaceOnUse\"><circle cx=\"2\" cy=\"2\" r=\"1.25\" fill=\"#c3c3c3\" opacity=\".33\"/></pattern>\n        <pattern id=\"evmvp-hex\" width=\"48\" height=\"42\" patternUnits=\"userSpaceOnUse\"><path d=\"M0 21L12 0H36L48 21 36 42H12Z\" stroke=\"#888888\" fill=\"none\" stroke-width=\".8\" opacity=\".28\"/></pattern>\n      </defs>\n      <g opacity=\".6\"><path d=\"M35 102H234V206H35ZM360 48H506V127H360ZM1370 275H1547V327H1370Z\" fill=\"url(#evmvp-dots)\"/><path d=\"M1910 15H2074V137H1910Z\" fill=\"url(#evmvp-hex)\"/></g>\n      <g class=\"evmvp-wave\" data-wave=\"top\" mask=\"url(#evmvp-mask-top)\" fill=\"none\" stroke=\"url(#evmvp-top)\"></g>\n      <g class=\"evmvp-wave\" data-wave=\"left\" mask=\"url(#evmvp-mask-left)\" fill=\"none\" stroke=\"url(#evmvp-ocean)\"></g>\n      <g class=\"evmvp-wave\" data-wave=\"right\" mask=\"url(#evmvp-mask-right)\" fill=\"none\" stroke=\"url(#evmvp-ocean)\"></g>\n      <g fill=\"none\" stroke=\"#c5c5c5\" stroke-width=\"1\" opacity=\".45\"><path d=\"M20 65H381L422 24H510M725 307H910L927 321H1072M1184 296H1352L1393 253H1510M1590 31H1669L1690 50H1794L1823 14H1954M1766 320H1865L1879 308H1985\"/><path d=\"M1490 56H1516L1544 29H1614M1250 309H1356L1400 268H1462M0 76H18\" opacity=\".6\"/></g>\n      <g fill=\"none\" stroke=\"#f1f3f5\" stroke-width=\"2.2\" stroke-linecap=\"round\"><path class=\"evmvp-signal\" d=\"M20 65H381L422 24H510\"/><path class=\"evmvp-signal s2\" d=\"M725 307H910L927 321H1072\"/><path class=\"evmvp-signal s3\" d=\"M1184 296H1352L1393 253H1510\"/><path class=\"evmvp-signal s4\" d=\"M1590 31H1669L1690 50H1794L1823 14H1954\"/><path class=\"evmvp-signal s5\" d=\"M1766 320H1865L1879 308H1985\"/></g>\n      <g fill=\"#d6d6d6\" opacity=\".7\"><circle cx=\"20\" cy=\"65\" r=\"2\"/><circle cx=\"510\" cy=\"24\" r=\"2\"/><circle cx=\"910\" cy=\"307\" r=\"2.5\"/><circle cx=\"1393\" cy=\"253\" r=\"2\"/><circle cx=\"1510\" cy=\"253\" r=\"2\"/><circle cx=\"1669\" cy=\"31\" r=\"2\"/><circle cx=\"1954\" cy=\"14\" r=\"2\"/></g>\n      <g fill=\"#aeaeae\" opacity=\".65\"><path d=\"M37 310h5v7h-5zM47 310h8v7h-8zM60 310h4v7h-4zM1998 313h7v6h-7zM2014 298h5v21h-5zM2032 289h7v30h-7zM1053 309h2v12h-2zM1063 300h2v21h-2zM1073 306h2v15h-2zM1083 294h2v27h-2z\"/></g>\n    </svg>\n  </div>\n  <div class=\"evmvp-header\"><img data-field=\"eventLogo\" alt=\"Event\" hidden><span class=\"evmvp-league-fallback\" data-field=\"eventFallback\">EVENT</span><span>MATCH MVP</span></div>\n  <div class=\"evmvp-body\">\n    <div class=\"evmvp-winner\">\n      <div class=\"evmvp-logo\"><svg class=\"evmvp-radar\" viewBox=\"0 0 220 220\" aria-hidden=\"true\">\n        <circle cx=\"110\" cy=\"110\" r=\"102\" fill=\"#14181e\" fill-opacity=\".45\" stroke=\"#797979\" stroke-width=\".9\"/><circle cx=\"110\" cy=\"110\" r=\"94\" stroke=\"#b5b5b5\" stroke-width=\"1\" fill=\"none\" stroke-dasharray=\"2 4\"/><circle cx=\"110\" cy=\"110\" r=\"86\" stroke=\"#5d5d5d\" stroke-width=\"1\" fill=\"none\"/><circle cx=\"110\" cy=\"110\" r=\"66\" stroke=\"#7a7a7a\" stroke-dasharray=\"2 5\" fill=\"none\" opacity=\".7\"/>\n        <path d=\"M110 12V28M110 192V208M12 110H28M192 110H208\" stroke=\"#f9fafb\" stroke-width=\"1.2\"/><path d=\"M10 37V25H22M198 25H210V37M210 183V195H198M22 195H10V183\" stroke=\"#ffffff\" fill=\"none\" stroke-width=\"2\"/>\n        <g class=\"evmvp-radar-spin\"><path d=\"M110 110L110 19A91 91 0 0 1 186 60Z\" fill=\"#c9c9c9\" opacity=\".12\"/><path d=\"M110 110V19\" stroke=\"#f1f3f5\" stroke-width=\"1\" opacity=\".6\"/><circle cx=\"110\" cy=\"110\" r=\"100\" stroke=\"#e5e8ec\" fill=\"none\" stroke-width=\"2\" stroke-dasharray=\"46 120 15 447\"/><circle cx=\"110\" cy=\"110\" r=\"92\" fill=\"none\" stroke=\"#e5e8ec\" stroke-width=\"2.6\" stroke-dasharray=\"60 518\"/></g>\n        <circle class=\"evmvp-radar-pulse\" cx=\"110\" cy=\"110\" r=\"55\" fill=\"none\" stroke=\"#f1f3f5\" stroke-width=\"1.3\"/>\n      </svg><img data-field=\"logo\" alt=\"\" hidden><span data-field=\"logoFallback\"></span></div>\n      <div class=\"evmvp-ident\"><div class=\"evmvp-name\" data-field=\"name\"></div><div class=\"evmvp-team\" data-field=\"team\"></div></div>\n    </div>\n    <div class=\"evmvp-average evmvp-div\"><span class=\"evmvp-label\">AVG ACS <i>///</i></span><strong data-field=\"avg\"></strong><span class=\"evmvp-sub\" data-field=\"maps\"></span></div>\n    <div class=\"evmvp-agent evmvp-div\"><div class=\"evmvp-portrait\"><img data-field=\"portrait\" alt=\"\" hidden><span data-field=\"portraitFallback\">–</span></div><div class=\"evmvp-agent-info\"><span class=\"evmvp-label\">BEST AGENT <i>///</i></span><strong data-field=\"agent\"></strong><span class=\"evmvp-map\" data-field=\"bestMap\"></span></div></div>\n    <div class=\"evmvp-kda evmvp-div\"><span class=\"evmvp-label\">K / D / A</span><strong data-field=\"kda\"></strong></div>\n    <div class=\"evmvp-peak evmvp-div\"><span class=\"evmvp-label\">PEAK ACS <i>///</i></span><strong data-field=\"peak\"></strong></div>\n  </div>\n</section>";
  var SUMMARY_HTML = "<section class=\"evss\" data-event-series-summary hidden aria-label=\"Series Summary\">\n  <svg class=\"evss-art\" viewBox=\"0 0 1400 490\" preserveAspectRatio=\"none\" aria-hidden=\"true\">\n    <defs>\n      <linearGradient id=\"evss-sea\"><stop stop-color=\"#c4c4c4\" stop-opacity=\".12\"/><stop offset=\".29\" stop-color=\"#e6e6e6\"/><stop offset=\".55\" stop-color=\"#9f9f9f\" stop-opacity=\".2\"/><stop offset=\"1\" stop-color=\"#ababab\"/></linearGradient>\n      <linearGradient id=\"evss-fade\"><stop stop-color=\"white\"/><stop offset=\".42\" stop-color=\"black\"/><stop offset=\".58\" stop-color=\"black\"/><stop offset=\"1\" stop-color=\"white\"/></linearGradient>\n      <mask id=\"evss-edge\"><rect width=\"1400\" height=\"490\" fill=\"url(#evss-fade)\"/></mask>\n      <pattern id=\"evss-dots\" width=\"13\" height=\"13\" patternUnits=\"userSpaceOnUse\"><circle cx=\"2\" cy=\"2\" r=\".85\" fill=\"#d8d8d8\" opacity=\".24\"/></pattern>\n    </defs>\n    <path d=\"M0 0H430V120H0ZM1100 360H1400V490H1100Z\" fill=\"url(#evss-dots)\"/>\n    <g mask=\"url(#evss-edge)\" fill=\"none\" stroke=\"url(#evss-sea)\" stroke-width=\".9\" data-waves></g>\n    <g fill=\"none\" stroke=\"#999999\" stroke-width=\".85\" opacity=\".62\">\n      <path d=\"M0 32H92L111 14H282L303 35H390 M1010 35H1097L1118 14H1289L1308 32H1400 M0 462H114L136 440H300L319 459H420 M980 459H1081L1100 440H1264L1286 462H1400\"/>\n      <path d=\"M0 75H25L45 95H150M1250 95H1355L1375 75H1400M0 421H54L74 400H152M1248 400H1326L1346 421H1400\" opacity=\".5\"/>\n      <path d=\"M697 142V205L704 212V365L697 372V420\" stroke-dasharray=\"2 6\"/>\n    </g>\n    <g fill=\"none\" stroke=\"#f9fafb\" stroke-width=\"2.2\" class=\"evss-signals\"><path d=\"M0 32H92L111 14H282L303 35H390\"/><path d=\"M1010 35H1097L1118 14H1289L1308 32H1400\"/><path d=\"M0 462H114L136 440H300L319 459H420\"/><path d=\"M980 459H1081L1100 440H1264L1286 462H1400\"/></g>\n  </svg>\n  <header class=\"evss-header\">\n    <div class=\"evss-team evss-team-a\" data-team=\"0\"></div>\n    <div class=\"evss-center\"><div class=\"evss-title\"><span class=\"evss-league-fallback\" aria-label=\"Event\">EVENT</span><span>SERIES SUMMARY</span></div><div class=\"evss-score\"><b data-score=\"0\"></b><i>:</i><b data-score=\"1\"></b></div><span class=\"evss-meta\" data-meta></span></div>\n    <div class=\"evss-team evss-team-b\" data-team=\"1\"></div>\n  </header>\n  <div class=\"evss-tables\" data-tables></div>\n  <footer class=\"evss-foot\"><span><i></i> ALL MAPS COMBINED</span><span data-foot></span><button type=\"button\" class=\"evss-replay\" aria-label=\"Replay animation\" title=\"Replay animation\">↻</button></footer>\n</section>\n";
  var LOGO = (typeof MATCH_RBHG !== 'undefined' && MATCH_RBHG) ? '../assets/Red%20Bull%20Home%20Ground%202026.png' : (typeof MATCH_GES !== 'undefined' && MATCH_GES) ? '../assets/Gwangju%20Esports%20Series%20Asia%202026.png' : (typeof MATCH_RII !== 'undefined' && (MATCH_RII || MATCH_RIIPO)) ? '../assets/Radiant%20International%20Invitational%202026.png' : (typeof MATCH_SEM !== 'undefined' && MATCH_SEM) ? '../assets/Shanghai%20Esports%20Masters%202026.png' : '../assets/Project%20Blender%202026.png';
  var mvpRoot, ssRoot, last = null, timer = 0;

  function num(v) { return v === '' || v == null ? NaN : Number(v); }

  function build() {
    var bo = currentBo || 3, need = Math.floor(bo / 2) + 1;
    var sa = parseInt(document.getElementById('score-a').value) || 0;
    var sb = parseInt(document.getElementById('score-b').value) || 0;
    /* Bo1: 시리즈 스코어를 안 적었으면 맵 라운드 스코어로 판단 */
    if (bo === 1 && sa + sb === 0) {
      var one = scoreState.m1 || {}, l = num(one.l), r = num(one.r);
      if (isFinite(l) && isFinite(r) && l !== r) { sa = l > r ? 1 : 0; sb = 1 - sa; }
    }
    if (Math.max(sa, sb) !== need || sa === sb) return null;
    var list = [], players = [];
    for (var i = 0; i < Math.min(sa + sb, maps.length); i++) {
      var m = maps[i], st = scoreState['m' + (i + 1)] || {};
      var a = num(st.l), b = num(st.r);
      if (!isFinite(a) || !isFinite(b) || a === b) return null;
      var el = document.getElementById('m' + (i + 1) + '-sb-map-name');
      var mapId = String(i + 1);
      list.push({ id: mapId, name: el ? el.textContent.trim() : 'Map ' + mapId, winner: a > b ? 'a' : 'b', played: true });
      m.players.forEach(function (p) {
        if (!p.name) return;
        var kda = p.kda ? String(p.kda).split('/') : [p.k, p.d, p.a];
        players.push({ id: p.name, name: p.name, team: p.side, map: mapId, agent: p.agent || '',
          acs: num(p.acs), k: num(kda[0]), d: num(kda[1]), a: num(kda[2]) });
      });
    }
    /* 맵 승수와 시리즈 스코어가 다르면 표시하지 않음 */
    if (list.filter(function (m) { return m.winner === 'a'; }).length !== sa) return null;
    return { completed: true, bestOf: bo, maps: list, players: players, teams: [
      { id: 'a', name: MATCH_TEAM_A, tag: TEAM_A_CODE, color: TEAM_A_COLOR, logo: TEAM_A_LOGO },
      { id: 'b', name: MATCH_TEAM_B, tag: TEAM_B_CODE, color: TEAM_B_COLOR, logo: TEAM_B_LOGO } ] };
  }

  function refresh() {
    var data = build(), key = JSON.stringify(data);
    if (key === last) return;
    last = key;
    var opt = { eventLogo: LOGO, agentImage: function (n) { return agentImages[n] || null; } };
    mountEventMatchMVP(mvpRoot.firstElementChild, data, opt);
    mountEventSeriesSummary(ssRoot.firstElementChild, data, opt);
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(window.MATCH_RII ? refreshDuo : refresh, 80); }

  /* ── 2팀 1조 경기 (Radiant Ranking Stage) ──
     MVP: 맵을 더 많이 딴 조에서 평균 ACS 1위. Summary: 팀 짝(a조 1번 vs b조 1번, a조 2번 vs b조 2번)마다 하나씩 */
  function buildDuo() {
    var score = [0, 0], teams = {}, i;
    for (i = 0; i < 5; i++) {
      var m = maps[i], st = scoreState['m' + (i + 1)] || {};
      var l = m && num(st.l), r = m && num(st.r);
      if (!m || !isFinite(l) || !isFinite(r) || l === r) return null;
      score[l > r ? 0 : 1]++;
      var el = document.getElementById('m' + (i + 1) + '-sb-map-name');
      var mapName = el ? el.textContent.trim() : 'Map ' + (i + 1);
      var count = { a: 0, b: 0 };
      for (var j = 0; j < m.players.length; j++) {
        var p = m.players[j], kda = p.kda ? String(p.kda).split('/') : [p.k, p.d, p.a];
        var rec = { map: mapName, mapId: String(i + 1), agent: p.agent, acs: num(p.acs), k: num(kda[0]), d: num(kda[1]), a: num(kda[2]) };
        if (!p.name || p.name === '-' || !p.agent || ![rec.acs, rec.k, rec.d, rec.a].every(isFinite)) return null;
        var abbr = p.side === 'a' ? m.teamA : m.teamB;
        var team = teams[abbr] || (teams[abbr] = {});
        var g = team[p.name] || (team[p.name] = { id: p.name, name: p.name, team: abbr, records: [], agents: new Map(), sum: 0, k: 0, d: 0, a: 0, peak: 0 });
        g.records.push(rec); g.sum += rec.acs; g.k += rec.k; g.d += rec.d; g.a += rec.a;
        g.peak = Math.max(g.peak, rec.acs); g.agents.set(rec.agent, (g.agents.get(rec.agent) || 0) + 1);
        count[p.side]++;
      }
      if (count.a !== 5 || count.b !== 5) return null;
    }
    var rank = function (x, y) { return y.avg - x.avg || y.peak - x.peak || y.k - x.k || x.d - y.d || x.name.localeCompare(y.name); };
    var side = score[0] > score[1] ? 0 : 1;
    var makeTeam = function (abbr, k) {
      var t = RII_TEAMS[abbr];
      return { id: abbr, name: t.name, tag: abbr, color: t.color, logo: t.logo, wins: score[k],
        players: Object.values(teams[abbr] || {}).map(function (p) {
          return Object.assign(p, { avg: p.sum / p.records.length, diff: p.k - p.d,
            agents: Array.from(p.agents).sort(function (x, y) { return y[1] - x[1]; }).map(function (x) { return x[0]; }) });
        }).sort(rank) };
    };
    var duos = [MATCH_RII.a, MATCH_RII.b];
    var panels = [0, 1].map(function (n) { return [makeTeam(duos[0][n], 0), makeTeam(duos[1][n], 1)]; });
    var best = panels.map(function (p) { return p[side]; })
      .map(function (t) { return { team: t, p: t.players[0] }; }).sort(function (x, y) { return rank(x.p, y.p); })[0];
    return panels.map(function (pair, n) {
      var holdsMvp = pair[side].id === best.team.id;
      return { bestOf: 5, mvpPanel: holdsMvp, result: { teams: pair, maps: 5, winner: pair[side].id, mvp: holdsMvp ? best.p.id : null } };
    });
  }

  function refreshDuo() {
    var data = buildDuo(), key = JSON.stringify(data && data.map(function (d) {
      return [d.result.teams.map(function (t) { return [t.wins, t.players.map(function (p) { return p.records; })]; })];
    }));
    if (key === last) return;
    last = key;
    var opt = { eventLogo: LOGO, agentImage: function (n) { return agentImages[n] || null; } };
    mountEventMatchMVP(mvpRoot.firstElementChild, data && data.filter(function (d) { return d.mvpPanel; })[0], opt);
    Array.from(ssRoot.children).forEach(function (el, i) { mountEventSeriesSummary(el, data && data[i], opt); });
  }

  window.initEventResults = function (a, b) {
    mvpRoot = a; ssRoot = b;
    mvpRoot.innerHTML = MVP_HTML; ssRoot.innerHTML = window.MATCH_RII ? SUMMARY_HTML + SUMMARY_HTML : SUMMARY_HTML;
    ['renderMap', 'applyScoreClasses'].forEach(function (name) {
      var orig = window[name];
      window[name] = function () { var r = orig.apply(this, arguments); schedule(); return r; };
    });
    ['score-a', 'score-b'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', schedule);
    });
    schedule();
  };
})();
