/**
 * roster-v2-modal.js
 * preview.html 디자인 그대로 모달 오버레이로 적용
 * API: window.openRosterV2(abbr, name, logoUrl, region, color)
 * 저장: vct27_roster_v2_{REGION}_{ABBR} (person objects)
 *       vct27_roster_{REGION}_{ABBR}    (match page 호환 strings)
 */
(function () {

/* ── CSS: preview.html 그대로, .rv2m 스코프 ── */
var CSS = `
.rv2m-overlay {
  position: fixed; inset: 0; z-index: 900;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.72);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  padding: 16px;
}
.rv2m-overlay[hidden] { display: none !important; }

.rv2m {
  color-scheme: dark;
  --team: #ee7296;
  --a: #56f4e4;
  --purple: #a28aef;
  --line: #30525d;
  --ink: #e8f5f7;
  --muted: #9db4c1;
  --mono: ui-monospace, SFMono-Regular, Consolas, monospace;
  width: 100%;
  max-width: 1100px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  font: 14px Inter, 'Noto Sans KR', system-ui, sans-serif;
  color: var(--ink);
}
.rv2m * { box-sizing: border-box; }
.rv2m [hidden] { display: none !important; }
.rv2m button, .rv2m input { font: inherit; }
.rv2m button { cursor: pointer; color: inherit; border: 0; }
.rv2m button:focus-visible, .rv2m input:focus-visible { outline: 2px solid var(--a); outline-offset: 3px; }
.rv2m button:disabled { opacity: .35; cursor: not-allowed; }

.rv2m .frame {
  position: relative;
  border: 1px solid #385963;
  background: #0b1420;
  box-shadow: 0 28px 90px #0008, 0 0 45px #4cf2df09;
  animation: rv2appear .45s ease-out;
  overflow: hidden;
}
.rv2m .frame:before {
  content: ''; position: absolute; top: 0; left: 0;
  width: 24%; height: 3px;
  background: linear-gradient(90deg, #b6fff6, #38e4d7 60%, transparent);
  z-index: 4;
}
.rv2m .frame:after {
  content: ''; position: absolute; bottom: 0; right: 0;
  width: 19%; height: 2px;
  background: linear-gradient(90deg, transparent, #b293ff);
  pointer-events: none;
}

.rv2m .hero {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: 185px; display: flex; align-items: center;
  padding: 30px 34px; gap: 0;
  background: linear-gradient(105deg, color-mix(in srgb, var(--team) 22%, #10212f), #0c2d37 47%, #14162c 100%);
  border-bottom: 1px solid #43828a;
}
.rv2m .hero:before {
  content: ''; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(105deg, transparent 0 46%, #65fff20a 46.2% 47%, transparent 47.2% 49%, #65fff210 49.2% 61%, transparent 61.2%),
              repeating-linear-gradient(115deg, transparent 0 23px, #80e7df0d 24px 25px);
  mask-image: linear-gradient(90deg, transparent 17%, black 65%);
}
.rv2m .hero-water {
  position: absolute; right: 1%; top: -40px;
  width: 53%; height: 270px; z-index: -1; opacity: .9; pointer-events: none;
}
.rv2m .hero-water .orbit { transform-origin: 310px 145px; animation: rv2spin 27s linear infinite; }
.rv2m .hero-water .signal { stroke-dasharray: 40 580; animation: rv2travel 6s linear infinite; filter: drop-shadow(0 0 4px #79fff4); }
.rv2m .hero-water .signal2 { stroke-dasharray: 24 596; animation: rv2travel 8.5s linear infinite reverse; }

.rv2m .hero-crest {
  flex: 0 0 111px; height: 111px; margin-right: 26px;
  position: relative; display: grid; place-items: center;
  background: linear-gradient(145deg, color-mix(in srgb, var(--team) 22%, #23313b), #0a1722 90%);
  clip-path: polygon(0 0, 82% 0, 100% 18%, 100% 100%, 18% 100%, 0 82%);
  border: 1px solid #5d777e;
}
.rv2m .hero-crest:before {
  content: ''; position: absolute; inset: 4px;
  border: 1px solid color-mix(in srgb, var(--team) 60%, transparent);
  clip-path: polygon(0 0, 83% 0, 100% 17%, 100% 100%, 17% 100%, 0 83%);
  pointer-events: none;
}
.rv2m .hero-crest:after {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(115deg, transparent 37%, #e2fff61c 49%, transparent 61%);
  animation: rv2crest 8s ease-in-out infinite; pointer-events: none;
}
.rv2m .hero-logo {
  width: 80px; height: 80px; margin: 0; z-index: 1;
  object-fit: contain; filter: drop-shadow(0 4px 12px #0005);
}
.rv2m .hero-text { z-index: 1; min-width: 0; }
.rv2m .eyebrow { font: 700 10px var(--mono); letter-spacing: .27em; color: var(--a); }
.rv2m .hero h1 {
  font-size: clamp(34px, 5.3vw, 60px); font-weight: 950;
  letter-spacing: -.055em; line-height: 1.04; margin: 8px 0 10px;
  text-transform: uppercase; text-shadow: 0 3px 18px #0005;
}
.rv2m .hero .sub { color: #c0d1d7; font-size: 12px; letter-spacing: .09em; }
.rv2m .capacity {
  margin-left: auto; align-self: center; z-index: 1;
  position: relative; padding: 11px 10px 25px 18px;
  min-width: 112px;
  background: linear-gradient(110deg, #0b1824b0, #0c16245c);
  border-left: 1px solid #4b9294;
  clip-path: polygon(0 0, 100% 0, 100% 85%, 86% 100%, 0 100%);
  text-align: right;
}
.rv2m .capacity b { font-size: 49px; letter-spacing: -.08em; line-height: .9; font-weight: 900; color: #c8fff5; display: block; }
.rv2m .capacity span { font: 10px var(--mono); letter-spacing: .12em; color: #8bb5b9; line-height: 1.6; display: block; }
.rv2m .cap-bars { position: absolute; bottom: 10px; left: 18px; right: 12px; display: flex; gap: 4px; }
.rv2m .cap-bars i { height: 5px; flex: 1; background: #294350; transform: skewX(-20deg); }
.rv2m .cap-bars i.filled { background: var(--team); box-shadow: 0 0 6px color-mix(in srgb, var(--team) 30%, transparent); animation: rv2slot 5s ease-in-out infinite; animation-delay: calc(var(--i)*-.25s); }
.rv2m .close {
  position: absolute; right: 13px; top: 12px;
  width: 29px; height: 29px; background: #0b1821a8;
  border: 1px solid #35515c; font-size: 20px; line-height: 1; z-index: 3; color: #bacbd2;
}
.rv2m .close:hover { color: #fff; border-color: var(--a); }

.rv2m .hero-graphic {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: -1;
}
.rv2m .hero-graphic .sweep { animation: rv2dash 9s linear infinite; stroke-dasharray: 65 560; }
.rv2m .hero-graphic .sweep.purple { animation-duration: 12s; animation-direction: reverse; }
.rv2m .hero-graphic .dot { animation: rv2breathe 4s ease-in-out infinite; }

.rv2m .layout {
  display: grid; grid-template-columns: 1.12fr 1fr; min-height: 530px;
  background: linear-gradient(145deg, #0d1b28, #0b141e 65%);
}
.rv2m .roster { padding: 27px 26px 26px; border-right: 1px solid #263c48; }
.rv2m .sectionhead {
  display: flex; align-items: center; gap: 9px;
  padding-bottom: 8px; border-bottom: 1px solid #28444f; margin-bottom: 12px;
}
.rv2m .sectionhead .mark {
  width: 15px; height: 13px;
  clip-path: polygon(30% 0, 65% 0, 35% 100%, 0 100%, 30% 0, 100% 0, 70% 100%, 42% 100%, 72% 0);
  background: var(--a);
}
.rv2m .sectionhead h2 { font-size: 16px; font-weight: 800; margin: 0; letter-spacing: -.02em; }
.rv2m .sectionhead .en { font: 10px var(--mono); color: #8baeb7; letter-spacing: .1em; margin-left: auto; }
.rv2m .rows { display: grid; gap: 7px; }
.rv2m .player {
  display: grid; grid-template-columns: minmax(0,1fr) 40px;
  min-height: 53px; border: 1px solid #304b59;
  background: linear-gradient(105deg, #172b39, #101e2b 58%, #0d1926);
  position: relative; transition: background .2s, border-color .2s;
}
.rv2m .player:hover { border-color: #61aeb2; }
.rv2m .player.selected {
  border-color: #59c9c0;
  background: linear-gradient(108deg, #20585b, #15333e 48%, #102330 86%);
  box-shadow: inset 0 0 22px #55edda0b, 0 0 14px #4cf2e009;
}
.rv2m .player.selected:before {
  content: ''; position: absolute; left: -1px; top: -1px; bottom: -1px;
  width: 3px; background: var(--a); box-shadow: 0 0 10px #4ce7da70;
}
.rv2m .player.selected:after {
  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px;
  background: linear-gradient(90deg, transparent, #b5fff7, transparent);
  width: 36%; animation: rv2rowshine 4.8s ease-in-out infinite;
}
.rv2m .player.selected .openplayer:after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(122deg, transparent 0 13px, #7ef9ef0d 13px 14px);
  mask-image: linear-gradient(90deg, transparent 55%, black);
}
.rv2m .openplayer {
  display: flex; align-items: center; gap: 13px;
  background: none; padding: 0 12px 0 0; text-align: left; min-width: 0;
  position: relative; overflow: hidden;
}
.rv2m .idx {
  display: grid; place-items: center; align-self: stretch;
  flex: 0 0 46px; min-width: 46px;
  font: 700 15px var(--mono); letter-spacing: -.05em; color: #8eb6c0;
  background: linear-gradient(120deg, #25414c, #172a37);
  clip-path: polygon(0 0, 100% 0, 100% 65%, 72% 100%, 0 100%);
  position: relative;
}
.rv2m .idx:after {
  content: ''; position: absolute; width: 15px; height: 2px;
  bottom: 7px; left: 6px; background: #5b8a96;
}
.rv2m .player.selected .idx { background: linear-gradient(135deg, #63fae6, #2a9b9c); color: #092d36; }
.rv2m .player.selected .idx:after { background: #0e5459; }
.rv2m .pname { font-size: 19px; font-weight: 850; letter-spacing: -.035em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rv2m .openplayer .arrow { margin-left: auto; color: #9cb5c2; font-size: 16px; }
.rv2m .player.selected .arrow { color: #a9fff2; }
.rv2m .move {
  background: linear-gradient(145deg, #192e3a, #101d29);
  border-left: 1px solid #2b434e; color: #a5d4da; font-size: 21px;
  transition: background .2s, color .2s;
}
.rv2m .move:hover { background: #24575c; color: #e0fffc; }
.rv2m .vacant {
  display: flex; align-items: center; gap: 13px; min-height: 53px;
  border: 1px dashed #314956; padding: 0 12px 0 0;
  color: #7b9aa8; background: #0b1923; font-size: 13px;
}
.rv2m .vacant .idx { background: linear-gradient(120deg, #1e3540, #131f2b); }
.rv2m .subhead { margin-top: 23px; }
.rv2m .subhead .mark { background: #a69ae3; }
.rv2m .subrows .player {
  grid-template-columns: minmax(0,1fr) 40px 31px;
  background: #111b28;
}
.rv2m .subrows .player .idx { background: linear-gradient(130deg, #302b4c, #1b2436); color: #b9addf; }
.rv2m .subrows .player.selected .idx { background: linear-gradient(130deg, #a99be6, #6f6caa); color: #151b2b; }
.rv2m .subrows .player.selected { border-color: #a296df; }
.rv2m .del { background: none; border-left: 1px solid #293846; color: #87919d; font-size: 18px; }
.rv2m .del:hover { color: #ff9ba4; }
.rv2m .empty { padding: 13px 12px; border: 1px dashed #304450; color: #8295a3; font-size: 12px; }
.rv2m .addform { display: flex; gap: 7px; margin-top: 10px; }
.rv2m .field { min-width: 0; width: 100%; border: 1px solid #38505e; background: #101b28; color: #e6f2f7; padding: 10px 12px; outline: none; }
.rv2m .field::placeholder { color: #8293a1; }
.rv2m .field:focus { border-color: var(--a); }
.rv2m .add { background: linear-gradient(120deg, #24535a, #15333e); border: 1px solid #508e90; color: #adfff4; padding: 9px 15px; font-size: 12px; font-weight: 800; white-space: nowrap; }
.rv2m .add:hover { background: #25565c; }
.rv2m .msg { min-height: 18px; color: #a1e9de; font-size: 12px; margin-top: 10px; line-height: 1.5; }
.rv2m .hint { font-size: 11px; color: #8198a5; line-height: 1.6; margin: 14px 0 0; }

.rv2m .swapbox {
  border: 1px solid #58918f; border-left: 3px solid var(--a);
  background: #173039; padding: 10px 12px; margin: 0 0 10px;
  font-size: 12px; color: #cff8ee; display: flex; align-items: center; gap: 8px;
}
.rv2m .swapbox button { margin-left: auto; background: transparent; color: #b4d7da; text-decoration: underline; white-space: nowrap; }
.rv2m .choosing .player:not(.selected) { border-color: #5a8f8e; }
.rv2m .choosing .player .openplayer { animation: rv2choose 2s ease-in-out infinite; }

.rv2m .profile {
  padding: 27px 26px 27px; position: relative;
  background: radial-gradient(ellipse at 100% 0%, #34304a5c, transparent 53%), #0d1824;
}
.rv2m .profile .sectionhead { margin-bottom: 12px; }
.rv2m .profile-close { margin-left: auto; background: none; color: #8196a7; font-size: 20px; padding: 0 4px; }
.rv2m .profile-close:hover { color: white; }
.rv2m .profilehero {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: 158px; padding: 24px 21px;
  background: linear-gradient(111deg, color-mix(in srgb, var(--team) 23%, #172535), #173847 58%, #19253b);
  border: 1px solid #587680;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 13px), calc(100% - 13px) 100%, 0 100%);
  animation: rv2appear .35s ease-out;
}
.rv2m .profilehero:before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(110deg, transparent 36%, #d2fff411 47%, #94fff527 50%, transparent 64%);
  transform: translateX(-110%); animation: rv2scan 6s infinite; pointer-events: none;
}
.rv2m .profilehero:after {
  content: ''; position: absolute; bottom: 0; left: 0;
  width: 55%; height: 3px; background: linear-gradient(90deg, #4bf5e0, transparent); opacity: .8;
}
.rv2m .watermark {
  position: absolute; right: 12px; top: 10px;
  width: 154px; height: 138px; object-fit: contain; opacity: .18; z-index: -1;
}
.rv2m .role { display: flex; align-items: center; gap: 7px; font: 10px var(--mono); letter-spacing: .12em; color: #c0f4ec; position: relative; z-index: 1; }
.rv2m .role i { width: 6px; height: 6px; background: var(--a); transform: rotate(45deg); animation: rv2breathe 3s ease-in-out infinite; }
.rv2m .profilehero h3 {
  font-size: clamp(34px, 4.3vw, 48px); letter-spacing: -.055em; line-height: 1.08;
  margin: 12px 0 7px; font-weight: 950; overflow-wrap: anywhere;
  position: relative; z-index: 1; text-shadow: 0 2px 15px #0003;
}
.rv2m .profilehero .teamtxt { font: 10px var(--mono); letter-spacing: .16em; color: #b2b7c7; position: relative; z-index: 1; padding-right: 60px; }
.rv2m .profile-orbit {
  position: absolute; right: -22px; top: -29px;
  width: 215px; height: 215px; pointer-events: none; z-index: -1; opacity: .64;
}
.rv2m .profile-orbit .turn { transform-origin: 100px 100px; animation: rv2spin 24s linear infinite reverse; }
.rv2m .profile-orbit .turn2 { transform-origin: 100px 100px; animation: rv2spin 18s linear infinite; }
.rv2m .profile-code { position: absolute; right: 12px; bottom: 12px; font: 9px var(--mono); letter-spacing: .12em; color: #8ba7bb; z-index: 1; }
.rv2m .identity { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 19px; }
.rv2m .identity label, .rv2m .extra label { display: block; font-size: 11px; color: #a4bac4; margin-bottom: 6px; }
.rv2m .identity .field { border-left: 2px solid #49757d; background: linear-gradient(100deg, #1b303c, #131f2b); min-height: 43px; font-size: 14px; font-weight: 650; }
.rv2m .extra { margin-top: 12px; }
.rv2m .extra .field { padding: 8px 10px; font-size: 13px; }
.rv2m .extra summary { cursor: pointer; font-size: 11px; color: #94aab5; margin-bottom: 10px; }
.rv2m .trophy { margin-top: 23px; padding-top: 17px; border-top: 1px solid #3c444b; }
.rv2m .trophy h4 { margin: 0; font-size: 14px; font-weight: 800; display: flex; align-items: center; gap: 8px; color: #f2dec2; }
.rv2m .trophy h4 svg { width: 18px; height: 18px; color: #cbb583; }
.rv2m .trophy .en { margin-left: auto; font: 9px var(--mono); color: #8299a4; letter-spacing: .1em; }
.rv2m .titles { margin-top: 13px; display: grid; gap: 6px; }
.rv2m .titleitem {
  display: flex; align-items: center; gap: 9px; padding: 9px 10px;
  border-left: 3px solid #cdb276;
  background: linear-gradient(95deg, #483b2766, #19242e);
  color: #e0d6be; font-size: 13px; overflow-wrap: anywhere;
}
.rv2m .titleitem button { margin-left: auto; background: none; color: #b4a9a0; font-size: 17px; }
.rv2m .trophyempty { font-size: 12px; color: #92a1ad; padding: 14px 10px; border: 1px dashed #544b3b; background: linear-gradient(110deg, #c0a36b08, transparent); }
.rv2m .trophy .add { background: linear-gradient(110deg, #413624, #272b2d); border-color: #796547; color: #f3d99c; }
.rv2m .trophy .add:hover { background: #514631; }
.rv2m .foot {
  position: relative; display: flex; justify-content: space-between; gap: 12px;
  padding: 12px 26px;
  background: linear-gradient(90deg, #122b34, #0c1723 45%, #241f35);
  border-top: 1px solid #3d6770;
  font: 10px var(--mono); color: #7d9ba7; letter-spacing: .06em;
}
.rv2m .foot .bars { display: flex; gap: 4px; }
.rv2m .bars i { width: 14px; height: 4px; background: #58d9d4; transform: skewX(-25deg); animation: rv2breathe 4s infinite; animation-delay: calc(var(--i)*-.32s); }
.rv2m .bars i:nth-child(n+4) { background: #a897e9; }
.rv2m .profileempty { display: grid; place-items: center; min-height: 310px; color: #8aa0ad; font-size: 13px; border: 1px dashed #334956; }

.rv2m.viewer .player, .rv2m.viewer .subrows .player { grid-template-columns: minmax(0,1fr); }
.rv2m.viewer .read-field { display: flex; align-items: center; overflow-wrap: anywhere; cursor: default; }

@keyframes rv2spin { to { transform: rotate(360deg); } }
@keyframes rv2travel { to { stroke-dashoffset: -620; } }
@keyframes rv2scan { 0%,30% { transform: translateX(-110%); } 75%,100% { transform: translateX(110%); } }
@keyframes rv2breathe { 0%,100% { opacity: .35; } 50% { opacity: 1; } }
@keyframes rv2rowshine { 0%,100% { transform: translateX(0); opacity: 0; } 25% { opacity: .7; } 75% { transform: translateX(150%); opacity: .7; } }
@keyframes rv2appear { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes rv2dash { to { stroke-dashoffset: -625; } }
@keyframes rv2crest { 0%,22% { transform: translateX(-105%); } 65%,100% { transform: translateX(105%); } }
@keyframes rv2slot { 0%,100% { opacity: .55; } 45% { opacity: 1; } }
@keyframes rv2choose { 50% { background-color: #50f4e416; } }

@media (max-width: 760px) {
  .rv2m .hero { min-height: 155px; padding: 23px 17px; }
  .rv2m .hero-crest { flex-basis: 76px; height: 76px; margin-right: 14px; }
  .rv2m .hero-logo { width: 57px; height: 57px; }
  .rv2m .hero h1 { font-size: 34px; }
  .rv2m .hero-water { right: -22%; width: 77%; opacity: .55; }
  .rv2m .hero .capacity { padding: 8px 7px 22px 9px; min-width: 80px; }
  .rv2m .capacity b { font-size: 33px; }
  .rv2m .cap-bars { left: 9px; right: 7px; }
  .rv2m .layout { grid-template-columns: 1fr; }
  .rv2m .roster { border-right: 0; border-bottom: 1px solid #263c48; padding: 20px 17px; }
  .rv2m .profile { padding: 20px 17px; }
  .rv2m .foot { padding: 12px 17px; }
}
@media (max-width: 450px) {
  .rv2m .hero .capacity { display: none; }
  .rv2m .hero h1 { font-size: 30px; }
  .rv2m .identity { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .rv2m *, .rv2m *:before, .rv2m *:after { animation: none !important; transition: none !important; }
}
`;

var styleEl = document.createElement('style');
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

/* ── HTML ── */
document.body.insertAdjacentHTML('beforeend', [
'<div id="rv2-overlay" class="rv2m-overlay" hidden>',
'<div class="rv2m" id="rv2-wrap">',
'<article class="frame" id="rv2-frame">',
'<header class="hero">',
'<svg class="hero-graphic" viewBox="0 0 1100 185" preserveAspectRatio="none" aria-hidden="true">',
'<defs>',
'<linearGradient id="rv2rib" x1="0" y1="1" x2="1" y2="0">',
'<stop stop-color="#1bdbcf" stop-opacity=".02"/><stop offset=".48" stop-color="#46dcd9" stop-opacity=".3"/><stop offset="1" stop-color="#9a78f1" stop-opacity=".23"/>',
'</linearGradient>',
'<linearGradient id="rv2gl">',
'<stop stop-color="#5fffee" stop-opacity="0"/><stop offset=".65" stop-color="#8cfff4"/><stop offset="1" stop-color="#c1a6ff" stop-opacity=".35"/>',
'</linearGradient>',
'</defs>',
'<path d="M380 185L670 0H745L480 185Z" fill="url(#rv2rib)" opacity=".27"/>',
'<path d="M448 185L750 0H779L512 185Z" fill="#54ead8" opacity=".045"/>',
'<path d="M530 185L905 0H950L610 185Z" fill="#9c7fe8" opacity=".06"/>',
'<g fill="none" stroke-width="1">',
'<path d="M405 161H480L517 124H571L611 83H669" stroke="#55b9bf" opacity=".34"/>',
'<path d="M560 183H651L704 130H742L785 86H837" stroke="#71e8df" opacity=".32"/>',
'<path d="M405 161H480L517 124H571L611 83H669" stroke="url(#rv2gl)" class="sweep" stroke-width="1.6"/>',
'<path d="M560 183H651L704 130H742L785 86H837" stroke="#bdadff" class="sweep purple" stroke-width="1.5"/>',
'</g>',
'<g fill="#8affed"><circle class="dot" cx="517" cy="124" r="2.4"/><circle class="dot" cx="704" cy="130" r="2" style="animation-delay:-2s"/></g>',
'<path d="M0 181H162L175 168H237" stroke="#64e3d6" stroke-opacity=".45" fill="none"/>',
'<g fill="#87fff0" opacity=".65"><path d="M12 8h19l-6 5H12Z"/><path d="M35 8h10l-6 5H29Z"/></g>',
'</svg>',
'<svg class="hero-water" viewBox="0 0 500 280" aria-hidden="true">',
'<defs><linearGradient id="rv2wv">',
'<stop stop-color="#40e9d9" stop-opacity="0"/><stop offset=".35" stop-color="#45cfc5"/><stop offset="1" stop-color="#a28aef" stop-opacity=".6"/>',
'</linearGradient></defs>',
'<g fill="none" stroke="#59c5c4" opacity=".23">',
'<circle cx="310" cy="145" r="88"/><circle cx="310" cy="145" r="114" stroke-dasharray="2 7"/>',
'<circle cx="310" cy="145" r="127" stroke-dasharray="1 5"/>',
'<path d="M310 13V28M310 263V278M178 145H193M427 145H442"/>',
'</g>',
'<g class="orbit" fill="none" stroke="#69f1df" stroke-width="2" opacity=".8">',
'<circle cx="310" cy="145" r="115" stroke-dasharray="55 100 16 160 22 370"/>',
'<circle cx="310" cy="145" r="96" stroke-dasharray="17 150 54 380"/>',
'</g>',
'<g fill="none" stroke="url(#rv2wv)">',
'<path d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke-width="2.3"/>',
'<path d="M0 227C121 275 178 187 302 178S420 118 500 125" opacity=".45"/>',
'<path class="signal" d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke="#b4fff3" stroke-width="2.8"/>',
'<path class="signal2" d="M0 227C121 275 178 187 302 178S420 118 500 125" stroke="#c6a9ff" stroke-width="1.5"/>',
'</g>',
'</svg>',
'<div class="hero-crest"><img class="hero-logo" id="rv2-logo" alt=""></div>',
'<div class="hero-text">',
'<div class="eyebrow">TEAM ROSTER</div>',
'<h1 id="rv2-teamname">TEAM</h1>',
'<div class="sub">선수 명단 &middot; 2027 SEASON</div>',
'</div>',
'<div class="capacity">',
'<b id="rv2-count">00</b>',
'<span>/ 05<br>MAIN SLOTS</span>',
'<div class="cap-bars" id="rv2-capbars" aria-hidden="true">',
'<i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i>',
'</div></div>',
'<button class="close" id="rv2-close" aria-label="닫기">×</button>',
'</header>',
'<div class="layout">',
'<section class="roster">',
'<div class="sectionhead"><span class="mark"></span><h2>메인 로스터</h2><span class="en" id="rv2-maincount">STARTING FIVE / 00</span></div>',
'<div id="rv2-swap" class="swapbox" hidden></div>',
'<div class="rows" id="rv2-mainrows"></div>',
'<div class="sectionhead subhead"><span class="mark"></span><h2>서브 선수</h2><span class="en" id="rv2-subcount">RESERVE / 00</span></div>',
'<div class="rows subrows" id="rv2-subrows"></div>',
'<form class="addform" id="rv2-subform">',
'<input class="field" id="rv2-subname" placeholder="서브 선수 이름 입력..." maxlength="40" required>',
'<button class="add" type="submit">＋ 추가</button>',
'</form>',
'<div class="msg" id="rv2-msg" role="status"></div>',
'<p class="hint" id="rv2-hint">선수 이름을 클릭하면 프로필이 열립니다.</p>',
'</section>',
'<section class="profile" id="rv2-profile">',
'<div class="sectionhead"><span class="mark"></span><h2>선수 프로필</h2><span class="en">PLAYER PROFILE</span><button class="profile-close" id="rv2-hideprofile" aria-label="프로필 닫기">×</button></div>',
'<div id="rv2-detail"></div>',
'</section>',
'</div>',
'<footer class="foot">',
'<span>VCT 2027 / ROSTER</span>',
'<div class="bars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div>',
'<span id="rv2-regionlabel">REGION</span>',
'</footer>',
'</article>',
'</div>',
'</div>'
].join(''));

/* ── 상태 ── */
var rv2 = { abbr:null, name:null, logo:null, region:null, color:null, selected:null, pending:null };
var rv2NextId = 0;

function rv2Person(name, country, real) {
  return { id: ++rv2NextId, name: name||'', country: country||'', real: real||'', titles: [] };
}

var $r = function(id) { return document.getElementById(id); };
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
        d.main.forEach(function(p){ if(p&&!p.id) p.id=++rv2NextId; });
        d.sub.forEach(function(p){ if(p&&!p.id) p.id=++rv2NextId; });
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
  var d = load(rv2.region, rv2.abbr);
  return d.main.concat(d.sub).find(function(p){ return p&&p.id===id; })||null;
}

function say(s) { $r('rv2-msg').textContent = s; }

/* ── 렌더링 ── */
function render() {
  if (!rv2.abbr) return;
  var d = load(rv2.region, rv2.abbr);
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  var wrap = $r('rv2-wrap');

  wrap.classList.toggle('viewer', !admin);
  $r('rv2-subform').hidden = !admin;
  $r('rv2-hint').textContent = admin
    ? '선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.'
    : '선수 이름을 클릭하면 프로필이 열립니다.';

  wrap.style.setProperty('--team', rv2.color||'#56f4e4');

  var logo = $r('rv2-logo');
  logo.src = rv2.logo||'';
  logo.alt = rv2.name||'';
  $r('rv2-teamname').textContent = rv2.name||rv2.abbr||'';
  $r('rv2-regionlabel').textContent = (rv2.region||'')+ ' / '+(rv2.abbr||'');

  var cnt = d.main.filter(Boolean).length;
  $r('rv2-count').textContent = pad(cnt);
  $r('rv2-maincount').textContent = 'STARTING FIVE / '+pad(cnt);
  $r('rv2-subcount').textContent = 'RESERVE / '+pad(d.sub.length);
  $r('rv2-capbars').querySelectorAll('i').forEach(function(el,i){ el.classList.toggle('filled', i<cnt); });

  var sw = $r('rv2-swap');
  if (rv2.pending) {
    var pp = findP(rv2.pending);
    sw.hidden = false;
    sw.innerHTML = '<span>'+esc(pp?pp.name:'')+'을(를) 올릴 자리를 선택하세요.</span><button data-action="cancel">취소</button>';
  } else { sw.hidden = true; sw.innerHTML=''; }

  var mainEl = $r('rv2-mainrows');
  mainEl.classList.toggle('choosing', !!rv2.pending);
  mainEl.innerHTML = d.main.map(function(p,i){
    if(!p) return '<div class="vacant"><span class="idx">'+pad(i+1)+'</span> 빈 메인 슬롯 <span style="margin-left:auto">—</span></div>';
    return mkRow(p,i,false,admin);
  }).join('');

  var subEl = $r('rv2-subrows');
  subEl.innerHTML = d.sub.length
    ? d.sub.map(function(p,i){ return mkRow(p,i,true,admin); }).join('')
    : '<div class="empty">등록된 서브 선수가 없습니다.</div>';

  renderProfile(admin, d);
}

function mkRow(p, i, isSub, admin) {
  var sel = p.id===rv2.selected ? ' selected':'';
  var idx = isSub ? 'R'+pad(i+1) : pad(i+1);
  var mv  = admin ? '<button class="move" data-action="'+(isSub?'up':'down')+'" data-id="'+p.id+'">'+(isSub?'↑':'↓')+'</button>' : '';
  var dl  = (admin&&isSub) ? '<button class="del" data-action="remove" data-id="'+p.id+'">×</button>' : '';
  return '<div class="player'+sel+'">'+
    '<button class="openplayer" data-action="select" data-id="'+p.id+'" aria-label="'+esc(p.name)+'">'+
      '<span class="idx">'+idx+'</span><span class="pname">'+esc(p.name)+'</span><span class="arrow">↗</span>'+
    '</button>'+mv+dl+'</div>';
}

function renderProfile(admin, d) {
  var det = $r('rv2-detail');
  if (!rv2.selected) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var p = findP(rv2.selected);
  if (!p) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var isMain = d.main.includes(p);
  var mi = isMain ? d.main.indexOf(p) : -1;
  var roleLabel = isMain ? 'MAIN ROSTER / '+pad(mi+1) : 'RESERVE ROSTER';
  var slotLabel = isMain ? 'SLOT '+pad(mi+1) : 'RESERVE';

  var idFields = admin
    ? '<div><label for="rv2-country">국적 / NATIONALITY</label><input class="field" id="rv2-country" data-field="country" value="'+esc(p.country)+'" placeholder="미등록" maxlength="60"></div>'+
      '<div><label for="rv2-real">본명 / REAL NAME</label><input class="field" id="rv2-real" data-field="real" value="'+esc(p.real)+'" placeholder="미등록" maxlength="80"></div>'
    : '<div><label>국적 / NATIONALITY</label><div class="field read-field">'+esc(p.country||'미등록')+'</div></div>'+
      '<div><label>본명 / REAL NAME</label><div class="field read-field">'+esc(p.real||'미등록')+'</div></div>';

  var renSec = admin
    ? '<details class="extra"><summary>선수 이름 관리</summary><label for="rv2-rename">선수 이름</label><input id="rv2-rename" class="field" data-field="name" value="'+esc(p.name)+'" maxlength="40"></details>'
    : '';

  var titHTML = (p.titles&&p.titles.length)
    ? p.titles.map(function(s,i){
        return '<div class="titleitem"><span>◇</span>'+esc(s)+
          (admin?'<button data-action="deltitle" data-index="'+i+'">×</button>':'')+
        '</div>';
      }).join('')
    : '<div class="trophyempty">등록된 우승 기록이 없습니다.</div>';

  var trophyAdd = admin
    ? '<form class="addform" id="rv2-tform"><input class="field" id="rv2-tinput" placeholder="대회 이름 입력..." maxlength="100" required><button class="add" type="submit">＋ 추가</button></form>'
    : '';

  det.innerHTML =
    '<div class="profilehero">'+
      '<svg class="profile-orbit" viewBox="0 0 200 200" aria-hidden="true">'+
        '<g fill="none" stroke="#69dcd8" opacity=".28"><circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="92" stroke-dasharray="1 5"/><circle cx="100" cy="100" r="61"/></g>'+
        '<g class="turn" stroke="#79f6e5" fill="none" stroke-width="1.6"><circle cx="100" cy="100" r="83" stroke-dasharray="28 100 43 350"/><circle cx="100" cy="100" r="72" stroke-dasharray="14 65 31 342" opacity=".6"/></g>'+
        '<circle class="turn2" cx="100" cy="100" r="95" stroke="#b8a0f1" stroke-dasharray="30 120 25 422" fill="none" opacity=".66"/>'+
      '</svg>'+
      '<img class="watermark" src="'+esc(rv2.logo||'')+'" alt="">'+
      '<div class="role"><i></i>'+roleLabel+'</div>'+
      '<h3>'+esc(p.name)+'</h3>'+
      '<div class="teamtxt">'+esc(rv2.name||rv2.abbr||'')+' / '+esc(rv2.region||'')+'</div>'+
      '<span class="profile-code">'+slotLabel+'</span>'+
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
          var d2 = load(rv2.region, rv2.abbr);
          var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
          if (t) { t[inp.dataset.field]=inp.value; save(rv2.region, rv2.abbr, d2); }
        }
      });
      inp.addEventListener('change', function() {
        if (inp.dataset.field==='name') updateName(p, inp.value);
      });
    });
    var tf = $r('rv2-tform');
    if (tf) tf.addEventListener('submit', function(e) {
      e.preventDefault();
      var v = $r('rv2-tinput').value.trim(); if (!v) return;
      var d2 = load(rv2.region, rv2.abbr);
      var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
      if (t) { if(!t.titles) t.titles=[]; t.titles.push(v); save(rv2.region, rv2.abbr, d2); render(); }
    });
  }

  det.querySelectorAll('[data-action="deltitle"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var idx = Number(btn.dataset.index);
      var d2 = load(rv2.region, rv2.abbr);
      var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
      if (t&&t.titles) { t.titles.splice(idx,1); save(rv2.region, rv2.abbr, d2); render(); }
    });
  });
}

function updateName(p, newName) {
  newName = newName.trim(); if (!newName) return;
  var d = load(rv2.region, rv2.abbr);
  var all = d.main.concat(d.sub);
  if (all.some(function(x){ return x&&x.id!==p.id&&x.name.toLowerCase()===newName.toLowerCase(); })) {
    var inp = $r('rv2-rename'); if (inp) inp.value = p.name;
    say('중복된 이름은 사용할 수 없습니다.'); return;
  }
  var t = all.find(function(x){ return x&&x.id===p.id; });
  if (!t) return;
  t.name = newName; save(rv2.region, rv2.abbr, d); render(); say('선수 이름을 변경했습니다.');
}

function promote(id) {
  var d = load(rv2.region, rv2.abbr);
  var p = d.sub.find(function(x){ return x&&x.id===id; }); if (!p) return;
  var ei = d.main.indexOf(null);
  if (ei < 0) {
    rv2.pending = id; render(); say('메인 5명이 모두 등록되어 있습니다. 교체할 선수를 선택하세요.'); return;
  }
  d.sub = d.sub.filter(function(x){ return x!==p; });
  d.main[ei] = p; rv2.selected = id; rv2.pending = null;
  save(rv2.region, rv2.abbr, d); render(); say(p.name+' 선수가 메인 로스터로 이동했습니다.');
}

/* ── 이벤트 ── */
document.addEventListener('click', function(e) {
  var btn = e.target.closest('[data-action]');
  if (!btn || !btn.closest('#rv2-frame')) return;
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  if (!admin && btn.dataset.action !== 'select') return;
  var id = Number(btn.dataset.id);
  var d = load(rv2.region, rv2.abbr);

  switch (btn.dataset.action) {
    case 'cancel':
      rv2.pending = null; render(); say(''); break;

    case 'select':
      if (rv2.pending) {
        var inc = d.main.concat(d.sub).find(function(x){ return x&&x.id===rv2.pending; });
        var tp  = d.main.find(function(x){ return x&&x.id===id; });
        if (inc && tp) {
          var ti = d.main.indexOf(tp);
          d.sub = d.sub.filter(function(x){ return x!==inc; });
          d.sub.push(tp); d.main[ti]=inc;
          rv2.selected=inc.id; rv2.pending=null;
          save(rv2.region, rv2.abbr, d); render(); say(inc.name+' ↔ '+tp.name+' 교체 완료');
        }
      } else {
        rv2.selected = id; render();
        if (window.matchMedia('(max-width:760px)').matches) {
          var pr = $r('rv2-profile');
          if (pr) pr.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
      break;

    case 'down': {
      var dp = d.main.find(function(x){ return x&&x.id===id; }); if (!dp) break;
      d.main[d.main.indexOf(dp)] = null; d.sub.push(dp); rv2.pending=null;
      save(rv2.region, rv2.abbr, d); render(); say(dp.name+' 선수가 서브로 이동했습니다.'); break;
    }

    case 'up': promote(id); break;

    case 'remove': {
      var rp = d.sub.find(function(x){ return x&&x.id===id; }); if (!rp) break;
      if (!confirm(rp.name+' 선수를 서브 명단에서 삭제할까요?')) break;
      d.sub = d.sub.filter(function(x){ return x!==rp; });
      if (rv2.selected===id) rv2.selected=null;
      if (rv2.pending===id) rv2.pending=null;
      save(rv2.region, rv2.abbr, d); render(); say(rp.name+' 삭제 완료'); break;
    }
  }
});

$r('rv2-subform').addEventListener('submit', function(e) {
  e.preventDefault();
  if (!(window.vctIsAdmin && window.vctIsAdmin())) return;
  var n = $r('rv2-subname').value.trim(); if (!n) return;
  var d = load(rv2.region, rv2.abbr);
  if (d.main.concat(d.sub).some(function(p){ return p&&p.name.toLowerCase()===n.toLowerCase(); })) {
    say('이미 등록된 선수입니다.'); return;
  }
  d.sub.push(rv2Person(n)); save(rv2.region, rv2.abbr, d);
  $r('rv2-subname').value=''; render(); say(n+' 선수를 추가했습니다.');
});

$r('rv2-hideprofile').addEventListener('click', function() { rv2.selected=null; render(); });

$r('rv2-overlay').addEventListener('click', function(e) {
  if (e.target === $r('rv2-overlay')) close();
});
$r('rv2-close').addEventListener('click', close);
document.addEventListener('keydown', function(e) {
  if (e.key==='Escape' && !$r('rv2-overlay').hidden) close();
});

function close() {
  $r('rv2-overlay').hidden = true;
  document.body.classList.remove('rv2-open');
  rv2.abbr=null; rv2.name=null; rv2.logo=null; rv2.region=null;
  rv2.selected=null; rv2.pending=null;
}

/* ── 공개 API ── */
window.openRosterV2 = function(abbr, name, logoUrl, region, color) {
  rv2.abbr   = abbr;
  rv2.name   = name;
  rv2.logo   = logoUrl||'';
  rv2.region = region;
  rv2.color  = color||'#56f4e4';

  var d = load(region, abbr);
  var first = d.main.find(Boolean) || d.sub[0];
  rv2.selected = first ? first.id : null;
  rv2.pending  = null;

  render(); say('');
  $r('rv2-overlay').hidden = false;
  document.body.classList.add('rv2-open');
};

})();
