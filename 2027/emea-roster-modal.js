/**
 * emea-roster-modal.js
 * EMEA V2 그린 디자인 로스터 모달
 * API: window.openRosterEmea(abbr, name, logoUrl, region, color)
 * 저장: vct27_roster_v2_{REGION}_{ABBR} (person objects)
 *       vct27_roster_{REGION}_{ABBR}    (match page 호환 strings)
 */
(function () {

var CSS = `
.emv2m-overlay {
  position: fixed; inset: 0; z-index: 900;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.72);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  padding: 16px;
}
.emv2m-overlay[hidden] { display: none !important; }

.emv2m {
  color-scheme: dark;
  --team: #ee7296;
  --a: #8fef5b;
  --line: #384f32;
  --ink: #f0f7e8;
  --muted: #8cae7a;
  --mono: ui-monospace, SFMono-Regular, Consolas, monospace;
  width: 100%;
  max-width: 1100px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  font: 14px Inter, 'Noto Sans KR', system-ui, sans-serif;
  color: var(--ink);
}
.emv2m * { box-sizing: border-box; }
.emv2m [hidden] { display: none !important; }
.emv2m button, .emv2m input { font: inherit; }
.emv2m button { cursor: pointer; color: inherit; border: 0; }
.emv2m button:focus-visible, .emv2m input:focus-visible { outline: 2px solid var(--a); outline-offset: 3px; }
.emv2m button:disabled { opacity: .35; cursor: not-allowed; }

.emv2m .frame {
  position: relative;
  border: 1px solid #3d5637;
  background: #0c120a;
  box-shadow: 0 28px 90px #0008, 0 0 45px #88ed5109;
  animation: emv2appear .45s ease-out;
  overflow: hidden;
}
.emv2m .frame:before {
  content: ''; position: absolute; top: 0; left: 0;
  width: 24%; height: 3px;
  background: linear-gradient(90deg, #defabb, #76df3d 60%, transparent);
  z-index: 4;
}
.emv2m .frame:after {
  content: ''; position: absolute; bottom: 0; right: 0;
  width: 19%; height: 2px;
  background: linear-gradient(90deg, transparent, #cef89a);
  pointer-events: none;
}

.emv2m .hero {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: 185px; display: flex; align-items: center;
  padding: 30px 34px; gap: 0;
  background: linear-gradient(105deg, color-mix(in srgb, var(--team) 22%, #162113), #162513 47%, #172015 100%);
  border-bottom: 1px solid #537d3d;
}
.emv2m .hero:before {
  content: ''; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(105deg, transparent 0 46%, #b9f56f0a 46.2% 47%, transparent 47.2% 49%, #b9f56f10 49.2% 61%, transparent 61.2%),
              repeating-linear-gradient(115deg, transparent 0 23px, #b8e4830d 24px 25px);
  mask-image: linear-gradient(90deg, transparent 17%, black 65%);
}
.emv2m .hero-water {
  position: absolute; right: 1%; top: -40px;
  width: 53%; height: 270px; z-index: -1; opacity: .9; pointer-events: none;
}
.emv2m .hero-water .orbit { transform-origin: 310px 145px; animation: emv2spin 27s linear infinite; }
.emv2m .hero-water .signal { stroke-dasharray: 40 580; animation: emv2travel 6s linear infinite; filter: drop-shadow(0 0 4px #c2f682); }
.emv2m .hero-water .signal2 { stroke-dasharray: 24 596; animation: emv2travel 8.5s linear infinite reverse; }

.emv2m .hero-crest {
  flex: 0 0 111px; height: 111px; margin-right: 26px;
  position: relative; display: grid; place-items: center;
  background: linear-gradient(145deg, color-mix(in srgb, var(--team) 22%, #232d21), #0f180d 90%);
  clip-path: polygon(0 0, 82% 0, 100% 18%, 100% 100%, 18% 100%, 0 82%);
  border: 1px solid #5b8345;
}
.emv2m .hero-crest:before {
  content: ''; position: absolute; inset: 4px;
  border: 1px solid color-mix(in srgb, var(--team) 60%, transparent);
  clip-path: polygon(0 0, 83% 0, 100% 17%, 100% 100%, 17% 100%, 0 83%);
  pointer-events: none;
}
.emv2m .hero-crest:after {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(115deg, transparent 37%, #f2fde41c 49%, transparent 61%);
  animation: emv2crest 8s ease-in-out infinite; pointer-events: none;
}
.emv2m .hero-logo {
  width: 80px; height: 80px; margin: 0; z-index: 1;
  object-fit: contain; filter: drop-shadow(0 4px 12px #0005);
}
.emv2m .hero-text { z-index: 1; min-width: 0; }
.emv2m .eyebrow { font: 700 10px var(--mono); letter-spacing: .27em; color: var(--a); }
.emv2m .hero h1 {
  font-size: clamp(34px, 5.3vw, 60px); font-weight: 950;
  letter-spacing: -.055em; line-height: 1.04; margin: 8px 0 10px;
  text-transform: uppercase; text-shadow: 0 3px 18px #0005;
}
.emv2m .hero .sub { color: #cdd8bf; font-size: 12px; letter-spacing: .09em; }
.emv2m .capacity {
  margin-left: auto; align-self: center; z-index: 1;
  position: relative; padding: 11px 10px 25px 18px;
  min-width: 112px;
  background: linear-gradient(110deg, #10190eb0, #10190e5c);
  border-left: 1px solid #5b8744;
  clip-path: polygon(0 0, 100% 0, 100% 85%, 86% 100%, 0 100%);
  text-align: right;
}
.emv2m .capacity b { font-size: 49px; letter-spacing: -.08em; line-height: .9; font-weight: 900; color: #e6fbcc; display: block; }
.emv2m .capacity span { font: 10px var(--mono); letter-spacing: .12em; color: #9bb98b; line-height: 1.6; display: block; }
.emv2m .cap-bars { position: absolute; bottom: 10px; left: 18px; right: 12px; display: flex; gap: 4px; }
.emv2m .cap-bars i { height: 5px; flex: 1; background: #2d3b29; transform: skewX(-20deg); }
.emv2m .cap-bars i.filled { background: var(--team); box-shadow: 0 0 6px color-mix(in srgb, var(--team) 30%, transparent); animation: emv2slot 5s ease-in-out infinite; animation-delay: calc(var(--i)*-.25s); }
.emv2m .close {
  position: absolute; right: 13px; top: 12px;
  width: 29px; height: 29px; background: #0f170da8;
  border: 1px solid #395133; font-size: 20px; line-height: 1; z-index: 3; color: #c7d4b8;
}
.emv2m .close:hover { color: #fff; border-color: var(--a); }

.emv2m .hero-graphic {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: -1;
}
.emv2m .hero-graphic .sweep { animation: emv2dash 9s linear infinite; stroke-dasharray: 65 560; }
.emv2m .hero-graphic .sweep.purple { animation-duration: 12s; animation-direction: reverse; }
.emv2m .hero-graphic .dot { animation: emv2breathe 4s ease-in-out infinite; }

.emv2m .layout {
  display: grid; grid-template-columns: 1.12fr 1fr; min-height: 530px;
  background: linear-gradient(145deg, #0f170d, #0c140a 65%);
}
.emv2m .roster { padding: 25px 26px 26px; border-right: 1px solid #2a3527; }
.emv2m .sectionhead { display: flex; align-items: center; gap: 10px; margin-bottom: 13px; }
.emv2m .sectionhead .mark { height: 13px; width: 5px; background: var(--a); transform: skewX(-17deg); }
.emv2m .sectionhead h2 { font-size: 15px; font-weight: 800; margin: 0; letter-spacing: -.02em; }
.emv2m .sectionhead .en { font: 9px var(--mono); color: #89ac76; letter-spacing: .1em; margin-left: auto; }
.emv2m .rows { display: grid; gap: 6px; }
.emv2m .player {
  display: grid; grid-template-columns: minmax(0,1fr) 40px;
  min-height: 49px; border: 1px solid #2b3928;
  background: linear-gradient(100deg, #182116, #141d12 80%);
  position: relative; transition: background .2s, border-color .2s;
}
.emv2m .player:hover { border-color: #57843f; }
.emv2m .player.selected { border-color: #68aa45; background: linear-gradient(105deg, #20321c, #1a2617 65%, #141d12); }
.emv2m .player.selected:before {
  content: ''; position: absolute; left: -1px; top: -1px; bottom: -1px;
  width: 3px; background: var(--a); box-shadow: 0 0 10px #84e25170;
}
.emv2m .openplayer {
  display: flex; align-items: center; gap: 13px;
  background: none; padding: 8px 11px; text-align: left; min-width: 0;
}
.emv2m .idx { font: 11px var(--mono); color: #6c9c52; min-width: 23px; }
.emv2m .player.selected .idx { color: var(--a); }
.emv2m .pname { font-size: 18px; font-weight: 850; letter-spacing: -.035em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.emv2m .move { background: #0f170d40; border-left: 1px solid #2e3a2b; color: #bccea6; font-size: 18px; transition: background .2s, color .2s; }
.emv2m .move:hover { background: #2f4c27; color: #f1fde2; }
.emv2m .vacant { display: flex; align-items: center; gap: 13px; min-height: 49px; border: 1px dashed #354b30; padding: 8px 11px; color: #8aac77; background: #10190e; font-size: 13px; }
.emv2m .subhead { margin-top: 23px; }
.emv2m .subhead .mark { background: #c2e19c; }
.emv2m .subrows .player { grid-template-columns: minmax(0,1fr) 40px 31px; background: #151d13; }
.emv2m .subrows .player.selected { background: #212e1e; }
.emv2m .del { background: none; border-left: 1px solid #2a3627; color: #8aad77; font-size: 18px; }
.emv2m .del:hover { color: #ff9ba4; }
.emv2m .empty { padding: 13px 12px; border: 1px dashed #32472d; color: #8bad78; font-size: 12px; }
.emv2m .addform { display: flex; gap: 7px; margin-top: 10px; }
.emv2m .field { min-width: 0; width: 100%; border: 1px solid #354a2f; background: #141d12; color: #eff7e6; padding: 10px 12px; border-radius: 0; outline: none; }
.emv2m .field::placeholder { color: #8aac77; }
.emv2m .field:focus { border-color: var(--a); }
.emv2m .read-field { padding: 10px 12px; font-size: 14px; font-weight: 650; border: 1px solid #2b3928; background: #141d12; color: #d0dcc3; }
.emv2m .add { background: #202e1d; border: 1px solid #496f34; color: #dafab2; padding: 9px 15px; font-size: 12px; font-weight: 800; white-space: nowrap; }
.emv2m .add:hover { background: #304c29; }
.emv2m .swapbox { border: 1px solid #608b49; background: #1d281a; padding: 10px 12px; margin: 0 0 10px; font-size: 12px; color: #e5f7d0; display: flex; align-items: center; gap: 8px; }
.emv2m .swapbox button { margin-left: auto; background: transparent; color: #c9d9b5; text-decoration: underline; white-space: nowrap; }
.emv2m .choosing .player:not(.selected) { border-color: #608b49; }
.emv2m .msg { min-height: 18px; color: #c8e7a3; font-size: 12px; margin-top: 10px; line-height: 1.5; }
.emv2m .hint { font-size: 11px; color: #8bad79; line-height: 1.6; margin: 14px 0 0; }

.emv2m .profile { padding: 25px 26px 27px; position: relative; background: radial-gradient(ellipse at 100% 0%, #222b2050, transparent 55%), #121910; }
.emv2m .profile .sectionhead { margin-bottom: 15px; }
.emv2m .profile-close { margin-left: auto; background: none; color: #8cae7a; font-size: 20px; padding: 0 4px; }
.emv2m .profile-close:hover { color: white; }
.emv2m .profilehero {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: 143px; padding: 20px 18px 22px;
  background: linear-gradient(120deg, color-mix(in srgb, var(--team) 14%, #192216), #1c2719 52%, #192018);
  border: 1px solid #3b5435;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 13px), calc(100% - 13px) 100%, 0 100%);
  animation: emv2appear .35s ease-out;
}
.emv2m .profilehero:before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(110deg, transparent 30%, #d6f9ac0d 50%, transparent 70%);
  transform: translateX(-110%); animation: emv2scan 8s infinite; pointer-events: none;
}
.emv2m .profilehero:after {
  content: ''; position: absolute; bottom: 0; left: 0;
  width: 38%; height: 2px; background: var(--a); opacity: .8;
}
.emv2m .watermark { position: absolute; right: 5px; top: 15px; width: 125px; height: 113px; object-fit: contain; opacity: .095; z-index: -1; }
.emv2m .role { display: flex; align-items: center; gap: 7px; font: 10px var(--mono); letter-spacing: .12em; color: #cce1b3; }
.emv2m .role i { width: 6px; height: 6px; background: var(--a); transform: rotate(45deg); animation: emv2breathe 3s ease-in-out infinite; }
.emv2m .profilehero h3 { font-size: clamp(28px, 4vw, 40px); letter-spacing: -.055em; line-height: 1.08; margin: 12px 0 7px; font-weight: 950; overflow-wrap: anywhere; }
.emv2m .profilehero .teamtxt { font: 10px var(--mono); letter-spacing: .16em; color: #becdac; }
.emv2m .profile-code { display: none; }
.emv2m .identity { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 17px; }
.emv2m .identity label, .emv2m .extra label { display: block; font-size: 11px; color: #9fbc8f; margin-bottom: 6px; }
.emv2m .extra { margin-top: 12px; }
.emv2m .extra summary { cursor: pointer; font-size: 11px; color: #9ebb8e; margin-bottom: 10px; }
.emv2m .trophy { margin-top: 24px; padding-top: 17px; border-top: 1px solid #2d392a; }
.emv2m .trophy h4 { margin: 0; font-size: 14px; font-weight: 800; display: flex; align-items: center; gap: 8px; }
.emv2m .trophy h4 svg { width: 18px; height: 18px; color: #aac688; }
.emv2m .en { margin-left: auto; font: 9px var(--mono); color: #8bad79; letter-spacing: .1em; }
.emv2m .titles { margin-top: 13px; display: grid; gap: 6px; }
.emv2m .titleitem { display: flex; align-items: center; gap: 9px; padding: 9px 10px; border-left: 2px solid #8bb873; background: #1d251b; color: #d0dec0; font-size: 13px; overflow-wrap: anywhere; }
.emv2m .titleitem button { margin-left: auto; background: none; color: #abb3a1; font-size: 17px; }
.emv2m .trophyempty { font-size: 12px; color: #99b788; padding: 14px 10px; border: 1px dashed #32462d; }
.emv2m .profileempty { display: grid; place-items: center; min-height: 310px; color: #94b384; font-size: 13px; border: 1px dashed #364c31; }

.emv2m .foot { display: flex; justify-content: space-between; gap: 12px; padding: 12px 26px; background: #0e150d; border-top: 1px solid #2b3828; font: 10px var(--mono); color: #8aad77; letter-spacing: .06em; }
.emv2m .foot .bars { display: flex; gap: 4px; }
.emv2m .bars i { width: 14px; height: 4px; background: #53813a; transform: skewX(-25deg); animation: emv2breathe 4s infinite; animation-delay: calc(var(--i)*-.32s); }

.emv2m.viewer .del, .emv2m.viewer .move { display: none !important; }

@keyframes emv2spin { to { transform: rotate(360deg); } }
@keyframes emv2travel { to { stroke-dashoffset: -620; } }
@keyframes emv2dash { to { stroke-dashoffset: -625; } }
@keyframes emv2scan { 0%,30% { transform: translateX(-110%); } 75%,100% { transform: translateX(110%); } }
@keyframes emv2breathe { 0%,100% { opacity: .35; } 50% { opacity: 1; } }
@keyframes emv2slot { 0%,100% { opacity: .6; } 50% { opacity: 1; } }
@keyframes emv2crest { 0%,100% { opacity: 0; } 50% { opacity: 1; } }
@keyframes emv2appear { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }

@media (max-width: 760px) {
  .emv2m .layout { grid-template-columns: 1fr; }
  .emv2m .roster { border-right: 0; border-bottom: 1px solid #2a3527; padding: 20px 17px; }
  .emv2m .profile { padding: 20px 17px; }
  .emv2m .hero { padding: 24px 17px; min-height: 135px; }
  .emv2m .hero-crest { flex: 0 0 80px; height: 80px; margin-right: 15px; }
  .emv2m .hero-logo { width: 58px; height: 58px; }
  .emv2m .hero h1 { font-size: 33px; }
  .emv2m .foot { padding: 12px 17px; }
}
@media (max-width: 380px) {
  .emv2m .identity { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .emv2m *, .emv2m *:before, .emv2m *:after { animation: none !important; transition: none !important; }
}
`;

/* ── DOM 삽입 ── */
var styleEl = document.createElement('style');
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

var div = document.createElement('div');
div.innerHTML = [
'<div id="emv2-overlay" class="emv2m-overlay" hidden>',
'<div class="emv2m" id="emv2-wrap">',
'<article class="frame" id="emv2-frame">',

'<header class="hero">',
/* hero-graphic SVG (EMEA V2: ribbon + circuit lines) */
'<svg class="hero-graphic" viewBox="0 0 1100 185" preserveAspectRatio="none" aria-hidden="true">',
'<defs>',
'<linearGradient id="emv2-ribbonV2" x1="0" y1="1" x2="1" y2="0">',
'<stop stop-color="#57c21e" stop-opacity=".02"/><stop offset=".48" stop-color="#7cd74b" stop-opacity=".3"/><stop offset="1" stop-color="#baed7c" stop-opacity=".23"/>',
'</linearGradient>',
'<linearGradient id="emv2-glintV2">',
'<stop stop-color="#b6f569" stop-opacity="0"/><stop offset=".65" stop-color="#cbf893"/><stop offset="1" stop-color="#d6f9ac" stop-opacity=".35"/>',
'</linearGradient>',
'</defs>',
'<path d="M380 185L670 0H745L480 185Z" fill="url(#emv2-ribbonV2)" opacity=".27"/>',
'<path d="M448 185L750 0H779L512 185Z" fill="#8ae559" opacity=".045"/>',
'<path d="M530 185L905 0H950L610 185Z" fill="#b8e582" opacity=".06"/>',
'<g fill="none" stroke-width="1">',
'<path d="M405 161H480L517 124H571L611 83H669" stroke="#7bbc58" opacity=".34"/>',
'<path d="M560 183H651L704 130H742L785 86H837" stroke="#b2e574" opacity=".32"/>',
'<path d="M405 161H480L517 124H571L611 83H669" stroke="url(#emv2-glintV2)" class="sweep" stroke-width="1.6"/>',
'<path d="M560 183H651L704 130H742L785 86H837" stroke="#dafab2" class="sweep" stroke-width="1.5"/>',
'</g>',
'<g fill="#caf792"><circle class="dot" cx="517" cy="124" r="2.4"/><circle class="dot" cx="704" cy="130" r="2" style="animation-delay:-2s"/></g>',
'<path d="M0 181H162L175 168H237" stroke="#92df68" stroke-opacity=".45" fill="none"/>',
'<g fill="#c8f78f" opacity=".65"><path d="M12 8h19l-6 5H12Z"/><path d="M35 8h10l-6 5H29Z"/></g>',
'</svg>',
/* hero-water SVG (EMEA V2: radar + wave) */
'<svg class="hero-water" viewBox="0 0 500 280" aria-hidden="true">',
'<defs><linearGradient id="emv2-wave"><stop stop-color="#7de445" stop-opacity="0"/><stop offset=".35" stop-color="#76cb49"/><stop offset="1" stop-color="#c1ec8d" stop-opacity=".6"/></linearGradient></defs>',
'<g fill="none" stroke="#80c15d" opacity=".23"><circle cx="310" cy="145" r="88"/><circle cx="310" cy="145" r="114" stroke-dasharray="2 7"/><circle cx="310" cy="145" r="127" stroke-dasharray="1 5"/><path d="M310 13V28M310 263V278M178 145H193M427 145H442"/></g>',
'<g class="orbit" fill="none" stroke="#b3ed6d" stroke-width="2" opacity=".8"><circle cx="310" cy="145" r="115" stroke-dasharray="55 100 16 160 22 370"/><circle cx="310" cy="145" r="96" stroke-dasharray="17 150 54 380"/></g>',
'<g fill="none" stroke="url(#emv2-wave)"><path d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke-width="2.3"/><path d="M0 227C121 275 178 187 302 178S420 118 500 125" opacity=".45"/><path class="signal" d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke="#ddfab9" stroke-width="2.8"/><path class="signal2" d="M0 227C121 275 178 187 302 178S420 118 500 125" stroke="#d8f9af" stroke-width="1.5"/></g>',
'</svg>',
'<div class="hero-crest"><img class="hero-logo" id="emv2-logo" alt=""></div>',
'<div class="hero-text">',
  '<div class="eyebrow">EMEA / TEAM ROSTER</div>',
  '<h1 id="emv2-teamname"></h1>',
  '<div class="sub">선수 명단 · 2027 SEASON</div>',
'</div>',
'<div class="capacity">',
  '<b id="emv2-count">00</b>',
  '<span>/ 05<br>MAIN SLOTS</span>',
  '<div class="cap-bars" id="emv2-capbars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div>',
'</div>',
'<button class="close" id="emv2-close" aria-label="닫기">×</button>',
'</header>',

'<div class="layout">',
'<section class="roster">',
  '<div class="sectionhead"><span class="mark"></span><h2>메인 로스터</h2><span class="en" id="emv2-maincount">STARTING FIVE / 00</span></div>',
  '<div id="emv2-swap" class="swapbox" hidden></div>',
  '<div class="rows" id="emv2-mainrows"></div>',
  '<div class="sectionhead subhead"><span class="mark"></span><h2>서브 선수</h2><span class="en" id="emv2-subcount">RESERVE / 00</span></div>',
  '<div class="rows subrows" id="emv2-subrows"></div>',
  '<form class="addform" id="emv2-subform" hidden><input class="field" id="emv2-subname" placeholder="서브 선수 이름 입력..." maxlength="40" required><button class="add" type="submit">＋ 추가</button></form>',
  '<div class="msg" id="emv2-msg" role="status"></div>',
  '<p class="hint" id="emv2-hint">선수 이름을 클릭하면 프로필이 열립니다.</p>',
'</section>',
'<section class="profile" id="emv2-profile">',
  '<div class="sectionhead"><span class="mark"></span><h2>선수 프로필</h2><span class="en">PLAYER PROFILE</span><button class="profile-close" id="emv2-hideprofile" aria-label="프로필 닫기">×</button></div>',
  '<div id="emv2-detail"></div>',
'</section>',
'</div>',

'<footer class="foot">',
  '<span>VCT EMEA / ROSTER SYSTEM</span>',
  '<div class="bars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div>',
  '<span id="emv2-regionlabel">REGION</span>',
'</footer>',

'</article>',
'</div>',
'</div>'
].join('');
document.body.appendChild(div.firstElementChild);

/* ── 상태 ── */
var emv2 = { abbr:null, name:null, logo:null, region:null, color:null, selected:null, pending:null };
var emv2NextId = 0;

function emv2Person(name) {
  return { id: ++emv2NextId, name: name||'', country: '', real: '', titles: [] };
}

var $e = function(id) { return document.getElementById(id); };
var esc = function(s) {
  return String(s||'').replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
};
var pad = function(n) { return String(n).padStart(2,'0'); };

/* ── 스토리지 ── */
function v2Key(r,a) { return 'vct27_roster_v2_'+r+'_'+a; }
function cmKey(r,a) { return 'vct27_roster_'+r+'_'+a; }

function load(region, abbr) {
  try {
    var s = localStorage.getItem(v2Key(region, abbr));
    if (s) {
      var d = JSON.parse(s);
      if (d && d.main) {
        while (d.main.length < 5) d.main.push(null);
        d.main = d.main.slice(0,5);
        if (!d.sub) d.sub = [];
        d.main.forEach(function(p){ if(p&&!p.id) p.id=++emv2NextId; });
        d.sub.forEach(function(p){ if(p&&!p.id) p.id=++emv2NextId; });
        return d;
      }
    }
  } catch(e){}
  return { main:[null,null,null,null,null], sub:[] };
}

function save(region, abbr, data) {
  try {
    localStorage.setItem(v2Key(region,abbr), JSON.stringify(data));
    var cm = {
      main: data.main.map(function(p){ return p?p.name:''; }),
      subs: data.sub.map(function(p){ return p?p.name:''; })
    };
    localStorage.setItem(cmKey(region,abbr), JSON.stringify(cm));
  } catch(e){}
}

function findP(id) {
  var d = load(emv2.region, emv2.abbr);
  return d.main.concat(d.sub).find(function(p){ return p&&p.id===id; })||null;
}

function say(s) { $e('emv2-msg').textContent = s; }

/* ── 렌더링 ── */
function render() {
  if (!emv2.abbr) return;
  var d = load(emv2.region, emv2.abbr);
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  var wrap = $e('emv2-wrap');

  wrap.classList.toggle('viewer', !admin);
  $e('emv2-subform').hidden = !admin;
  $e('emv2-hint').textContent = admin
    ? '선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.'
    : '선수 이름을 클릭하면 프로필이 열립니다.';

  wrap.style.setProperty('--team', emv2.color||'#8fef5b');

  var logo = $e('emv2-logo');
  logo.src = emv2.logo||'';
  logo.alt = emv2.name||'';
  var nameEl = $e('emv2-teamname');
  nameEl.textContent = emv2.name||emv2.abbr||'';
  nameEl.style.fontSize = (emv2.name||'').length > 16 ? 'clamp(14px, 2.6vw, 34px)' : '';
  $e('emv2-regionlabel').textContent = (emv2.region||'').toUpperCase()+' / '+(emv2.abbr||'');

  var cnt = d.main.filter(Boolean).length;
  $e('emv2-count').textContent = pad(cnt);
  $e('emv2-maincount').textContent = 'STARTING FIVE / '+pad(cnt);
  $e('emv2-subcount').textContent = 'RESERVE / '+pad(d.sub.length);
  $e('emv2-capbars').querySelectorAll('i').forEach(function(el,i){ el.classList.toggle('filled', i<cnt); });

  var sw = $e('emv2-swap');
  if (emv2.pending) {
    var pp = findP(emv2.pending);
    sw.hidden = false;
    sw.innerHTML = '<span>'+esc(pp?pp.name:'')+'을(를) 올릴 자리를 선택하세요.</span><button data-action="cancel">취소</button>';
  } else { sw.hidden = true; sw.innerHTML=''; }

  var mainEl = $e('emv2-mainrows');
  mainEl.classList.toggle('choosing', !!emv2.pending);
  mainEl.innerHTML = d.main.map(function(p,i){
    if(!p) return '<div class="vacant"><span class="idx">'+pad(i+1)+'</span> 빈 메인 슬롯 <span style="margin-left:auto">—</span></div>';
    return mkRow(p,i,false,admin);
  }).join('');

  var subEl = $e('emv2-subrows');
  subEl.innerHTML = d.sub.length
    ? d.sub.map(function(p,i){ return mkRow(p,i,true,admin); }).join('')
    : '<div class="empty">등록된 서브 선수가 없습니다.</div>';

  renderProfile(admin, d);
}

function mkRow(p, i, isSub, admin) {
  var sel = p.id===emv2.selected ? ' selected':'';
  var idx = isSub ? 'R'+pad(i+1) : pad(i+1);
  var mv  = admin ? '<button class="move" data-action="'+(isSub?'up':'down')+'" data-id="'+p.id+'">'+(isSub?'↑':'↓')+'</button>' : '';
  var dl  = (admin&&isSub) ? '<button class="del" data-action="remove" data-id="'+p.id+'">×</button>' : '';
  return '<div class="player'+sel+'">'+
    '<button class="openplayer" data-action="select" data-id="'+p.id+'" aria-label="'+esc(p.name)+'">'+
      '<span class="idx">'+idx+'</span><span class="pname">'+esc(p.name)+'</span>'+
    '</button>'+mv+dl+'</div>';
}

function renderProfile(admin, d) {
  var det = $e('emv2-detail');
  if (!emv2.selected) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var p = findP(emv2.selected);
  if (!p) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var d2 = load(emv2.region, emv2.abbr);
  var isMain = d2.main.some(function(x){ return x&&x.id===p.id; });
  var mi = isMain ? d2.main.findIndex(function(x){ return x&&x.id===p.id; }) : -1;
  var roleLabel = isMain ? 'MAIN ROSTER / '+pad(mi+1) : 'RESERVE ROSTER';

  var idFields = admin
    ? '<div><label for="emv2-country">국적 / NATIONALITY</label><input class="field" id="emv2-country" data-field="country" value="'+esc(p.country)+'" placeholder="미등록" maxlength="60"></div>'+
      '<div><label for="emv2-real">본명 / REAL NAME</label><input class="field" id="emv2-real" data-field="real" value="'+esc(p.real)+'" placeholder="미등록" maxlength="80"></div>'
    : '<div><label>국적 / NATIONALITY</label><div class="read-field">'+esc(p.country||'미등록')+'</div></div>'+
      '<div><label>본명 / REAL NAME</label><div class="read-field">'+esc(p.real||'미등록')+'</div></div>';

  var renSec = admin
    ? '<details class="extra"><summary>선수 이름 관리</summary><label for="emv2-rename">선수 이름</label><input id="emv2-rename" class="field" data-field="name" value="'+esc(p.name)+'" maxlength="40"></details>'
    : '';

  var titHTML = (p.titles&&p.titles.length)
    ? p.titles.map(function(s,i){
        return '<div class="titleitem"><span>◇</span>'+esc(s)+
          (admin?'<button data-action="deltitle" data-index="'+i+'">×</button>':'')+
        '</div>';
      }).join('')
    : '<div class="trophyempty">등록된 우승 기록이 없습니다.</div>';

  var trophyAdd = admin
    ? '<form class="addform" id="emv2-tform"><input class="field" id="emv2-tinput" placeholder="대회 이름 입력..." maxlength="100" required><button class="add" type="submit">＋ 추가</button></form>'
    : '';

  det.innerHTML =
    '<div class="profilehero">'+
      '<img class="watermark" src="'+esc(emv2.logo||'')+'" alt="">'+
      '<div class="role"><i></i>'+roleLabel+'</div>'+
      '<h3>'+esc(p.name)+'</h3>'+
      '<div class="teamtxt">'+esc(emv2.name||emv2.abbr||'')+' / EMEA</div>'+
    '</div>'+
    '<div class="identity">'+idFields+'</div>'+
    renSec+
    '<div class="trophy">'+
      '<h4><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 3h8v8a4 4 0 0 1-8 0V3ZM8 5H4v2a5 5 0 0 0 4 5M16 5h4v2a5 5 0 0 1-4 5M12 15v5M8 21h8"/></svg>우승 기록<span class="en">CHAMPIONSHIPS</span></h4>'+
      '<div class="titles">'+titHTML+'</div>'+trophyAdd+
    '</div>';

  if (admin) {
    det.querySelectorAll('input[data-field]').forEach(function(inp) {
      inp.addEventListener('input', function() {
        if (inp.dataset.field !== 'name') {
          var d3 = load(emv2.region, emv2.abbr);
          var t = d3.main.concat(d3.sub).find(function(x){ return x&&x.id===p.id; });
          if (t) { t[inp.dataset.field]=inp.value; save(emv2.region, emv2.abbr, d3); }
        }
      });
      inp.addEventListener('change', function() {
        if (inp.dataset.field==='name') updateName(p, inp.value);
      });
    });
    var tf = $e('emv2-tform');
    if (tf) tf.addEventListener('submit', function(e) {
      e.preventDefault();
      var v = $e('emv2-tinput').value.trim(); if (!v) return;
      var d3 = load(emv2.region, emv2.abbr);
      var t = d3.main.concat(d3.sub).find(function(x){ return x&&x.id===p.id; });
      if (t) { if(!t.titles) t.titles=[]; t.titles.push(v); save(emv2.region, emv2.abbr, d3); render(); }
    });
  }

  det.querySelectorAll('[data-action="deltitle"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var idx = Number(btn.dataset.index);
      var d3 = load(emv2.region, emv2.abbr);
      var t = d3.main.concat(d3.sub).find(function(x){ return x&&x.id===p.id; });
      if (t&&t.titles) { t.titles.splice(idx,1); save(emv2.region, emv2.abbr, d3); render(); }
    });
  });
}

function updateName(p, newName) {
  newName = newName.trim(); if (!newName) return;
  var d = load(emv2.region, emv2.abbr);
  var all = d.main.concat(d.sub);
  if (all.some(function(x){ return x&&x.id!==p.id&&x.name.toLowerCase()===newName.toLowerCase(); })) {
    var inp = $e('emv2-rename'); if (inp) inp.value = p.name;
    say('중복된 이름은 사용할 수 없습니다.'); return;
  }
  var t = all.find(function(x){ return x&&x.id===p.id; });
  if (!t) return;
  t.name = newName; save(emv2.region, emv2.abbr, d); render(); say('선수 이름을 변경했습니다.');
}

function promote(id) {
  var d = load(emv2.region, emv2.abbr);
  var p = d.sub.find(function(x){ return x&&x.id===id; }); if (!p) return;
  var ei = d.main.indexOf(null);
  if (ei < 0) {
    emv2.pending = id; render(); say('메인 5명이 모두 등록되어 있습니다. 교체할 선수를 선택하세요.'); return;
  }
  d.sub = d.sub.filter(function(x){ return x!==p; });
  d.main[ei] = p; emv2.selected = id; emv2.pending = null;
  save(emv2.region, emv2.abbr, d); render(); say(p.name+' 선수가 메인 로스터로 이동했습니다.');
}

/* ── 이벤트 ── */
document.addEventListener('click', function(e) {
  var btn = e.target.closest('[data-action]');
  if (!btn || !btn.closest('#emv2-frame')) return;
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  if (!admin && btn.dataset.action !== 'select') return;
  var id = Number(btn.dataset.id);
  var d = load(emv2.region, emv2.abbr);

  switch (btn.dataset.action) {
    case 'cancel':
      emv2.pending = null; render(); say(''); break;

    case 'select':
      if (emv2.pending) {
        var inc = d.main.concat(d.sub).find(function(x){ return x&&x.id===emv2.pending; });
        var tp  = d.main.find(function(x){ return x&&x.id===id; });
        if (inc && tp) {
          var ti = d.main.indexOf(tp);
          d.sub = d.sub.filter(function(x){ return x!==inc; });
          d.sub.push(tp); d.main[ti]=inc;
          emv2.selected=inc.id; emv2.pending=null;
          save(emv2.region, emv2.abbr, d); render(); say(inc.name+' ↔ '+tp.name+' 교체 완료');
        }
      } else {
        emv2.selected = id; render();
        if (window.matchMedia('(max-width:760px)').matches) {
          var pr = $e('emv2-profile');
          if (pr) pr.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
      break;

    case 'down': {
      var dp = d.main.find(function(x){ return x&&x.id===id; }); if (!dp) break;
      d.main[d.main.indexOf(dp)] = null; d.sub.push(dp); emv2.pending=null;
      save(emv2.region, emv2.abbr, d); render(); say(dp.name+' 선수가 서브로 이동했습니다.'); break;
    }

    case 'up': promote(id); break;

    case 'remove': {
      var rp = d.sub.find(function(x){ return x&&x.id===id; }); if (!rp) break;
      if (!confirm(rp.name+' 선수를 서브 명단에서 삭제할까요?')) break;
      d.sub = d.sub.filter(function(x){ return x!==rp; });
      if (emv2.selected===id) emv2.selected=null;
      if (emv2.pending===id) emv2.pending=null;
      save(emv2.region, emv2.abbr, d); render(); say(rp.name+' 삭제 완료'); break;
    }
  }
});

$e('emv2-subform').addEventListener('submit', function(e) {
  e.preventDefault();
  if (!(window.vctIsAdmin && window.vctIsAdmin())) return;
  var n = $e('emv2-subname').value.trim(); if (!n) return;
  var d = load(emv2.region, emv2.abbr);
  if (d.main.concat(d.sub).some(function(p){ return p&&p.name.toLowerCase()===n.toLowerCase(); })) {
    say('이미 등록된 선수입니다.'); return;
  }
  d.sub.push(emv2Person(n)); save(emv2.region, emv2.abbr, d);
  $e('emv2-subname').value=''; render(); say(n+' 선수를 추가했습니다.');
});

$e('emv2-hideprofile').addEventListener('click', function() { emv2.selected=null; render(); });

$e('emv2-overlay').addEventListener('click', function(e) {
  if (e.target === $e('emv2-overlay')) closeModal();
});
$e('emv2-close').addEventListener('click', closeModal);
document.addEventListener('keydown', function(e) {
  if (e.key==='Escape' && !$e('emv2-overlay').hidden) closeModal();
});

function closeModal() {
  $e('emv2-overlay').hidden = true;
  document.body.classList.remove('emv2-open');
  emv2.abbr=null; emv2.name=null; emv2.logo=null; emv2.region=null;
  emv2.selected=null; emv2.pending=null;
}

/* ── 공개 API ── */
window.openRosterEmea = function(abbr, name, logoUrl, region, color) {
  emv2.abbr   = abbr;
  emv2.name   = name;
  emv2.logo   = logoUrl||'';
  emv2.region = region;
  emv2.color  = color||'#8fef5b';

  var d = load(region, abbr);
  var first = d.main.find(Boolean) || d.sub[0];
  emv2.selected = first ? first.id : null;
  emv2.pending  = null;

  render(); say('');
  $e('emv2-overlay').hidden = false;
  document.body.classList.add('emv2-open');
};

})();
