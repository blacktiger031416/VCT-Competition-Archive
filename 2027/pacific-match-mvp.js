/**
 * pacific-match-mvp.js — Pacific Match MVP (Japan & Korea only)
 * 재사용 가능 모듈: 다른 Pacific 하위 지역으로 확장 시 initPacificMVP() 호출만 추가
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
  if (!document.getElementById('pmvp-style')) {
    var _css = document.createElement('style');
    _css.id = 'pmvp-style';
    _css.textContent = ".pmvp{--team:#d8bd7a;--accent:#44f5e9;position:relative;isolation:isolate;overflow:hidden;color:#f5f8ff;background:radial-gradient(ellipse at 18% 30%,#063047 0,transparent 45%),linear-gradient(110deg,#031622 0%,#041826 45%,#0b1c37 100%);border:1px solid #176b80;font:14px system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;container-type:inline-size;box-sizing:border-box}.pmvp *{box-sizing:border-box}.pmvp[hidden],.pmvp [hidden]{display:none!important}.pmvp-back{position:absolute;inset:0;pointer-events:none;z-index:-1}.pmvp-back svg{width:100%;height:100%;display:block}.pmvp-header{position:absolute;top:3.1%;left:2%;display:flex;align-items:center;gap:1.15cqw;z-index:1}.pmvp-header svg,.pmvp-header img{width:2.7cqw;height:2.7cqw;min-width:23px;min-height:23px;object-fit:contain}.pmvp-header span{font-size:clamp(11px,1.34cqw,29px);font-weight:850;letter-spacing:.23em;white-space:nowrap}.pmvp-body{min-height:clamp(174px,16.28cqw,360px);display:grid;grid-template-columns:33% 18% 22% 15% 12%;align-items:center;padding:4.15cqw 2.1cqw 1.65cqw .95cqw}.pmvp-winner{display:flex;align-items:center;gap:.65cqw;min-width:0}.pmvp-logo{position:relative;flex:0 0 12.2cqw;aspect-ratio:1;display:grid;place-items:center;font-size:2.5cqw;color:var(--team);font-weight:900}.pmvp-radar{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.pmvp-logo img{width:57%;height:57%;object-fit:contain;position:relative;z-index:1}.pmvp-ident{min-width:0;display:flex;flex-direction:column;align-items:flex-start}.pmvp-name{font-size:clamp(34px,5.1cqw,108px);line-height:1.05;letter-spacing:-.035em;font-weight:950;font-style:italic;text-transform:uppercase;overflow-wrap:normal;word-break:normal;white-space:nowrap;min-width:0;max-width:100%;text-shadow:0 2px 6px #02111e}.pmvp-team{margin-top:.65cqw;background:var(--team);color:#0a1825;clip-path:polygon(9% 0,100% 0,91% 100%,0 100%);padding:.12em 1.65em .14em;font-weight:900;letter-spacing:.2em;font-size:clamp(10px,1.03cqw,22px);max-width:100%;white-space:nowrap;overflow:hidden}.pmvp-div{position:relative;min-width:0;min-height:8.7cqw;border-left:1px solid #1790a2;display:flex;flex-direction:column;justify-content:center;padding-left:2.55cqw}.pmvp-div:before{content:'';position:absolute;left:-.23cqw;top:50%;width:.55cqw;height:.55cqw;background:#2cf5ec;transform:translateY(-50%);box-shadow:0 0 6px #00e0ff66}.pmvp-label{color:#d7e3f2;font-size:clamp(10px,1.12cqw,25px);font-weight:800;letter-spacing:.025em;white-space:nowrap}.pmvp-label i{color:#1ee8ed;font-style:italic;font-weight:950;letter-spacing:-.06em;margin-left:.5cqw}.pmvp-average strong{font-size:clamp(29px,4.9cqw,105px);letter-spacing:-.035em;line-height:1.12;font-weight:900;color:var(--accent);font-variant-numeric:tabular-nums}.pmvp-sub{font-size:clamp(9px,.94cqw,21px);font-weight:700;letter-spacing:.11em;color:#d2e3f1;white-space:nowrap}.pmvp-sub:before{content:'|||';color:#25f1ef;margin-right:.85cqw;letter-spacing:.04em}.pmvp-agent{display:flex;flex-direction:row;justify-content:flex-start;align-items:center;gap:1.35cqw;padding-left:2cqw}.pmvp-portrait{width:7.1cqw;height:7.8cqw;flex:none;display:grid;place-items:center;position:relative;background:#0b2e43;border:1px solid #2cb6dc;clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}.pmvp-portrait img{width:100%;height:100%;object-fit:cover;object-position:center}.pmvp-portrait:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(135deg,#32f2ee 0 7%,transparent 7% 93%,#32f2ee 93%)}.pmvp-portrait span{font-size:2.8cqw}.pmvp-agent-info{min-width:0}.pmvp-agent strong,.pmvp-kda strong,.pmvp-peak strong{display:block;font-size:clamp(19px,2.65cqw,56px);font-weight:900;line-height:1.2;white-space:nowrap;margin-top:.55cqw;letter-spacing:-.035em;font-variant-numeric:tabular-nums}.pmvp-agent strong{white-space:normal;overflow-wrap:anywhere}.pmvp-map{font-weight:650;color:#86adca;font-size:clamp(9px,.82cqw,18px);letter-spacing:.1em;display:block;margin-top:.25cqw}.pmvp-kda{padding-left:1.7cqw}.pmvp-kda strong{font-size:clamp(17px,2.5cqw,53px)}.pmvp-peak{padding-left:1.7cqw}.pmvp-peak strong{color:#b8b4ff;font-size:clamp(24px,3.3cqw,70px)}.pmvp-radar-spin{transform-origin:110px 110px;animation:pmvp-spin 7s linear infinite}.pmvp-radar-pulse{transform-origin:110px 110px;animation:pmvp-pulse 4s ease-out infinite}.pmvp-signal{stroke-dasharray:12 480;animation:pmvp-flow 4.8s linear infinite}.pmvp-signal.s2{animation-delay:-1.5s}.pmvp-signal.s3{animation-delay:-3.1s}.pmvp-signal.s4{animation-delay:-2.1s}.pmvp-signal.s5{animation-delay:-.8s}.pmvp.enter .pmvp-ident,.pmvp.enter .pmvp-average,.pmvp.enter .pmvp-agent-info,.pmvp.enter .pmvp-kda,.pmvp.enter .pmvp-peak{animation:pmvp-in .65s cubic-bezier(.2,.7,.2,1) both}.pmvp.enter .pmvp-average{animation-delay:.12s}.pmvp.enter .pmvp-agent-info{animation-delay:.2s}.pmvp.enter .pmvp-kda{animation-delay:.27s}.pmvp.enter .pmvp-peak{animation-delay:.34s}.pmvp.fx-off *{animation:none!important}@keyframes pmvp-spin{to{transform:rotate(360deg)}}@keyframes pmvp-pulse{0%{transform:scale(1);opacity:.52}85%,100%{transform:scale(1.8);opacity:0}}@keyframes pmvp-flow{from{stroke-dashoffset:492}to{stroke-dashoffset:0}}@keyframes pmvp-in{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}@container(max-width:850px){.pmvp-body{min-height:155px;padding-top:38px;padding-bottom:14px}.pmvp-name{font-size:clamp(26px,5.5cqw,48px)}.pmvp-div{padding-left:1.5cqw}.pmvp-label i{display:none}.pmvp-agent{gap:1cqw}.pmvp-header{top:9px}.pmvp-kda strong{font-size:clamp(13px,2.5cqw,24px)}.pmvp-average strong{font-size:clamp(24px,4.7cqw,44px)}.pmvp-sub{letter-spacing:0}.pmvp-sub:before{display:none}}@container(max-width:620px){.pmvp-body{grid-template-columns:minmax(0,1fr) minmax(0,.64fr);gap:14px 8px;padding:42px 13px 15px}.pmvp-winner{gap:7px}.pmvp-logo{flex-basis:72px}.pmvp-name{font-size:34px}.pmvp-team{margin-top:5px}.pmvp-average{padding-left:15px}.pmvp-agent{grid-column:1/-1;border-top:1px solid #176174;border-left:0;padding:12px 0 0;min-height:0}.pmvp-agent:before{display:none}.pmvp-portrait{width:52px;height:55px}.pmvp-agent-info strong{font-size:23px}.pmvp-kda,.pmvp-peak{padding:0 0 0 12px;min-height:46px}.pmvp-kda strong{font-size:23px}.pmvp-average strong{font-size:35px}.pmvp-peak strong{font-size:28px}.pmvp-back svg{opacity:.7}.pmvp-header{left:14px}.pmvp-label{font-size:10px}}@media(prefers-reduced-motion:reduce){.pmvp *{animation:none!important}}";
    document.head.appendChild(_css);
  }

  /* ── 2. 컴포넌트 HTML 템플릿 ──────────────────────────────── */
  var COMPONENT_HTML = '<div class="pmvp-back" aria-hidden="true"><svg viewBox="0 0 2074 338" preserveAspectRatio="none"><defs><linearGradient id="pmvp-ocean" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#006879" stop-opacity=".22"/><stop offset=".28" stop-color="#00e7e4"/><stop offset=".62" stop-color="#038fbd" stop-opacity=".65"/><stop offset="1" stop-color="#7661ff" stop-opacity=".85"/></linearGradient><linearGradient id="pmvp-top" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#007caa" stop-opacity="0"/><stop offset=".31" stop-color="#04d6e3" stop-opacity=".7"/><stop offset=".53" stop-color="#39fff0"/><stop offset="1" stop-color="#0c91cb" stop-opacity="0"/></linearGradient><linearGradient id="pmvp-fade-top" gradientUnits="userSpaceOnUse" x1="0" x2="1500" y1="0" y2="0"><stop stop-color="white" stop-opacity=".08"/><stop offset=".22" stop-color="white"/><stop offset=".75" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><linearGradient id="pmvp-fade-left" gradientUnits="userSpaceOnUse" x1="0" x2="1170" y1="0" y2="0"><stop stop-color="white"/><stop offset=".69" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><linearGradient id="pmvp-fade-right" gradientUnits="userSpaceOnUse" x1="1180" x2="2074" y1="0" y2="0"><stop stop-color="black"/><stop offset=".35" stop-color="white"/><stop offset="1" stop-color="white"/></linearGradient><mask id="pmvp-mask-top" maskUnits="userSpaceOnUse" x="0" y="0" width="2074" height="338"><rect width="2074" height="338" fill="url(#pmvp-fade-top)"/></mask><mask id="pmvp-mask-left" maskUnits="userSpaceOnUse" x="0" y="0" width="2074" height="338"><rect width="2074" height="338" fill="url(#pmvp-fade-left)"/></mask><mask id="pmvp-mask-right" maskUnits="userSpaceOnUse" x="0" y="0" width="2074" height="338"><rect width="2074" height="338" fill="url(#pmvp-fade-right)"/></mask><pattern id="pmvp-dots" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="#2bcedf" opacity=".33"/></pattern><pattern id="pmvp-hex" width="48" height="42" patternUnits="userSpaceOnUse"><path d="M0 21L12 0H36L48 21 36 42H12Z" stroke="#138baa" fill="none" stroke-width=".8" opacity=".28"/></pattern></defs><g opacity=".6"><path d="M35 102H234V206H35ZM360 48H506V127H360ZM1370 275H1547V327H1370Z" fill="url(#pmvp-dots)"/><path d="M1910 15H2074V137H1910Z" fill="url(#pmvp-hex)"/></g><g class="pmvp-wave" data-wave="top" mask="url(#pmvp-mask-top)" fill="none" stroke="url(#pmvp-top)"></g><g class="pmvp-wave" data-wave="left" mask="url(#pmvp-mask-left)" fill="none" stroke="url(#pmvp-ocean)"></g><g class="pmvp-wave" data-wave="right" mask="url(#pmvp-mask-right)" fill="none" stroke="url(#pmvp-ocean)"></g><g fill="none" stroke="#16c2db" stroke-width="1" opacity=".45"><path d="M20 65H381L422 24H510M725 307H910L927 321H1072M1184 296H1352L1393 253H1510M1590 31H1669L1690 50H1794L1823 14H1954M1766 320H1865L1879 308H1985"/><path d="M1490 56H1516L1544 29H1614M1250 309H1356L1400 268H1462M0 76H18" opacity=".6"/></g><g fill="none" stroke="#45e4fa" stroke-width="2.2" stroke-linecap="round"><path class="pmvp-signal" d="M20 65H381L422 24H510"/><path class="pmvp-signal s2" d="M725 307H910L927 321H1072"/><path class="pmvp-signal s3" d="M1184 296H1352L1393 253H1510"/><path class="pmvp-signal s4" d="M1590 31H1669L1690 50H1794L1823 14H1954"/><path class="pmvp-signal s5" d="M1766 320H1865L1879 308H1985"/></g><g fill="#37d6eb" opacity=".7"><circle cx="20" cy="65" r="2"/><circle cx="510" cy="24" r="2"/><circle cx="910" cy="307" r="2.5"/><circle cx="1393" cy="253" r="2"/><circle cx="1510" cy="253" r="2"/><circle cx="1669" cy="31" r="2"/><circle cx="1954" cy="14" r="2"/></g><g fill="#29b4d4" opacity=".65"><path d="M37 310h5v7h-5zM47 310h8v7h-8zM60 310h4v7h-4zM1998 313h7v6h-7zM2014 298h5v21h-5zM2032 289h7v30h-7zM1053 309h2v12h-2zM1063 300h2v21h-2zM1073 306h2v15h-2zM1083 294h2v27h-2z"/></g></svg></div><div class="pmvp-header"><img src="../assets/vct-pacific.webp" alt="VCT Pacific"><span>MATCH MVP</span></div><div class="pmvp-body"><div class="pmvp-winner"><div class="pmvp-logo"><svg class="pmvp-radar" viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="102" fill="#031a2b" fill-opacity=".45" stroke="#0b83ad" stroke-width=".9"/><circle cx="110" cy="110" r="94" stroke="#15a8d1" stroke-width="1" fill="none" stroke-dasharray="2 4"/><circle cx="110" cy="110" r="86" stroke="#0c647b" stroke-width="1" fill="none"/><circle cx="110" cy="110" r="66" stroke="#17637b" stroke-dasharray="2 5" fill="none" opacity=".7"/><path d="M110 12V28M110 192V208M12 110H28M192 110H208" stroke="#3ee6f6" stroke-width="1.2"/><path d="M10 37V25H22M198 25H210V37M210 183V195H198M22 195H10V183" stroke="#17e3ef" fill="none" stroke-width="2"/><g class="pmvp-radar-spin"><path d="M110 110L110 19A91 91 0 0 1 186 60Z" fill="#09bafa" opacity=".12"/><path d="M110 110V19" stroke="#39d6ff" stroke-width="1" opacity=".6"/><circle cx="110" cy="110" r="100" stroke="#1ed5ff" fill="none" stroke-width="2" stroke-dasharray="46 120 15 447"/><circle cx="110" cy="110" r="92" fill="none" stroke="#31c7ff" stroke-width="2.6" stroke-dasharray="60 518"/></g><circle class="pmvp-radar-pulse" cx="110" cy="110" r="55" fill="none" stroke="#36c5fc" stroke-width="1.3"/></svg><img data-field="logo" alt="" hidden><span data-field="logoFallback"></span></div><div class="pmvp-ident"><div class="pmvp-name" data-field="name"></div><div class="pmvp-team" data-field="team"></div></div></div><div class="pmvp-average pmvp-div"><span class="pmvp-label">AVG ACS <i>///</i></span><strong data-field="avg"></strong><span class="pmvp-sub" data-field="maps"></span></div><div class="pmvp-agent pmvp-div"><div class="pmvp-portrait"><img data-field="portrait" alt="" hidden><span data-field="portraitFallback">–</span></div><div class="pmvp-agent-info"><span class="pmvp-label">BEST AGENT <i>///</i></span><strong data-field="agent"></strong><span class="pmvp-map" data-field="bestMap"></span></div></div><div class="pmvp-kda pmvp-div"><span class="pmvp-label">K / D / A</span><strong data-field="kda"></strong></div><div class="pmvp-peak pmvp-div"><span class="pmvp-label">PEAK ACS <i>///</i></span><strong data-field="peak"></strong></div></div>';

  /* ── 3. calculateMatchMVP (레퍼런스 그대로) ──────────────── */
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

  /* ── 4. startPacificWaves (레퍼런스 그대로) ─────────────── */
  function startPacificWaves(root, motion) {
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
    p.style.fontSize     = cs.fontSize;
    p.style.fontFamily   = cs.fontFamily;
    p.style.fontWeight   = cs.fontWeight;
    p.style.fontStyle    = cs.fontStyle;
    p.style.letterSpacing = cs.letterSpacing;
    p.textContent = text;
    return p.getBoundingClientRect().width;
  }

  function _esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function _doNameFit(el, name) {
    if (!el || !el.isConnected || !name) return;

    /* ── 초기화: 인라인 스타일 제거 → CSS 기본값 복원 ── */
    el.style.fontSize    = '';
    el.style.whiteSpace  = 'nowrap';
    el.style.overflowWrap = 'normal';
    el.style.wordBreak   = 'normal';
    el.textContent = name;

    /* ── 사용 가능한 가로 너비: 그리드 셀에서 로고+갭을 뺀 실제 ident 공간 ── */
    var ident    = el.parentElement;
    var winnerEl = ident && ident.parentElement;
    var logoEl   = winnerEl && winnerEl.querySelector('.pmvp-logo');
    if (!winnerEl || !logoEl) return;
    var winnerW = winnerEl.getBoundingClientRect().width;
    var logoW   = logoEl.getBoundingClientRect().width;
    var gapVal  = parseFloat(getComputedStyle(winnerEl).gap) || parseFloat(getComputedStyle(winnerEl).columnGap) || 0;
    var availW  = Math.max(1, winnerW - logoW - (isNaN(gapVal) ? 0 : gapVal));
    var safeW   = availW * 0.95; /* 5% 여유: 이탤릭 돌출·측정 오차 보정 */

    /* ── 사용 가능한 세로 높이: body에서 패딩과 팀 배너를 뺀 공간 ── */
    var bodyEl  = ident.closest('.pmvp-body');
    var bodyH   = bodyEl ? bodyEl.getBoundingClientRect().height : 0;
    var bodyCS  = bodyEl ? getComputedStyle(bodyEl) : null;
    var teamEl  = el.nextElementSibling; /* .pmvp-team */
    var teamH   = teamEl ? teamEl.getBoundingClientRect().height : 0;
    var nameAreaH = Math.max(40,
      bodyH
      - (bodyCS ? parseFloat(bodyCS.paddingTop)    : 0)
      - (bodyCS ? parseFloat(bodyCS.paddingBottom) : 0)
      - teamH - 6
    );

    /* ── 기본 크기로 전체 너비 측정 → R 계산 ── */
    var fullW = _measureW(name, el);
    var basePx = parseFloat(getComputedStyle(el).fontSize);
    var R = fullW / safeW;

    /* ── Case 1: R ≤ 1.0 — 기본 크기, 한 줄 ── */
    if (R <= 1.0) return;

    /* ── Case 2: 1.0 < R ≤ 1.4 — 폰트 축소, 한 줄 ── */
    if (R <= 1.4) {
      el.style.fontSize = (basePx / R).toFixed(2) + 'px';
      /* Post-render 오버플로우 보정 */
      var actualW1 = el.getBoundingClientRect().width;
      if (actualW1 > safeW) {
        el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualW1).toFixed(2) + 'px';
      }
      return;
    }

    /* ── Case 3: R > 1.4 — 최대 두 줄 분할 ── */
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

    /* 더 긴 줄 기준 가로 스케일 */
    var maxLineW = Math.max(meas(line1), meas(line2));
    var scaleW   = Math.min(1, safeW / maxLineW);
    var newPx    = basePx * scaleW;

    /* 세로 높이 검사: 두 줄 × line-height(1.05) ≤ nameAreaH */
    var twoLineH = newPx * 1.05 * 2;
    if (twoLineH > nameAreaH) {
      newPx = newPx * (nameAreaH / twoLineH);
    }

    /* 각 줄을 독립 block span으로 렌더링 (white-space:nowrap으로 추가 줄바꿈 차단) */
    var spanSt = 'display:block;white-space:nowrap;word-break:normal;overflow-wrap:normal';
    el.style.fontSize    = newPx.toFixed(2) + 'px';
    el.style.whiteSpace  = 'normal';
    el.style.overflowWrap = 'normal';
    el.style.wordBreak   = 'normal';
    el.innerHTML = '<span style="' + spanSt + '">' + _esc(line1) + '</span>' +
                   '<span style="' + spanSt + '">' + _esc(line2) + '</span>';

    /* Post-render 오버플로우 검사 (이탤릭 돌출 등 실제 렌더링 오차 보정) */
    el.getBoundingClientRect(); /* force layout */
    var spans = el.querySelectorAll('span');
    var actualMaxW = 0;
    spans.forEach(function(s) { actualMaxW = Math.max(actualMaxW, s.getBoundingClientRect().width); });
    if (actualMaxW > safeW) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * safeW / actualMaxW).toFixed(2) + 'px';
    }
    /* 높이 최종 검사 */
    var actualH = el.getBoundingClientRect().height;
    if (actualH > nameAreaH) {
      el.style.fontSize = (parseFloat(el.style.fontSize) * nameAreaH / actualH).toFixed(2) + 'px';
    }
  }

  function _scheduleNameFit(root, name) {
    var el = root.querySelector('[data-field="name"]');
    _nameCtx.el = el;
    _nameCtx.name = name;

    /* ResizeObserver: ident 너비 변경 시 재계산 */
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

    /* 폰트 로딩 완료 후 실제 너비로 계산 */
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
    if (root._pmvpFrame) cancelAnimationFrame(root._pmvpFrame);
    root._pmvpFrame = 0;
    var m = calculateMatchMVP(data);
    root.hidden = !m;
    if (!m) { if (root._waveCleanup) root._waveCleanup(); return null; }
    var field = function(n) { return root.querySelector('[data-field="' + n + '"]'); };
    var text = function(n, v) { field(n).textContent = v; };
    text('team', m.team.toUpperCase());
    field('name').textContent = m.name; /* 초기 텍스트 설정 — 실제 피팅은 _scheduleNameFit에서 */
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
    startPacificWaves(root, animate);
    root.classList.remove('enter');
    void root.offsetWidth;
    root.classList.add('enter');
    if (root._pmvpFrame) cancelAnimationFrame(root._pmvpFrame);
    if (animate) {
      var avg = field('avg'), peak = field('peak'), start = performance.now();
      avg.textContent = '0.0'; peak.textContent = '0';
      var ease = function(t) { return 1 - Math.pow(1 - t, 3); };
      var tick = function(now) {
        var progress = function(delay, duration) { return ease(Math.max(0, Math.min(1, (now - start - delay) / duration))); };
        avg.textContent = (m.avg * progress(720, 850)).toFixed(1);
        peak.textContent = Math.round(m.best.acs * progress(940, 750));
        if (now - start < 1690) root._pmvpFrame = requestAnimationFrame(tick);
        else root._pmvpFrame = 0;
      };
      root._pmvpFrame = requestAnimationFrame(tick);
    }
    return m;
  }

  /* ── 6. 데이터 어댑터 (기존 페이지 전역 변수 → MVP 입력) ── */
  function buildMVPInput() {
    var _maps = window.maps;
    var _scoreState = window.scoreState;
    if (!_maps || !_scoreState || !window.MATCH_TEAM_A || !window.MATCH_TEAM_B) return null;

    var bo = window.currentBo || 3;

    // 시리즈 스코어
    var scoreAEl = document.getElementById('score-a');
    var scoreBEl = document.getElementById('score-b');
    var scoreA = parseInt(scoreAEl ? scoreAEl.value : '') || 0;
    var scoreB = parseInt(scoreBEl ? scoreBEl.value : '') || 0;

    // BO1 특수 처리: 시리즈 스코어 미입력 시 맵 라운드 스코어로 보완
    if (bo === 1 && scoreA + scoreB === 0) {
      var ss1 = _scoreState.m1;
      var rA = ss1 ? (parseInt(ss1.l) || 0) : 0;
      var rB = ss1 ? (parseInt(ss1.r) || 0) : 0;
      if (rA + rB > 0) { scoreA = rA > rB ? 1 : 0; scoreB = rB > rA ? 1 : 0; }
    }

    var needed = Math.floor(bo / 2) + 1;
    if (scoreA < needed && scoreB < needed) return null; // 시리즈 미완료
    if (scoreA === scoreB) return null; // 동점 불가

    var mvpMaps = [];
    var mvpPlayers = [];

    for (var i = 0; i < _maps.length; i++) {
      var m = _maps[i];
      var sid = 'm' + (i + 1);
      var ss = _scoreState[sid];
      var aScore = ss ? parseInt(ss.l) : NaN;
      var bScore = ss ? parseInt(ss.r) : NaN;
      // rtState에서도 시도 (우선순위 낮음)
      if ((isNaN(aScore) || isNaN(bScore)) && m.rtState && m.rtState.stats) {
        aScore = parseInt(m.rtState.stats.aScore);
        bScore = parseInt(m.rtState.stats.bScore);
      }
      if (isNaN(aScore) || isNaN(bScore) || aScore + bScore === 0) continue; // 미플레이 맵

      var mapWinner = aScore > bScore ? window.MATCH_TEAM_A : (bScore > aScore ? window.MATCH_TEAM_B : null);
      if (!mapWinner) continue; // 동점 맵 제외

      // 맵 이름: DOM에서 읽기
      var nameEl = document.getElementById('m' + (i + 1) + '-sb-map-name');
      var mapName = nameEl && nameEl.textContent && nameEl.textContent.trim() !== '-' && nameEl.textContent.trim() !== ''
        ? nameEl.textContent.trim() : ('Map ' + (i + 1));

      mvpMaps.push({ name: mapName, winner: mapWinner });

      // 양 팀 선수 수집 (calculateMatchMVP 내부에서 승리팀만 필터링)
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

  /* ── 7. 갱신 로직 ────────────────────────────────────────── */
  var _root = null;
  var _lastMvpKey = '';
  var _timerId = 0;

  function _doRefresh() {
    _timerId = 0;
    if (!_root) return;

    var data = buildMVPInput();

    // 승리팀 정보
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

    // MVP가 바뀔 때만 애니메이션 재트리거 (성능 최적화)
    var mvpKey = data ? JSON.stringify({ maps: data.maps, players: data.players.filter(function(p) { return p.team === winnerName; }) }) : '';
    var changed = mvpKey !== _lastMvpKey;
    _lastMvpKey = mvpKey;

    if (!changed && !_root.hidden) return; // 데이터 동일 → 불필요한 재렌더링 스킵

    mountMatchMVP(_root, data, {
      teamLogo: winnerLogo,
      teamColor: winnerColor,
      agentImage: function(agentName) {
        /* const agentImages는 window property가 아니므로 직접 접근 */
        try {
          // eslint-disable-next-line no-undef
          var _map = (typeof agentImages !== 'undefined') ? agentImages : null;
          return _map && _map[agentName];
        } catch (e) { return null; }
      },
      motion: changed, // 데이터 변경 시에만 카운트업 애니메이션
    });
  }

  function _schedule() {
    if (_timerId) clearTimeout(_timerId);
    _timerId = setTimeout(_doRefresh, 80); // 80ms 디바운스
  }

  /* ── 8. 공개 API ─────────────────────────────────────────── */

  /**
   * initPacificMVP(rootEl)
   * - rootEl: .pmvp 섹션 엘리먼트
   * - storageReady 완료 후 호출
   */
  window.initPacificMVP = function(rootEl) {
    if (!rootEl) return;
    _root = rootEl;

    // 컴포넌트 HTML 삽입 (비어있을 때만)
    if (!rootEl.querySelector('[data-field="name"]')) {
      rootEl.innerHTML = COMPONENT_HTML;
    }

    // renderMap 패칭 → 데이터 변경 시 자동 갱신
    if (typeof window.renderMap === 'function' && !window.renderMap._pmvpPatched) {
      var orig = window.renderMap;
      window.renderMap = function() {
        orig.apply(this, arguments);
        _schedule();
      };
      window.renderMap._pmvpPatched = true;
    }

    // 시리즈 스코어 변경 감지
    ['score-a', 'score-b'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', _schedule);
        el.addEventListener('input', _schedule);
      }
    });

    // 초기 계산
    _schedule();
  };

  /** refreshPacificMVP() - 외부에서 강제 갱신이 필요할 때 호출 */
  window.refreshPacificMVP = _schedule;

})();
