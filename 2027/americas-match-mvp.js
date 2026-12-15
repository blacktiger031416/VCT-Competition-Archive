/**
 * americas-match-mvp.js — Americas Match MVP (NA & Brazil)
 * 재사용 가능 모듈: initAmericasMVP(rootEl) 호출로 적용
 *
 * 외부 의존: 각 경기 상세 페이지의 전역 변수
 *   maps, scoreState, currentBo,
 *   MATCH_TEAM_A, MATCH_TEAM_B,
 *   TEAM_A_LOGO, TEAM_B_LOGO, TEAM_A_COLOR, TEAM_B_COLOR,
 *   agentImages
 */
(function () {
  'use strict';

  /* ── 1. CSS 주입 ─────────────────────────────────────────── */
  if (!document.getElementById('amvp-style')) {
    var _css = document.createElement('style');
    _css.id = 'amvp-style';
    _css.textContent = ".amvp{--team:#ffb36a;--accent:#ff9d42;position:relative;isolation:isolate;overflow:hidden;color:#fff7ee;background:radial-gradient(ellipse at 18% 30%,#51240c 0,transparent 45%),linear-gradient(110deg,#1c0e07 0%,#1a100b 45%,#2a101b 100%);border:1px solid #a25927;font:14px system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;container-type:inline-size;box-sizing:border-box}.amvp *{box-sizing:border-box}.amvp[hidden],.amvp [hidden]{display:none!important}.amvp-back{position:absolute;inset:0;pointer-events:none;z-index:-1}.amvp-back svg{width:100%;height:100%;display:block}.amvp-header{position:absolute;top:3.1%;left:2%;display:flex;align-items:center;gap:1.15cqw;z-index:1}.amvp-header svg,.amvp-header img{width:2.7cqw;height:2.7cqw;min-width:23px;min-height:23px;object-fit:contain}.amvp-header span{font-size:clamp(11px,1.34cqw,29px);font-weight:850;letter-spacing:.23em;white-space:nowrap}.amvp-body{min-height:clamp(174px,16.28cqw,360px);display:grid;grid-template-columns:33% 18% 22% 15% 12%;align-items:center;padding:4.15cqw 2.1cqw 1.65cqw .95cqw}.amvp-winner{display:flex;align-items:center;gap:.65cqw;min-width:0}.amvp-logo{position:relative;flex:0 0 12.2cqw;aspect-ratio:1;display:grid;place-items:center;font-size:2.5cqw;color:var(--team);font-weight:900}.amvp-radar{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.amvp-logo img{width:57%;height:57%;object-fit:contain;position:relative;z-index:1}.amvp-ident{min-width:0;display:flex;flex-direction:column;align-items:flex-start}.amvp-name{font-size:clamp(34px,5.1cqw,108px);line-height:1.05;letter-spacing:-.035em;font-weight:950;font-style:italic;text-transform:uppercase;overflow-wrap:normal;word-break:normal;white-space:nowrap;min-width:0;max-width:100%;text-shadow:0 2px 6px #130905}.amvp-team{margin-top:.65cqw;background:var(--team);color:#211007;clip-path:polygon(9% 0,100% 0,91% 100%,0 100%);padding:.12em 1.65em .14em;font-weight:900;letter-spacing:.2em;font-size:clamp(10px,1.03cqw,22px);max-width:100%;white-space:nowrap;overflow:hidden}.amvp-div{position:relative;min-width:0;min-height:8.7cqw;border-left:1px solid #bf702e;display:flex;flex-direction:column;justify-content:center;padding-left:2.55cqw}.amvp-div:before{content:'';position:absolute;left:-.23cqw;top:50%;width:.55cqw;height:.55cqw;background:#ffab51;transform:translateY(-50%);box-shadow:0 0 6px #ff9b4166}.amvp-label{color:#f5e6d7;font-size:clamp(10px,1.12cqw,25px);font-weight:800;letter-spacing:.025em;white-space:nowrap}.amvp-label i{color:#ff9b41;font-style:italic;font-weight:950;letter-spacing:-.06em;margin-left:.5cqw}.amvp-average strong{font-size:clamp(29px,4.9cqw,105px);letter-spacing:-.035em;line-height:1.12;font-weight:900;color:var(--accent);font-variant-numeric:tabular-nums}.amvp-sub{font-size:clamp(9px,.94cqw,21px);font-weight:700;letter-spacing:.11em;color:#ead7c5;white-space:nowrap}.amvp-sub:before{content:'|||';color:#ffad56;margin-right:.85cqw;letter-spacing:.04em}.amvp-agent{display:flex;flex-direction:row;justify-content:flex-start;align-items:center;gap:1.35cqw;padding-left:2cqw}.amvp-portrait{width:7.1cqw;height:7.8cqw;flex:none;display:grid;place-items:center;position:relative;background:#3b1e12;border:1px solid #e38b40;clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}.amvp-portrait img{width:100%;height:100%;object-fit:cover;object-position:center}.amvp-portrait:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(135deg,#ffad50 0 7%,transparent 7% 93%,#ffad50 93%)}.amvp-portrait span{font-size:2.8cqw}.amvp-agent-info{min-width:0}.amvp-agent strong,.amvp-kda strong,.amvp-peak strong{display:block;font-size:clamp(19px,2.65cqw,56px);font-weight:900;line-height:1.2;white-space:nowrap;margin-top:.55cqw;letter-spacing:-.035em;font-variant-numeric:tabular-nums}.amvp-agent strong{white-space:normal;overflow-wrap:anywhere}.amvp-map{font-weight:650;color:#cba88e;font-size:clamp(9px,.82cqw,18px);letter-spacing:.1em;display:block;margin-top:.25cqw}.amvp-kda{padding-left:1.7cqw}.amvp-kda strong{font-size:clamp(17px,2.5cqw,53px)}.amvp-peak{padding-left:1.7cqw}.amvp-peak strong{color:#ffb36a;font-size:clamp(24px,3.3cqw,70px)}.amvp-radar-spin{transform-origin:110px 110px;animation:amvp-spin 7s linear infinite}.amvp-radar-pulse{transform-origin:110px 110px;animation:amvp-pulse 4s ease-out infinite}.amvp-signal{stroke-dasharray:12 480;animation:amvp-flow 4.8s linear infinite}.amvp-signal.s2{animation-delay:-1.5s}.amvp-signal.s3{animation-delay:-3.1s}.amvp-signal.s4{animation-delay:-2.1s}.amvp-signal.s5{animation-delay:-.8s}.amvp.enter .amvp-ident,.amvp.enter .amvp-average,.amvp.enter .amvp-agent-info,.amvp.enter .amvp-kda,.amvp.enter .amvp-peak{animation:amvp-in .65s cubic-bezier(.2,.7,.2,1) both}.amvp.enter .amvp-average{animation-delay:.12s}.amvp.enter .amvp-agent-info{animation-delay:.2s}.amvp.enter .amvp-kda{animation-delay:.27s}.amvp.enter .amvp-peak{animation-delay:.34s}.amvp.fx-off *{animation:none!important}@keyframes amvp-spin{to{transform:rotate(360deg)}}@keyframes amvp-pulse{0%{transform:scale(1);opacity:.52}85%,100%{transform:scale(1.8);opacity:0}}@keyframes amvp-flow{from{stroke-dashoffset:492}to{stroke-dashoffset:0}}@keyframes amvp-in{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}@container(max-width:850px){.amvp-body{min-height:155px;padding-top:38px;padding-bottom:14px}.amvp-name{font-size:clamp(26px,5.5cqw,48px)}.amvp-div{padding-left:1.5cqw}.amvp-label i{display:none}.amvp-agent{gap:1cqw}.amvp-header{top:9px}.amvp-kda strong{font-size:clamp(13px,2.5cqw,24px)}.amvp-average strong{font-size:clamp(24px,4.7cqw,44px)}.amvp-sub{letter-spacing:0}.amvp-sub:before{display:none}}@container(max-width:620px){.amvp-body{grid-template-columns:minmax(0,1fr) minmax(0,.64fr);gap:14px 8px;padding:42px 13px 15px}.amvp-winner{gap:7px}.amvp-logo{flex-basis:72px}.amvp-name{font-size:34px}.amvp-team{margin-top:5px}.amvp-average{padding-left:15px}.amvp-agent{grid-column:1/-1;border-top:1px solid #73401f;border-left:0;padding:12px 0 0;min-height:0}.amvp-agent:before{display:none}.amvp-portrait{width:52px;height:55px}.amvp-agent-info strong{font-size:23px}.amvp-kda,.amvp-peak{padding:0 0 0 12px;min-height:46px}.amvp-kda strong{font-size:23px}.amvp-average strong{font-size:35px}.amvp-peak strong{font-size:28px}.amvp-back svg{opacity:.7}.amvp-header{left:14px}.amvp-label{font-size:10px}}@media(prefers-reduced-motion:reduce){.amvp *{animation:none!important}}";
    document.head.appendChild(_css);
  }

  /* ── 2. 컴포넌트 HTML 템플릿 ──────────────────────────────── */
  var COMPONENT_HTML = '<div class="amvp-back" aria-hidden="true"><svg viewBox="0 0 2074 338" preserveAspectRatio="none"><defs><linearGradient id="amvp-ocean" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#88400b" stop-opacity=".22"/><stop offset=".28" stop-color="#ff982d"/><stop offset=".62" stop-color="#c55717" stop-opacity=".65"/><stop offset="1" stop-color="#a42a69" stop-opacity=".85"/></linearGradient><linearGradient id="amvp-top" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#b45515" stop-opacity="0"/><stop offset=".31" stop-color="#ef782f" stop-opacity=".7"/><stop offset=".53" stop-color="#ffbc70"/><stop offset="1" stop-color="#c96224" stop-opacity="0"/></linearGradient><linearGradient id="amvp-fade-top" gradientUnits="userSpaceOnUse" x1="0" x2="1500" y1="0" y2="0"><stop stop-color="white" stop-opacity=".08"/><stop offset=".22" stop-color="white"/><stop offset=".75" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><linearGradient id="amvp-fade-left" gradientUnits="userSpaceOnUse" x1="0" x2="1170" y1="0" y2="0"><stop stop-color="white"/><stop offset=".69" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><linearGradient id="amvp-fade-right" gradientUnits="userSpaceOnUse" x1="1180" x2="2074" y1="0" y2="0"><stop stop-color="black"/><stop offset=".35" stop-color="white"/><stop offset="1" stop-color="white"/></linearGradient><mask id="amvp-mask-top" maskUnits="userSpaceOnUse" x="0" y="0" width="2074" height="338"><rect width="2074" height="338" fill="url(#amvp-fade-top)"/></mask><mask id="amvp-mask-left" maskUnits="userSpaceOnUse" x="0" y="0" width="2074" height="338"><rect width="2074" height="338" fill="url(#amvp-fade-left)"/></mask><mask id="amvp-mask-right" maskUnits="userSpaceOnUse" x="0" y="0" width="2074" height="338"><rect width="2074" height="338" fill="url(#amvp-fade-right)"/></mask><pattern id="amvp-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#e79143" opacity=".33"/></pattern><pattern id="amvp-hex" width="48" height="42" patternUnits="userSpaceOnUse"><path d="M0 21L12 0H36L48 21 36 42H12Z" stroke="#a05027" fill="none" stroke-width=".8" opacity=".28"/></pattern></defs><g opacity=".6"><path d="M35 102H234V206H35ZM360 48H506V127H360ZM1370 275H1547V327H1370Z" fill="url(#amvp-dots)"/><path d="M1910 15H2074V137H1910Z" fill="url(#amvp-hex)"/></g><g class="amvp-wave" data-wave="top" mask="url(#amvp-mask-top)" fill="none" stroke="url(#amvp-top)"></g><g class="amvp-wave" data-wave="left" mask="url(#amvp-mask-left)" fill="none" stroke="url(#amvp-ocean)"></g><g class="amvp-wave" data-wave="right" mask="url(#amvp-mask-right)" fill="none" stroke="url(#amvp-ocean)"></g><g fill="none" stroke="#ee8838" stroke-width="1" opacity=".45"><path d="M20 65H381L422 24H510M725 307H910L927 321H1072M1184 296H1352L1393 253H1510M1590 31H1669L1690 50H1794L1823 14H1954M1766 320H1865L1879 308H1985"/><path d="M1490 56H1516L1544 29H1614M1250 309H1356L1400 268H1462M0 76H18" opacity=".6"/></g><g fill="none" stroke="#ffb36a" stroke-width="2.2" stroke-linecap="round"><path class="amvp-signal" d="M20 65H381L422 24H510"/><path class="amvp-signal s2" d="M725 307H910L927 321H1072"/><path class="amvp-signal s3" d="M1184 296H1352L1393 253H1510"/><path class="amvp-signal s4" d="M1590 31H1669L1690 50H1794L1823 14H1954"/><path class="amvp-signal s5" d="M1766 320H1865L1879 308H1985"/></g><g fill="#f39a49" opacity=".7"><circle cx="20" cy="65" r="2"/><circle cx="510" cy="24" r="2"/><circle cx="910" cy="307" r="2.5"/><circle cx="1393" cy="253" r="2"/><circle cx="1510" cy="253" r="2"/><circle cx="1669" cy="31" r="2"/><circle cx="1954" cy="14" r="2"/></g><g fill="#d77b38" opacity=".65"><path d="M37 310h5v7h-5zM47 310h8v7h-8zM60 310h4v7h-4zM1998 313h7v6h-7zM2014 298h5v21h-5zM2032 289h7v30h-7zM1053 309h2v12h-2zM1063 300h2v21h-2zM1073 306h2v15h-2zM1083 294h2v27h-2z"/></g></svg></div><div class="amvp-header"><img src="../assets/vct-americas.png" alt="VCT Americas"><span>MATCH MVP</span></div><div class="amvp-body"><div class="amvp-winner"><div class="amvp-logo"><svg class="amvp-radar" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="102" fill="#201008" fill-opacity=".45" stroke="#9d4b19" stroke-width=".9"/><circle cx="110" cy="110" r="94" stroke="#d17629" stroke-width="1" fill="none" stroke-dasharray="2 4"/><circle cx="110" cy="110" r="86" stroke="#7e3611" stroke-width="1" fill="none"/><circle cx="110" cy="110" r="66" stroke="#9e592e" stroke-dasharray="2 5" fill="none" opacity=".7"/><path d="M110 12V28M110 192V208M12 110H28M192 110H208" stroke="#ffbd76" stroke-width="1.2"/><path d="M10 37V25H22M198 25H210V37M210 183V195H198M22 195H10V183" stroke="#ff9b41" fill="none" stroke-width="2"/><g class="amvp-radar-spin"><path d="M110 110L110 19A91 91 0 0 1 186 60Z" fill="#ff8a25" opacity=".12"/><path d="M110 110V19" stroke="#ffb36a" stroke-width="1" opacity=".6"/><circle cx="110" cy="110" r="100" stroke="#ffaf58" fill="none" stroke-width="2" stroke-dasharray="46 120 15 447"/><circle cx="110" cy="110" r="92" fill="none" stroke="#ffad61" stroke-width="2.6" stroke-dasharray="60 518"/></g><circle class="amvp-radar-pulse" cx="110" cy="110" r="55" fill="none" stroke="#ffb36a" stroke-width="1.3"/></svg><img data-field="logo" alt="" hidden><span data-field="logoFallback"></span></div><div class="amvp-ident"><div class="amvp-name" data-field="name"></div><div class="amvp-team" data-field="team"></div></div></div><div class="amvp-average amvp-div"><span class="amvp-label">AVG ACS <i>///</i></span><strong data-field="avg"></strong><span class="amvp-sub" data-field="maps"></span></div><div class="amvp-agent amvp-div"><div class="amvp-portrait"><img data-field="portrait" alt="" hidden><span data-field="portraitFallback">–</span></div><div class="amvp-agent-info"><span class="amvp-label">BEST AGENT <i>///</i></span><strong data-field="agent"></strong><span class="amvp-map" data-field="bestMap"></span></div></div><div class="amvp-kda amvp-div"><span class="amvp-label">K / D / A</span><strong data-field="kda"></strong></div><div class="amvp-peak amvp-div"><span class="amvp-label">PEAK ACS <i>///</i></span><strong data-field="peak"></strong></div></div>';

  /* ── 3. calculateMatchMVP ────────────────────────────────── */
  function calculateMatchMVP(data) {
    if (!data || !Array.isArray(data.maps) || !Array.isArray(data.players) || !Number.isInteger(data.bestOf)) return null;
    var wins = new Map();
    for (var _m of data.maps) { if (!_m.winner) return null; wins.set(_m.winner, (wins.get(_m.winner) || 0) + 1); }
    var teams = [...wins].sort(function(a, b) { return b[1] - a[1]; });
    if (!teams.length || teams[0][1] < Math.floor(data.bestOf / 2) + 1 || teams[0][1] === (teams[1] ? teams[1][1] : -1)) return null;
    var winner = teams[0][0], groups = new Map(), validMaps = new Set(data.maps.map(function(m) { return m.name; }));
    for (var _p of data.players) {
      if (_p.team !== winner || !validMaps.has(_p.map)) continue;
      if (!Number.isFinite(_p.acs) || !_p.agent || ![_p.k, _p.d, _p.a].every(Number.isFinite)) return null;
      var key = _p.id != null ? _p.id : _p.name;
      if (!groups.has(key)) groups.set(key, []);
      var list = groups.get(key);
      if (list.some(function(r) { return r.map === _p.map; })) return null;
      list.push(_p);
    }
    for (var mapN of validMaps) {
      if ([...groups.values()].flat().filter(function(p) { return p.map === mapN; }).length !== 5) return null;
    }
    var ranking = [...groups.values()].map(function(records) {
      var best = [...records].sort(function(a, b) { return b.acs - a.acs; })[0];
      return { name: records[0].name, team: winner, records: records, avg: records.reduce(function(s, p) { return s + p.acs; }, 0) / records.length, best: best };
    }).sort(function(a, b) {
      if (b.avg !== a.avg) return b.avg - a.avg;
      if (b.best.acs !== a.best.acs) return b.best.acs - a.best.acs;
      var totalKillA = a.records.reduce(function(s, p) { return s + p.k; }, 0);
      var totalKillB = b.records.reduce(function(s, p) { return s + p.k; }, 0);
      if (totalKillB !== totalKillA) return totalKillB - totalKillA;
      var totalDeathA = a.records.reduce(function(s, p) { return s + p.d; }, 0);
      var totalDeathB = b.records.reduce(function(s, p) { return s + p.d; }, 0);
      return totalDeathA - totalDeathB;
    });
    return ranking[0] || null;
  }

  /* ── 4. startAmericasWaves ───────────────────────────────── */
  function startAmericasWaves(root, motion) {
    if (root._waveCleanup) root._waveCleanup();
    var ns = 'http://www.w3.org/2000/svg';
    var groups = [...root.querySelectorAll('[data-wave]')];
    var sets = groups.map(function(g) {
      g.replaceChildren();
      var kind = g.dataset.wave;
      var count = kind === 'top' ? 34 : 32;
      return { kind: kind, paths: Array.from({ length: count }, function(_, i) {
        var path = document.createElementNS(ns, 'path');
        path.setAttribute('stroke-width', i % 7 === 0 ? '1.5' : '.84');
        path.setAttribute('opacity', (0.36 + 0.54 * Math.sin(Math.PI * (i + 1) / (count + 1))).toFixed(2));
        g.append(path);
        return path;
      })};
    });
    var gauss = function(x, c, w) { return Math.exp(-(((x - c) / w) ** 2)); };
    function draw(t) {
      for (var _s of sets) {
        var kind = _s.kind, paths = _s.paths;
        var phase = t * 0.65;
        for (var i = 0; i < paths.length; i++) {
          var q = (i / (paths.length - 1) - 0.5), d = '';
          var from = kind === 'right' ? 1180 : -80, to = kind === 'top' ? 1500 : kind === 'left' ? 1170 : 2150;
          for (var x = from; x <= to; x += 20) {
            var y;
            if (kind === 'top') { y = 108 - 99 * gauss(x, 740, 340) + 46 * gauss(x, 70, 275) - 65 * gauss(x, 1110, 490) + 11 * Math.sin(x / 142 - phase) * gauss(x, 680, 480) + q * (12 + 61 * gauss(x, 510, 270) + 43 * gauss(x, 1050, 390)); }
            else if (kind === 'left') { y = 324 - 47 * gauss(x, 610, 215) + 46 * gauss(x, 260, 185) + 11 * Math.sin(x / 105 - phase) * gauss(x, 550, 540) + q * (13 + 92 * gauss(x, 45, 260) + 52 * gauss(x, 625, 235)); }
            else { y = 354 - 79 * gauss(x, 1640, 215) - 104 * gauss(x, 2140, 245) + 10 * Math.sin(x / 105 + phase) * gauss(x, 1850, 490) + q * (12 + 87 * gauss(x, 1745, 340) + 64 * gauss(x, 2110, 190)); }
            d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(1);
          }
          paths[i].setAttribute('d', d);
        }
      }
    }
    draw(0);
    if (!motion) return;
    var raf = 0, last = 0, active = true, start = performance.now();
    var tick = function(now) {
      if (!root.isConnected) { cleanup(); return; }
      if (now - last >= 33) { draw((now - start) / 1000); last = now; }
      raf = requestAnimationFrame(tick);
    };
    function sync() {
      var run = active && !document.hidden;
      if (run && !raf) raf = requestAnimationFrame(tick);
      else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    var observer = new IntersectionObserver(function(entries) { active = entries[0].isIntersecting; sync(); });
    observer.observe(root);
    document.addEventListener('visibilitychange', sync);
    function cleanup() { cancelAnimationFrame(raf); raf = 0; observer.disconnect(); document.removeEventListener('visibilitychange', sync); }
    root._waveCleanup = cleanup;
    sync();
  }

  /* ── 5. 이름 피팅 유틸리티 ─────────────────────────────────── */
  var _nameCtx = { el: null, name: '' };
  var _nameRO = null;
  var _nameRaf = 0;

  function _getProbe() {
    if (!_getProbe._p) {
      var p = document.createElement('span');
      p.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden;white-space:nowrap;padding:0;border:0;margin:0;line-height:1';
      document.body.appendChild(p);
      _getProbe._p = p;
    }
    return _getProbe._p;
  }
  _getProbe._p = null;

  function _measureW(text, refEl) {
    var cs = getComputedStyle(refEl);
    var p = _getProbe();
    p.style.fontSize      = cs.fontSize;
    p.style.fontFamily    = cs.fontFamily;
    p.style.fontWeight    = cs.fontWeight;
    p.style.fontStyle     = cs.fontStyle;
    p.style.letterSpacing = cs.letterSpacing;
    p.textContent = text;
    return p.getBoundingClientRect().width;
  }

  function _esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function _doNameFit(el, name) {
    if (!el || !el.isConnected || !name) return;

    el.style.fontSize    = '';
    el.style.whiteSpace  = 'nowrap';
    el.style.overflowWrap = 'normal';
    el.style.wordBreak   = 'normal';
    el.textContent = name;

    var ident    = el.parentElement;
    var winnerEl = ident && ident.parentElement;
    var logoEl   = winnerEl && winnerEl.querySelector('.amvp-logo');
    if (!winnerEl || !logoEl) return;
    var winnerW = winnerEl.getBoundingClientRect().width;
    var logoW   = logoEl.getBoundingClientRect().width;
    var gapVal  = parseFloat(getComputedStyle(winnerEl).gap) || parseFloat(getComputedStyle(winnerEl).columnGap) || 0;
    var availW  = Math.max(1, winnerW - logoW - (isNaN(gapVal) ? 0 : gapVal));
    var safeW   = availW * 0.95;

    var bodyEl  = ident.closest('.amvp-body');
    var bodyH   = bodyEl ? bodyEl.getBoundingClientRect().height : 0;
    var bodyCS  = bodyEl ? getComputedStyle(bodyEl) : null;
    var teamEl  = el.nextElementSibling;
    var teamH   = teamEl ? teamEl.getBoundingClientRect().height : 0;
    var nameAreaH = Math.max(40,
      bodyH
      - (bodyCS ? parseFloat(bodyCS.paddingTop)    : 0)
      - (bodyCS ? parseFloat(bodyCS.paddingBottom) : 0)
      - teamH - 6
    );

    var fullW = _measureW(name, el);
    var basePx = parseFloat(getComputedStyle(el).fontSize);
    var R = fullW / safeW;

    if (R <= 1.0) return;

    if (R <= 1.4) {
      el.style.fontSize = (basePx / R).toFixed(2) + 'px';
      var actualW1 = el.getBoundingClientRect().width;
      if (actualW1 > safeW) {
        el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualW1).toFixed(2) + 'px';
      }
      return;
    }

    function meas(t) { return _measureW(t, el); }

    var line1, line2;
    var spacesRe = /\s+/g, sm, bestIdx = -1, bestDiff = Infinity;
    while ((sm = spacesRe.exec(name)) !== null) {
      var l1s = name.substring(0, sm.index).trim();
      var l2s = name.substring(sm.index + sm[0].length).trim();
      if (!l1s || !l2s) continue;
      var ds = Math.abs(meas(l1s) - meas(l2s));
      if (ds < bestDiff) { bestDiff = ds; bestIdx = sm.index; }
    }

    if (bestIdx >= 0) {
      line1 = name.substring(0, bestIdx).trim();
      line2 = name.substring(bestIdx).replace(/^\s+/, '');
    } else {
      var ci = 1, cd = Infinity;
      for (var j = 1; j < name.length; j++) {
        var dj = Math.abs(meas(name.substring(0, j)) - meas(name.substring(j)));
        if (dj < cd) { cd = dj; ci = j; }
      }
      line1 = name.substring(0, ci);
      line2 = name.substring(ci);
    }

    var maxLineW = Math.max(meas(line1), meas(line2));
    var scaleW   = Math.min(1, safeW / maxLineW);
    var newPx    = basePx * scaleW;

    var twoLineH = newPx * 1.05 * 2;
    if (twoLineH > nameAreaH) {
      newPx = newPx * (nameAreaH / twoLineH);
    }

    var spanSt = 'display:block;white-space:nowrap;word-break:normal;overflow-wrap:normal';
    el.style.fontSize    = newPx.toFixed(2) + 'px';
    el.style.whiteSpace  = 'normal';
    el.style.overflowWrap = 'normal';
    el.style.wordBreak   = 'normal';
    el.innerHTML = '<span style="' + spanSt + '">' + _esc(line1) + '</span>' +
                   '<span style="' + spanSt + '">' + _esc(line2) + '</span>';

    el.getBoundingClientRect();
    var spans = el.querySelectorAll('span');
    var actualMaxW = 0;
    spans.forEach(function(s) { actualMaxW = Math.max(actualMaxW, s.getBoundingClientRect().width); });
    if (actualMaxW > safeW) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualMaxW).toFixed(2) + 'px';
    }
    var actualH = el.getBoundingClientRect().height;
    if (actualH > nameAreaH) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * nameAreaH / actualH).toFixed(2) + 'px';
    }
  }

  function _scheduleNameFit(root, name) {
    var el = root.querySelector('[data-field="name"]');
    _nameCtx.el = el;
    _nameCtx.name = name;

    if (_nameRO) _nameRO.disconnect();
    if (!_nameRO) {
      _nameRO = new ResizeObserver(function() {
        if (!_nameCtx.el || !_nameCtx.el.isConnected) return;
        if (_nameRaf) cancelAnimationFrame(_nameRaf);
        _nameRaf = requestAnimationFrame(function() {
          _nameRaf = 0;
          _doNameFit(_nameCtx.el, _nameCtx.name);
        });
      });
    }
    var ident = el && el.parentElement;
    if (ident) _nameRO.observe(ident);

    document.fonts.ready.then(function() {
      if (_nameRaf) cancelAnimationFrame(_nameRaf);
      _nameRaf = requestAnimationFrame(function() {
        _nameRaf = 0;
        _doNameFit(_nameCtx.el, _nameCtx.name);
      });
    });
  }

  /* ── 6. mountMatchMVP ─────────────────────────────────────── */
  function mountMatchMVP(root, data, options) {
    options = options || {};
    if (root._amvpFrame) cancelAnimationFrame(root._amvpFrame);
    root._amvpFrame = 0;
    var m = calculateMatchMVP(data);
    root.hidden = !m;
    if (!m) { if (root._waveCleanup) root._waveCleanup(); return null; }
    var field = function(n) { return root.querySelector('[data-field="' + n + '"]'); };
    var text = function(n, v) { field(n).textContent = v; };
    text('team', m.team.toUpperCase());
    field('name').textContent = m.name;
    _scheduleNameFit(root, m.name);
    text('avg', m.avg.toFixed(1));
    text('maps', m.records.length + ' MAPS PLAYED');
    text('bestMap', m.best.map.toUpperCase());
    text('agent', m.best.agent.toUpperCase());
    text('kda', m.best.k + ' / ' + m.best.d + ' / ' + m.best.a);
    text('peak', m.best.acs);
    if (options.teamColor) root.style.setProperty('--team', options.teamColor);
    else root.style.removeProperty('--team');
    var image = function(key, fallback, url, alt) {
      var el = field(key), fb = field(fallback);
      el.onerror = function() { el.hidden = true; fb.hidden = false; };
      el.hidden = !url; fb.hidden = !!url;
      if (url) { el.src = url; el.alt = alt; } else el.removeAttribute('src');
    };
    text('logoFallback', m.team.slice(0, 3).toUpperCase());
    image('logo', 'logoFallback', options.teamLogo, m.team);
    image('portrait', 'portraitFallback', options.agentImage ? options.agentImage(m.best.agent) : null, m.best.agent);
    var animate = options.motion !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.classList.toggle('fx-off', !animate);
    startAmericasWaves(root, animate);
    root.classList.remove('enter');
    void root.offsetWidth;
    root.classList.add('enter');
    if (root._amvpFrame) cancelAnimationFrame(root._amvpFrame);
    if (animate) {
      var avg = field('avg'), peak = field('peak'), start = performance.now();
      avg.textContent = '0.0'; peak.textContent = '0';
      var ease = function(t) { return 1 - Math.pow(1 - t, 3); };
      var tick = function(now) {
        var progress = function(delay, duration) { return ease(Math.max(0, Math.min(1, (now - start - delay) / duration))); };
        avg.textContent = (m.avg * progress(720, 850)).toFixed(1);
        peak.textContent = Math.round(m.best.acs * progress(940, 750));
        if (now - start < 1690) root._amvpFrame = requestAnimationFrame(tick);
        else root._amvpFrame = 0;
      };
      root._amvpFrame = requestAnimationFrame(tick);
    }
    return m;
  }

  /* ── 7. 데이터 어댑터 ────────────────────────────────────── */
  function buildMVPInput() {
    var _maps = window.maps;
    var _scoreState = window.scoreState;
    if (!_maps || !_scoreState || !window.MATCH_TEAM_A || !window.MATCH_TEAM_B) return null;

    var bo = window.currentBo || 3;

    var scoreAEl = document.getElementById('score-a');
    var scoreBEl = document.getElementById('score-b');
    var scoreA = parseInt(scoreAEl ? scoreAEl.value : '') || 0;
    var scoreB = parseInt(scoreBEl ? scoreBEl.value : '') || 0;

    if (bo === 1 && scoreA + scoreB === 0) {
      var ss1 = _scoreState.m1;
      var rA = ss1 ? (parseInt(ss1.l) || 0) : 0;
      var rB = ss1 ? (parseInt(ss1.r) || 0) : 0;
      if (rA + rB > 0) { scoreA = rA > rB ? 1 : 0; scoreB = rB > rA ? 1 : 0; }
    }

    var needed = Math.floor(bo / 2) + 1;
    if (scoreA < needed && scoreB < needed) return null;
    if (scoreA === scoreB) return null;

    var mvpMaps = [];
    var mvpPlayers = [];

    for (var i = 0; i < _maps.length; i++) {
      var m = _maps[i];
      var sid = 'm' + (i + 1);
      var ss = _scoreState[sid];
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
      var mapName = nameEl && nameEl.textContent && nameEl.textContent.trim() !== '-' && nameEl.textContent.trim() !== ''
        ? nameEl.textContent.trim() : ('Map ' + (i + 1));

      mvpMaps.push({ name: mapName, winner: mapWinner });

      m.players.forEach(function(p) {
        var teamName = p.side === 'a' ? window.MATCH_TEAM_A : window.MATCH_TEAM_B;
        mvpPlayers.push({
          id: teamName + '\x00' + (p.name || ''),
          name: p.name || '',
          team: teamName,
          map: mapName,
          agent: p.agent || '',
          k: parseFloat(p.k),
          d: parseFloat(p.d),
          a: parseFloat(p.a),
          acs: parseFloat(p.acs),
        });
      });
    }

    if (!mvpMaps.length) return null;
    return { bestOf: bo, maps: mvpMaps, players: mvpPlayers };
  }

  /* ── 8. 갱신 로직 ────────────────────────────────────────── */
  var _root = null;
  var _lastMvpKey = '';
  var _timerId = 0;

  function _doRefresh() {
    _timerId = 0;
    if (!_root) return;

    var data = buildMVPInput();

    var winnerName = '';
    var winnerLogo = '';
    var winnerColor = '';
    if (data) {
      var wc = {};
      data.maps.forEach(function(m) { wc[m.winner] = (wc[m.winner] || 0) + 1; });
      var sorted = Object.keys(wc).sort(function(a, b) { return wc[b] - wc[a]; });
      winnerName = sorted[0] || '';
      if (winnerName === window.MATCH_TEAM_A) {
        winnerLogo = window.TEAM_A_LOGO || '';
        winnerColor = window.TEAM_A_COLOR || '';
      } else if (winnerName === window.MATCH_TEAM_B) {
        winnerLogo = window.TEAM_B_LOGO || '';
        winnerColor = window.TEAM_B_COLOR || '';
      }
    }

    var mvpKey = data ? JSON.stringify({ maps: data.maps, players: data.players.filter(function(p) { return p.team === winnerName; }) }) : '';
    var changed = mvpKey !== _lastMvpKey;
    _lastMvpKey = mvpKey;

    if (!changed && !_root.hidden) return;

    mountMatchMVP(_root, data, {
      teamLogo: winnerLogo,
      teamColor: winnerColor,
      agentImage: function(agentName) {
        try {
          // eslint-disable-next-line no-undef
          var _map = (typeof agentImages !== 'undefined') ? agentImages : null;
          return _map && _map[agentName];
        } catch (e) { return null; }
      },
      motion: changed,
    });
  }

  function _schedule() {
    if (_timerId) clearTimeout(_timerId);
    _timerId = setTimeout(_doRefresh, 80);
  }

  /* ── 9. 공개 API ─────────────────────────────────────────── */
  window.initAmericasMVP = function(rootEl) {
    if (!rootEl) return;
    _root = rootEl;

    if (!rootEl.querySelector('[data-field="name"]')) {
      rootEl.innerHTML = COMPONENT_HTML;
    }

    if (typeof window.renderMap === 'function' && !window.renderMap._amvpPatched) {
      var orig = window.renderMap;
      window.renderMap = function() {
        orig.apply(this, arguments);
        _schedule();
      };
      window.renderMap._amvpPatched = true;
    }

    ['score-a', 'score-b'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', _schedule);
        el.addEventListener('input', _schedule);
      }
    });

    _schedule();
  };

  window.refreshAmericasMVP = _schedule;

})();
