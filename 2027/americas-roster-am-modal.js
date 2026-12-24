/**
 * americas-roster-am-modal.js
 * Americas V2 오렌지 테마 로스터 모달
 * API: window.openRosterAm(abbr, name, logoUrl, region, color)
 * 저장: vct27_roster_v2_{region}_{abbr} (person objects)
 *       vct27_roster_{region}_{abbr}    (match page 호환 strings)
 */
(function () {

var CSS = `
.amrm-overlay {
  position: fixed; inset: 0; z-index: 900;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.72);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  padding: 16px;
}
.amrm-overlay[hidden] { display: none !important; }

.amrm {
  color-scheme: dark;
  --team: #ee7296;
  --a: #fa9c50;
  --purple: #f3cd86;
  --line: #583e29;
  --ink: #f8efe7;
  --muted: #c5ad99;
  --mono: ui-monospace, SFMono-Regular, Consolas, monospace;
  --bg: #140d08;
  width: 100%;
  max-width: 1100px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  font: 14px Inter, 'Noto Sans KR', system-ui, sans-serif;
  color: var(--ink);
}
.amrm * { box-sizing: border-box; }
.amrm [hidden] { display: none !important; }
.amrm button, .amrm input { font: inherit; }
.amrm button { cursor: pointer; color: inherit; border: 0; }
.amrm button:focus-visible, .amrm input:focus-visible { outline: 2px solid var(--a); outline-offset: 3px; }
.amrm button:disabled { opacity: .35; cursor: not-allowed; }

.amrm .frame {
  position: relative;
  border: 1px solid #60442d;
  background: #19110a;
  box-shadow: 0 28px 90px #0008, 0 0 45px #f9964509;
  animation: amrm-appear .45s ease-out;
  overflow: hidden;
}
.amrm .frame:before {
  content: ''; position: absolute; top: 0; left: 0;
  width: 24%; height: 3px;
  background: linear-gradient(90deg, #ffd7b6, #eb8531 60%, transparent);
  z-index: 4;
}
.amrm .frame:after {
  content: ''; position: absolute; bottom: 0; right: 0;
  width: 19%; height: 2px;
  background: linear-gradient(90deg, transparent, #ffd993);
  pointer-events: none;
}

.amrm .hero {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: 185px; display: flex; align-items: center;
  padding: 30px 34px; gap: 0;
  background: linear-gradient(105deg, color-mix(in srgb, var(--team) 22%, #25190f), #2b1a0d 47%, #231d12 100%);
  border-bottom: 1px solid #825a38;
}
.amrm .hero:before {
  content: ''; position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(105deg, transparent 0 46%, #ffaa650a 46.2% 47%, transparent 47.2% 49%, #ffaa6510 49.2% 61%, transparent 61.2%),
              repeating-linear-gradient(115deg, transparent 0 23px, #ebae7c0d 24px 25px);
  mask-image: linear-gradient(90deg, transparent 17%, black 65%);
}
.amrm .hero-water {
  position: absolute; right: 1%; top: -40px;
  width: 53%; height: 270px; z-index: -1; opacity: .9; pointer-events: none;
}
.amrm .hero-water .orbit { transform-origin: 310px 145px; animation: amrm-spin 27s linear infinite; }
.amrm .hero-water .signal { stroke-dasharray: 40 580; animation: amrm-travel 6s linear infinite; filter: drop-shadow(0 0 4px #ffb579); }
.amrm .hero-water .signal2 { stroke-dasharray: 24 596; animation: amrm-travel 8.5s linear infinite reverse; }

.amrm .hero-crest {
  flex: 0 0 111px; height: 111px; margin-right: 26px;
  position: relative; display: grid; place-items: center;
  background: linear-gradient(145deg, color-mix(in srgb, var(--team) 22%, #31261d), #1b110a 90%);
  clip-path: polygon(0 0, 82% 0, 100% 18%, 100% 100%, 18% 100%, 0 82%);
  border: 1px solid #886040;
}
.amrm .hero-crest:before {
  content: ''; position: absolute; inset: 4px;
  border: 1px solid color-mix(in srgb, var(--team) 60%, transparent);
  clip-path: polygon(0 0, 83% 0, 100% 17%, 100% 100%, 17% 100%, 0 83%);
  pointer-events: none;
}
.amrm .hero-crest:after {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(115deg, transparent 37%, #ffefe21c 49%, transparent 61%);
  animation: amrm-crest 8s ease-in-out infinite; pointer-events: none;
}
.amrm .hero-logo {
  width: 80px; height: 80px; margin: 0; z-index: 1;
  object-fit: contain; filter: drop-shadow(0 4px 12px #0005);
}
.amrm .hero-text { z-index: 1; min-width: 0; }
.amrm .eyebrow { font: 700 10px var(--mono); letter-spacing: .27em; color: var(--a); }
.amrm .hero h1 {
  font-size: clamp(34px, 5.3vw, 60px); font-weight: 950;
  letter-spacing: -.055em; line-height: 1.04; margin: 8px 0 10px;
  text-transform: uppercase; text-shadow: 0 3px 18px #0005;
}
.amrm .hero .sub { color: #dacabd; font-size: 12px; letter-spacing: .09em; }
.amrm .capacity {
  margin-left: auto; align-self: center; z-index: 1;
  position: relative; padding: 11px 10px 25px 18px;
  min-width: 112px;
  background: linear-gradient(110deg, #1c130bb0, #1c130b5c);
  border-left: 1px solid #8c623f;
  clip-path: polygon(0 0, 100% 0, 100% 85%, 86% 100%, 0 100%);
  text-align: right;
}
.amrm .capacity b { font-size: 49px; letter-spacing: -.08em; line-height: .9; font-weight: 900; color: #ffe1c8; display: block; }
.amrm .capacity span { font: 10px var(--mono); letter-spacing: .12em; color: #bc9f88; line-height: 1.6; display: block; }
.amrm .cap-bars { position: absolute; bottom: 10px; left: 18px; right: 12px; display: flex; gap: 4px; }
.amrm .cap-bars i { height: 5px; flex: 1; background: #403124; transform: skewX(-20deg); }
.amrm .cap-bars i.filled { background: var(--team); box-shadow: 0 0 6px color-mix(in srgb, var(--team) 40%, transparent); animation: amrm-slot 5s ease-in-out infinite; animation-delay: calc(var(--i)*-.25s); }
.amrm .close {
  position: absolute; right: 13px; top: 12px;
  width: 29px; height: 29px; background: #1a110aa8;
  border: 1px solid #5a402a; font-size: 20px; line-height: 1; z-index: 3; color: #d6c4b6;
}
.amrm .close:hover { color: #fff; border-color: var(--a); }

.amrm .hero-graphic {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: -1;
}
.amrm .hero-graphic .sweep { animation: amrm-dash 9s linear infinite; stroke-dasharray: 65 560; }
.amrm .hero-graphic .sweep.purple { animation-duration: 12s; animation-direction: reverse; }
.amrm .hero-graphic .dot { animation: amrm-breathe 4s ease-in-out infinite; }

.amrm .layout {
  display: grid; grid-template-columns: 1.12fr 1fr; min-height: 530px;
  background: linear-gradient(145deg, #20150c, #18100a 65%);
}
.amrm .roster { padding: 27px 26px 26px; border-right: 1px solid #3a2c22; }
.amrm .sectionhead {
  display: flex; align-items: center; gap: 9px;
  padding-bottom: 8px; border-bottom: 1px solid #3f3024; margin-bottom: 12px;
}
.amrm .sectionhead .mark {
  width: 15px; height: 13px;
  clip-path: polygon(30% 0, 65% 0, 35% 100%, 0 100%, 30% 0, 100% 0, 70% 100%, 42% 100%, 72% 0);
  background: var(--a);
}
.amrm .sectionhead h2 { font-size: 16px; font-weight: 800; margin: 0; letter-spacing: -.02em; }
.amrm .sectionhead .en { font: 10px var(--mono); color: #bb9e87; letter-spacing: .1em; margin-left: auto; }
.amrm .rows { display: grid; gap: 7px; }
.amrm .player {
  display: grid; grid-template-columns: minmax(0,1fr) 40px;
  min-height: 53px; border: 1px solid #553c28;
  background: linear-gradient(105deg, #2d2015, #22180f 58%, #1e140c);
  position: relative; transition: background .2s, border-color .2s;
}
.amrm .player:hover { border-color: #b5855e; }
.amrm .player.selected {
  border-color: #cd8b55;
  background: linear-gradient(108deg, #573519, #312114 48%, #26190f 86%);
  box-shadow: inset 0 0 22px #f3994f0b, 0 0 14px #f9964509;
}
.amrm .player.selected:before {
  content: ''; position: absolute; left: -1px; top: -1px; bottom: -1px;
  width: 3px; background: var(--a); box-shadow: 0 0 10px #ed914670;
}
.amrm .player.selected:after {
  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 2px;
  background: linear-gradient(90deg, transparent, #ffd6b5, transparent);
  width: 36%; animation: amrm-rowshine 4.8s ease-in-out infinite;
}
.amrm .player.selected .openplayer:after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: repeating-linear-gradient(122deg, transparent 0 13px, #feb5790d 13px 14px);
  mask-image: linear-gradient(90deg, transparent 55%, black);
}
.amrm .openplayer {
  display: flex; align-items: center; gap: 13px;
  background: none; padding: 0 12px 0 0; text-align: left; min-width: 0;
  position: relative; overflow: hidden;
}
.amrm .idx {
  display: grid; place-items: center; align-self: stretch;
  flex: 0 0 46px; min-width: 46px;
  font: 700 15px var(--mono); letter-spacing: -.05em; color: #c2a48c;
  background: linear-gradient(120deg, #3d2e21, #2c1f15);
  clip-path: polygon(0 0, 100% 0, 100% 65%, 72% 100%, 0 100%);
  position: relative;
}
.amrm .idx:after {
  content: ''; position: absolute; width: 15px; height: 2px;
  bottom: 7px; left: 6px; background: #956a46;
}
.amrm .player.selected .idx { background: linear-gradient(135deg, #ffa65e, #96541e); color: #2a190a; }
.amrm .player.selected .idx:after { background: #452810; }
.amrm .pname { font-size: 19px; font-weight: 850; letter-spacing: -.035em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.amrm .openplayer .arrow { margin-left: auto; color: #c5ad99; font-size: 16px; }
.amrm .player.selected .arrow { color: #ffd0a9; }
.amrm .move {
  background: linear-gradient(145deg, #2e2117, #20170f);
  border-left: 1px solid #3f3126; color: #dcbda3; font-size: 21px;
  transition: background .2s, color .2s;
}
.amrm .move:hover { background: #58371d; color: #ffeee0; }
.amrm .vacant {
  display: flex; align-items: center; gap: 13px; min-height: 53px;
  border: 1px dashed #543b27; padding: 0 12px 0 0;
  color: #b08e73; background: #1c120b; font-size: 13px;
}
.amrm .vacant .idx { background: linear-gradient(120deg, #3a2a1c, #261a10); }
.amrm .subhead { margin-top: 23px; }
.amrm .subhead .mark { background: #e6ca97; }
.amrm .subrows .player {
  grid-template-columns: minmax(0,1fr) 40px 31px;
  background: #201710;
}
.amrm .subrows .player .idx { background: linear-gradient(130deg, #3e3525, #2b2118); color: #e1ceab; }
.amrm .subrows .player.selected .idx { background: linear-gradient(130deg, #e9cd98, #ac956a); color: #221a13; }
.amrm .subrows .player.selected { border-color: #e2c693; }
.amrm .del { background: none; border-left: 1px solid #3a2d23; color: #b18f73; font-size: 18px; }
.amrm .del:hover { color: #ff9ba4; }
.amrm .empty { padding: 13px 12px; border: 1px dashed #4f3825; color: #b18f74; font-size: 12px; }
.amrm .addform { display: flex; gap: 7px; margin-top: 10px; }
.amrm .field { min-width: 0; width: 100%; border: 1px solid #5d422c; background: #20160f; color: #f8eee5; padding: 10px 12px; outline: none; }
.amrm .field::placeholder { color: #b08e73; }
.amrm .field:focus { border-color: var(--a); }
.amrm .add { background: linear-gradient(120deg, #56371d, #312114); border: 1px solid #8b6241; color: #ffd2ad; padding: 9px 15px; font-size: 12px; font-weight: 800; white-space: nowrap; }
.amrm .add:hover { background: #57381e; }
.amrm .msg { min-height: 18px; color: #ecc19e; font-size: 12px; margin-top: 10px; line-height: 1.5; }
.amrm .hint { font-size: 11px; color: #b19075; line-height: 1.6; margin: 14px 0 0; }

.amrm .swapbox {
  border: 1px solid #906644; border-left: 3px solid var(--a);
  background: #2d2015; padding: 10px 12px; margin: 0 0 10px;
  font-size: 12px; color: #fae1cd; display: flex; align-items: center; gap: 8px;
}
.amrm .swapbox button { margin-left: auto; background: transparent; color: #dcc5b2; text-decoration: underline; white-space: nowrap; }
.amrm .choosing .player:not(.selected) { border-color: #906644; }
.amrm .choosing .player .openplayer { animation: amrm-choose 2s ease-in-out infinite; }

.amrm .profile {
  padding: 27px 26px 27px; position: relative;
  background: radial-gradient(ellipse at 100% 0%, #3f36265c, transparent 53%), #1c140d;
}
.amrm .profile .sectionhead { margin-bottom: 12px; }
.amrm .profile-close { margin-left: auto; background: none; color: #b29176; font-size: 20px; padding: 0 4px; }
.amrm .profile-close:hover { color: white; }
.amrm .profilehero {
  position: relative; overflow: hidden; isolation: isolate;
  min-height: 158px; padding: 24px 21px;
  background: linear-gradient(111deg, color-mix(in srgb, var(--team) 23%, #2a1e15), #382516 58%, #2f2217);
  border: 1px solid #865f3f;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 13px), calc(100% - 13px) 100%, 0 100%);
  animation: amrm-appear .35s ease-out;
}
.amrm .profilehero:before {
  content: ''; position: absolute; inset: 0;
  background: linear-gradient(110deg, transparent 36%, #ffe6d211 47%, #ffc49427 50%, transparent 64%);
  transform: translateX(-110%); animation: amrm-scan 6s infinite; pointer-events: none;
}
.amrm .profilehero:after {
  content: ''; position: absolute; bottom: 0; left: 0;
  width: 55%; height: 3px; background: linear-gradient(90deg, #fc9744, transparent); opacity: .8;
}
.amrm .watermark {
  position: absolute; right: 12px; top: 10px;
  width: 154px; height: 138px; object-fit: contain; opacity: .18; z-index: -1;
}
.amrm .role { display: flex; align-items: center; gap: 7px; font: 10px var(--mono); letter-spacing: .12em; color: #f6d7be; position: relative; z-index: 1; }
.amrm .role i { width: 6px; height: 6px; background: var(--a); transform: rotate(45deg); animation: amrm-breathe 3s ease-in-out infinite; }
.amrm .profilehero h3 {
  font-size: clamp(34px, 4.3vw, 48px); letter-spacing: -.055em; line-height: 1.08;
  margin: 12px 0 7px; font-weight: 950; overflow-wrap: anywhere;
  position: relative; z-index: 1; text-shadow: 0 2px 15px #0003;
}
.amrm .profilehero .teamtxt { font: 10px var(--mono); letter-spacing: .16em; color: #cfbbaa; padding-right: 60px; position: relative; z-index: 1; }
.amrm .profile-orbit {
  position: absolute; right: -22px; top: -29px;
  width: 215px; height: 215px; pointer-events: none; z-index: -1; opacity: .64;
}
.amrm .profile-orbit .turn { transform-origin: 100px 100px; animation: amrm-spin 24s linear infinite reverse; }
.amrm .profile-orbit .turn2 { transform-origin: 100px 100px; animation: amrm-spin 18s linear infinite; }
.amrm .profile-code { position: absolute; right: 12px; bottom: 12px; font: 9px var(--mono); letter-spacing: .12em; color: #bda089; z-index: 1; }
.amrm .identity { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 19px; }
.amrm .identity label, .amrm .extra label { display: block; font-size: 11px; color: #c9b29f; margin-bottom: 6px; }
.amrm .identity .field { font-size: 14px; font-weight: 650; border-left: 2px solid #7b573a; background: linear-gradient(100deg, #302318, #221911); min-height: 43px; }
.amrm .extra { margin-top: 12px; }
.amrm .extra .field { padding: 8px 10px; font-size: 13px; }
.amrm .extra summary { cursor: pointer; font-size: 11px; color: #c9b29f; margin-bottom: 10px; }
.amrm .trophy { margin-top: 23px; padding-top: 17px; border-top: 1px solid #543b27; }
.amrm .trophy h4 { margin: 0; font-size: 14px; font-weight: 800; display: flex; align-items: center; gap: 8px; color: #f2dec2; }
.amrm .trophy h4 svg { width: 18px; height: 18px; color: #cbb583; }
.amrm .trophy .en { margin-left: auto; font: 9px var(--mono); color: #b19075; letter-spacing: .1em; }
.amrm .trophy .add { background: linear-gradient(110deg, #413624, #272b2d); border-color: #796547; color: #f3d99c; }
.amrm .trophy .add:hover { background: #514631; }
.amrm .titles { margin-top: 13px; display: grid; gap: 6px; }
.amrm .titleitem { display: flex; align-items: center; gap: 9px; padding: 9px 10px; border-left: 3px solid #cdb276; background: linear-gradient(95deg, #483b2766, #251d16); color: #e0d6be; font-size: 13px; overflow-wrap: anywhere; }
.amrm .titleitem button { margin-left: auto; background: none; color: #b4a9a0; font-size: 17px; }
.amrm .trophyempty { font-size: 12px; color: #ba9d85; padding: 14px 10px; border: 1px dashed #544b3b; background: linear-gradient(110deg, #c0a36b08, transparent); }
.amrm .foot {
  position: relative; display: flex; justify-content: space-between; gap: 12px;
  padding: 12px 26px; background: linear-gradient(90deg, #291c11, #1c130b 45%, #2c251a);
  border-top: 1px solid #6b4c32; font: 10px var(--mono); color: #b18f73; letter-spacing: .06em;
}
.amrm .foot .bars { display: flex; gap: 4px; }
.amrm .bars i { width: 14px; height: 4px; background: #de9253; transform: skewX(-25deg); animation: amrm-breathe 4s infinite; animation-delay: calc(var(--i)*-.32s); }
.amrm .bars i:nth-child(n+4) { background: #eccd94; }
.amrm .profileempty { display: grid; place-items: center; min-height: 310px; color: #b79980; font-size: 13px; border: 1px dashed #553c28; }
.amrm .read-field { display: flex; align-items: center; overflow-wrap: anywhere; cursor: default; }
.amrm.viewer .player, .amrm.viewer .subrows .player { grid-template-columns: minmax(0,1fr); }

@keyframes amrm-spin { to { transform: rotate(360deg); } }
@keyframes amrm-travel { to { stroke-dashoffset: -620; } }
@keyframes amrm-dash { to { stroke-dashoffset: -625; } }
@keyframes amrm-scan { 0%,30% { transform: translateX(-110%); } 75%,100% { transform: translateX(110%); } }
@keyframes amrm-breathe { 0%,100% { opacity: .35; } 50% { opacity: 1; } }
@keyframes amrm-rowshine { 0%,100% { transform: translateX(0); opacity: 0; } 25% { opacity: .7; } 75% { transform: translateX(150%); opacity: .7; } }
@keyframes amrm-appear { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: none; } }
@keyframes amrm-crest { 0%,22% { transform: translateX(-105%); } 65%,100% { transform: translateX(105%); } }
@keyframes amrm-slot { 0%,100% { opacity: .55; } 45% { opacity: 1; } }
@keyframes amrm-choose { 50% { background-color: #fb994916; } }

@media (max-width: 760px) {
  .amrm .hero { min-height: 155px; padding: 23px 17px; }
  .amrm .hero-crest { flex-basis: 76px; height: 76px; margin-right: 14px; }
  .amrm .hero-logo { width: 57px; height: 57px; }
  .amrm .hero h1 { font-size: 34px; }
  .amrm .hero-water { right: -22%; width: 77%; opacity: .55; }
  .amrm .capacity { padding: 8px 7px 22px 9px; min-width: 80px; }
  .amrm .capacity b { font-size: 33px; }
  .amrm .cap-bars { left: 9px; right: 7px; }
  .amrm .layout { grid-template-columns: 1fr; }
  .amrm .roster { border-right: 0; border-bottom: 1px solid #3a2c22; padding: 20px 17px; }
  .amrm .profile { padding: 20px 17px; }
  .amrm .foot { padding: 12px 17px; }
  .amrm .profilehero h3 { font-size: 38px; }
}
@media (max-width: 450px) {
  .amrm .hero .capacity { display: none; }
  .amrm .hero h1 { font-size: 30px; }
  .amrm .hero-crest { flex-basis: 66px; height: 66px; margin-right: 12px; }
  .amrm .hero-logo { width: 49px; height: 49px; }
  .amrm .identity { grid-template-columns: 1fr; }
  .amrm .profilehero .teamtxt { padding-right: 0; }
  .amrm .profile-code { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .amrm *, .amrm *:before, .amrm *:after { animation: none !important; transition: none !important; }
}
`;

/* ── CSS 주입 ── */
var styleEl = document.createElement('style');
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

/* ── HTML 주입 ── */
var overlayEl = document.createElement('div');
overlayEl.id = 'amrm-overlay';
overlayEl.className = 'amrm-overlay';
overlayEl.hidden = true;
overlayEl.innerHTML = [
'<div class="amrm" id="amrm-wrap">',
'<article class="frame" id="amrm-frame">',
'<header class="hero">',
  '<svg class="hero-graphic" viewBox="0 0 1100 185" preserveAspectRatio="none" aria-hidden="true">',
    '<defs>',
      '<linearGradient id="amrm-ribbon" x1="0" y1="1" x2="1" y2="0">',
        '<stop stop-color="#ce6712" stop-opacity=".02"/><stop offset=".48" stop-color="#e28940" stop-opacity=".3"/>',
        '<stop offset="1" stop-color="#f6c873" stop-opacity=".23"/>',
      '</linearGradient>',
      '<linearGradient id="amrm-glint">',
        '<stop stop-color="#ffa75f" stop-opacity="0"/>',
        '<stop offset=".65" stop-color="#ffc08c"/>',
        '<stop offset="1" stop-color="#ffe0a6" stop-opacity=".35"/>',
      '</linearGradient>',
    '</defs>',
    '<path d="M380 185L670 0H745L480 185Z" fill="url(#amrm-ribbon)" opacity=".27"/>',
    '<path d="M448 185L750 0H779L512 185Z" fill="#f0974e" opacity=".045"/>',
    '<path d="M530 185L905 0H950L610 185Z" fill="#ecc57b" opacity=".06"/>',
    '<g fill="none" stroke-width="1">',
      '<path d="M405 161H480L517 124H571L611 83H669" stroke="#c38451" opacity=".34"/>',
      '<path d="M560 183H651L704 130H742L785 86H837" stroke="#eda66c" opacity=".32"/>',
      '<path d="M405 161H480L517 124H571L611 83H669" stroke="url(#amrm-glint)" class="sweep" stroke-width="1.6"/>',
      '<path d="M560 183H651L704 130H742L785 86H837" stroke="#ffe2ad" class="sweep purple" stroke-width="1.5"/>',
    '</g>',
    '<g fill="#ffbf8a"><circle class="dot" cx="517" cy="124" r="2.4"/><circle class="dot" cx="704" cy="130" r="2" style="animation-delay:-2s"/></g>',
    '<path d="M0 181H162L175 168H237" stroke="#e89d5f" stroke-opacity=".45" fill="none"/>',
    '<g fill="#ffbd87" opacity=".65"><path d="M12 8h19l-6 5H12Z"/><path d="M35 8h10l-6 5H29Z"/></g>',
  '</svg>',
  '<svg class="hero-water" viewBox="0 0 500 280" aria-hidden="true">',
    '<defs><linearGradient id="amrm-wave"><stop stop-color="#f08b39" stop-opacity="0"/>',
    '<stop offset=".35" stop-color="#d5833f"/><stop offset="1" stop-color="#f3cd86" stop-opacity=".6"/></linearGradient></defs>',
    '<g fill="none" stroke="#c98955" opacity=".23">',
      '<circle cx="310" cy="145" r="88"/><circle cx="310" cy="145" r="114" stroke-dasharray="2 7"/>',
      '<circle cx="310" cy="145" r="127" stroke-dasharray="1 5"/><path d="M310 13V28M310 263V278M178 145H193M427 145H442"/>',
    '</g>',
    '<g class="orbit" fill="none" stroke="#f6a664" stroke-width="2" opacity=".8">',
      '<circle cx="310" cy="145" r="115" stroke-dasharray="55 100 16 160 22 370"/>',
      '<circle cx="310" cy="145" r="96" stroke-dasharray="17 150 54 380"/>',
    '</g>',
    '<g fill="none" stroke="url(#amrm-wave)">',
      '<path d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke-width="2.3"/>',
      '<path d="M0 227C121 275 178 187 302 178S420 118 500 125" opacity=".45"/>',
      '<path class="signal" d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke="#ffd6b4" stroke-width="2.8"/>',
      '<path class="signal2" d="M0 227C121 275 178 187 302 178S420 118 500 125" stroke="#ffe1a9" stroke-width="1.5"/>',
    '</g>',
  '</svg>',
  '<div class="hero-crest"><img class="hero-logo" id="amrm-logo" alt=""></div>',
  '<div class="hero-text">',
    '<div class="eyebrow">AMERICAS / TEAM ROSTER</div>',
    '<h1 id="amrm-teamname"></h1>',
    '<div class="sub">선수 명단 · 2027 SEASON</div>',
  '</div>',
  '<div class="capacity">',
    '<b id="amrm-count">00</b>',
    '<span>/ 05<br>MAIN SLOTS</span>',
    '<div class="cap-bars" id="amrm-capbars" aria-hidden="true">',
      '<i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i>',
    '</div>',
  '</div>',
  '<button class="close" id="amrm-close" aria-label="로스터 닫기">×</button>',
'</header>',
'<div class="layout">',
  '<section class="roster">',
    '<div class="sectionhead"><span class="mark"></span><h2>메인 로스터</h2><span class="en" id="amrm-maincount">STARTING FIVE / 00</span></div>',
    '<div id="amrm-swap" class="swapbox" hidden></div>',
    '<div class="rows" id="amrm-mainrows"></div>',
    '<div class="sectionhead subhead"><span class="mark"></span><h2>서브 선수</h2><span class="en" id="amrm-subcount">RESERVE / 00</span></div>',
    '<div class="rows subrows" id="amrm-subrows"></div>',
    '<form class="addform" id="amrm-subform" data-admin-only>',
      '<input class="field" id="amrm-subname" placeholder="서브 선수 이름 입력..." aria-label="서브 선수 이름" maxlength="40" required>',
      '<button class="add" type="submit">＋ 추가</button>',
    '</form>',
    '<div class="msg" id="amrm-msg" role="status"></div>',
    '<p class="hint" id="amrm-hint">선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.</p>',
  '</section>',
  '<section class="profile" id="amrm-profile">',
    '<div class="sectionhead">',
      '<span class="mark"></span><h2>선수 프로필</h2><span class="en">PLAYER PROFILE</span>',
      '<button class="profile-close" id="amrm-hideprofile" aria-label="프로필 닫기">×</button>',
    '</div>',
    '<div id="amrm-detail"></div>',
  '</section>',
'</div>',
'<footer class="foot">',
  '<span>VCT AMERICAS / ROSTER SYSTEM</span>',
  '<div class="bars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div>',
  '<span id="amrm-regionlabel">REGION</span>',
'</footer>',
'</article>',
'</div>'
].join('');
document.body.appendChild(overlayEl);

/* ── 상태 ── */
var amrm = { abbr:null, name:null, logo:null, region:null, color:null, selected:null, pending:null };
var amrmNextId = 0;

function amPerson(name) {
  return { id: ++amrmNextId, name: name||'', country:'', real:'', titles:[] };
}

var $a = function(id) { return document.getElementById(id); };
var esc = function(s) {
  return String(s||'').replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
};
var pad = function(n) { return String(n).padStart(2,'0'); };

/* ── 스토리지 ── */
function amKey(r,a) { return 'vct27_roster_v2_'+r+'_'+a; }
function amCmKey(r,a) { return 'vct27_roster_'+r+'_'+a; }

function amLoad(region, abbr) {
  try {
    var s = localStorage.getItem(amKey(region, abbr));
    if (s) {
      var d = JSON.parse(s);
      if (d && d.main) {
        while (d.main.length < 5) d.main.push(null);
        d.main = d.main.slice(0,5);
        if (!d.sub) d.sub = [];
        d.main.forEach(function(p){ if(p&&!p.id) p.id=++amrmNextId; });
        d.sub.forEach(function(p){ if(p&&!p.id) p.id=++amrmNextId; });
        return d;
      }
    }
  } catch(e){}
  return { main:[null,null,null,null,null], sub:[] };
}

function amSave(region, abbr, data) {
  try {
    localStorage.setItem(amKey(region,abbr), JSON.stringify(data));
    var cm = {
      main: data.main.map(function(p){ return p?p.name:''; }),
      subs: data.sub.map(function(p){ return p?p.name:''; })
    };
    localStorage.setItem(amCmKey(region,abbr), JSON.stringify(cm));
  } catch(e){}
  /* 서버 동기화 */
  fetch('/api/data/'+encodeURIComponent(amKey(region,abbr)), {
    method:'POST', credentials:'include',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ value: JSON.stringify(data) })
  }).catch(function(){});
}

function amFindP(id) {
  var d = amLoad(amrm.region, amrm.abbr);
  return d.main.concat(d.sub).find(function(p){ return p&&p.id===id; })||null;
}

function amSay(s) { $a('amrm-msg').textContent = s; }

/* ── 렌더링 ── */
function amRender() {
  if (!amrm.abbr) return;
  var d = amLoad(amrm.region, amrm.abbr);
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  var wrap = $a('amrm-wrap');

  wrap.classList.toggle('viewer', !admin);
  $a('amrm-subform').hidden = !admin;
  $a('amrm-hint').textContent = admin
    ? '선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.'
    : '선수 이름을 클릭하면 프로필이 열립니다.';

  wrap.style.setProperty('--team', amrm.color||'#fa9c50');

  $a('amrm-logo').src  = amrm.logo||'';
  $a('amrm-logo').alt  = amrm.name||'';
  $a('amrm-teamname').textContent = amrm.name||amrm.abbr||'';
  $a('amrm-regionlabel').textContent = (amrm.region||'')+' / '+(amrm.abbr||'');

  var cnt = d.main.filter(Boolean).length;
  $a('amrm-count').textContent = pad(cnt);
  $a('amrm-maincount').textContent = 'STARTING FIVE / '+pad(cnt);
  $a('amrm-subcount').textContent  = 'RESERVE / '+pad(d.sub.length);
  $a('amrm-capbars').querySelectorAll('i').forEach(function(el,i){ el.classList.toggle('filled', i<cnt); });

  var sw = $a('amrm-swap');
  if (amrm.pending) {
    var pp = amFindP(amrm.pending);
    sw.hidden = false;
    sw.innerHTML = '<span>'+esc(pp?pp.name:'')+'을(를) 올릴 자리를 선택하세요.</span><button data-amaction="cancel">취소</button>';
  } else { sw.hidden = true; sw.innerHTML=''; }

  var mainEl = $a('amrm-mainrows');
  mainEl.classList.toggle('choosing', !!amrm.pending);
  mainEl.innerHTML = d.main.map(function(p,i){
    if(!p) return '<div class="vacant"><span class="idx">'+pad(i+1)+'</span> 빈 메인 슬롯 <span style="margin-left:auto">—</span></div>';
    return amMkRow(p,i,false,admin);
  }).join('');

  var subEl = $a('amrm-subrows');
  subEl.innerHTML = d.sub.length
    ? d.sub.map(function(p,i){ return amMkRow(p,i,true,admin); }).join('')
    : '<div class="empty">등록된 서브 선수가 없습니다.</div>';

  amRenderProfile(admin, d);
}

function amMkRow(p, i, isSub, admin) {
  var sel = p.id===amrm.selected ? ' selected':'';
  var idx = isSub ? 'R'+pad(i+1) : pad(i+1);
  var mv  = admin ? '<button class="move" data-amaction="'+(isSub?'up':'down')+'" data-id="'+p.id+'">'+(isSub?'↑':'↓')+'</button>' : '';
  var dl  = (admin&&isSub) ? '<button class="del" data-amaction="remove" data-id="'+p.id+'">×</button>' : '';
  return '<div class="player'+sel+'">'+
    '<button class="openplayer" data-amaction="select" data-id="'+p.id+'" aria-label="'+esc(p.name)+'">'+
      '<span class="idx">'+idx+'</span><span class="pname">'+esc(p.name)+'</span>'+
    '</button>'+mv+dl+'</div>';
}

function amRenderProfile(admin, d) {
  var det = $a('amrm-detail');
  if (!amrm.selected) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var p = amFindP(amrm.selected);
  if (!p) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var mi = d.main.findIndex(function(x){ return x&&x.id===p.id; });
  var isMain = mi >= 0;
  var roleLabel = isMain ? 'MAIN ROSTER / '+pad(mi+1) : 'RESERVE ROSTER';
  var slotLabel = isMain ? 'SLOT '+pad(mi+1) : 'RESERVE';

  var idFields = admin
    ? '<div><label for="amrm-country">국적 / NATIONALITY</label><input class="field" id="amrm-country" data-amfield="country" value="'+esc(p.country)+'" placeholder="미등록" maxlength="60"></div>'+
      '<div><label for="amrm-real">본명 / REAL NAME</label><input class="field" id="amrm-real" data-amfield="real" value="'+esc(p.real)+'" placeholder="미등록" maxlength="80"></div>'
    : '<div><label>국적 / NATIONALITY</label><div class="field read-field">'+esc(p.country||'미등록')+'</div></div>'+
      '<div><label>본명 / REAL NAME</label><div class="field read-field">'+esc(p.real||'미등록')+'</div></div>';

  var renSec = admin
    ? '<details class="extra"><summary>선수 이름 관리</summary><label for="amrm-rename">선수 이름</label><input id="amrm-rename" class="field" data-amfield="name" value="'+esc(p.name)+'" maxlength="40"></details>'
    : '';

  var titHTML = (p.titles&&p.titles.length)
    ? p.titles.map(function(s,i){
        return '<div class="titleitem"><span>◇</span>'+esc(s)+
          (admin?'<button data-amaction="deltitle" data-index="'+i+'">×</button>':'')+
        '</div>';
      }).join('')
    : '<div class="trophyempty">등록된 우승 기록이 없습니다.</div>';

  var trophyAdd = admin
    ? '<form class="addform" id="amrm-tform"><input class="field" id="amrm-tinput" placeholder="대회 이름 입력..." maxlength="100" required><button class="add trophy" type="submit">＋ 추가</button></form>'
    : '';

  det.innerHTML =
    '<div class="profilehero">'+
      '<svg class="profile-orbit" viewBox="0 0 200 200" aria-hidden="true">'+
        '<g fill="none" stroke="#c98040" opacity=".28"><circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="92" stroke-dasharray="1 5"/><circle cx="100" cy="100" r="61"/></g>'+
        '<g class="turn" stroke="#f6a040" fill="none" stroke-width="1.6"><circle cx="100" cy="100" r="83" stroke-dasharray="28 100 43 350"/><circle cx="100" cy="100" r="72" stroke-dasharray="14 65 31 342" opacity=".6"/></g>'+
        '<circle class="turn2" cx="100" cy="100" r="95" stroke="#f3cd86" stroke-dasharray="30 120 25 422" fill="none" opacity=".66"/>'+
      '</svg>'+
      '<img class="watermark" src="'+esc(amrm.logo||'')+'" alt="">'+
      '<div class="role"><i></i>'+roleLabel+'</div>'+
      '<h3>'+esc(p.name)+'</h3>'+
      '<div class="teamtxt">'+esc(amrm.name||amrm.abbr||'')+' / '+(amrm.region||'')+'</div>'+
      '<span class="profile-code">'+slotLabel+'</span>'+
    '</div>'+
    '<div class="identity">'+idFields+'</div>'+
    renSec+
    '<div class="trophy">'+
      '<h4><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 3h8v8a4 4 0 0 1-8 0V3ZM8 5H4v2a5 5 0 0 0 4 5M16 5h4v2a5 5 0 0 1-4 5M12 15v5M8 21h8"/></svg>우승 기록<span class="en">CHAMPIONSHIPS</span></h4>'+
      '<div class="titles">'+titHTML+'</div>'+trophyAdd+
    '</div>';

  if (admin) {
    det.querySelectorAll('input[data-amfield]').forEach(function(inp) {
      inp.addEventListener('input', function() {
        if (inp.dataset.amfield !== 'name') {
          var d2 = amLoad(amrm.region, amrm.abbr);
          var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
          if (t) { t[inp.dataset.amfield]=inp.value; amSave(amrm.region, amrm.abbr, d2); }
        }
      });
      inp.addEventListener('change', function() {
        if (inp.dataset.amfield==='name') amUpdateName(p, inp.value);
      });
    });
    var tf = $a('amrm-tform');
    if (tf) tf.addEventListener('submit', function(e) {
      e.preventDefault();
      var v = $a('amrm-tinput').value.trim(); if (!v) return;
      var d2 = amLoad(amrm.region, amrm.abbr);
      var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
      if (t) { if(!t.titles) t.titles=[]; t.titles.push(v); amSave(amrm.region, amrm.abbr, d2); amRender(); }
    });
  }

  det.querySelectorAll('[data-amaction="deltitle"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var idx2 = Number(btn.dataset.index);
      var d2 = amLoad(amrm.region, amrm.abbr);
      var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
      if (t&&t.titles) { t.titles.splice(idx2,1); amSave(amrm.region, amrm.abbr, d2); amRender(); }
    });
  });
}

function amUpdateName(p, newName) {
  newName = newName.trim(); if (!newName) return;
  var d = amLoad(amrm.region, amrm.abbr);
  var all = d.main.concat(d.sub);
  if (all.some(function(x){ return x&&x.id!==p.id&&x.name.toLowerCase()===newName.toLowerCase(); })) {
    var inp = $a('amrm-rename'); if (inp) inp.value = p.name;
    amSay('중복된 이름은 사용할 수 없습니다.'); return;
  }
  var t = all.find(function(x){ return x&&x.id===p.id; });
  if (!t) return;
  t.name = newName; amSave(amrm.region, amrm.abbr, d); amRender(); amSay('선수 이름을 변경했습니다.');
}

function amPromote(id) {
  var d = amLoad(amrm.region, amrm.abbr);
  var p = d.sub.find(function(x){ return x&&x.id===id; }); if (!p) return;
  var ei = d.main.indexOf(null);
  if (ei < 0) {
    amrm.pending = id; amRender(); amSay('메인 5명이 모두 등록되어 있습니다. 교체할 선수를 선택하세요.'); return;
  }
  d.sub = d.sub.filter(function(x){ return x!==p; });
  d.main[ei] = p; amrm.selected = id; amrm.pending = null;
  amSave(amrm.region, amrm.abbr, d); amRender(); amSay(p.name+' 선수가 메인 로스터로 이동했습니다.');
}

/* ── 이벤트 ── */
document.addEventListener('click', function(e) {
  var btn = e.target.closest('[data-amaction]');
  if (!btn || !btn.closest('#amrm-frame')) return;
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  if (!admin && btn.dataset.amaction !== 'select') return;
  var id = Number(btn.dataset.id);
  var d = amLoad(amrm.region, amrm.abbr);

  switch (btn.dataset.amaction) {
    case 'cancel':
      amrm.pending = null; amRender(); amSay(''); break;

    case 'select':
      if (amrm.pending) {
        var inc = d.main.concat(d.sub).find(function(x){ return x&&x.id===amrm.pending; });
        var tp  = d.main.find(function(x){ return x&&x.id===id; });
        if (inc && tp) {
          var ti = d.main.indexOf(tp);
          d.sub = d.sub.filter(function(x){ return x!==inc; });
          d.sub.push(tp); d.main[ti]=inc;
          amrm.selected=inc.id; amrm.pending=null;
          amSave(amrm.region, amrm.abbr, d); amRender(); amSay(inc.name+' ↔ '+tp.name+' 교체 완료');
        }
      } else {
        amrm.selected = id; amRender();
        if (window.matchMedia('(max-width:760px)').matches) {
          var pr = $a('amrm-profile');
          if (pr) pr.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
      break;

    case 'down': {
      var dp = d.main.find(function(x){ return x&&x.id===id; }); if (!dp) break;
      d.main[d.main.indexOf(dp)] = null; d.sub.push(dp); amrm.pending=null;
      amSave(amrm.region, amrm.abbr, d); amRender(); amSay(dp.name+' 선수가 서브로 이동했습니다.'); break;
    }

    case 'up': amPromote(id); break;

    case 'remove': {
      var rp = d.sub.find(function(x){ return x&&x.id===id; }); if (!rp) break;
      if (!confirm(rp.name+' 선수를 서브 명단에서 삭제할까요?')) break;
      d.sub = d.sub.filter(function(x){ return x!==rp; });
      if (amrm.selected===id) amrm.selected=null;
      if (amrm.pending===id) amrm.pending=null;
      amSave(amrm.region, amrm.abbr, d); amRender(); amSay(rp.name+' 삭제 완료'); break;
    }
  }
});

$a('amrm-subform').addEventListener('submit', function(e) {
  e.preventDefault();
  if (!(window.vctIsAdmin && window.vctIsAdmin())) return;
  var n = $a('amrm-subname').value.trim(); if (!n) return;
  var d = amLoad(amrm.region, amrm.abbr);
  if (d.main.concat(d.sub).some(function(p){ return p&&p.name.toLowerCase()===n.toLowerCase(); })) {
    amSay('이미 등록된 선수입니다.'); return;
  }
  d.sub.push(amPerson(n)); amSave(amrm.region, amrm.abbr, d);
  $a('amrm-subname').value=''; amRender(); amSay(n+' 선수를 추가했습니다.');
});

$a('amrm-hideprofile').addEventListener('click', function() { amrm.selected=null; amRender(); });

$a('amrm-overlay').addEventListener('click', function(e) {
  if (e.target === $a('amrm-overlay')) amClose();
});
$a('amrm-close').addEventListener('click', amClose);
document.addEventListener('keydown', function(e) {
  if (e.key==='Escape' && !$a('amrm-overlay').hidden) amClose();
});

function amClose() {
  $a('amrm-overlay').hidden = true;
  document.body.classList.remove('amrm-open');
  amrm.abbr=null; amrm.name=null; amrm.logo=null; amrm.region=null;
  amrm.selected=null; amrm.pending=null;
}

/* ── 서버에서 최신 데이터 로드 ── */
function amSyncFromServer(region, abbr) {
  var key = amKey(region, abbr);
  var existing = '';
  try { existing = localStorage.getItem(key) || ''; } catch(e){}
  fetch('/api/data/'+encodeURIComponent(key), { credentials:'include' })
    .then(function(r){ return r.json(); })
    .then(function(str){
      if (!str || typeof str !== 'string') return;
      var parsed = JSON.parse(str);
      if (!parsed || !parsed.main) return;
      if (str === existing) return; /* 데이터 동일 → 재렌더링 불필요 */
      try { localStorage.setItem(key, str); } catch(e){}
      if (amrm.abbr === abbr && amrm.region === region) amRender();
    })
    .catch(function(){});
}

/* ── 공개 API ── */
window.openRosterAm = function(abbr, name, logoUrl, region, color) {
  amrm.abbr   = abbr;
  amrm.name   = name;
  amrm.logo   = logoUrl||'';
  amrm.region = region;
  amrm.color  = color||'#fa9c50';

  var d = amLoad(region, abbr);
  var first = d.main.find(Boolean) || d.sub[0];
  amrm.selected = first ? first.id : null;
  amrm.pending  = null;

  amRender(); amSay('');
  $a('amrm-overlay').hidden = false;
  document.body.classList.add('amrm-open');
  amSyncFromServer(region, abbr);
};

})();
