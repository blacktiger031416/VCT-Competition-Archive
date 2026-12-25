/**
 * blender-roster-modal.js
 * Project Blender (이벤트 · White Edition) 로스터 모달
 * API: window.openRosterBlender(abbr, name, logoUrl, region, color)
 * region 인자가 "sem" 이면 Shanghai Esports Masters 2026 (로고·이름·저장 키만 다름)
 * 저장(서버 동기화): blender_roster_v2_{ABBR} (person objects)
 *                    blender_roster_{ABBR}    (상세 경기 페이지 선수 선택용)
 */
(function () {

var CSS = `
.project-blender-roster{color-scheme:dark;--bg:#090b0e;--ink:#e9edf1;--muted:#a2a9b2;--a:#ffffff;--purple:#dde1e6;--line:#323232;--team:#ee7296;--mono:ui-monospace,SFMono-Regular,Consolas,monospace}
:where(.project-blender-roster) *{box-sizing:border-box}
.project-blender-roster-preview{margin:0;background:radial-gradient(ellipse at 14% 12%,#222222 0,transparent 43%),radial-gradient(ellipse at 95% 85%,#222222 0,transparent 45%),#090b0e;color:var(--ink);font:14px Inter,"Noto Sans CJK KR",system-ui,sans-serif;min-height:100vh}
:where(.project-blender-roster) button,:where(.project-blender-roster) input{font:inherit}
:where(.project-blender-roster) button{cursor:pointer;color:inherit}
:where(.project-blender-roster) button:focus-visible,:where(.project-blender-roster) input:focus-visible{outline:2px solid var(--a);outline-offset:3px}
:where(.project-blender-roster) button:disabled{opacity:.35;cursor:not-allowed}
:where(.project-blender-roster) button{border:0}
:where(.project-blender-roster) .shell{max-width:1080px;margin:auto;padding:30px 28px 40px}
:where(.project-blender-roster) .toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:17px}
:where(.project-blender-roster) .brand{display:flex;gap:11px;align-items:center;font-size:13px;letter-spacing:.16em;font-weight:900}
:where(.project-blender-roster) .brand svg{width:31px;color:var(--a)}
:where(.project-blender-roster) .toolbar small{display:block;font:9px var(--mono);letter-spacing:.12em;color:#b4b4b4;margin-top:4px}
:where(.project-blender-roster) .tools{display:flex;gap:7px;align-items:center;flex-wrap:wrap}
:where(.project-blender-roster) .btn{border:1px solid #454545;background:#171c22;color:#dedede;padding:9px 12px;white-space:nowrap;font-size:12px;font-weight:650;transition:background .2s,border .2s}
:where(.project-blender-roster) .btn:hover{border-color:var(--a);background:#262626;color:#fff}
:where(.project-blender-roster) .btn.active{background:#272727;border-color:#707070;color:#f8f8f8}
:where(.project-blender-roster) .frame{position:relative;border:1px solid #4b4b4b;background:#111419;box-shadow:0 30px 90px #0006;animation:pbr-appear .45s ease-out;overflow:hidden}
:where(.project-blender-roster) .frame:before{content:"";position:absolute;top:0;left:0;width:130px;height:3px;background:var(--a);z-index:4}
:where(.project-blender-roster) .frame:after{content:"";position:absolute;bottom:0;right:0;width:110px;height:2px;background:#b5b5b5;pointer-events:none}
:where(.project-blender-roster) .hero{position:relative;overflow:hidden;isolation:isolate;min-height:165px;display:flex;align-items:center;padding:30px 34px;background:linear-gradient(103deg,color-mix(in srgb,var(--team) 15%,#1c1c1c),#1e1e1e 47%,#1d1d1d 100%);border-bottom:1px solid #474747}
:where(.project-blender-roster) .hero:before{content:"";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(115deg,transparent 0 23px,#dfdfdf08 24px 25px);mask-image:linear-gradient(90deg,transparent 25%,black 80%)}
:where(.project-blender-roster) .hero-water{position:absolute;right:8%;top:-55px;width:47%;height:280px;z-index:-1;opacity:.64;pointer-events:none}
:where(.project-blender-roster) .hero-water .orbit{transform-origin:310px 145px;animation:pbr-spin 34s linear infinite}
:where(.project-blender-roster) .hero-water .signal{stroke-dasharray:40 580;animation:pbr-travel 8s linear infinite}
:where(.project-blender-roster) .hero-water .signal2{stroke-dasharray:24 596;animation:pbr-travel 11s linear infinite reverse}
:where(.project-blender-roster) .hero-logo{width:95px;height:90px;object-fit:contain;filter:drop-shadow(0 4px 12px #0005);margin-right:25px}
:where(.project-blender-roster) .eyebrow{font:700 10px var(--mono);letter-spacing:.22em;color:var(--a)}
:where(.project-blender-roster) .hero h1{font-size:clamp(32px,5vw,53px);font-weight:950;letter-spacing:-.055em;line-height:1.04;margin:8px 0 10px;text-transform:uppercase}
:where(.project-blender-roster) .hero .sub{color:#d6d6d6;font-size:12px;letter-spacing:.09em}
:where(.project-blender-roster) .capacity{margin-left:auto;align-self:flex-end;z-index:1;display:flex;gap:10px;align-items:flex-end;padding-right:8px;text-align:right}
:where(.project-blender-roster) .capacity b{font-size:45px;letter-spacing:-.08em;line-height:.9;font-weight:900;color:#fefefe}
:where(.project-blender-roster) .capacity span{font:10px var(--mono);letter-spacing:.12em;color:#b9b9b9;line-height:1.6}
:where(.project-blender-roster) .close{position:absolute;right:13px;top:12px;width:29px;height:29px;background:#151515a8;border:1px solid #4a4a4a;font-size:20px;line-height:1;z-index:3;color:#dadada}
:where(.project-blender-roster) .close:hover{color:#fff;border-color:var(--a)}
:where(.project-blender-roster) .layout{display:grid;grid-template-columns:1.12fr 1fr;min-height:530px}
:where(.project-blender-roster) .roster{padding:25px 26px 26px;border-right:1px solid #323232}
:where(.project-blender-roster) .sectionhead{display:flex;align-items:center;gap:10px;margin-bottom:13px}
:where(.project-blender-roster) .sectionhead .mark{height:13px;width:5px;background:var(--a);transform:skewX(-17deg)}
:where(.project-blender-roster) .sectionhead h2{font-size:15px;font-weight:800;margin:0;letter-spacing:-.02em}
:where(.project-blender-roster) .sectionhead .en{font:9px var(--mono);color:#ababab;letter-spacing:.1em;margin-left:auto}
:where(.project-blender-roster) .rows{display:grid;gap:6px}
:where(.project-blender-roster) .player{display:grid;grid-template-columns:minmax(0,1fr) 40px;min-height:49px;border:1px solid #353535;background:linear-gradient(100deg,#1e1e1e,#171c22 80%);position:relative;transition:background .2s,border-color .2s,transform .2s}
:where(.project-blender-roster) .player:hover{border-color:#7e7e7e}
:where(.project-blender-roster) .player.selected{border-color:#9e9e9e;background:linear-gradient(105deg,#2d2d2d,#222222 65%,#171c22)}
:where(.project-blender-roster) .player.selected:before{content:"";position:absolute;left:-1px;top:-1px;bottom:-1px;width:3px;background:var(--a);box-shadow:0 0 10px #cfcfcf70}
:where(.project-blender-roster) .player.selected:after{content:"";position:absolute;left:0;right:0;top:0;height:1px;background:linear-gradient(90deg,transparent,#f7f7f7,transparent);width:40%;animation:pbr-rowshine 5s ease-in-out infinite;pointer-events:none}
:where(.project-blender-roster) .openplayer{display:flex;align-items:center;gap:13px;background:none;padding:8px 11px;text-align:left;min-width:0}
:where(.project-blender-roster) .idx{font:11px var(--mono);color:#959595;min-width:23px;letter-spacing:.02em}
:where(.project-blender-roster) .player.selected .idx{color:var(--a)}
:where(.project-blender-roster) .pname{font-size:18px;font-weight:850;letter-spacing:-.035em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:where(.project-blender-roster) .openplayer .arrow{margin-left:auto;color:#a7a7a7;font-size:17px}
:where(.project-blender-roster) .player.selected .arrow{color:#e8ebef}
:where(.project-blender-roster) .move{background:#15151540;border-left:1px solid #363636;color:#d2d2d2;font-size:18px;transition:background .2s,color .2s}
:where(.project-blender-roster) .move:hover{background:#434343;color:#ffffff}
:where(.project-blender-roster) .vacant{display:flex;align-items:center;gap:13px;min-height:49px;border:1px dashed #444444;padding:8px 11px;color:#ababab;background:#13171c;font-size:13px}
:where(.project-blender-roster) .subhead{margin-top:23px}
:where(.project-blender-roster) .subhead .mark{background:#e0e0e0}
:where(.project-blender-roster) .subrows .player{grid-template-columns:minmax(0,1fr) 40px 31px;background:#1b1b1b}
:where(.project-blender-roster) .subrows .player.selected{background:#2a2a2a}
:where(.project-blender-roster) .del{background:none;border-left:1px solid #323232;color:#acacac;font-size:18px}
:where(.project-blender-roster) .del:hover{color:#ff9ba4}
:where(.project-blender-roster) .empty{padding:13px 12px;border:1px dashed #414141;color:#acacac;font-size:12px}
:where(.project-blender-roster) .addform{display:flex;gap:7px;margin-top:10px}
:where(.project-blender-roster) .field{min-width:0;width:100%;border:1px solid #444444;background:#171c22;color:#ffffff;padding:10px 12px;border-radius:0;outline:none}
:where(.project-blender-roster) .field::placeholder{color:#ababab}
:where(.project-blender-roster) .field:focus{border-color:var(--a)}
:where(.project-blender-roster) .add{background:#2a2a2a;border:1px solid #636363;color:#fafafa;padding:9px 15px;font-size:12px;font-weight:800;white-space:nowrap}
:where(.project-blender-roster) .add:hover{background:#444444}
:where(.project-blender-roster) .profile{padding:25px 26px 27px;position:relative;background:radial-gradient(ellipse at 100% 0%,#28282850,transparent 55%),#14181e}
:where(.project-blender-roster) .profile .sectionhead{margin-bottom:15px}
:where(.project-blender-roster) .profile-close{margin-left:auto;background:none;color:#a2a9b2;font-size:20px;padding:0 4px}
:where(.project-blender-roster) .profile-close:hover{color:white}
:where(.project-blender-roster) .profilehero{position:relative;overflow:hidden;isolation:isolate;min-height:143px;padding:20px 18px 22px;background:linear-gradient(120deg,color-mix(in srgb,var(--team) 14%,#1f1f1f),#242424 52%,#1e1e1e);border:1px solid #4c4c4c;clip-path:polygon(0 0,100% 0,100% calc(100% - 13px),calc(100% - 13px) 100%,0 100%);animation:pbr-appear .35s ease-out}
:where(.project-blender-roster) .profilehero:before{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#f8f8f80d 50%,transparent 70%);transform:translateX(-110%);animation:pbr-scan 8s infinite;pointer-events:none}
:where(.project-blender-roster) .profilehero:after{content:"";position:absolute;bottom:0;left:0;width:38%;height:2px;background:var(--a);opacity:.8}
:where(.project-blender-roster) .watermark{position:absolute;right:5px;top:15px;width:125px;height:113px;object-fit:contain;opacity:.095;z-index:-1}
:where(.project-blender-roster) .role{display:flex;align-items:center;gap:7px;font:10px var(--mono);letter-spacing:.12em;color:#e5e5e5}
:where(.project-blender-roster) .role i{width:6px;height:6px;background:var(--a);transform:rotate(45deg);animation:pbr-breathe 3s ease-in-out infinite}
:where(.project-blender-roster) .profilehero h3{font-size:clamp(28px,4vw,40px);letter-spacing:-.055em;line-height:1.08;margin:12px 0 7px;font-weight:950;overflow-wrap:anywhere}
:where(.project-blender-roster) .profilehero .teamtxt{font:10px var(--mono);letter-spacing:.16em;color:#d2d2d2}
:where(.project-blender-roster) .identity{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:17px}
:where(.project-blender-roster) .identity label,:where(.project-blender-roster) .extra label{display:block;font-size:11px;color:#bdbdbd;margin-bottom:6px}
:where(.project-blender-roster) .identity .field{font-size:14px;font-weight:650}
:where(.project-blender-roster) .extra{margin-top:12px}
:where(.project-blender-roster) .extra .field{padding:8px 10px;font-size:13px}
:where(.project-blender-roster) .extra summary{cursor:pointer;font-size:11px;color:#bcbcbc;margin-bottom:10px}
:where(.project-blender-roster) .trophy{margin-top:24px;padding-top:17px;border-top:1px solid #353535}
:where(.project-blender-roster) .trophy h4{margin:0;font-size:14px;font-weight:800;display:flex;align-items:center;gap:8px}
:where(.project-blender-roster) .trophy h4 svg{width:18px;height:18px;color:#c7c7c7}
:where(.project-blender-roster) .trophy .en{margin-left:auto;font:9px var(--mono);color:#acacac;letter-spacing:.1em}
:where(.project-blender-roster) .titles{margin-top:13px;display:grid;gap:6px}
:where(.project-blender-roster) .titleitem{display:flex;align-items:center;gap:9px;padding:9px 10px;border-left:2px solid #b3b3b3;background:#232323;color:#e5e5e5;font-size:13px;overflow-wrap:anywhere}
:where(.project-blender-roster) .titleitem button{margin-left:auto;background:none;color:#bababa;font-size:17px}
:where(.project-blender-roster) .trophyempty{font-size:12px;color:#b7b7b7;padding:14px 10px;border:1px dashed #404040}
:where(.project-blender-roster) .foot{display:flex;justify-content:space-between;gap:12px;padding:12px 26px;background:#131313;border-top:1px solid #343434;font:10px var(--mono);color:#acacac;letter-spacing:.06em}
:where(.project-blender-roster) .foot .bars{display:flex;gap:4px}
:where(.project-blender-roster) .bars i{width:14px;height:4px;background:#7a7a7a;transform:skewX(-25deg);animation:pbr-breathe 4s infinite;animation-delay:calc(var(--i)*-.32s)}
:where(.project-blender-roster) .hint{font-size:11px;color:#acacac;line-height:1.6;margin:14px 0 0}
:where(.project-blender-roster) .msg{min-height:18px;color:#e7e7e7;font-size:12px;margin-top:10px;line-height:1.5}
:where(.project-blender-roster) .swapbox{border:1px solid #868686;background:#252525;padding:10px 12px;margin:0 0 10px;font-size:12px;color:#fcfcfc;display:flex;align-items:center;gap:8px}
:where(.project-blender-roster) .swapbox button{margin-left:auto;background:transparent;color:#dedede;text-decoration:underline;white-space:nowrap}
:where(.project-blender-roster) .choosing .player:not(.selected){border-color:#868686}
:where(.project-blender-roster) .closed{display:grid;place-items:center;min-height:400px;background:#171717;border:1px solid #373737}
:where(.project-blender-roster) .closed button{font-size:15px}
:where(.project-blender-roster) .profileempty{display:grid;place-items:center;min-height:310px;color:#b3b3b3;font-size:13px;border:1px dashed #454545}
:where(.project-blender-roster) .hidden{display:none!important}
.project-blender-roster.paused *,.project-blender-roster.paused *:before,.project-blender-roster.paused *:after{animation-play-state:paused!important}
@keyframes pbr-spin{to{transform:rotate(360deg)}}
@keyframes pbr-travel{to{stroke-dashoffset:-620}}
@keyframes pbr-scan{0%,30%{transform:translateX(-110%)}75%,100%{transform:translateX(110%)}}
@keyframes pbr-breathe{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes pbr-rowshine{0%,100%{transform:translateX(0);opacity:0}25%{opacity:.7}75%{transform:translateX(150%);opacity:.7}}
@keyframes pbr-appear{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@media(max-width:760px){:where(.project-blender-roster) .shell{padding:16px 12px 26px}
:where(.project-blender-roster) .toolbar{align-items:flex-start;flex-wrap:wrap}
:where(.project-blender-roster) .hero{padding:24px 17px;min-height:135px}
:where(.project-blender-roster) .hero-logo{width:65px;height:65px;margin-right:13px}
:where(.project-blender-roster) .capacity{padding-right:0}
:where(.project-blender-roster) .capacity b{font-size:32px}
:where(.project-blender-roster) .capacity span{font-size:8px}
:where(.project-blender-roster) .hero-water{right:-15%;width:70%}
:where(.project-blender-roster) .layout{grid-template-columns:1fr}
:where(.project-blender-roster) .roster{border-right:0;border-bottom:1px solid #323232;padding:20px 17px}
:where(.project-blender-roster) .profile{padding:20px 17px}
:where(.project-blender-roster) .foot{padding:12px 17px}
:where(.project-blender-roster) .brand{font-size:11px}
:where(.project-blender-roster) .hero h1{font-size:33px}}
@media(max-width:380px){:where(.project-blender-roster) .capacity{display:none}
:where(.project-blender-roster) .identity{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){:where(.project-blender-roster) *,:where(.project-blender-roster) *:before,:where(.project-blender-roster) *:after{animation:none!important;transition:none!important}}
/* V2 / Broadcast graphics: decorative layers only, unchanged roster logic. */
.project-blender-roster{--a:#f4f5f7;--muted:#c7c7c7;--line:#484848}
.project-blender-roster-preview{background:radial-gradient(ellipse at 10% 8%,#292929 0,transparent 46%),radial-gradient(ellipse at 98% 90%,#2a2a2a 0,transparent 43%),#090b0e}
:where(.project-blender-roster) .shell{max-width:1140px}
:where(.project-blender-roster) .frame{border-color:#4e4e4e;box-shadow:0 28px 90px #0008,0 0 45px #d7d7d709}
:where(.project-blender-roster) .frame:before{width:24%;height:3px;background:linear-gradient(90deg,#fbfbfb,#c8c8c8 60%,transparent)}
:where(.project-blender-roster) .frame:after{width:19%;background:linear-gradient(90deg,transparent,#f4f4f4)}
:where(.project-blender-roster) .hero{min-height:185px;background:linear-gradient(105deg,color-mix(in srgb,var(--team) 22%,#1e1e1e),#212121 47%,#1d1d1d 100%);border-bottom:1px solid #777777;gap:0}
:where(.project-blender-roster) .hero:before{background:linear-gradient(105deg,transparent 0 46%,#ebebeb0a 46.2% 47%,transparent 47.2% 49%,#ebebeb10 49.2% 61%,transparent 61.2%),repeating-linear-gradient(115deg,transparent 0 23px,#dfdfdf0d 24px 25px);mask-image:linear-gradient(90deg,transparent 17%,black 65%)}
:where(.project-blender-roster) .hero-water{right:1%;top:-40px;width:53%;height:270px;opacity:.9;z-index:-1}
:where(.project-blender-roster) .hero-water .orbit{animation-duration:27s}
:where(.project-blender-roster) .hero-water .signal{animation-duration:6s;filter:drop-shadow(0 0 4px #efefef)}
:where(.project-blender-roster) .hero-water .signal2{animation-duration:8.5s}
:where(.project-blender-roster) .hero-crest{flex:0 0 111px;height:111px;margin-right:26px;position:relative;display:grid;place-items:center;background:linear-gradient(145deg,color-mix(in srgb,var(--team) 22%,#2a2a2a),#151515 90%);clip-path:polygon(0 0,82% 0,100% 18%,100% 100%,18% 100%,0 82%);border:1px solid #7f7f7f}
:where(.project-blender-roster) .hero-crest:before{content:"";position:absolute;inset:4px;border:1px solid color-mix(in srgb,var(--team) 60%,transparent);clip-path:polygon(0 0,83% 0,100% 17%,100% 100%,17% 100%,0 83%);pointer-events:none}
:where(.project-blender-roster) .hero-crest:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 37%,#ffffff1c 49%,transparent 61%);animation:pbr-v2crest 8s ease-in-out infinite;pointer-events:none}
:where(.project-blender-roster) .hero-logo{width:80px;height:80px;margin:0;z-index:1}
:where(.project-blender-roster) .hero h1{font-size:clamp(34px,5.3vw,60px);font-weight:950;letter-spacing:-.055em;text-shadow:0 3px 18px #0005}
:where(.project-blender-roster) .hero .eyebrow{font-size:10px;letter-spacing:.27em}
:where(.project-blender-roster) .hero .sub{color:#dfdfdf}
:where(.project-blender-roster) .hero-text{z-index:1;min-width:0}
:where(.project-blender-roster) .hero .capacity{position:relative;align-self:center;padding:11px 10px 25px 18px;min-width:112px;background:linear-gradient(110deg,#13171cb0,#13171c5c);border-left:1px solid #828282;clip-path:polygon(0 0,100% 0,100% 85%,86% 100%,0 100%)}
:where(.project-blender-roster) .capacity b{font-size:49px;color:#ffffff}
:where(.project-blender-roster) .cap-bars{position:absolute;bottom:10px;left:18px;right:12px;display:flex;gap:4px}
:where(.project-blender-roster) .cap-bars i{height:5px;flex:1;background:#373737;transform:skewX(-20deg)}
:where(.project-blender-roster) .cap-bars i.filled{background:var(--a);box-shadow:0 0 6px #f4f5f74d;animation:pbr-v2slot 5s ease-in-out infinite;animation-delay:calc(var(--i)*-.25s)}
:where(.project-blender-roster) .hero-graphic{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
:where(.project-blender-roster) .hero-graphic .sweep{animation:pbr-v2dash 9s linear infinite;stroke-dasharray:65 560}
:where(.project-blender-roster) .hero-graphic .sweep.purple{animation-duration:12s;animation-direction:reverse}
:where(.project-blender-roster) .hero-graphic .dot{animation:pbr-breathe 4s ease-in-out infinite}
:where(.project-blender-roster) .hero-tag{position:absolute;bottom:11px;right:16px;font:8px var(--mono);letter-spacing:.15em;color:#bababa;opacity:.65;pointer-events:none}
:where(.project-blender-roster) .layout{background:linear-gradient(145deg,#171c22,#131313 65%)}
:where(.project-blender-roster) .roster,:where(.project-blender-roster) .profile{padding-top:27px}
:where(.project-blender-roster) .sectionhead{gap:9px;padding-bottom:8px;border-bottom:1px solid #363636;margin-bottom:12px}
:where(.project-blender-roster) .sectionhead .mark{width:15px;height:13px;transform:none;clip-path:polygon(30% 0,65% 0,35% 100%,0 100%,30% 0,100% 0,70% 100%,42% 100%,72% 0);background:var(--a)}
:where(.project-blender-roster) .sectionhead h2{font-size:16px}
:where(.project-blender-roster) .sectionhead .en{font-size:10px;color:#b8b8b8}
:where(.project-blender-roster) .profile .sectionhead{margin-bottom:12px}
:where(.project-blender-roster) .rows{gap:7px}
:where(.project-blender-roster) .player{min-height:53px;background:linear-gradient(105deg,#252525,#1b1b1b 58%,#181818);border-color:#454545}
:where(.project-blender-roster) .player .openplayer{padding:0 12px 0 0;gap:13px;position:relative;overflow:hidden}
:where(.project-blender-roster) .player .idx,:where(.project-blender-roster) .vacant .idx{display:grid;place-items:center;align-self:stretch;flex:0 0 46px;min-width:46px;font:700 15px var(--mono);letter-spacing:-.05em;color:#c0c0c0;background:linear-gradient(120deg,#343434,#242424);clip-path:polygon(0 0,100% 0,100% 65%,72% 100%,0 100%);position:relative}
:where(.project-blender-roster) .player .idx:after{content:"";position:absolute;width:15px;height:2px;bottom:7px;left:6px;background:#8a8a8a;transform:rotate(-0deg)}
:where(.project-blender-roster) .player .pname{font-size:19px}
:where(.project-blender-roster) .player .openplayer .arrow{font-size:16px;color:#c7c7c7}
:where(.project-blender-roster) .player.selected{border-color:#b9b9b9;background:linear-gradient(108deg,#424242,#272727 48%,#1e1e1e 86%);box-shadow:inset 0 0 22px #d5d5d50b,0 0 14px #d7d7d709}
:where(.project-blender-roster) .player.selected .idx{background:linear-gradient(135deg,#e9e9e9,#818181);color:#1f1f1f}
:where(.project-blender-roster) .player.selected .idx:after{background:#333333}
:where(.project-blender-roster) .player.selected:after{width:36%;height:2px;background:linear-gradient(90deg,transparent,#fbfbfb,transparent);animation:pbr-rowshine 4.8s ease-in-out infinite}
:where(.project-blender-roster) .player.selected .openplayer:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(122deg,transparent 0 13px,#eeeeee0d 13px 14px);mask-image:linear-gradient(90deg,transparent 55%,black)}
:where(.project-blender-roster) .player:hover{border-color:#a9a9a9}
:where(.project-blender-roster) .move{background:linear-gradient(145deg,#262626,#171c22);font-size:21px;color:#dbdbdb}
:where(.project-blender-roster) .move:hover{background:#444444}
:where(.project-blender-roster) .subrows .player .idx{background:linear-gradient(130deg,#353535,#242424);color:#e0e0e0}
:where(.project-blender-roster) .subrows .player.selected .idx{background:linear-gradient(130deg,#e3e3e3,#a6a6a6);color:#1d1d1d}
:where(.project-blender-roster) .subrows .player.selected{border-color:#dcdcdc}
:where(.project-blender-roster) .vacant{padding:0 12px 0 0;min-height:53px}
:where(.project-blender-roster) .choosing .player{border-color:#bfbfbf}
:where(.project-blender-roster) .choosing .player .openplayer{background:linear-gradient(90deg,#e2e2e20e,transparent);animation:pbr-v2choose 2s ease-in-out infinite}
:where(.project-blender-roster) .swapbox{border-left:3px solid var(--a)}
:where(.project-blender-roster) .profile{background:radial-gradient(ellipse at 100% 0%,#3636365c,transparent 53%),#171717}
:where(.project-blender-roster) .profilehero{min-height:158px;padding:24px 21px;background:linear-gradient(111deg,color-mix(in srgb,var(--team) 23%,#232323),#2d2d2d 58%,#272727);border-color:#7c7c7c;isolation:isolate}
:where(.project-blender-roster) .profilehero:before{background:linear-gradient(110deg,transparent 36%,#ffffff11 47%,#f4f4f427 50%,transparent 64%);animation:pbr-scan 6s infinite}
:where(.project-blender-roster) .profilehero:after{height:3px;width:55%;background:linear-gradient(90deg,#d9d9d9,transparent)}
:where(.project-blender-roster) .profilehero h3{font-size:clamp(34px,4.3vw,48px);position:relative;z-index:1;text-shadow:0 2px 15px #0003}
:where(.project-blender-roster) .profilehero .role,:where(.project-blender-roster) .profilehero .teamtxt{position:relative;z-index:1}
:where(.project-blender-roster) .profilehero .role{color:#f6f6f6}
:where(.project-blender-roster) .watermark{width:154px;height:138px;top:10px;right:12px;opacity:.18;z-index:-1}
:where(.project-blender-roster) .profile-orbit{position:absolute;right:-22px;top:-29px;width:215px;height:215px;pointer-events:none;z-index:-1;opacity:.64}
:where(.project-blender-roster) .profile-orbit .turn{transform-origin:100px 100px;animation:pbr-spin 24s linear infinite reverse}
:where(.project-blender-roster) .profile-orbit .turn2{transform-origin:100px 100px;animation:pbr-spin 18s linear infinite}
:where(.project-blender-roster) .profile-code{position:absolute;right:12px;bottom:12px;font:9px var(--mono);letter-spacing:.12em;color:#bababa;z-index:1}
:where(.project-blender-roster) .profilehero .teamtxt{padding-right:60px}
:where(.project-blender-roster) .identity{margin-top:19px}
:where(.project-blender-roster) .identity .field{border-left:2px solid #737373;background:linear-gradient(100deg,#282828,#1c1c1c);min-height:43px}
:where(.project-blender-roster) .identity label{color:#cbcbcb}
:where(.project-blender-roster) .field{border-color:#4c4c4c}
:where(.project-blender-roster) .add{background:linear-gradient(120deg,#434343,#272727);border-color:#818181}
:where(.project-blender-roster) .trophy{margin-top:23px;border-top:1px solid #444444}
:where(.project-blender-roster) .trophy h4{color:#f4f4f4}
:where(.project-blender-roster) .trophy .add{background:linear-gradient(110deg,#373737,#272b2d);border-color:#757575;color:#ececec}
:where(.project-blender-roster) .trophy .add:hover{background:#464646}
:where(.project-blender-roster) .trophyempty{background:linear-gradient(110deg,#b5b5b508,transparent);border-color:#4e4e4e}
:where(.project-blender-roster) .titleitem{background:linear-gradient(95deg,#3d3d3d66,#202020);border-left:3px solid #c1c1c1}
:where(.project-blender-roster) .foot{position:relative;background:linear-gradient(90deg,#212121,#13171c 45%,#262626);border-top-color:#5d5d5d}
:where(.project-blender-roster) .foot .bars i{background:#c6c6c6}
:where(.project-blender-roster) .foot .bars i:nth-child(n/**/+4){background:#e5e5e5}
@keyframes pbr-v2dash{to{stroke-dashoffset:-625}}
@keyframes pbr-v2crest{0%,22%{transform:translateX(-105%)}65%,100%{transform:translateX(105%)}}
@keyframes pbr-v2slot{0%,100%{opacity:.55}45%{opacity:1}}
@keyframes pbr-v2choose{50%{background-color:#dadada16}}
@media(max-width:760px){:where(.project-blender-roster) .hero{min-height:155px;padding:23px 17px}
:where(.project-blender-roster) .hero-crest{flex-basis:76px;height:76px;margin-right:14px}
:where(.project-blender-roster) .hero-logo{width:57px;height:57px}
:where(.project-blender-roster) .hero h1{font-size:34px}
:where(.project-blender-roster) .hero-water{right:-22%;width:77%;opacity:.55}
:where(.project-blender-roster) .hero .capacity{padding:8px 7px 22px 9px;min-width:80px}
:where(.project-blender-roster) .capacity b{font-size:33px}
:where(.project-blender-roster) .cap-bars{left:9px;right:7px}
:where(.project-blender-roster) .hero-tag{display:none}
:where(.project-blender-roster) .profilehero h3{font-size:38px}
:where(.project-blender-roster) .sectionhead .en{font-size:9px}
:where(.project-blender-roster) .player .pname{font-size:18px}}
@media(max-width:450px){:where(.project-blender-roster) .hero .capacity{display:none}
:where(.project-blender-roster) .hero h1{font-size:30px}
:where(.project-blender-roster) .hero-crest{flex-basis:66px;height:66px;margin-right:12px}
:where(.project-blender-roster) .hero-logo{width:49px;height:49px}
:where(.project-blender-roster) .hero .eyebrow{font-size:9px;letter-spacing:.12em}
:where(.project-blender-roster) .hero .sub{font-size:10px}
:where(.project-blender-roster) .profile-code{display:none}
:where(.project-blender-roster) .profilehero .teamtxt{padding-right:0}}
/* V2 integration additions. The existing visual system remains unchanged. */
:where(.project-blender-roster) [hidden]{display:none!important}
:where(.project-blender-roster) .league-mark{display:grid;place-items:center;width:42px;height:42px;flex:0 0 42px}
:where(.project-blender-roster) .league-mark img{width:100%;height:100%;object-fit:contain}
:where(.project-blender-roster) .league-mark #logoPlaceholder{font:700 9px var(--mono);letter-spacing:.03em;color:var(--a);border:1px dashed #646464;padding:7px 4px}
:where(.project-blender-roster) .viewer .player,:where(.project-blender-roster) .viewer .subrows .player{grid-template-columns:minmax(0,1fr)}
:where(.project-blender-roster) .viewer .read-field{display:flex;align-items:center;overflow-wrap:anywhere;cursor:default}
:where(.project-blender-roster) .viewer .msg:empty{display:none}
:where(.project-blender-roster) .viewer .titleitem{grid-template-columns:auto minmax(0,1fr)}
/* Event accents; team identity stays data-driven. */
.project-blender-roster{--a:#f1f3f5;--purple:#d9dde2;--bg:#090b0e;--ink:#ffffff;--muted:#c5c5c5;--line:#484848;--team:#adbcff}
.project-blender-roster-preview{background:radial-gradient(ellipse at 10% 8%,#2a2a2a 0,transparent 46%),radial-gradient(ellipse at 98% 90%,#272727 0,transparent 43%),#090b0e}
:where(.project-blender-roster) .frame:before{background:linear-gradient(90deg,#ffffff,#f1f3f5 60%,transparent)}
:where(.project-blender-roster) .frame:after{background:linear-gradient(90deg,transparent,#d9dde2)}
:where(.project-blender-roster) .hero{background:linear-gradient(105deg,color-mix(in srgb,var(--team) 22%,#1b1b1b),#292929 47%,#13171c 100%);border-bottom-color:#7a7a7a}
:where(.project-blender-roster) .profilehero{background:linear-gradient(111deg,color-mix(in srgb,var(--team) 23%,#1e1e1e),#2f2f2f 58%,#1d1d1d);border-color:#787878}
:where(.project-blender-roster) .player.selected{border-color:#bcbcbc;background:linear-gradient(108deg,#4b4b4b,#2e2e2e 48%,#1b1b1b 86%)}
:where(.project-blender-roster) .player.selected .idx{background:linear-gradient(135deg,#eeeeee,#a2a2a2);color:#212121}
:where(.project-blender-roster) .player.selected:after{background:linear-gradient(90deg,transparent,#ffffff,transparent)}
:where(.project-blender-roster) .capacity b{color:#ffffff}
:where(.project-blender-roster) .cap-bars i.filled{box-shadow:0 0 6px #f1f3f570}
:where(.project-blender-roster) .subhead .mark{background:#bfbfbf}
:where(.project-blender-roster) .subrows .player.selected .idx{background:linear-gradient(130deg,#f2f2f2,#959595);color:#1e1e1e}
:where(.project-blender-roster) .foot .bars i{background:#f1f3f5}
:where(.project-blender-roster) .foot .bars i:nth-child(n/**/+4){background:#d9dde2}
.project-blender-roster,.project-blender-roster *,.project-blender-roster *:before,.project-blender-roster *:after{box-sizing:border-box}
.project-blender-roster .viewer .titleitem{display:grid;grid-template-columns:auto minmax(0,1fr)}
@media(prefers-reduced-motion:reduce){.project-blender-roster,.project-blender-roster *,.project-blender-roster *:before,.project-blender-roster *:after{animation:none!important;transition:none!important}}

/* White event finishing — independent team identity. */
.project-blender-roster{--a:#f2f4f6;--purple:#ffffff;--bg:#090b0e;--ink:#f3f5f7;--muted:#a2a8b1;--line:#434a54;--team:#adbcff}
.project-blender-roster-preview{background:radial-gradient(ellipse at 14% 8%,#1e242c 0,transparent 45%),radial-gradient(ellipse at 98% 90%,#171d24 0,transparent 44%),#090b0e}
:where(.project-blender-roster) .frame{border-color:#5b636e;box-shadow:0 28px 90px #0008,0 0 45px #f2f4f609}
:where(.project-blender-roster) .hero{background:linear-gradient(105deg,color-mix(in srgb,var(--team) 18%,#171b21),#22272e 53%,#11151a);border-bottom-color:#5f6670}
:where(.project-blender-roster) .profilehero{background:linear-gradient(111deg,color-mix(in srgb,var(--team) 18%,#171b21),#292e36 58%,#12161c);border-color:#5f6670}
:where(.project-blender-roster) .player.selected{border-color:#b7bdc5;background:linear-gradient(108deg,#343a42,#22272e 48%,#14181e 86%)}
:where(.project-blender-roster) .player.selected .idx{background:linear-gradient(135deg,#f4f6f8,#aeb4bd);color:#111419}
:where(.project-blender-roster) .player.selected:before{box-shadow:0 0 10px #f2f4f660}
:where(.project-blender-roster) .subhead .mark{background:#c3c8cf}
:where(.project-blender-roster) .trophy h4{color:#f2dec2}
:where(.project-blender-roster) .trophy h4 svg{color:#d5b979}
:where(.project-blender-roster) .trophy .add{background:linear-gradient(110deg,#413624,#272b2d);border-color:#796547;color:#f3d99c}
:where(.project-blender-roster) .trophy .add:hover{background:#514631}
:where(.project-blender-roster) .titleitem{background:linear-gradient(95deg,#483b2766,#1a1a1a);border-left:3px solid #cdb276;color:#e0d6be}
:where(.project-blender-roster) .trophyempty{background:linear-gradient(110deg,#c0a36b08,transparent);border-color:#544b3b}
:where(.project-blender-roster) .hero-text{min-width:0;overflow-wrap:anywhere}
:where(.project-blender-roster) .hero h1{overflow-wrap:anywhere}
:where(.project-blender-roster) .hero-graphic .sweep{stroke-dasharray:65 560}
:where(.project-blender-roster) .profilehero:before,:where(.project-blender-roster) .hero-crest:after{display:none}
:where(.project-blender-roster) .pname{white-space:normal;overflow-wrap:anywhere;overflow:visible;text-overflow:clip;line-height:1.2}

/* Project Blender / White Event Edition — actual modal branding */
.project-blender-roster{--a:#f2f4f6;--purple:#cdd3db;--bg:#090b0e;--ink:#f3f5f7;--muted:#a4abb5;--line:#424952;--team:#adbcff;color:var(--ink);font-family:Inter,"Noto Sans CJK KR",system-ui,sans-serif}
.project-blender-roster-preview{background:radial-gradient(ellipse at 15% 0%,#20252e 0,transparent 54%),#090b0e}
:where(.project-blender-roster) .frame{border:1px solid #646c77;border-radius:6px;background:#111419}
:where(.project-blender-roster) .frame:before{background:linear-gradient(90deg,#ffffff,#b0b7c0 70%,transparent);width:25%}
:where(.project-blender-roster) .event-brandbar{position:relative;display:flex;align-items:center;gap:13px;min-height:72px;padding:12px 28px;background:linear-gradient(105deg,#1a1f25,#101317 70%);border-bottom:1px solid #515964}
:where(.project-blender-roster) .event-logo-slot{position:relative;flex:0 0 46px;width:46px;height:46px;display:grid;place-items:center;background:#0a0c0f;border:1px solid #606773;overflow:hidden;clip-path:polygon(0 0,83% 0,100% 17%,100% 100%,17% 100%,0 83%);padding:5px}
:where(.project-blender-roster) .event-logo-slot img{width:100%;height:100%;object-fit:contain}
:where(.project-blender-roster) .event-logo-slot .logo-fallback{color:#cdd2d9;font:700 9px var(--mono);text-align:center}
:where(.project-blender-roster) .event-wordmark{min-width:0;flex:1;line-height:1.05;padding:2px 44px 2px 0}
:where(.project-blender-roster) .event-wordmark strong{display:block;font-weight:950;letter-spacing:.085em;font-size:clamp(14px,2.1vw,23px);color:#f6f7f9}
:where(.project-blender-roster) .event-wordmark small{display:block;font:700 9px var(--mono);color:#a7aeb8;letter-spacing:.18em;margin-top:6px}
:where(.project-blender-roster) .brand-spectrum{display:flex;width:100%;position:absolute;bottom:0;left:0;height:2px}
:where(.project-blender-roster) .brand-spectrum i{flex:1;background:var(--c)}
:where(.project-blender-roster) .event-brandbar .close{top:50%;right:20px;transform:translateY(-50%);background:#11151a;color:#e4e8ed;border-color:#606773;width:32px;height:32px}
:where(.project-blender-roster) .hero{background:linear-gradient(105deg,color-mix(in srgb,var(--team) 11%,#191d23),#23282f 53%,#14181e);border-bottom-color:#5b636e}
:where(.project-blender-roster) .hero-crest{background:linear-gradient(145deg,color-mix(in srgb,var(--team) 16%,#272c33),#111419 90%);border-color:#858d98}
:where(.project-blender-roster) .profilehero{background:linear-gradient(111deg,color-mix(in srgb,var(--team) 10%,#171c22),#262b32 58%,#171b21);border-color:#616973}
:where(.project-blender-roster) .player.selected{background:linear-gradient(108deg,#343a43,#242a32 48%,#171c22 86%);border-color:#b4bdc8}
:where(.project-blender-roster) .hero-text{flex:1;min-width:0}
:where(.project-blender-roster) .hero h1{max-width:100%;overflow-wrap:anywhere}
:where(.project-blender-roster) .profilehero h3{max-width:100%;overflow-wrap:anywhere}
:where(.project-blender-roster) .pname{min-width:0;white-space:normal;overflow-wrap:anywhere}
:where(.project-blender-roster) .capacity{flex:none}
:where(.project-blender-roster) .profilehero:before,:where(.project-blender-roster) .hero-crest:after{display:none}
:where(.project-blender-roster) .foot{background:#111419}
:where(.project-blender-roster) .foot>span:last-child{text-align:right}
:where(.project-blender-roster) .toolbar .brand{letter-spacing:.09em}
:where(.project-blender-roster) .read-field{white-space:normal;word-break:break-word}
@media(max-width:760px){
 :where(.project-blender-roster) .event-brandbar{padding:10px 17px;gap:10px;min-height:64px}
 :where(.project-blender-roster) .event-brandbar .close{right:14px}
 :where(.project-blender-roster) .event-logo-slot{width:39px;height:39px;flex-basis:39px}
 :where(.project-blender-roster) .event-wordmark small{font-size:8px}
 :where(.project-blender-roster) .hero .capacity{margin-left:4px}
}
@media(max-width:450px){:where(.project-blender-roster) .event-wordmark strong{font-size:15px;letter-spacing:.035em}:where(.project-blender-roster) .event-wordmark{padding-right:34px}:where(.project-blender-roster) .foot .bars{display:none}}

.pbr-overlay{position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:16px}
.pbr-overlay[hidden]{display:none!important}
.pbr-overlay .project-blender-roster{width:100%;max-width:1100px;max-height:calc(100vh - 32px);overflow-y:auto;font-size:14px;text-align:left}
.pbr-overlay h1,.pbr-overlay h2,.pbr-overlay h3,.pbr-overlay h4{margin-top:0}
/* 팀컬러: 다른 권역 로스터 모달과 같은 방식 (배너·로고틀·프로필은 은은하게, 게이지는 팀컬러) */
.pbr-overlay #pbr-frame .hero{background:linear-gradient(105deg,color-mix(in srgb,var(--team) 22%,#191d23),#23282f 47%,#14181e)}
.pbr-overlay #pbr-frame .hero-crest{background:linear-gradient(145deg,color-mix(in srgb,var(--team) 22%,#272c33),#111419 90%)}
.pbr-overlay #pbr-frame .profilehero{background:linear-gradient(111deg,color-mix(in srgb,var(--team) 23%,#171c22),#262b32 58%,#171b21)}
.pbr-overlay #pbr-frame .cap-bars i.filled{background:var(--team);box-shadow:0 0 6px color-mix(in srgb,var(--team) 30%,transparent)}

/* Shanghai Esports Masters: 상단 로고 칸·두 줄 제목 (제공 ZIP 기준) */
.pbr-overlay.pbr-sem .event-logo-slot{width:56px;height:56px;flex:0 0 56px}
.pbr-overlay.pbr-sem .event-wordmark strong{line-height:1.08;overflow-wrap:anywhere;letter-spacing:.065em}
.pbr-overlay .event-title-line{display:block;margin-top:2px}
/* Radiant: 원본 붉은 로고를 밝은 실버 칸에 */
.pbr-overlay.pbr-rii .event-logo-slot{background:linear-gradient(145deg,#f2f4f6,#c3c8cf);border-color:#e5e9ed}
@media(max-width:600px){.pbr-overlay.pbr-sem .event-wordmark strong{font-size:clamp(12px,3.6vw,17px);letter-spacing:.035em}.pbr-overlay.pbr-sem .event-logo-slot{width:46px;height:46px;flex-basis:46px}}
`;

var EVENTS = {
  blender: { key:'blender', label:'Project Blender', title:'PROJECT BLENDER', short:'PROJECT BLENDER',
    logo:'../assets/Project%20Blender%202026.png', colors:['#ff302a','#ff7923','#ffe82a','#19e6bd'] },
  sem: { key:'shanghai', label:'Shanghai Esports Masters 2026', title:'SHANGHAI ESPORTS<span class="event-title-line">MASTERS 2026</span>', short:'SEM 2026',
    logo:'../assets/Shanghai%20Esports%20Masters%202026.png', colors:['#f5a03b','#c9377e','#429ccc','#6558a7'] },
  rii: { key:'radiant', label:'Radiant International Invitational 2026', title:'RADIANT INTERNATIONAL<span class="event-title-line">INVITATIONAL 2026</span>', short:'RII 2026',
    logo:'../assets/Radiant%20International%20Invitational%202026.png', colors:['#ffffff','#d5d9df','#a9afb8','#7d838c'] },
  ges: { key:'gwangju', label:'Gwangju Esports Series Asia 2026', title:'GWANGJU ESPORTS<span class="event-title-line">SERIES ASIA 2026</span>', short:'GES 2026',
    logo:'../assets/Gwangju%20Esports%20Series%20Asia%202026.png', colors:['#ffffff','#d5d9df','#a9afb8','#7d838c'] },
  rbhg: { key:'rbhg', label:'Red Bull Home Ground 2026', title:'RED BULL<span class="event-title-line">HOME GROUND 2026</span>', short:'RBHG 2026',
    logo:'../assets/Red%20Bull%20Home%20Ground%202026.png', colors:['#ffffff','#c1c6cd','#929ba6','#e7eaee'] }
};
var ev = EVENTS.blender;

/* ── DOM 삽입 ── */
var styleEl = document.createElement('style');
styleEl.textContent = CSS;
document.head.appendChild(styleEl);

var div = document.createElement('div');
div.innerHTML = '<div id="pbr-overlay" class="pbr-overlay" hidden><div class="project-blender-roster">' +
`<article class="frame" id="pbr-frame" aria-label="Project Blender 선수 명단"><div class="event-brandbar"><div class="event-logo-slot" data-event-logo-slot><img id="pbr-eventLogo" src="../assets/Project%20Blender%202026.png" alt="Project Blender 로고"><span id="pbr-logoPlaceholder" class="logo-fallback" hidden>EVENT<br>LOGO</span><span class="brand-spectrum" aria-hidden="true"><i style="--c:#ff302a"></i><i style="--c:#ff7923"></i><i style="--c:#ffe82a"></i><i style="--c:#19e6bd"></i></span></div><div class="event-wordmark"><strong>PROJECT BLENDER</strong><small>EVENT ROSTER</small></div><button class="close" id="pbr-close" aria-label="로스터 닫기">×</button></div><header class="hero"><svg class="hero-graphic" viewBox="0 0 1100 185" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pbr-ribbonV2" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#9199a3" stop-opacity=".02"/><stop offset=".48" stop-color="#c5c5c5" stop-opacity=".3"/><stop offset="1" stop-color="#e6e6e6" stop-opacity=".23"/></linearGradient><linearGradient id="pbr-glintV2"><stop stop-color="#e9e9e9" stop-opacity="0"/><stop offset=".65" stop-color="#f3f3f3"/><stop offset="1" stop-color="#f8f8f8" stop-opacity=".35"/></linearGradient></defs><path d="M380 185L670 0H745L480 185Z" fill="url(#pbr-ribbonV2)" opacity=".27"/><path d="M448 185L750 0H779L512 185Z" fill="#d3d3d3" opacity=".045"/><path d="M530 185L905 0H950L610 185Z" fill="#dfdfdf" opacity=".06"/><g fill="none" stroke-width="1"><path d="M405 161H480L517 124H571L611 83H669" stroke="#b1b1b1" opacity=".34"/><path d="M560 183H651L704 130H742L785 86H837" stroke="#dddddd" opacity=".32"/><path d="M405 161H480L517 124H571L611 83H669" stroke="url(#pbr-glintV2)" class="sweep" stroke-width="1.6"/><path d="M560 183H651L704 130H742L785 86H837" stroke="#fafafa" class="sweep purple" stroke-width="1.5"/></g><g fill="#f2f2f2"><circle class="dot" cx="517" cy="124" r="2.4"/><circle class="dot" cx="704" cy="130" r="2" style="animation-delay:-2s"/></g><path d="M0 181H162L175 168H237" stroke="#d1d1d1" stroke-opacity=".45" fill="none"/><g fill="#f1f1f1" opacity=".65"><path d="M12 8h19l-6 5H12Z"/><path d="M35 8h10l-6 5H29Z"/></g></svg><svg class="hero-water" viewBox="0 0 500 280" aria-hidden="true"><defs><linearGradient id="pbr-wave"><stop stop-color="#d6dbe2" stop-opacity="0"/><stop offset=".35" stop-color="#bcc3cc"/><stop offset="1" stop-color="#dde1e6" stop-opacity=".6"/></linearGradient></defs><g fill="none" stroke="#b6b6b6" opacity=".23"><circle cx="310" cy="145" r="88"/><circle cx="310" cy="145" r="114" stroke-dasharray="2 7"/><circle cx="310" cy="145" r="127" stroke-dasharray="1 5"/><path d="M310 13V28M310 263V278M178 145H193M427 145H442"/></g><g class="orbit" fill="none" stroke="#e4e8ed" stroke-width="2" opacity=".8"><circle cx="310" cy="145" r="115" stroke-dasharray="55 100 16 160 22 370"/><circle cx="310" cy="145" r="96" stroke-dasharray="17 150 54 380"/></g><g fill="none" stroke="url(#pbr-wave)"><path d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke-width="2.3"/><path d="M0 227C121 275 178 187 302 178S420 118 500 125" opacity=".45"/><path class="signal" d="M0 214C121 262 178 174 302 165S420 105 500 112" stroke="#ffffff" stroke-width="2.8"/><path class="signal2" d="M0 227C121 275 178 187 302 178S420 118 500 125" stroke="#e8ebef" stroke-width="1.5"/></g></svg><div class="hero-crest"><img class="hero-logo" id="pbr-logo" alt=""></div><div class="hero-text"><div class="eyebrow">TEAM ROSTER</div><h1 id="pbr-teamname"></h1><div class="sub">선수 명단</div></div><div class="capacity"><b id="pbr-count">00</b><span>/ 05<br>MAIN SLOTS</span><div class="cap-bars" id="pbr-capbars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div></div></header><div class="layout"><section class="roster"><div class="sectionhead"><span class="mark"></span><h2>메인 로스터</h2><span class="en" id="pbr-maincount">STARTING FIVE / 00</span></div><div id="pbr-swap" class="swapbox" hidden></div><div class="rows" id="pbr-mainrows"></div><div class="sectionhead subhead"><span class="mark"></span><h2>서브 선수</h2><span class="en" id="pbr-subcount">RESERVE / 00</span></div><div class="rows subrows" id="pbr-subrows"></div><form class="addform" id="pbr-subform" hidden><input class="field" id="pbr-subname" placeholder="서브 선수 이름 입력..." aria-label="서브 선수 이름" maxlength="40" required><button class="add" type="submit">＋ 추가</button></form><div class="msg" id="pbr-msg" role="status"></div><p class="hint" id="pbr-hint">선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.</p></section><section class="profile" id="pbr-profile"><div class="sectionhead"><span class="mark"></span><h2>선수 프로필</h2><span class="en">PLAYER PROFILE</span><button class="profile-close" id="pbr-hideprofile" aria-label="프로필 닫기">×</button></div><div id="pbr-detail"></div></section></div><footer class="foot"><span>PROJECT BLENDER</span><div class="bars" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i></div><span>EVENT ROSTER</span></footer></article>` +
'</div></div>';
document.body.appendChild(div.firstElementChild);

/* ── 상태 ── */
var pbr = { abbr:null, name:null, logo:null, region:null, color:null, selected:null, pending:null };
var pbrNextId = 0;

function pbrPerson(name) {
  return { id: ++pbrNextId, name: name||'', country: '', real: '', titles: [] };
}

var $e = function(id) { return document.getElementById(id); };
var esc = function(s) {
  return String(s||'').replace(/[&<>"']/g, function(c) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
};
var pad = function(n) { return String(n).padStart(2,'0'); };

/* ── 스토리지 ── */
function v2Key(r,a) { return ev.key+'_roster_v2_'+a; }
function cmKey(r,a) { return ev.key+'_roster_'+a; }

function load(region, abbr) {
  try {
    var s = localStorage.getItem(v2Key(region, abbr));
    if (s) {
      var d = JSON.parse(s);
      if (d && d.main) {
        while (d.main.length < 5) d.main.push(null);
        d.main = d.main.slice(0,5);
        if (!d.sub) d.sub = [];
        d.main.concat(d.sub).forEach(function(p){ if(p&&p.id>pbrNextId) pbrNextId=p.id; });
        d.main.forEach(function(p){ if(p&&!p.id) p.id=++pbrNextId; });
        d.sub.forEach(function(p){ if(p&&!p.id) p.id=++pbrNextId; });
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
  var d = load(pbr.region, pbr.abbr);
  return d.main.concat(d.sub).find(function(p){ return p&&p.id===id; })||null;
}

function say(s) { $e('pbr-msg').textContent = s; }

/* ── 렌더링 ── */
function render() {
  if (!pbr.abbr) return;
  var d = load(pbr.region, pbr.abbr);
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  var wrap = $e('pbr-frame');

  wrap.classList.toggle('viewer', !admin);
  $e('pbr-subform').hidden = !admin;
  $e('pbr-hint').textContent = admin
    ? '선수 이름을 클릭하면 프로필이 열립니다. ↓ / ↑ 버튼으로 메인과 서브를 전환할 수 있습니다.'
    : '선수 이름을 클릭하면 프로필이 열립니다.';

  wrap.style.setProperty('--team', pbr.color||'#f2f4f6');

  var logo = $e('pbr-logo');
  logo.src = pbr.logo||'';
  logo.alt = pbr.name||'';
  var nameEl = $e('pbr-teamname');
  nameEl.textContent = pbr.name||pbr.abbr||'';
  nameEl.style.fontSize = (pbr.name||'').length > 16 ? 'clamp(14px, 2.6vw, 34px)' : '';

  var cnt = d.main.filter(Boolean).length;
  $e('pbr-count').textContent = pad(cnt);
  $e('pbr-maincount').textContent = 'STARTING FIVE / '+pad(cnt);
  $e('pbr-subcount').textContent = 'RESERVE / '+pad(d.sub.length);
  $e('pbr-capbars').querySelectorAll('i').forEach(function(el,i){ el.classList.toggle('filled', i<cnt); });

  var sw = $e('pbr-swap');
  if (pbr.pending) {
    var pp = findP(pbr.pending);
    sw.hidden = false;
    sw.innerHTML = '<span>'+esc(pp?pp.name:'')+'을(를) 올릴 자리를 선택하세요.</span><button data-action="cancel">취소</button>';
  } else { sw.hidden = true; sw.innerHTML=''; }

  var mainEl = $e('pbr-mainrows');
  mainEl.classList.toggle('choosing', !!pbr.pending);
  mainEl.innerHTML = d.main.map(function(p,i){
    if(!p) return '<div class="vacant"><span class="idx">'+pad(i+1)+'</span> 빈 메인 슬롯 <span style="margin-left:auto">—</span></div>';
    return mkRow(p,i,false,admin);
  }).join('');

  var subEl = $e('pbr-subrows');
  subEl.innerHTML = d.sub.length
    ? d.sub.map(function(p,i){ return mkRow(p,i,true,admin); }).join('')
    : '<div class="empty">등록된 서브 선수가 없습니다.</div>';

  renderProfile(admin, d);
}

function mkRow(p, i, isSub, admin) {
  var sel = p.id===pbr.selected ? ' selected':'';
  var idx = isSub ? 'R'+pad(i+1) : pad(i+1);
  var mv  = admin ? '<button class="move" data-action="'+(isSub?'up':'down')+'" data-id="'+p.id+'">'+(isSub?'↑':'↓')+'</button>' : '';
  var dl  = (admin&&isSub) ? '<button class="del" data-action="remove" data-id="'+p.id+'">×</button>' : '';
  return '<div class="player'+sel+'">'+
    '<button class="openplayer" data-action="select" data-id="'+p.id+'" aria-label="'+esc(p.name)+'">'+
      '<span class="idx">'+idx+'</span><span class="pname">'+esc(p.name)+'</span><span class="arrow">↗</span>'+
    '</button>'+mv+dl+'</div>';
}

function renderProfile(admin, d) {
  var det = $e('pbr-detail');
  if (!pbr.selected) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var p = findP(pbr.selected);
  if (!p) { det.innerHTML='<div class="profileempty">선수를 선택하면 프로필이 표시됩니다.</div>'; return; }
  var d2 = load(pbr.region, pbr.abbr);
  var isMain = d2.main.some(function(x){ return x&&x.id===p.id; });
  var mi = isMain ? d2.main.findIndex(function(x){ return x&&x.id===p.id; }) : -1;
  var roleLabel = isMain ? 'MAIN ROSTER / '+pad(mi+1) : 'RESERVE ROSTER';

  var idFields = admin
    ? '<div><label for="pbr-country">국적 / NATIONALITY</label><input class="field" id="pbr-country" data-field="country" value="'+esc(p.country)+'" placeholder="미등록" maxlength="60"></div>'+
      '<div><label for="pbr-real">본명 / REAL NAME</label><input class="field" id="pbr-real" data-field="real" value="'+esc(p.real)+'" placeholder="미등록" maxlength="80"></div>'
    : '<div><label>국적 / NATIONALITY</label><div class="read-field">'+esc(p.country||'미등록')+'</div></div>'+
      '<div><label>본명 / REAL NAME</label><div class="read-field">'+esc(p.real||'미등록')+'</div></div>';

  var renSec = admin
    ? '<details class="extra"><summary>선수 이름 관리</summary><label for="pbr-rename">선수 이름</label><input id="pbr-rename" class="field" data-field="name" value="'+esc(p.name)+'" maxlength="40"></details>'
    : '';

  var titHTML = (p.titles&&p.titles.length)
    ? p.titles.map(function(s,i){
        return '<div class="titleitem"><span>◇</span>'+esc(s)+
          (admin?'<button data-action="deltitle" data-index="'+i+'">×</button>':'')+
        '</div>';
      }).join('')
    : '<div class="trophyempty">등록된 우승 기록이 없습니다.</div>';

  var trophyAdd = admin
    ? '<form class="addform" id="pbr-tform"><input class="field" id="pbr-tinput" placeholder="대회 이름 입력..." maxlength="100" required><button class="add" type="submit">＋ 추가</button></form>'
    : '';

  det.innerHTML =
    '<div class="profilehero">'+
      '<svg class="profile-orbit" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#c0c6ce" opacity=".28"><circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="92" stroke-dasharray="1 5"/><circle cx="100" cy="100" r="61"/></g><g class="turn" stroke="#e9edf2" fill="none" stroke-width="1.6"><circle cx="100" cy="100" r="83" stroke-dasharray="28 100 43 350"/><circle cx="100" cy="100" r="72" stroke-dasharray="14 65 31 342" opacity=".6"/></g><circle class="turn2" cx="100" cy="100" r="95" stroke="#e5e9ed" stroke-dasharray="30 120 25 422" fill="none" opacity=".66"/></svg>'+
      '<img class="watermark" src="'+esc(pbr.logo||'')+'" alt="">'+
      '<div class="role"><i></i>'+roleLabel+'</div>'+
      '<h3>'+esc(p.name)+'</h3>'+
      '<div class="teamtxt">'+esc(pbr.name||pbr.abbr||'')+' / '+ev.short+'</div>'+
      '<span class="profile-code">'+(isMain?'SLOT '+pad(mi+1):'RESERVE')+'</span>'+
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
          var d3 = load(pbr.region, pbr.abbr);
          var t = d3.main.concat(d3.sub).find(function(x){ return x&&x.id===p.id; });
          if (t) { t[inp.dataset.field]=inp.value; save(pbr.region, pbr.abbr, d3); }
        }
      });
      inp.addEventListener('change', function() {
        if (inp.dataset.field==='name') updateName(p, inp.value);
      });
    });
    var tf = $e('pbr-tform');
    if (tf) tf.addEventListener('submit', function(e) {
      e.preventDefault();
      var v = $e('pbr-tinput').value.trim(); if (!v) return;
      var d3 = load(pbr.region, pbr.abbr);
      var t = d3.main.concat(d3.sub).find(function(x){ return x&&x.id===p.id; });
      if (t) { if(!t.titles) t.titles=[]; t.titles.push(v); save(pbr.region, pbr.abbr, d3); render(); }
    });
  }

  det.querySelectorAll('[data-action="deltitle"]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var idx = Number(btn.dataset.index);
      var d3 = load(pbr.region, pbr.abbr);
      var t = d3.main.concat(d3.sub).find(function(x){ return x&&x.id===p.id; });
      if (t&&t.titles) { t.titles.splice(idx,1); save(pbr.region, pbr.abbr, d3); render(); }
    });
  });
}

function updateName(p, newName) {
  newName = newName.trim(); if (!newName) return;
  var d = load(pbr.region, pbr.abbr);
  var all = d.main.concat(d.sub);
  if (all.some(function(x){ return x&&x.id!==p.id&&x.name.toLowerCase()===newName.toLowerCase(); })) {
    var inp = $e('pbr-rename'); if (inp) inp.value = p.name;
    say('중복된 이름은 사용할 수 없습니다.'); return;
  }
  var t = all.find(function(x){ return x&&x.id===p.id; });
  if (!t) return;
  t.name = newName; save(pbr.region, pbr.abbr, d); render(); say('선수 이름을 변경했습니다.');
}

function promote(id) {
  var d = load(pbr.region, pbr.abbr);
  var p = d.sub.find(function(x){ return x&&x.id===id; }); if (!p) return;
  var ei = d.main.indexOf(null);
  if (ei < 0) {
    pbr.pending = id; render(); say('메인 5명이 모두 등록되어 있습니다. 교체할 선수를 선택하세요.'); return;
  }
  d.sub = d.sub.filter(function(x){ return x!==p; });
  d.main[ei] = p; pbr.selected = id; pbr.pending = null;
  save(pbr.region, pbr.abbr, d); render(); say(p.name+' 선수가 메인 로스터로 이동했습니다.');
}

/* ── 이벤트 ── */
document.addEventListener('click', function(e) {
  var btn = e.target.closest('[data-action]');
  if (!btn || !btn.closest('#pbr-frame')) return;
  var admin = !!(window.vctIsAdmin && window.vctIsAdmin());
  if (!admin && btn.dataset.action !== 'select') return;
  var id = Number(btn.dataset.id);
  var d = load(pbr.region, pbr.abbr);

  switch (btn.dataset.action) {
    case 'cancel':
      pbr.pending = null; render(); say(''); break;

    case 'select':
      if (pbr.pending) {
        var inc = d.main.concat(d.sub).find(function(x){ return x&&x.id===pbr.pending; });
        var tp  = d.main.find(function(x){ return x&&x.id===id; });
        if (inc && tp) {
          var ti = d.main.indexOf(tp);
          d.sub = d.sub.filter(function(x){ return x!==inc; });
          d.sub.push(tp); d.main[ti]=inc;
          pbr.selected=inc.id; pbr.pending=null;
          save(pbr.region, pbr.abbr, d); render(); say(inc.name+' ↔ '+tp.name+' 교체 완료');
        }
      } else {
        pbr.selected = id; render();
        if (window.matchMedia('(max-width:760px)').matches) {
          var pr = $e('pbr-profile');
          if (pr) pr.scrollIntoView({behavior:'smooth', block:'start'});
        }
      }
      break;

    case 'down': {
      var dp = d.main.find(function(x){ return x&&x.id===id; }); if (!dp) break;
      d.main[d.main.indexOf(dp)] = null; d.sub.push(dp); pbr.pending=null;
      save(pbr.region, pbr.abbr, d); render(); say(dp.name+' 선수가 서브로 이동했습니다.'); break;
    }

    case 'up': promote(id); break;

    case 'remove': {
      var rp = d.sub.find(function(x){ return x&&x.id===id; }); if (!rp) break;
      if (!confirm(rp.name+' 선수를 서브 명단에서 삭제할까요?')) break;
      d.sub = d.sub.filter(function(x){ return x!==rp; });
      if (pbr.selected===id) pbr.selected=null;
      if (pbr.pending===id) pbr.pending=null;
      save(pbr.region, pbr.abbr, d); render(); say(rp.name+' 삭제 완료'); break;
    }
  }
});

$e('pbr-subform').addEventListener('submit', function(e) {
  e.preventDefault();
  if (!(window.vctIsAdmin && window.vctIsAdmin())) return;
  var n = $e('pbr-subname').value.trim(); if (!n) return;
  var d = load(pbr.region, pbr.abbr);
  if (d.main.concat(d.sub).some(function(p){ return p&&p.name.toLowerCase()===n.toLowerCase(); })) {
    say('이미 등록된 선수입니다.'); return;
  }
  d.sub.push(pbrPerson(n)); save(pbr.region, pbr.abbr, d);
  $e('pbr-subname').value=''; render(); say(n+' 선수를 추가했습니다.');
});

$e('pbr-hideprofile').addEventListener('click', function() { pbr.selected=null; render(); });

$e('pbr-overlay').addEventListener('click', function(e) {
  if (e.target === $e('pbr-overlay')) closeModal();
});
$e('pbr-close').addEventListener('click', closeModal);
document.addEventListener('keydown', function(e) {
  if (e.key==='Escape' && !$e('pbr-overlay').hidden) closeModal();
});

function closeModal() {
  $e('pbr-overlay').hidden = true;
  document.body.classList.remove('pbr-open');
  pbr.abbr=null; pbr.name=null; pbr.logo=null; pbr.region=null;
  pbr.selected=null; pbr.pending=null;
}

/* ── 공개 API ── */
/* Blender 로스터가 아직 없으면 KickOff·OQ 로스터(vct27_, 이 브라우저에 저장)를 가져온다.
   관리자면 Blender 키에 저장해서 다른 기기·상세 경기 페이지에서도 보이게 함 */
function hasPlayers(d) { return !!(d && d.main && d.main.concat(d.sub||[]).some(Boolean)); }
function oqRoster(abbr) {
  var regions = ['eu','tr','mena','cn','las','lan','na','br','KR','JP','ID'];
  for (var i = 0; i < regions.length; i++) {
    try {
      var d = JSON.parse(localStorage.getItem('vct27_roster_v2_'+regions[i]+'_'+abbr));
      if (hasPlayers(d)) return d;
    } catch(e){}
  }
  return null;
}
/* CN·Americas 로스터 모달은 서버에도 저장하므로, 이 브라우저에 없으면 서버에서 가져온다 */
function serverRoster(abbr) {
  var list = ev === EVENTS.rii ? window.RII_TEAMS : ev === EVENTS.ges ? window.GES_TEAMS : ev === EVENTS.rbhg ? window.RBHG_TEAMS : null;
  var home = list && list[abbr] ? list[abbr].home : 'cn';
  return fetch('/api/data/vct27_roster_v2_'+home+'_'+abbr)
    .then(function(r){ return r.json(); })
    .then(function(raw){ var d = typeof raw === 'string' ? JSON.parse(raw) : raw; return hasPlayers(d) ? d : null; })
    .catch(function(){ return null; });
}
/* 가져와서 저장했으면 true */
function importRoster(abbr) {
  var target = ev;
  if (localStorage.getItem(v2Key('', abbr)) || !window.vctIsAdmin || !window.vctIsAdmin()) return Promise.resolve(false);
  var local = oqRoster(abbr);
  return (local ? Promise.resolve(local) : serverRoster(abbr)).then(function(d){
    /* 기다리는 동안 다른 팀을 열었거나 이미 저장됐으면 건너뜀 */
    if (!d || ev !== target || pbr.abbr !== abbr || localStorage.getItem(v2Key('', abbr))) return false;
    save('', abbr, d);
    return true;
  });
}

window.openRosterBlender = function(abbr, name, logoUrl, region, color) {
  ev = EVENTS[region] || EVENTS.blender;
  var ov = $e('pbr-overlay');
  ov.classList.toggle('pbr-sem', ev === EVENTS.sem || ev === EVENTS.rii || ev === EVENTS.ges || ev === EVENTS.rbhg);
  ov.classList.toggle('pbr-rii', ev === EVENTS.rii || ev === EVENTS.ges || ev === EVENTS.rbhg);   /* 밝은 로고 칸 */
  $e('pbr-frame').setAttribute('aria-label', ev.label+' 선수 명단');
  $e('pbr-eventLogo').src = ev.logo;
  $e('pbr-eventLogo').alt = ev.label+' 로고';
  ov.querySelectorAll('.brand-spectrum i').forEach(function(el,i){ el.style.setProperty('--c', ev.colors[i]); });
  ov.querySelector('.event-wordmark strong').innerHTML = ev.title;
  ov.querySelector('.foot span').textContent = ev.short;

  pbr.abbr   = abbr;
  pbr.name   = name;
  pbr.logo   = logoUrl||'';
  pbr.region = region;
  pbr.color  = color||'#f2f4f6';

  function show() {
    var d = load(region, abbr);
    var first = d.main.find(Boolean) || d.sub[0];
    pbr.selected = first ? first.id : null;
    pbr.pending  = null;
    render(); say('');
  }
  show();
  importRoster(abbr).then(function(done){ if (done) show(); });
  $e('pbr-overlay').hidden = false;
  document.body.classList.add('pbr-open');
};

})();
