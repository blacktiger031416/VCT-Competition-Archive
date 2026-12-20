/**
 * china-roster-modal.js
 * China V2 레드 테마 로스터 모달
 * API: window.openRosterCn(abbr, name, logoUrl, region, color)
 * 저장: vct27_roster_v2_{region}_{abbr} (person objects)
 *       vct27_roster_{region}_{abbr}    (match page 호환 strings)
 */
(function () {

var CSS = `
.cnrm-overlay {
  position: fixed; inset: 0; z-index: 900;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.72);
  backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  padding: 16px;
}
.cnrm-overlay[hidden] { display: none !important; }
.cnrm {
  width: 100%; max-width: 1100px; max-height: calc(100vh - 32px); overflow-y: auto;
  font: 14px Inter, 'Noto Sans KR', system-ui, sans-serif; color: var(--ink);
}
.cnrm [hidden] { display: none !important; }
.cnrm{color-scheme:dark;--bg:#0c0708;--ink:#f5eaec;--muted:#b67280;--a:#e74b6a;--purple:#ee8b9f;--line:#261a1c;--team:#ee7296;--mono:ui-monospace,SFMono-Regular,Consolas,monospace}
.cnrm *{box-sizing:border-box}
.cnrm button,.cnrm input{font:inherit}
.cnrm button{cursor:pointer;color:inherit}
.cnrm button:focus-visible,.cnrm input:focus-visible{outline:2px solid var(--a);outline-offset:3px}
.cnrm button:disabled{opacity:.35;cursor:not-allowed}
.cnrm button{border:0}
.cnrm .frame{position:relative;border:1px solid #582f37;background:#0f090b;box-shadow:0 30px 90px #0006;animation:cnr-appear .45s ease-out;overflow:hidden}
.cnrm .frame:before{content:"";position:absolute;top:0;left:0;width:130px;height:3px;background:var(--a);z-index:4}
.cnrm .frame:after{content:"";position:absolute;bottom:0;right:0;width:110px;height:2px;background:#c36578;pointer-events:none}
.cnrm .hero{position:relative;overflow:hidden;isolation:isolate;min-height:165px;display:flex;align-items:center;padding:30px 34px;background:linear-gradient(103deg,color-mix(in srgb,var(--team) 15%,#150e0f),#170e10 47%,#161011 100%);border-bottom:1px solid #532d35}
.cnrm .hero:before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(115deg,transparent 0 23px,#e7809508 24px 25px);mask-image:linear-gradient(90deg,transparent 25%,black 80%)}
.cnrm .hero-water{position:absolute;right:8%;top:-55px;width:47%;height:280px;z-index:-1;opacity:.64;pointer-events:none}
.cnrm .hero-water .orbit{transform-origin:310px 145px;animation:cnr-spin 34s linear infinite}
.cnrm .hero-water .signal{stroke-dasharray:40 580;animation:cnr-travel 8s linear infinite}
.cnrm .hero-water .signal2{stroke-dasharray:24 596;animation:cnr-travel 11s linear infinite reverse}
.cnrm .hero-logo{width:95px;height:90px;object-fit:contain;filter:drop-shadow(0 4px 12px #0005);margin-right:25px}
.cnrm .eyebrow{font:700 10px var(--mono);letter-spacing:.22em;color:var(--a)}
.cnrm .hero h1{font-size:clamp(32px,5vw,53px);font-weight:950;letter-spacing:-.055em;line-height:1.04;margin:8px 0 10px;text-transform:uppercase}
.cnrm .hero .sub{color:#d5abb4;font-size:12px;letter-spacing:.09em}
.cnrm .capacity{margin-left:auto;align-self:flex-end;z-index:1;display:flex;gap:10px;align-items:flex-end;padding-right:8px;text-align:right}
.cnrm .capacity b{font-size:45px;letter-spacing:-.08em;line-height:.9;font-weight:900;color:#f3dee2}
.cnrm .capacity span{font:10px var(--mono);letter-spacing:.12em;color:#c08490;line-height:1.6}
.cnrm .close{position:absolute;right:13px;top:12px;width:29px;height:29px;background:#10090ba8;border:1px solid #562e36;font-size:20px;line-height:1;z-index:3;color:#d8b4bb}
.cnrm .close:hover{color:#fff;border-color:var(--a)}
.cnrm .layout{display:grid;grid-template-columns:1.12fr 1fr;min-height:530px}
.cnrm .roster{padding:25px 26px 26px;border-right:1px solid #251b1d}
.cnrm .sectionhead{display:flex;align-items:center;gap:10px;margin-bottom:13px}
.cnrm .sectionhead .mark{height:13px;width:5px;background:var(--a);transform:skewX(-17deg)}
.cnrm .sectionhead h2{font-size:15px;font-weight:800;margin:0;letter-spacing:-.02em}
.cnrm .sectionhead .en{font:9px var(--mono);color:#b46e7c;letter-spacing:.1em;margin-left:auto}
.cnrm .rows{display:grid;gap:6px}
.cnrm .player{display:grid;grid-template-columns:minmax(0,1fr) 40px;min-height:49px;border:1px solid #281c1e;background:linear-gradient(100deg,#171011,#140d0e 80%);position:relative;transition:background .2s,border-color .2s,transform .2s}
.cnrm .player:hover{border-color:#8b3849}
.cnrm .player.selected{border-color:#b23d54;background:linear-gradient(105deg,#221417,#1a1112 65%,#140d0e)}
.cnrm .player.selected:before{content:"";position:absolute;left:-1px;top:-1px;bottom:-1px;width:3px;background:var(--a);box-shadow:0 0 10px #e54e6c70}
.cnrm .player.selected:after{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,#edb3bf,transparent);width:40%;animation:cnr-rowshine 5s ease-in-out infinite;pointer-events:none}
.cnrm .openplayer{display:flex;align-items:center;gap:13px;background:none;padding:8px 11px;text-align:left;min-width:0}
.cnrm .idx{font:11px var(--mono);color:#a5495b;min-width:23px;letter-spacing:.02em}
.cnrm .player.selected .idx{color:var(--a)}
.cnrm .pname{font-size:18px;font-weight:850;letter-spacing:-.035em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cnrm .openplayer .arrow{margin-left:auto;color:#b26776;font-size:17px}
.cnrm .player.selected .arrow{color:#eebac4}
.cnrm .move{background:#10090b40;border-left:1px solid #291e20;color:#d3a1ab;font-size:18px;transition:background .2s,color .2s}
.cnrm .move:hover{background:#50232c;color:#f9e6ea}
.cnrm .vacant{display:flex;align-items:center;gap:13px;min-height:49px;border:1px dashed #502b32;padding:8px 11px;color:#b46f7d;background:#110a0c;font-size:13px}
.cnrm .subhead{margin-top:23px}
.cnrm .subhead .mark{background:#e499a8}
.cnrm .subrows .player{grid-template-columns:minmax(0,1fr) 40px 31px;background:#140e0f}
.cnrm .subrows .player.selected{background:#201517}
.cnrm .del{background:none;border-left:1px solid #261b1d;color:#b56f7d;font-size:18px}
.cnrm .del:hover{color:#ff9ba4}
.cnrm .empty{padding:13px 12px;border:1px dashed #4c282f;color:#b5707e;font-size:12px}
.cnrm .addform{display:flex;gap:7px;margin-top:10px}
.cnrm .field{min-width:0;width:100%;border:1px solid #4f2a32;background:#140d0e;color:#f4e9eb;padding:10px 12px;border-radius:0;outline:none}
.cnrm .field::placeholder{color:#b46f7d}
.cnrm .field:focus{border-color:var(--a)}
.cnrm .add{background:#201517;border:1px solid #752e3c;color:#efbdc7;padding:9px 15px;font-size:12px;font-weight:800;white-space:nowrap}
.cnrm .add:hover{background:#50252d}
.cnrm .profile{padding:25px 26px 27px;position:relative;background:radial-gradient(ellipse at 100% 0%,#1e161850,transparent 55%),#110b0d}
.cnrm .profile .sectionhead{margin-bottom:15px}
.cnrm .profile-close{margin-left:auto;background:none;color:#b67280;font-size:20px;padding:0 4px}
.cnrm .profile-close:hover{color:white}
.cnrm .profilehero{position:relative;overflow:hidden;isolation:isolate;min-height:143px;padding:20px 18px 22px;background:linear-gradient(120deg,color-mix(in srgb,var(--team) 14%,#181011),#1b1214 52%,#161112);border:1px solid #593038;clip-path:polygon(0 0,100% 0,100% calc(100% - 13px),calc(100% - 13px) 100%,0 100%);animation:cnr-appear .35s ease-out}
.cnrm .profilehero:before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#edb8c20d 50%,transparent 70%);transform:translateX(-110%);animation:cnr-scan 8s infinite;pointer-events:none}
.cnrm .profilehero:after{content:"";position:absolute;bottom:0;left:0;width:38%;height:2px;background:var(--a);opacity:.8}
.cnrm .watermark{position:absolute;right:5px;top:15px;width:125px;height:113px;object-fit:contain;opacity:.095;z-index:-1}
.cnrm .role{display:flex;align-items:center;gap:7px;font:10px var(--mono);letter-spacing:.12em;color:#e4b0ba}
.cnrm .role i{width:6px;height:6px;background:var(--a);transform:rotate(45deg);animation:cnr-breathe 3s ease-in-out infinite}
.cnrm .profilehero h3{font-size:clamp(28px,4vw,40px);letter-spacing:-.055em;line-height:1.08;margin:12px 0 7px;font-weight:950;overflow-wrap:anywhere}
.cnrm .profilehero .teamtxt{font:10px var(--mono);letter-spacing:.16em;color:#d2a7b0}
.cnrm .identity{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:17px}
.cnrm .identity label,.cnrm .extra label{display:block;font-size:11px;color:#c38894;margin-bottom:6px}
.cnrm .identity .field{font-size:14px;font-weight:650}
.cnrm .extra{margin-top:12px}
.cnrm .extra .field{padding:8px 10px;font-size:13px}
.cnrm .extra summary{cursor:pointer;font-size:11px;color:#c28793;margin-bottom:10px}
.cnrm .trophy{margin-top:24px;padding-top:17px;border-top:1px solid #281d1f}
.cnrm .trophy h4{margin:0;font-size:14px;font-weight:800;display:flex;align-items:center;gap:8px}
.cnrm .trophy h4 svg{width:18px;height:18px;color:#cc8291}
.cnrm .trophy .en{margin-left:auto;font:9px var(--mono);color:#b5717e;letter-spacing:.1em}
.cnrm .titles{margin-top:13px;display:grid;gap:6px}
.cnrm .titleitem{display:flex;align-items:center;gap:9px;padding:9px 10px;border-left:2px solid #bf6c7d;background:#1a1314;color:#dac4c9;font-size:13px;overflow-wrap:anywhere}
.cnrm .titleitem button{margin-left:auto;background:none;color:#bb99a0;font-size:17px}
.cnrm .trophyempty{font-size:12px;color:#be818d;padding:14px 10px;border:1px dashed #4b282f}
.cnrm .foot{display:flex;justify-content:space-between;gap:12px;padding:12px 26px;background:#0e090a;border-top:1px solid #271c1e;font:10px var(--mono);color:#b56f7d;letter-spacing:.06em}
.cnrm .foot .bars{display:flex;gap:4px}
.cnrm .bars i{width:14px;height:4px;background:#883344;transform:skewX(-25deg);animation:cnr-breathe 4s infinite;animation-delay:calc(var(--i)*-.32s)}
.cnrm .hint{font-size:11px;color:#b5717e;line-height:1.6;margin:14px 0 0}
.cnrm .msg{min-height:18px;color:#e9a1af;font-size:12px;margin-top:10px;line-height:1.5}
.cnrm .swapbox{border:1px solid #934151;background:#1c1314;padding:10px 12px;margin:0 0 10px;font-size:12px;color:#f1d6db;display:flex;align-items:center;gap:8px}
.cnrm .swapbox button{margin-left:auto;background:transparent;color:#ddb1ba;text-decoration:underline;white-space:nowrap}
.cnrm .choosing .player:not(.selected){border-color:#934151}
.cnrm .profileempty{display:grid;place-items:center;min-height:310px;color:#bb7c89;font-size:13px;border:1px dashed #512c33}
@keyframes cnr-spin{to{transform:rotate(360deg)}}
@keyframes cnr-travel{to{stroke-dashoffset:-620}}
@keyframes cnr-scan{0%,30%{transform:translateX(-110%)}75%,100%{transform:translateX(110%)}}
@keyframes cnr-breathe{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes cnr-rowshine{0%,100%{transform:translateX(0);opacity:0}25%{opacity:.7}75%{transform:translateX(150%);opacity:.7}}
@keyframes cnr-appear{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@media(max-width:760px){
.cnrm .hero{padding:24px 17px;min-height:135px}
.cnrm .hero-logo{width:65px;height:65px;margin-right:13px}
.cnrm .capacity{padding-right:0}
.cnrm .capacity b{font-size:32px}
.cnrm .capacity span{font-size:8px}
.cnrm .hero-water{right:-15%;width:70%}
.cnrm .layout{grid-template-columns:1fr}
.cnrm .roster{border-right:0;border-bottom:1px solid #251b1d;padding:20px 17px}
.cnrm .profile{padding:20px 17px}
.cnrm .foot{padding:12px 17px}
.cnrm .hero h1{font-size:33px}}
@media(max-width:380px){.cnrm .capacity{display:none}
.cnrm .identity{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.cnrm *,.cnrm *:before,.cnrm *:after{animation:none!important;transition:none!important}}
/* V2 / Broadcast graphics: decorative layers only, unchanged roster logic. */
.cnrm{--a:#f15978;--muted:#c896a0;--line:#542d35}
.cnrm .frame{border-color:#5c313a;box-shadow:0 28px 90px #0008,0 0 45px #ef4f6f09}
.cnrm .frame:before{width:24%;height:3px;background:linear-gradient(90deg,#f1c4cd,#e23a5b 60%,transparent)}
.cnrm .frame:after{width:19%;background:linear-gradient(90deg,transparent,#f999ac)}
.cnrm .hero{min-height:185px;background:linear-gradient(105deg,color-mix(in srgb,var(--team) 22%,#170e10),#190e10 47%,#160f10 100%);border-bottom:1px solid #843646;gap:0}
.cnrm .hero:before{background:linear-gradient(105deg,transparent 0 46%,#f66e890a 46.2% 47%,transparent 47.2% 49%,#f66e8910 49.2% 61%,transparent 61.2%),repeating-linear-gradient(115deg,transparent 0 23px,#e780950d 24px 25px);mask-image:linear-gradient(90deg,transparent 17%,black 65%)}
.cnrm .hero-water{right:1%;top:-40px;width:53%;height:270px;opacity:.9;z-index:-1}
.cnrm .hero-water .orbit{animation-duration:27s}
.cnrm .hero-water .signal{animation-duration:6s;filter:drop-shadow(0 0 4px #f78199)}
.cnrm .hero-water .signal2{animation-duration:8.5s}
.cnrm .hero-crest{flex:0 0 111px;height:111px;margin-right:26px;position:relative;display:grid;place-items:center;background:linear-gradient(145deg,color-mix(in srgb,var(--team) 22%,#201719),#100a0b 90%);clip-path:polygon(0 0,82% 0,100% 18%,100% 100%,18% 100%,0 82%);border:1px solid #8a3e4d}
.cnrm .hero-crest:before{content:"";position:absolute;inset:4px;border:1px solid color-mix(in srgb,var(--team) 60%,transparent);clip-path:polygon(0 0,83% 0,100% 17%,100% 100%,17% 100%,0 83%);pointer-events:none}
.cnrm .hero-crest:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 37%,#f9e8eb1c 49%,transparent 61%);animation:cnr-v2crest 8s ease-in-out infinite;pointer-events:none}
.cnrm .hero-logo{width:80px;height:80px;margin:0;z-index:1}
.cnrm .hero h1{font-size:clamp(34px,5.3vw,60px);font-weight:950;letter-spacing:-.055em;text-shadow:0 3px 18px #0005}
.cnrm .hero .eyebrow{font-size:10px;letter-spacing:.27em}
.cnrm .hero .sub{color:#dcbbc2}
.cnrm .hero-text{z-index:1;min-width:0}
.cnrm .hero .capacity{position:relative;align-self:center;padding:11px 10px 25px 18px;min-width:112px;background:linear-gradient(110deg,#110a0cb0,#110a0c5c);border-left:1px solid #8e3d4d;clip-path:polygon(0 0,100% 0,100% 85%,86% 100%,0 100%)}
.cnrm .capacity b{font-size:49px;color:#f4d3da}
.cnrm .cap-bars{position:absolute;bottom:10px;left:18px;right:12px;display:flex;gap:4px}
.cnrm .cap-bars i{height:5px;flex:1;background:#291d1f;transform:skewX(-20deg)}
.cnrm .cap-bars i.filled{background:var(--a);box-shadow:0 0 6px #f159784d;animation:cnr-v2slot 5s ease-in-out infinite;animation-delay:calc(var(--i)*-.25s)}
.cnrm .hero-graphic{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
.cnrm .hero-graphic .sweep{animation:cnr-v2dash 9s linear infinite;stroke-dasharray:65 560}
.cnrm .hero-graphic .sweep.purple{animation-duration:12s;animation-direction:reverse}
.cnrm .hero-graphic .dot{animation:cnr-breathe 4s ease-in-out infinite}
.cnrm .hero-tag{position:absolute;bottom:11px;right:16px;font:8px var(--mono);letter-spacing:.15em;color:#c47685;opacity:.65;pointer-events:none}
.cnrm .layout{background:linear-gradient(145deg,#130c0d,#0e090a 65%)}
.cnrm .roster,.cnrm .profile{padding-top:27px}
.cnrm .sectionhead{gap:9px;padding-bottom:8px;border-bottom:1px solid #281d1f;margin-bottom:12px}
.cnrm .sectionhead .mark{width:15px;height:13px;transform:none;clip-path:polygon(30% 0,65% 0,35% 100%,0 100%,30% 0,100% 0,70% 100%,42% 100%,72% 0);background:var(--a)}
.cnrm .sectionhead h2{font-size:16px}
.cnrm .sectionhead .en{font-size:10px;color:#bf838f}
.cnrm .profile .sectionhead{margin-bottom:12px}
.cnrm .rows{gap:7px}
.cnrm .player{min-height:53px;background:linear-gradient(105deg,#1c1314,#150e0f 58%,#120b0c);border-color:#512c33}
.cnrm .player .openplayer{padding:0 12px 0 0;gap:13px;position:relative;overflow:hidden}
.cnrm .player .idx,.cnrm .vacant .idx{display:grid;place-items:center;align-self:stretch;flex:0 0 46px;min-width:46px;font:700 15px var(--mono);letter-spacing:-.05em;color:#c48a95;background:linear-gradient(120deg,#271b1d,#1c1214);clip-path:polygon(0 0,100% 0,100% 65%,72% 100%,0 100%);position:relative}
.cnrm .player .idx:after{content:"";position:absolute;width:15px;height:2px;bottom:7px;left:6px;background:#984354;transform:rotate(-0deg)}
.cnrm .player .pname{font-size:19px}
.cnrm .player .openplayer .arrow{font-size:16px;color:#c896a0}
.cnrm .player.selected{border-color:#cb576e;background:linear-gradient(108deg,#4f212a,#1e1315 48%,#170e10 86%);box-shadow:inset 0 0 22px #ea58750b,0 0 14px #ef4f6f09}
.cnrm .player.selected .idx{background:linear-gradient(135deg,#f66784,#942037);color:#180c0f}
.cnrm .player.selected .idx:after{background:#281418}
.cnrm .player.selected:after{width:36%;height:2px;background:linear-gradient(90deg,transparent,#f0c4cd,transparent);animation:cnr-rowshine 4.8s ease-in-out infinite}
.cnrm .player.selected .openplayer:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(122deg,transparent 0 13px,#f681980d 13px 14px);mask-image:linear-gradient(90deg,transparent 55%,black)}
.cnrm .player:hover{border-color:#b85b6e}
.cnrm .move{background:linear-gradient(145deg,#1d1315,#140d0e);font-size:21px;color:#dca3ae}
.cnrm .move:hover{background:#51242d}
.cnrm .subrows .player .idx{background:linear-gradient(130deg,#281d1f,#1b1415);color:#e0acb6}
.cnrm .subrows .player.selected .idx{background:linear-gradient(130deg,#e79aaa,#b16574);color:#160f11}
.cnrm .subrows .player.selected{border-color:#e095a4}
.cnrm .vacant{padding:0 12px 0 0;min-height:53px}
.cnrm .choosing .player{border-color:#c97c8b}
.cnrm .choosing .player .openplayer{background:linear-gradient(90deg,#f15c7a0e,transparent);animation:cnr-v2choose 2s ease-in-out infinite}
.cnrm .swapbox{border-left:3px solid var(--a)}
.cnrm .profile{background:radial-gradient(ellipse at 100% 0%,#291e205c,transparent 53%),#110b0c}
.cnrm .profilehero{min-height:158px;padding:24px 21px;background:linear-gradient(111deg,color-mix(in srgb,var(--team) 23%,#1a1213),#221417 58%,#1d1416);border-color:#883d4c;isolation:isolate}
.cnrm .profilehero:before{background:linear-gradient(110deg,transparent 36%,#f6dbe011 47%,#f99aad27 50%,transparent 64%);animation:cnr-scan 6s infinite}
.cnrm .profilehero:after{height:3px;width:55%;background:linear-gradient(90deg,#f24e6f,transparent)}
.cnrm .profilehero h3{font-size:clamp(34px,4.3vw,48px);position:relative;z-index:1;text-shadow:0 2px 15px #0003}
.cnrm .profilehero .role,.cnrm .profilehero .teamtxt{position:relative;z-index:1}
.cnrm .profilehero .role{color:#ebc9d0}
.cnrm .watermark{width:154px;height:138px;top:10px;right:12px;opacity:.18;z-index:-1}
.cnrm .profile-orbit{position:absolute;right:-22px;top:-29px;width:215px;height:215px;pointer-events:none;z-index:-1;opacity:.64}
.cnrm .profile-orbit .turn{transform-origin:100px 100px;animation:cnr-spin 24s linear infinite reverse}
.cnrm .profile-orbit .turn2{transform-origin:100px 100px;animation:cnr-spin 18s linear infinite}
.cnrm .profile-code{position:absolute;right:12px;bottom:12px;font:9px var(--mono);letter-spacing:.12em;color:#c18591;z-index:1}
.cnrm .profilehero .teamtxt{padding-right:60px}
.cnrm .identity{margin-top:19px}
.cnrm .identity .field{border-left:2px solid #7e3745;background:linear-gradient(100deg,#1e1516,#150e10);min-height:43px}
.cnrm .identity label{color:#cc9ca6}
.cnrm .field{border-color:#593038}
.cnrm .add{background:linear-gradient(120deg,#4f242c,#1e1315);border-color:#8e3e4e}
.cnrm .trophy{margin-top:23px;border-top:1px solid #502b32}
.cnrm .trophy h4{color:#e9cbd1}
.cnrm .trophy .add{background:linear-gradient(110deg,#291d20,#272b2d);border-color:#7e424e;color:#efa0b0}
.cnrm .trophy .add:hover{background:#503238}
.cnrm .trophyempty{background:linear-gradient(110deg,#c16a7b08,transparent);border-color:#58373e}
.cnrm .titleitem{background:linear-gradient(95deg,#46292f66,#181113);border-left:3px solid #cd7688}
.cnrm .foot{position:relative;background:linear-gradient(90deg,#191012,#110a0c 45%,#1d1416);border-top-color:#6d303c}
.cnrm .foot .bars i{background:#d95872}
.cnrm .foot .bars i:nth-child(n/**/+4){background:#e898a8}
@keyframes cnr-v2dash{to{stroke-dashoffset:-625}}
@keyframes cnr-v2crest{0%,22%{transform:translateX(-105%)}65%,100%{transform:translateX(105%)}}
@keyframes cnr-v2slot{0%,100%{opacity:.55}45%{opacity:1}}
@keyframes cnr-v2choose{50%{background-color:#f1537316}}
@media(max-width:760px){.cnrm .hero{min-height:155px;padding:23px 17px}
.cnrm .hero-crest{flex-basis:76px;height:76px;margin-right:14px}
.cnrm .hero-logo{width:57px;height:57px}
.cnrm .hero h1{font-size:34px}
.cnrm .hero-water{right:-22%;width:77%;opacity:.55}
.cnrm .hero .capacity{padding:8px 7px 22px 9px;min-width:80px}
.cnrm .capacity b{font-size:33px}
.cnrm .cap-bars{left:9px;right:7px}
.cnrm .hero-tag{display:none}
.cnrm .profilehero h3{font-size:38px}
.cnrm .sectionhead .en{font-size:9px}
.cnrm .player .pname{font-size:18px}}
@media(max-width:450px){.cnrm .hero .capacity{display:none}
.cnrm .hero h1{font-size:30px}
.cnrm .hero-crest{flex-basis:66px;height:66px;margin-right:12px}
.cnrm .hero-logo{width:49px;height:49px}
.cnrm .hero .eyebrow{font-size:9px;letter-spacing:.12em}
.cnrm .hero .sub{font-size:10px}
.cnrm .profile-code{display:none}
.cnrm .profilehero .teamtxt{padding-right:0}}
/* V2 integration additions. The existing visual system remains unchanged. */
.cnrm [hidden]{display:none!important}
.cnrm .viewer .player,.cnrm .viewer .subrows .player{grid-template-columns:minmax(0,1fr)}
.cnrm .viewer .read-field{display:flex;align-items:center;overflow-wrap:anywhere;cursor:default}
.cnrm .viewer .msg:empty{display:none}
.cnrm .viewer .titleitem{grid-template-columns:auto minmax(0,1fr)}
/* CHINA regional accents; team identity stays data-driven. */
.cnrm{--a:#e6385b;--purple:#f6738d;--bg:#0a0607;--ink:#faecef;--muted:#c7919c;--line:#57232d;--team:#adbcff}
.cnrm .frame:before{background:linear-gradient(90deg,#f0bec8,#e6385b 60%,transparent)}
.cnrm .frame:after{background:linear-gradient(90deg,transparent,#f6738d)}
.cnrm .hero{background:linear-gradient(105deg,color-mix(in srgb,var(--team) 22%,#150d0f),#201416 47%,#110a0c 100%);border-bottom-color:#892b3e}
.cnrm .profilehero{background:linear-gradient(111deg,color-mix(in srgb,var(--team) 23%,#170e10),#241518 58%,#160e0f);border-color:#863041}
.cnrm .player.selected{border-color:#d24864;background:linear-gradient(108deg,#5b242f,#231618 48%,#150d0f 86%)}
.cnrm .player.selected .idx{background:linear-gradient(135deg,#f77e96,#ba2a47);color:#190c0f}
.cnrm .player.selected:after{background:linear-gradient(90deg,transparent,#f0bec8,transparent)}
.cnrm .capacity b{color:#f0bec8}
.cnrm .cap-bars i.filled{box-shadow:0 0 6px #e6385b70}
.cnrm .subhead .mark{background:#d54b67}
.cnrm .subrows .player.selected .idx{background:linear-gradient(130deg,#f892a7,#a8354c);color:#170c0e}
.cnrm .foot .bars i{background:#e6385b}
.cnrm .foot .bars i:nth-child(n/**/+4){background:#f6738d}
.china-roster,.cnrm *,.cnrm *:before,.cnrm *:after{box-sizing:border-box}
.cnrm .viewer .titleitem{display:grid;grid-template-columns:auto minmax(0,1fr)}
@media(prefers-reduced-motion:reduce){.china-roster,.cnrm *,.cnrm *:before,.cnrm *:after{animation:none!important;transition:none!important}}

/* CHINA regional finishing — crimson motion, independent team identity. */
.cnrm{--a:#f14164;--purple:#f990a5;--bg:#0a0607;--ink:#f6f0f1;--muted:#b28891;--line:#4a272e;--team:#adbcff}
.cnrm .frame{border-color:#612833;box-shadow:0 28px 90px #0008,0 0 45px #f1416409}
.cnrm .hero{background:linear-gradient(105deg,color-mix(in srgb,var(--team) 18%,#170e10),#1c0d10 53%,#120a0c);border-bottom-color:#75313f}
.cnrm .profilehero{background:linear-gradient(111deg,color-mix(in srgb,var(--team) 18%,#170e10),#231317 58%,#150c0e);border-color:#75313f}
.cnrm .player.selected{border-color:#b13a52;background:linear-gradient(108deg,#32161c,#1f1113 48%,#140c0d 86%)}
.cnrm .player.selected .idx{background:linear-gradient(135deg,#f989a0,#b62945);color:#190a0d}
.cnrm .player.selected:before{box-shadow:0 0 10px #f1416460}
.cnrm .subhead .mark{background:#c27f8d}
.cnrm .trophy h4{color:#f2dec2}
.cnrm .trophy h4 svg{color:#d5b979}
.cnrm .trophy .add{background:linear-gradient(110deg,#413624,#272b2d);border-color:#796547;color:#f3d99c}
.cnrm .trophy .add:hover{background:#514631}
.cnrm .titleitem{background:linear-gradient(95deg,#483b2766,#140e0f);border-left:3px solid #cdb276;color:#e0d6be}
.cnrm .trophyempty{background:linear-gradient(110deg,#c0a36b08,transparent);border-color:#544b3b}
.cnrm .hero-text{min-width:0;overflow-wrap:anywhere}
.cnrm .hero h1{overflow-wrap:anywhere}
.cnrm .hero-graphic .sweep{stroke-dasharray:65 560}
.cnrm .profilehero:before,.cnrm .hero-crest:after{display:none}
.cnrm .pname{white-space:normal;overflow-wrap:anywhere;overflow:visible;text-overflow:clip;line-height:1.2}

/* China final palette — crimson on near-black, with a separate team identity. */
.cnrm {
  --a:#f5264e; --purple:#ff8fa5; --bg:#09090b;
  --ink:#f7f4f5; --muted:#c5a7ae; --line:#47232d;
  --team:#f0b2be; color:var(--ink);
}
.cnrm .frame {background:#0a0a0d;border-color:#a3223b;box-shadow:0 24px 80px #000a,0 0 34px #f5264e24}
.cnrm .frame:before {width:35%;background:linear-gradient(90deg,#f5264e,#ff7690 40%,transparent)}
.cnrm .frame:after {background:linear-gradient(90deg,transparent,#f5264e);width:25%}
.cnrm .hero {background:linear-gradient(105deg,color-mix(in srgb,var(--team) 13%,#150c10),#230c15 53%,#100a10);border-bottom-color:#87243a}
.cnrm .hero-crest {background:linear-gradient(145deg,color-mix(in srgb,var(--team) 15%,#211217),#0c0b0e 90%);border-color:#96354c}
.cnrm .hero h1 {color:#fff;overflow-wrap:anywhere;line-height:1.06}
.cnrm .hero-text {flex:1 1 0;min-width:0;padding-right:12px}
.cnrm .capacity {flex:0 0 auto}
.cnrm .capacity b {color:#ffb6c6}
.cnrm .hero-water {opacity:.82}
.cnrm .hero-water .signal {filter:drop-shadow(0 0 3px #f5264e);animation-duration:7s}
.cnrm .hero-graphic .circuit-cn {stroke-dasharray:8 22 50 240;animation:cnr-v2dash 10s linear infinite}
.cnrm .hero-graphic .node-cn {animation:cnr-breathe 3.5s ease-in-out infinite}
.cnrm .roster {background:#0c0c10;border-right-color:#332027}
.cnrm .profile {background:radial-gradient(ellipse at 100% 0%,#35101d55,transparent 60%),#0d0c10}
.cnrm .player {background:linear-gradient(105deg,#181319,#101015 65%);border-color:#3c2830}
.cnrm .subrows .player {background:#141015;border-color:#3c2830}
.cnrm .player.selected,.cnrm .subrows .player.selected {background:linear-gradient(108deg,#431320,#251018 55%,#131015);border-color:#f5264e;box-shadow:inset 0 0 20px #f5264e12}
.cnrm .player.selected .idx,.cnrm .subrows .player.selected .idx {background:linear-gradient(135deg,#ff7793,#ed234b);color:#18070c}
.cnrm .player.selected:before {box-shadow:0 0 9px #f5264e80}
.cnrm .player.selected:after {background:linear-gradient(90deg,transparent,#ff849b,transparent)}
.cnrm .player .pname {color:#faf7f8;min-width:0;overflow-wrap:anywhere}
.cnrm .player .idx,.cnrm .player .arrow {flex-shrink:0}
.cnrm .profilehero {
  background:linear-gradient(111deg,color-mix(in srgb,var(--team) 15%,#190d15),#34121d 58%,#120c12);
  border-color:#a72d47;
}
.cnrm .profilehero h3 {color:#fff;overflow-wrap:anywhere;word-break:break-word;max-width:100%}
.cnrm .profile-orbit {opacity:.7}
.cnrm .profilehero .teamtxt {max-width:100%;overflow-wrap:anywhere;padding-right:80px}
.cnrm .profilehero .role {color:#ffb9c6}
.cnrm .subhead .mark {background:#b85b70}
.cnrm .cap-bars i.filled {background:#f5264e;box-shadow:0 0 6px #f5264e80}
.cnrm .foot .bars i {background:#f5264e}
.cnrm .foot .bars i:nth-child(n/**/+4) {background:#ff8fa5}
.cnrm .trophy h4 {color:#f2dec2}
.cnrm .trophy h4 svg {color:#d5b979}
.cnrm .titleitem {background:linear-gradient(95deg,#483b2766,#171418);border-left-color:#cdb276;color:#e0d6be}
.cnrm .trophyempty {border-color:#544b3b;color:#d2c2a0}
@media(max-width:760px) {
  .cnrm .hero-text {padding-right:6px}
  .cnrm .profilehero .teamtxt {padding-right:0}
  .cnrm .hero-water {opacity:.55}
}

/* 메인 슬롯 바: 팀 컬러 연동 */
.cnrm .cap-bars i.filled { background: var(--team); box-shadow: 0 0 8px color-mix(in srgb, var(--team) 55%, transparent); }
.cnrm .capacity b { color: color-mix(in srgb, var(--team) 35%, #ffffff); }
`;

/* ── CSS 주입 ── */
var styleEl = document.createElement('style');
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

/* ── HTML 주입 ── */
var overlayEl = document.createElement('div');
overlayEl.id = 'cnrm-overlay';
overlayEl.className = 'cnrm-overlay';
overlayEl.hidden = true;
overlayEl.innerHTML = [
'<div class="cnrm" id="cnrm-wrap">',
'<article class="frame" id="cnrm-frame">',
'<header class="hero"><svg class="hero-graphic" viewBox="0 0 1100 185" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cnr-ribbonV2" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#c8183b" stop-opacity=".02"/><stop offset=".48" stop-color="#db4765" stop-opacity=".3"/><stop offset="1" stop-color="#ef7a92" stop-opacity=".23"/></linearGradient><linearGradient id="cnr-glintV2"><stop stop-color="#f66884" stop-opacity="0"/><stop offset=".65" stop-color="#f992a7"/><stop offset="1" stop-color="#edb8c2" stop-opacity=".35"/></linearGradient></defs><path d="M380 185L670 0H745L480 185Z" fill="url(#cnr-ribbonV2)" opacity=".27"/><path d="M448 185L750 0H779L512 185Z" fill="#e85673" opacity=".045"/><path d="M530 185L905 0H950L610 185Z" fill="#e87f94" opacity=".06"/><g fill="none" stroke-width="1"><path d="M405 161H480L517 124H571L611 83H669" stroke="#c45067" opacity=".34"/><path d="M560 183H651L704 130H742L785 86H837" stroke="#e87189" opacity=".32"/><path d="M405 161H480L517 124H571L611 83H669" stroke="url(#cnr-glintV2)" class="sweep" stroke-width="1.6"/><path d="M560 183H651L704 130H742L785 86H837" stroke="#efbdc7" class="sweep purple" stroke-width="1.5"/></g><g fill="#f891a6"><circle class="dot" cx="517" cy="124" r="2.4"/><circle class="dot" cx="704" cy="130" r="2" style="animation-delay:-2s"/></g><g fill="none" stroke="#f5264e" stroke-width="1.35"><path d="M804 19H893L927 53H996L1030 87H1080" opacity=".32"/><path d="M804 19H893L927 53H996L1030 87H1080" class="circuit-cn" stroke="#ff899f"/><path d="M836 31H886L920 65H970" opacity=".35"/><circle class="node-cn" cx="927" cy="53" r="3" fill="#ff9bad"/><path d="M1075 16h13v18M1075 166h13v-18" stroke="#f5264e" opacity=".68"/></g><path d="M0 181H162L175 168H237" stroke="#e2657e" stroke-opacity=".45" fill="none"/><g fill="#f88ea3" opacity=".65"><path d="M12 8h19l-6 5H12Z"/><path d="M35 8h10l-6 5H29Z"/></g></svg><svg class="hero-water" viewBox="0 0 500 280" aria-hidden="true"><defs><linearGradient id="cnr-wave"><stop stop-color="#e74263" stop-opacity="0"/><stop offset=".35" stop-color="#d2425f"/><stop offset="1" stop-color="#ee8b9f" stop-opacity=".6"/></linearGradient></defs><g fill="none" stroke="#c7576d" opacity=".23"><circle cx="310" cy="145" r="88"/><circle cx="310" cy="145" r="114" stroke-dasharray="2 7"/><circle cx="310" cy="145" r="127" stroke-dasharray="1 5"/><path d="M310 13V28M310 263V278M178 145H193M427 145H442"/></g><g class="orbit" fill="none" stroke="#ef6b86" stroke-width="2" opacity=".8"><circle cx="310" cy="145" r="115" stroke-dasharray="55 100 16 160 22 370"/><circle cx="310" cy="145" r="96" stroke-dasharray="17 150 54 380"/></g><g fill="none" stroke="url(#cnr-wave)"><path d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke-width="2.3"/><path d="M0 227C121 275 178 187 302 178S420 118 500 125" opacity=".45"/><path class="signal" d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke="#f0c3cc" stroke-width="2.8"/><path class="signal2" d="M0 227C121 275 178 187 302 178S420 118 500 125" stroke="#eebac4" stroke-width="1.5"/></g></svg><div class="hero-crest"><img class="hero-logo" id="cnrm-logo" alt=""></div><div class="hero-text"><div class="eyebrow">CHINA / TEAM ROSTER</div><h1 id="cnrm-teamname"></h1><div class="sub">선수 명단 · 2027 SEASON</div></div><div class="capacity"><b id="cnrm-count">05</b><span>/ 05<br>MAIN SLOTS</span><div class="cap-bars" id="cnrm-capbars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div></div><button class="close" id="cnrm-close" aria-label="로스터 닫기">×</button></header>',
'<div class="layout">',
  '<section class="roster">',
    '<div class="sectionhead"><span class="mark"></span><h2>메인 로스터</h2><span class="en" id="cnrm-maincount">STARTING FIVE / 00</span></div>',
    '<div id="cnrm-swap" class="swapbox" hidden></div>',
    '<div class="rows" id="cnrm-mainrows"></div>',
    '<div class="sectionhead subhead"><span class="mark"></span><h2>서브 선수</h2><span class="en" id="cnrm-subcount">RESERVE / 00</span></div>',
    '<div class="rows subrows" id="cnrm-subrows"></div>',
    '<form class="addform" id="cnrm-subform" data-admin-only>',
      '<input class="field" id="cnrm-subname" placeholder="서브 선수 이름 입력..." aria-label="서브 선수 이름" maxlength="40" required>',
      '<button class="add" type="submit">＋ 추가</button>',
    '</form>',
    '<div class="msg" id="cnrm-msg" role="status"></div>',
    '<p class="hint" id="cnrm-hint">선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.</p>',
  '</section>',
  '<section class="profile" id="cnrm-profile">',
    '<div class="sectionhead">',
      '<span class="mark"></span><h2>선수 프로필</h2><span class="en">PLAYER PROFILE</span>',
      '<button class="profile-close" id="cnrm-hideprofile" aria-label="프로필 닫기">×</button>',
    '</div>',
    '<div id="cnrm-detail"></div>',
  '</section>',
'</div>',
'<footer class="foot">',
  '<span>VCT CHINA / ROSTER SYSTEM</span>',
  '<div class="bars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div>',
  '<span id="cnrm-regionlabel">REGION</span>',
'</footer>',
'</article>',
'</div>'
].join('');
document.body.appendChild(overlayEl);

/* ── 상태 ── */
var cnrm = { abbr:null, name:null, logo:null, region:null, color:null, selected:null, pending:null };
var cnrmNextId = 0;

function cnPerson(name) {
  return { id: ++cnrmNextId, name: name||'', country:'', real:'', titles:[] };
}

var $a = function(id) { return document.getElementById(id); };
var esc = function(s) {
  return String(s||'').replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
};
var pad = function(n) { return String(n).padStart(2,'0'); };

/* ── 스토리지 ── */
function cnKey(r,a) { return 'vct27_roster_v2_'+r+'_'+a; }
function cnCmKey(r,a) { return 'vct27_roster_'+r+'_'+a; }

function cnLoad(region, abbr) {
  try {
    var s = localStorage.getItem(cnKey(region, abbr));
    if (s) {
      var d = JSON.parse(s);
      if (d && d.main) {
        while (d.main.length < 5) d.main.push(null);
        d.main = d.main.slice(0,5);
        if (!d.sub) d.sub = [];
        d.main.forEach(function(p){ if(p&&!p.id) p.id=++cnrmNextId; });
        d.sub.forEach(function(p){ if(p&&!p.id) p.id=++cnrmNextId; });
        return d;
      }
    }
  } catch(e){}
  return { main:[null,null,null,null,null], sub:[] };
}

function cnSave(region, abbr, data) {
  try {
    localStorage.setItem(cnKey(region,abbr), JSON.stringify(data));
    var cm = {
      main: data.main.map(function(p){ return p?p.name:''; }),
      subs: data.sub.map(function(p){ return p?p.name:''; })
    };
    localStorage.setItem(cnCmKey(region,abbr), JSON.stringify(cm));
  } catch(e){}
  /* 서버 동기화 */
  fetch('/api/data/'+encodeURIComponent(cnKey(region,abbr)), {
    method:'POST', credentials:'include',
    headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ value: JSON.stringify(data) })
  }).catch(function(){});
}

function amFindP(id) {
  var d = cnLoad(cnrm.region, cnrm.abbr);
  return d.main.concat(d.sub).find(function(p){ return p&&p.id===id; })||null;
}

function cnSay(s) { $a('cnrm-msg').textContent = s; }

/* ── 렌더링 ── */
function cnRender() {
  if (!cnrm.abbr) return;
  var d = cnLoad(cnrm.region, cnrm.abbr);
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  var wrap = $a('cnrm-wrap');

  wrap.classList.toggle('viewer', !admin);
  $a('cnrm-subform').hidden = !admin;
  $a('cnrm-hint').textContent = admin
    ? '선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.'
    : '선수 이름을 클릭하면 프로필이 열립니다.';

  wrap.style.setProperty('--team', cnrm.color||'#ee7296');

  $a('cnrm-logo').src  = cnrm.logo||'';
  $a('cnrm-logo').alt  = cnrm.name||'';
  $a('cnrm-teamname').textContent = cnrm.name||cnrm.abbr||'';
  $a('cnrm-regionlabel').textContent = (cnrm.region||'')+' / '+(cnrm.abbr||'');

  var cnt = d.main.filter(Boolean).length;
  $a('cnrm-count').textContent = pad(cnt);
  $a('cnrm-maincount').textContent = 'STARTING FIVE / '+pad(cnt);
  $a('cnrm-subcount').textContent  = 'RESERVE / '+pad(d.sub.length);
  $a('cnrm-capbars').querySelectorAll('i').forEach(function(el,i){ el.classList.toggle('filled', i<cnt); });

  var sw = $a('cnrm-swap');
  if (cnrm.pending) {
    var pp = amFindP(cnrm.pending);
    sw.hidden = false;
    sw.innerHTML = '<span>'+esc(pp?pp.name:'')+'을(를) 올릴 자리를 선택하세요.</span><button data-amaction="cancel">취소</button>';
  } else { sw.hidden = true; sw.innerHTML=''; }

  var mainEl = $a('cnrm-mainrows');
  mainEl.classList.toggle('choosing', !!cnrm.pending);
  mainEl.innerHTML = d.main.map(function(p,i){
    if(!p) return '<div class="vacant"><span class="idx">'+pad(i+1)+'</span> 빈 메인 슬롯 <span style="margin-left:auto">—</span></div>';
    return amMkRow(p,i,false,admin);
  }).join('');

  var subEl = $a('cnrm-subrows');
  subEl.innerHTML = d.sub.length
    ? d.sub.map(function(p,i){ return amMkRow(p,i,true,admin); }).join('')
    : '<div class="empty">등록된 서브 선수가 없습니다.</div>';

  amRenderProfile(admin, d);
}

function amMkRow(p, i, isSub, admin) {
  var sel = p.id===cnrm.selected ? ' selected':'';
  var idx = isSub ? 'R'+pad(i+1) : pad(i+1);
  var mv  = admin ? '<button class="move" data-amaction="'+(isSub?'up':'down')+'" data-id="'+p.id+'">'+(isSub?'↑':'↓')+'</button>' : '';
  var dl  = (admin&&isSub) ? '<button class="del" data-amaction="remove" data-id="'+p.id+'">×</button>' : '';
  return '<div class="player'+sel+'">'+
    '<button class="openplayer" data-amaction="select" data-id="'+p.id+'" aria-label="'+esc(p.name)+'">'+
      '<span class="idx">'+idx+'</span><span class="pname">'+esc(p.name)+'</span>'+
    '</button>'+mv+dl+'</div>';
}

function amRenderProfile(admin, d) {
  var det = $a('cnrm-detail');
  if (!cnrm.selected) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var p = amFindP(cnrm.selected);
  if (!p) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var isMain = d.main.includes(p);
  var mi = isMain ? d.main.indexOf(p) : -1;
  var roleLabel = isMain ? 'MAIN ROSTER / '+pad(mi+1) : 'RESERVE ROSTER';
  var slotLabel = isMain ? 'SLOT '+pad(mi+1) : 'RESERVE';

  var idFields = admin
    ? '<div><label for="cnrm-country">국적 / NATIONALITY</label><input class="field" id="cnrm-country" data-amfield="country" value="'+esc(p.country)+'" placeholder="미등록" maxlength="60"></div>'+
      '<div><label for="cnrm-real">본명 / REAL NAME</label><input class="field" id="cnrm-real" data-amfield="real" value="'+esc(p.real)+'" placeholder="미등록" maxlength="80"></div>'
    : '<div><label>국적 / NATIONALITY</label><div class="field read-field">'+esc(p.country||'미등록')+'</div></div>'+
      '<div><label>본명 / REAL NAME</label><div class="field read-field">'+esc(p.real||'미등록')+'</div></div>';

  var renSec = admin
    ? '<details class="extra"><summary>선수 이름 관리</summary><label for="cnrm-rename">선수 이름</label><input id="cnrm-rename" class="field" data-amfield="name" value="'+esc(p.name)+'" maxlength="40"></details>'
    : '';

  var titHTML = (p.titles&&p.titles.length)
    ? p.titles.map(function(s,i){
        return '<div class="titleitem"><span>◇</span>'+esc(s)+
          (admin?'<button data-amaction="deltitle" data-index="'+i+'">×</button>':'')+
        '</div>';
      }).join('')
    : '<div class="trophyempty">등록된 우승 기록이 없습니다.</div>';

  var trophyAdd = admin
    ? '<form class="addform" id="cnrm-tform"><input class="field" id="cnrm-tinput" placeholder="대회 이름 입력..." maxlength="100" required><button class="add trophy" type="submit">＋ 추가</button></form>'
    : '';

  det.innerHTML =
    '<div class="profilehero">'+
      '<svg class="profile-orbit" viewBox="0 0 200 200" aria-hidden="true">'+
        '<g fill="none" stroke="#c98040" opacity=".28"><circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="92" stroke-dasharray="1 5"/><circle cx="100" cy="100" r="61"/></g>'+
        '<g class="turn" stroke="#f6a040" fill="none" stroke-width="1.6"><circle cx="100" cy="100" r="83" stroke-dasharray="28 100 43 350"/><circle cx="100" cy="100" r="72" stroke-dasharray="14 65 31 342" opacity=".6"/></g>'+
        '<circle class="turn2" cx="100" cy="100" r="95" stroke="#f3cd86" stroke-dasharray="30 120 25 422" fill="none" opacity=".66"/>'+
      '</svg>'+
      '<img class="watermark" src="'+esc(cnrm.logo||'')+'" alt="">'+
      '<div class="role"><i></i>'+roleLabel+'</div>'+
      '<h3>'+esc(p.name)+'</h3>'+
      '<div class="teamtxt">'+esc(cnrm.name||cnrm.abbr||'')+' / '+(cnrm.region||'')+'</div>'+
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
          var d2 = cnLoad(cnrm.region, cnrm.abbr);
          var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
          if (t) { t[inp.dataset.amfield]=inp.value; cnSave(cnrm.region, cnrm.abbr, d2); }
        }
      });
      inp.addEventListener('change', function() {
        if (inp.dataset.amfield==='name') amUpdateName(p, inp.value);
      });
    });
    var tf = $a('cnrm-tform');
    if (tf) tf.addEventListener('submit', function(e) {
      e.preventDefault();
      var v = $a('cnrm-tinput').value.trim(); if (!v) return;
      var d2 = cnLoad(cnrm.region, cnrm.abbr);
      var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
      if (t) { if(!t.titles) t.titles=[]; t.titles.push(v); cnSave(cnrm.region, cnrm.abbr, d2); cnRender(); }
    });
  }

  det.querySelectorAll('[data-amaction="deltitle"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var idx2 = Number(btn.dataset.index);
      var d2 = cnLoad(cnrm.region, cnrm.abbr);
      var t = d2.main.concat(d2.sub).find(function(x){ return x&&x.id===p.id; });
      if (t&&t.titles) { t.titles.splice(idx2,1); cnSave(cnrm.region, cnrm.abbr, d2); cnRender(); }
    });
  });
}

function amUpdateName(p, newName) {
  newName = newName.trim(); if (!newName) return;
  var d = cnLoad(cnrm.region, cnrm.abbr);
  var all = d.main.concat(d.sub);
  if (all.some(function(x){ return x&&x.id!==p.id&&x.name.toLowerCase()===newName.toLowerCase(); })) {
    var inp = $a('cnrm-rename'); if (inp) inp.value = p.name;
    cnSay('중복된 이름은 사용할 수 없습니다.'); return;
  }
  var t = all.find(function(x){ return x&&x.id===p.id; });
  if (!t) return;
  t.name = newName; cnSave(cnrm.region, cnrm.abbr, d); cnRender(); cnSay('선수 이름을 변경했습니다.');
}

function amPromote(id) {
  var d = cnLoad(cnrm.region, cnrm.abbr);
  var p = d.sub.find(function(x){ return x&&x.id===id; }); if (!p) return;
  var ei = d.main.indexOf(null);
  if (ei < 0) {
    cnrm.pending = id; cnRender(); cnSay('메인 5명이 모두 등록되어 있습니다. 교체할 선수를 선택하세요.'); return;
  }
  d.sub = d.sub.filter(function(x){ return x!==p; });
  d.main[ei] = p; cnrm.selected = id; cnrm.pending = null;
  cnSave(cnrm.region, cnrm.abbr, d); cnRender(); cnSay(p.name+' 선수가 메인 로스터로 이동했습니다.');
}

/* ── 이벤트 ── */
document.addEventListener('click', function(e) {
  var btn = e.target.closest('[data-amaction]');
  if (!btn || !btn.closest('#cnrm-frame')) return;
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  if (!admin && btn.dataset.amaction !== 'select') return;
  var id = Number(btn.dataset.id);
  var d = cnLoad(cnrm.region, cnrm.abbr);

  switch (btn.dataset.amaction) {
    case 'cancel':
      cnrm.pending = null; cnRender(); cnSay(''); break;

    case 'select':
      if (cnrm.pending) {
        var inc = d.main.concat(d.sub).find(function(x){ return x&&x.id===cnrm.pending; });
        var tp  = d.main.find(function(x){ return x&&x.id===id; });
        if (inc && tp) {
          var ti = d.main.indexOf(tp);
          d.sub = d.sub.filter(function(x){ return x!==inc; });
          d.sub.push(tp); d.main[ti]=inc;
          cnrm.selected=inc.id; cnrm.pending=null;
          cnSave(cnrm.region, cnrm.abbr, d); cnRender(); cnSay(inc.name+' ↔ '+tp.name+' 교체 완료');
        }
      } else {
        cnrm.selected = id; cnRender();
        if (window.matchMedia('(max-width:760px)').matches) {
          var pr = $a('cnrm-profile');
          if (pr) pr.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
      break;

    case 'down': {
      var dp = d.main.find(function(x){ return x&&x.id===id; }); if (!dp) break;
      d.main[d.main.indexOf(dp)] = null; d.sub.push(dp); cnrm.pending=null;
      cnSave(cnrm.region, cnrm.abbr, d); cnRender(); cnSay(dp.name+' 선수가 서브로 이동했습니다.'); break;
    }

    case 'up': amPromote(id); break;

    case 'remove': {
      var rp = d.sub.find(function(x){ return x&&x.id===id; }); if (!rp) break;
      if (!confirm(rp.name+' 선수를 서브 명단에서 삭제할까요?')) break;
      d.sub = d.sub.filter(function(x){ return x!==rp; });
      if (cnrm.selected===id) cnrm.selected=null;
      if (cnrm.pending===id) cnrm.pending=null;
      cnSave(cnrm.region, cnrm.abbr, d); cnRender(); cnSay(rp.name+' 삭제 완료'); break;
    }
  }
});

$a('cnrm-subform').addEventListener('submit', function(e) {
  e.preventDefault();
  if (!(window.vctIsAdmin && window.vctIsAdmin())) return;
  var n = $a('cnrm-subname').value.trim(); if (!n) return;
  var d = cnLoad(cnrm.region, cnrm.abbr);
  if (d.main.concat(d.sub).some(function(p){ return p&&p.name.toLowerCase()===n.toLowerCase(); })) {
    cnSay('이미 등록된 선수입니다.'); return;
  }
  d.sub.push(cnPerson(n)); cnSave(cnrm.region, cnrm.abbr, d);
  $a('cnrm-subname').value=''; cnRender(); cnSay(n+' 선수를 추가했습니다.');
});

$a('cnrm-hideprofile').addEventListener('click', function() { cnrm.selected=null; cnRender(); });

$a('cnrm-overlay').addEventListener('click', function(e) {
  if (e.target === $a('cnrm-overlay')) cnClose();
});
$a('cnrm-close').addEventListener('click', cnClose);
document.addEventListener('keydown', function(e) {
  if (e.key==='Escape' && !$a('cnrm-overlay').hidden) cnClose();
});

function cnClose() {
  $a('cnrm-overlay').hidden = true;
  document.body.classList.remove('cnrm-open');
  cnrm.abbr=null; cnrm.name=null; cnrm.logo=null; cnrm.region=null;
  cnrm.selected=null; cnrm.pending=null;
}

/* ── 서버에서 최신 데이터 로드 ── */
function cnSyncFromServer(region, abbr) {
  var key = cnKey(region, abbr);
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
      if (cnrm.abbr === abbr && cnrm.region === region) cnRender();
    })
    .catch(function(){});
}

/* ── 공개 API ── */
window.openRosterCn = function(abbr, name, logoUrl, region, color) {
  cnrm.abbr   = abbr;
  cnrm.name   = name;
  cnrm.logo   = logoUrl||'';
  cnrm.region = region;
  cnrm.color  = color||'#ee7296';

  var d = cnLoad(region, abbr);
  var first = d.main.find(Boolean) || d.sub[0];
  cnrm.selected = first ? first.id : null;
  cnrm.pending  = null;

  cnRender(); cnSay('');
  $a('cnrm-overlay').hidden = false;
  document.body.classList.add('cnrm-open');
  cnSyncFromServer(region, abbr);
};

})();
