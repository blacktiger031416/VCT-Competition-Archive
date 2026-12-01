/**
 * roster-v2-modal.js
 * VCT 2027 KR/JP OQ Playoff 팀 로스터 V2 모달
 * 저장 키: vct27_roster_{REGION}_{ABBR} (LOCAL_ONLY → 실제 localStorage)
 * API: window.openRosterV2(teamAbbr, teamName, logoUrl, region, color)
 */
(function () {
  'use strict';

  /* ── CSS ── */
  var style = document.createElement('style');
  style.textContent = `
    .rv2-overlay {
      position: fixed; inset: 0; z-index: 1200;
      display: flex; align-items: center; justify-content: center;
      background: rgba(0,0,0,.72);
      backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
      animation: rv2FadeIn .2s ease;
    }
    .rv2-overlay.rv2-closing { animation: rv2FadeOut .18s ease forwards; }
    @keyframes rv2FadeIn  { from { opacity:0 } to { opacity:1 } }
    @keyframes rv2FadeOut { from { opacity:1 } to { opacity:0 } }

    .rv2-frame {
      position: relative; z-index: 1;
      width: 92vw; max-width: 520px;
      background: #0b1420;
      border: 1px solid #385963;
      box-shadow: 0 28px 90px #0008, 0 0 45px #4cf2df09;
      overflow: hidden;
      animation: rv2SlideIn .25s cubic-bezier(.22,1,.36,1);
    }
    @keyframes rv2SlideIn { from { opacity:0;transform:translateY(10px) } to { opacity:1;transform:none } }

    /* top bar */
    .rv2-frame::before {
      content:''; position:absolute; top:0; left:0;
      width: 55%; height: 3px;
      background: linear-gradient(90deg, #b6fff6, #38e4d7 60%, transparent);
      z-index: 4;
    }

    /* ── hero ── */
    .rv2-hero {
      position: relative; overflow: hidden; isolation: isolate;
      min-height: 130px;
      display: flex; align-items: center; gap: 0;
      padding: 24px 24px;
      border-bottom: 1px solid #43828a;
    }
    .rv2-hero-bg {
      position: absolute; inset: 0; z-index: -1;
      background: linear-gradient(105deg, var(--rv2-team-mix,#10212f), #0c2d37 47%, #14162c 100%);
    }
    .rv2-hero-bg::before {
      content:'';position:absolute;inset:0;
      background: linear-gradient(105deg,transparent 0 46%,#65fff20a 46.2% 47%,transparent 47.2% 49%,#65fff210 49.2% 61%,transparent 61.2%),
        repeating-linear-gradient(115deg,transparent 0 23px,#80e7df0d 24px 25px);
      mask-image: linear-gradient(90deg,transparent 17%,black 65%);
    }
    .rv2-crest {
      flex: 0 0 90px; height: 90px;
      margin-right: 20px;
      position: relative; display: grid; place-items: center;
      background: linear-gradient(145deg, var(--rv2-team-mix2,#23313b), #0a1722 90%);
      clip-path: polygon(0 0,82% 0,100% 18%,100% 100%,18% 100%,0 82%);
    }
    .rv2-crest::before {
      content:''; position:absolute; inset:4px;
      border: 1px solid var(--rv2-team-border,rgba(68,228,215,.4));
      clip-path: polygon(0 0,83% 0,100% 17%,100% 100%,17% 100%,0 83%);
      pointer-events: none;
    }
    .rv2-crest-logo {
      width: 60px; height: 60px;
      object-fit: contain; z-index: 1;
      filter: drop-shadow(0 2px 8px #0005);
    }
    .rv2-hero-text { flex: 1; min-width: 0; z-index: 1; }
    .rv2-eyebrow {
      font-family: ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size: 9px; letter-spacing: .24em; color: var(--rv2-ac,#49e9de);
      margin-bottom: 6px;
    }
    .rv2-teamname {
      font-family: 'Barlow Condensed', sans-serif;
      font-size: clamp(28px,5vw,42px);
      font-weight: 950; letter-spacing: -.04em; line-height: 1;
      text-transform: uppercase; color: #fff;
      text-shadow: 0 2px 14px #0004;
    }
    .rv2-sub {
      font-family: ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size: 10px; letter-spacing: .1em; color: #b4c5cc;
      margin-top: 7px;
    }
    .rv2-capacity {
      position: relative; align-self: flex-end;
      padding: 10px 10px 22px 16px;
      background: linear-gradient(110deg,#0b1824b0,#0c16245c);
      border-left: 1px solid var(--rv2-ac-dim,#4b9294);
      clip-path: polygon(0 0,100% 0,100% 85%,85% 100%,0 100%);
      text-align: right; min-width: 90px;
    }
    .rv2-cap-num {
      font-size: 40px; letter-spacing: -.06em; line-height: .9;
      font-weight: 900; color: #c8fff5;
      font-family: 'Barlow Condensed', sans-serif;
    }
    .rv2-cap-label {
      font-family: ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size: 9px; letter-spacing: .1em; color: #8bb5b9; line-height: 1.6;
    }
    .rv2-cap-bars {
      position: absolute; bottom: 8px; left: 16px; right: 10px;
      display: flex; gap: 3px;
    }
    .rv2-cap-bar {
      height: 4px; flex: 1;
      background: #294350;
      transform: skewX(-20deg);
      transition: background .3s;
    }
    .rv2-cap-bar.filled {
      background: var(--rv2-ac,#49e9de);
      box-shadow: 0 0 5px var(--rv2-ac-glow,#56f4e44d);
    }
    .rv2-close {
      position: absolute; right: 12px; top: 10px;
      background: #0b182180; border: 1px solid #35515c;
      width: 28px; height: 28px;
      font-size: 18px; line-height: 1; z-index: 5;
      color: #bacbd2; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
    }
    .rv2-close:hover { color: #fff; border-color: var(--rv2-ac,#49e9de); }

    /* ── body ── */
    .rv2-body { padding: 20px 22px; background: linear-gradient(145deg,#0d1b28,#0b141e 65%); }
    .rv2-section-head {
      display: flex; align-items: center; gap: 9px;
      padding-bottom: 8px;
      border-bottom: 1px solid #28444f;
      margin-bottom: 10px;
    }
    .rv2-section-mark {
      width: 14px; height: 12px;
      clip-path: polygon(30% 0,65% 0,35% 100%,0 100%,30% 0,100% 0,70% 100%,42% 100%,72% 0);
      background: var(--rv2-ac,#49e9de);
    }
    .rv2-section-title {
      font-family: 'Barlow Condensed', sans-serif;
      font-size: 15px; font-weight: 800; margin: 0; letter-spacing: -.01em; color: #e8f5f7;
    }
    .rv2-section-en {
      font-family: ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size: 9px; color: #7c9ba6; letter-spacing: .1em; margin-left: auto;
    }
    .rv2-sub-mark { background: #a69ae3; }

    /* ── player rows ── */
    .rv2-rows { display: grid; gap: 6px; margin-bottom: 14px; }
    .rv2-row {
      display: grid;
      grid-template-columns: 46px minmax(0,1fr) auto;
      min-height: 48px;
      border: 1px solid #304b59;
      background: linear-gradient(105deg,#172b39,#101e2b 58%,#0d1926);
      position: relative; transition: border-color .2s;
    }
    .rv2-row.rv2-admin:hover { border-color: #61aeb2; }
    .rv2-row-idx {
      display: grid; place-items: center; align-self: stretch;
      font-family: ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size: 13px; font-weight: 700; letter-spacing: -.03em;
      color: #8eb6c0;
      background: linear-gradient(120deg,#25414c,#172a37);
      clip-path: polygon(0 0,100% 0,100% 65%,72% 100%,0 100%);
      flex-shrink: 0;
    }
    .rv2-row-name {
      display: flex; align-items: center;
      font-family: 'Barlow Condensed', sans-serif;
      font-size: 18px; font-weight: 850; letter-spacing: -.03em;
      color: rgba(255,255,255,.85); padding: 0 10px;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .rv2-row-name.empty { color: rgba(255,255,255,.25); font-size: 14px; font-style: italic; }
    .rv2-row-input {
      background: none; border: none;
      font-family: 'Barlow Condensed', sans-serif;
      font-size: 18px; font-weight: 850; letter-spacing: -.03em;
      color: rgba(255,255,255,.85); outline: none;
      width: 100%; padding: 0 10px;
    }
    .rv2-row-input::placeholder { color: rgba(255,255,255,.2); font-style: italic; font-size: 14px; }
    .rv2-row-input:focus { background: rgba(255,255,255,.03); }
    .rv2-row-del {
      background: none; border: none; border-left: 1px solid #293846;
      color: #87919d; font-size: 18px; cursor: pointer;
      padding: 0 12px; align-self: stretch; display: flex; align-items: center;
    }
    .rv2-row-del:hover { color: #ff9ba4; }
    .rv2-vacant {
      display: flex; align-items: center; gap: 0;
      min-height: 48px;
      border: 1px dashed #314956;
      background: #0b1923;
    }
    .rv2-vacant .rv2-row-idx { clip-path: none; background: none; color: rgba(255,255,255,.18); }
    .rv2-vacant-label { color: rgba(255,255,255,.2); font-size: 12px; padding: 0 10px; font-style: italic; }

    /* ── sub section ── */
    .rv2-add-row {
      display: flex; gap: 0; border: 1px solid #38505e; margin-top: 6px;
    }
    .rv2-add-input {
      flex: 1; background: transparent; border: none;
      padding: 11px 14px;
      font-family: 'Barlow Condensed', sans-serif;
      font-size: 15px; font-weight: 600; letter-spacing: .04em;
      color: #fff; outline: none;
    }
    .rv2-add-input::placeholder { color: rgba(255,255,255,.22); }
    .rv2-add-btn {
      background: linear-gradient(120deg,#24535a,#15333e);
      border: none; border-left: 1px solid #3a797a;
      color: #adfff4; font-family: 'Barlow Condensed', sans-serif;
      font-size: 12px; font-weight: 800; letter-spacing: .12em;
      text-transform: uppercase; padding: 0 18px; cursor: pointer;
    }
    .rv2-add-btn:hover { background: #25565c; }
    .rv2-empty-msg {
      text-align: center; color: rgba(255,255,255,.25);
      font-size: 12px; padding: 14px; border: 1px dashed #334956;
    }
    .rv2-msg { min-height: 16px; color: #a1e9de; font-size: 11px; margin-top: 8px; }

    /* ── footer ── */
    .rv2-foot {
      display: flex; justify-content: space-between; gap: 10px;
      padding: 10px 22px;
      background: linear-gradient(90deg,#122b34,#0c1723 45%,#241f35);
      border-top: 1px solid #3d6770;
      font-family: ui-monospace,SFMono-Regular,Consolas,monospace;
      font-size: 9px; color: #7d9ba7; letter-spacing: .06em;
    }
    .rv2-foot-bars { display: flex; gap: 3px; }
    .rv2-foot-bar {
      width: 12px; height: 4px; background: #58d9d4;
      transform: skewX(-25deg);
    }
    .rv2-foot-bar:nth-child(n+4) { background: #a897e9; }
  `;
  document.head.appendChild(style);

  /* ── 스토리지 헬퍼 ── */
  function rosterKey(region, abbr) {
    return 'vct27_roster_' + region + '_' + abbr;
  }

  function loadRoster(region, abbr) {
    try {
      var raw = localStorage.getItem(rosterKey(region, abbr));
      if (raw) {
        var p = JSON.parse(raw);
        if (p && p.main) return p;
        if (Array.isArray(p)) return { main: p.slice(0,5), subs: p.slice(5) };
      }
    } catch(e) {}
    return { main: ['','','','',''], subs: [] };
  }

  function saveRoster(region, abbr, data) {
    try { localStorage.setItem(rosterKey(region, abbr), JSON.stringify(data)); } catch(e) {}
  }

  /* ── 상태 ── */
  var _region = '', _abbr = '', _name = '', _logoUrl = '', _color = '';

  /* ── DOM 생성 ── */
  var overlay = document.createElement('div');
  overlay.className = 'rv2-overlay';
  overlay.innerHTML = `
    <div class="rv2-frame" id="rv2Frame">
      <div class="rv2-hero">
        <div class="rv2-hero-bg"></div>
        <div class="rv2-crest"><img class="rv2-crest-logo" id="rv2Logo" alt="" src=""></div>
        <div class="rv2-hero-text">
          <div class="rv2-eyebrow" id="rv2Eyebrow">VCT 2027 · OQ PLAYOFF</div>
          <div class="rv2-teamname" id="rv2TeamName">TEAM</div>
          <div class="rv2-sub" id="rv2Sub">선수 명단 · 2027 SEASON</div>
        </div>
        <div class="rv2-capacity">
          <div class="rv2-cap-num" id="rv2CapNum">00</div>
          <div class="rv2-cap-label">/ 05<br>MAIN</div>
          <div class="rv2-cap-bars" id="rv2CapBars">
            <div class="rv2-cap-bar" data-bi="0"></div>
            <div class="rv2-cap-bar" data-bi="1"></div>
            <div class="rv2-cap-bar" data-bi="2"></div>
            <div class="rv2-cap-bar" data-bi="3"></div>
            <div class="rv2-cap-bar" data-bi="4"></div>
          </div>
        </div>
        <button class="rv2-close" id="rv2Close" aria-label="닫기">×</button>
      </div>
      <div class="rv2-body">
        <div class="rv2-section-head">
          <div class="rv2-section-mark"></div>
          <h2 class="rv2-section-title">메인 로스터</h2>
          <span class="rv2-section-en" id="rv2MainEn">STARTING FIVE / 00</span>
        </div>
        <div class="rv2-rows" id="rv2MainRows"></div>
        <div class="rv2-section-head" style="margin-top:16px">
          <div class="rv2-section-mark rv2-sub-mark"></div>
          <h2 class="rv2-section-title">서브 선수</h2>
          <span class="rv2-section-en" id="rv2SubEn">RESERVE / 00</span>
        </div>
        <div class="rv2-rows" id="rv2SubRows"></div>
        <div class="rv2-add-row" id="rv2AddRow" style="display:none">
          <input class="rv2-add-input" id="rv2AddInput" placeholder="서브 선수 이름 입력..." autocomplete="off" maxlength="40">
          <button class="rv2-add-btn" id="rv2AddBtn">＋ 추가</button>
        </div>
        <div class="rv2-msg" id="rv2Msg"></div>
      </div>
      <div class="rv2-foot">
        <span>VCT 2027 · ROSTER</span>
        <div class="rv2-foot-bars">
          <div class="rv2-foot-bar"></div><div class="rv2-foot-bar"></div>
          <div class="rv2-foot-bar"></div><div class="rv2-foot-bar"></div>
          <div class="rv2-foot-bar"></div>
        </div>
        <span id="rv2FootRegion">PACIFIC OQ</span>
      </div>
    </div>
  `;
  overlay.style.display = 'none';
  document.body.appendChild(overlay);

  var frame     = overlay.querySelector('#rv2Frame');
  var logoEl    = overlay.querySelector('#rv2Logo');
  var eyebrowEl = overlay.querySelector('#rv2Eyebrow');
  var nameEl    = overlay.querySelector('#rv2TeamName');
  var capNum    = overlay.querySelector('#rv2CapNum');
  var capBars   = overlay.querySelectorAll('.rv2-cap-bar');
  var mainEn    = overlay.querySelector('#rv2MainEn');
  var subEn     = overlay.querySelector('#rv2SubEn');
  var mainRows  = overlay.querySelector('#rv2MainRows');
  var subRows   = overlay.querySelector('#rv2SubRows');
  var addRow    = overlay.querySelector('#rv2AddRow');
  var addInput  = overlay.querySelector('#rv2AddInput');
  var msgEl     = overlay.querySelector('#rv2Msg');
  var footRegion= overlay.querySelector('#rv2FootRegion');

  function isAdmin() { return typeof window.vctIsAdmin === 'function' && window.vctIsAdmin(); }

  function pad(n) { return String(n).padStart(2,'0'); }

  function say(s) { msgEl.textContent = s; if(s) setTimeout(function(){ if(msgEl.textContent===s) msgEl.textContent=''; }, 2500); }

  function saveMain() {
    var d = loadRoster(_region, _abbr);
    d.main = Array.from(mainRows.querySelectorAll('.rv2-row-input')).map(function(inp){ return inp.value.trim(); });
    saveRoster(_region, _abbr, d);
    renderCapacity(d.main);
  }

  function renderCapacity(main) {
    var filled = main.filter(function(n){ return n && n.trim(); }).length;
    capNum.textContent = pad(filled);
    capBars.forEach(function(b, i){ b.classList.toggle('filled', i < filled); });
    mainEn.textContent = 'STARTING FIVE / ' + pad(filled);
  }

  function renderMain(d) {
    var admin = isAdmin();
    var html = '';
    for (var i = 0; i < 5; i++) {
      var v = (d.main && d.main[i]) ? d.main[i] : '';
      if (v || admin) {
        html += '<div class="rv2-row' + (admin ? ' rv2-admin' : '') + '">' +
          '<div class="rv2-row-idx">' + pad(i+1) + '</div>';
        if (admin) {
          html += '<input class="rv2-row-input" placeholder="선수 이름" value="' + v.replace(/"/g,'&quot;') + '">';
        } else {
          html += '<div class="rv2-row-name' + (v?'':' empty') + '">' + (v || '—') + '</div>';
        }
        html += '</div>';
      } else {
        html += '<div class="rv2-vacant">' +
          '<div class="rv2-row-idx">' + pad(i+1) + '</div>' +
          '<div class="rv2-vacant-label">빈 슬롯</div>' +
          '</div>';
      }
    }
    mainRows.innerHTML = html;
    if (admin) {
      mainRows.querySelectorAll('.rv2-row-input').forEach(function(inp) {
        inp.addEventListener('blur', function() { saveMain(); renderCapacity(Array.from(mainRows.querySelectorAll('.rv2-row-input')).map(function(x){return x.value.trim();})); });
        inp.addEventListener('keydown', function(e){ if(e.key==='Enter'){ saveMain(); inp.blur(); } });
      });
    }
    renderCapacity(d.main || []);
  }

  function renderSubs(d) {
    var admin = isAdmin();
    if (!d.subs || !d.subs.length) {
      subRows.innerHTML = '<div class="rv2-empty-msg">등록된 서브 선수가 없습니다.</div>';
    } else {
      subRows.innerHTML = d.subs.map(function(p, i) {
        return '<div class="rv2-row">' +
          '<div class="rv2-row-idx" style="background:linear-gradient(130deg,#302b4c,#1b2436);color:#b9addf">R' + pad(i+1) + '</div>' +
          '<div class="rv2-row-name">' + p + '</div>' +
          (admin ? '<button class="rv2-row-del" data-subi="' + i + '">×</button>' : '') +
          '</div>';
      }).join('');
      if (admin) {
        subRows.querySelectorAll('.rv2-row-del').forEach(function(btn) {
          btn.addEventListener('click', function() {
            var d2 = loadRoster(_region, _abbr);
            d2.subs.splice(Number(btn.dataset.subi), 1);
            saveRoster(_region, _abbr, d2);
            renderSubs(d2);
            subEn.textContent = 'RESERVE / ' + pad(d2.subs.length);
            say('삭제 완료');
          });
        });
      }
    }
    subEn.textContent = 'RESERVE / ' + pad((d.subs||[]).length);
  }

  function render() {
    var d = loadRoster(_region, _abbr);
    var admin = isAdmin();
    renderMain(d);
    renderSubs(d);
    addRow.style.display = admin ? 'flex' : 'none';
  }

  /* ── 팀 색상 적용 ── */
  function applyColor(hex) {
    var r = parseInt(hex.slice(1,3),16),
        g = parseInt(hex.slice(3,5),16),
        b = parseInt(hex.slice(5,7),16);
    overlay.style.setProperty('--rv2-ac', hex);
    overlay.style.setProperty('--rv2-ac-glow', 'rgba('+r+','+g+','+b+',.5)');
    overlay.style.setProperty('--rv2-ac-dim', 'rgba('+r+','+g+','+b+',.5)');
    overlay.style.setProperty('--rv2-team-mix', 'color-mix(in srgb,'+hex+' 22%,#10212f)');
    overlay.style.setProperty('--rv2-team-mix2', 'color-mix(in srgb,'+hex+' 18%,#23313b)');
    overlay.style.setProperty('--rv2-team-border', 'rgba('+r+','+g+','+b+',.5)');
  }

  /* ── open/close ── */
  function open(abbr, name, logoUrl, region, color) {
    _abbr    = abbr;
    _name    = name;
    _logoUrl = logoUrl || '';
    _region  = region || 'KR';
    _color   = color  || '#49e9de';
    applyColor(_color);
    nameEl.textContent    = name;
    logoEl.src            = logoUrl || '';
    logoEl.alt            = name;
    eyebrowEl.textContent = 'VCT 2027 · ' + region + ' OQ PLAYOFF';
    footRegion.textContent= 'PACIFIC · ' + region + ' OQ';
    addInput.value        = '';
    msgEl.textContent     = '';
    render();
    overlay.style.display = 'flex';
    overlay.classList.remove('rv2-closing');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    overlay.classList.add('rv2-closing');
    setTimeout(function() {
      overlay.style.display = 'none';
      overlay.classList.remove('rv2-closing');
      document.body.style.overflow = '';
    }, 180);
  }

  /* ── 이벤트 ── */
  overlay.querySelector('#rv2Close').addEventListener('click', close);
  overlay.addEventListener('click', function(e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && overlay.style.display !== 'none') close(); });

  overlay.querySelector('#rv2AddBtn').addEventListener('click', function() {
    var name = addInput.value.trim();
    if (!name) return;
    var d = loadRoster(_region, _abbr);
    if (!d.subs) d.subs = [];
    d.subs.push(name);
    saveRoster(_region, _abbr, d);
    addInput.value = '';
    renderSubs(d);
    say(name + ' 추가 완료');
  });
  addInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') overlay.querySelector('#rv2AddBtn').click();
  });

  /* ── 공개 API ── */
  window.openRosterV2 = open;

  /* ── storageKeys 보완: vct27_ LOCAL_ONLY → 항상 real localStorage ── */
  window._rv2LoadRoster = loadRoster;

})();
